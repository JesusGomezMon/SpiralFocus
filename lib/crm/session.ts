import "server-only";
import { redirect } from "next/navigation";
import { auth, isAllowedEmail } from "@/auth";

/** Capa de acceso: toda página y acción del CRM la llama antes de leer o escribir datos. */
export async function requireAdmin(): Promise<string> {
  const session = await auth();
  const email = session?.user?.email;
  if (!isAllowedEmail(email)) redirect("/admin/login");
  return email!;
}
