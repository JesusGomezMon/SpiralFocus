import { redirect } from "next/navigation";
import { auth, devLoginEnabled, devStaffLoginEnabled, isAllowedEmail } from "@/auth";
import { signInDev, signInDevStaff, signInWithGoogle } from "@/lib/crm/actions";
import { buttonClass, ghostButtonClass } from "../_components/ui";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const session = await auth();
  if (isAllowedEmail(session?.user?.email)) redirect("/admin");
  const { error } = await searchParams;

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6">
      <h1 className="text-4xl">Spiral Focus</h1>
      <p className="mt-2 text-sm text-stone-600">Acceso privado al CRM.</p>
      {error && (
        <p role="alert" className="mt-4 rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-900">
          {error === "AccessDenied" ? "Este correo no tiene acceso." : "No se pudo iniciar sesión."}
        </p>
      )}
      <form action={signInWithGoogle} className="mt-6">
        <button className={`${buttonClass} w-full`}>Entrar con Google</button>
      </form>
      {devLoginEnabled && (
        <form action={signInDev} className="mt-3">
          <button className={`${ghostButtonClass} w-full`}>Entrar (solo desarrollo local)</button>
        </form>
      )}
      {devStaffLoginEnabled && (
        <form action={signInDevStaff} className="mt-3">
          <button className={`${ghostButtonClass} w-full`}>Entrar como colaborador (solo desarrollo local)</button>
        </form>
      )}
    </main>
  );
}
