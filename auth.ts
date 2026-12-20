import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";

/** Correos con acceso al CRM, separados por coma en ADMIN_EMAILS. */
function allowedEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAllowedEmail(email?: string | null): boolean {
  return !!email && allowedEmails().includes(email.toLowerCase());
}

/** Acceso sin Google solo en desarrollo local y solo si AUTH_DEV_LOGIN=1. Nunca existe en producción. */
export const devLoginEnabled = process.env.NODE_ENV === "development" && process.env.AUTH_DEV_LOGIN === "1";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: 60 * 60 * 12 },
  pages: { signIn: "/admin/login", error: "/admin/login" },
  providers: [
    Google,
    ...(devLoginEnabled
      ? [
          Credentials({
            id: "dev",
            name: "Desarrollo local",
            credentials: {},
            authorize: async () => {
              const email = allowedEmails()[0];
              return email ? { id: email, email, name: "Desarrollo" } : null;
            },
          }),
        ]
      : []),
  ],
  callbacks: {
    signIn: ({ user }) => isAllowedEmail(user.email),
    authorized: ({ auth, request }) => {
      if (request.nextUrl.pathname.startsWith("/admin/login")) return true;
      return isAllowedEmail(auth?.user?.email);
    },
  },
});
