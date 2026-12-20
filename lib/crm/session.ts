import "server-only";
import { redirect } from "next/navigation";
import { auth, roleFor, type Role } from "@/auth";

export type CrmUser = { email: string; role: Role };

/** Cualquier persona con acceso (admin o staff). Toda página y acción del CRM llama a esta o a requireAdmin. */
export async function requireUser(): Promise<CrmUser> {
  const session = await auth();
  const email = session?.user?.email;
  const role = roleFor(email);
  if (!email || !role) redirect("/admin/login");
  return { email, role };
}

/** Solo administradores: dinero, gastos, cotizaciones, métricas e integraciones. Devuelve el correo. */
export async function requireAdmin(): Promise<string> {
  const user = await requireUser();
  if (user.role !== "admin") redirect(`/admin?error=${encodeURIComponent("Tu acceso no incluye esa sección")}`);
  return user.email;
}
