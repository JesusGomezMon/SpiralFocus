import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";

export type Role = "admin" | "staff";

function emailList(name: "ADMIN_EMAILS" | "STAFF_EMAILS"): string[] {
  return (process.env[name] ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * Roles:
 * - admin (ADMIN_EMAILS): todo, incluido dinero, gastos, métricas e integraciones.
 * - staff (STAFF_EMAILS): leads, contactos, producción e ideas; sin dinero ni configuración.
 * Si un correo está en ambas listas, gana admin.
 */
export function roleFor(email?: string | null): Role | null {
  if (!email) return null;
  const e = email.toLowerCase();
  if (emailList("ADMIN_EMAILS").includes(e)) return "admin";
  if (emailList("STAFF_EMAILS").includes(e)) return "staff";
  return null;
}

export function isAllowedEmail(email?: string | null): boolean {
  return roleFor(email) !== null;
}

/** Acceso sin Google solo en desarrollo local y solo si AUTH_DEV_LOGIN=1. Nunca existe en producción. */
export const devLoginEnabled = process.env.NODE_ENV === "development" && process.env.AUTH_DEV_LOGIN === "1";
export const devStaffLoginEnabled = devLoginEnabled && emailList("STAFF_EMAILS").length > 0;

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
            credentials: { as: {} },
            authorize: async (c) => {
              const email = c?.as === "staff" ? emailList("STAFF_EMAILS")[0] : emailList("ADMIN_EMAILS")[0];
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
