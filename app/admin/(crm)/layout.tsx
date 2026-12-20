import Link from "next/link";
import { signOutAction } from "@/lib/crm/actions";
import { requireUser } from "@/lib/crm/session";

const nav = [
  { href: "/admin", label: "Panel", adminOnly: false },
  { href: "/admin/leads", label: "Leads", adminOnly: false },
  { href: "/admin/proyectos", label: "Proyectos", adminOnly: false },
  { href: "/admin/gastos", label: "Gastos", adminOnly: true },
  { href: "/admin/reporte", label: "Reporte", adminOnly: true },
  { href: "/admin/integraciones", label: "Integraciones", adminOnly: true },
];

export default async function CrmLayout({ children }: { children: React.ReactNode }) {
  const { email, role } = await requireUser();
  return (
    <>
      <header className="border-b border-stone-200 bg-[var(--negro)] text-[var(--crema)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Link href="/admin" className="text-xl" style={{ fontFamily: "var(--font-display)" }}>
            Spiral Focus <span className="text-[var(--dorado)]">CRM</span>
          </Link>
          <nav className="flex gap-4 text-sm">
            {nav.filter((n) => role === "admin" || !n.adminOnly).map((n) => (
              <Link key={n.href} href={n.href} className="hover:text-[var(--dorado)]">
                {n.label}
              </Link>
            ))}
          </nav>
          <Link
            href="/admin/leads/nuevo"
            className="ml-auto rounded-md bg-[var(--dorado)] px-3 py-1.5 text-sm font-medium text-[var(--negro)]"
          >
            + Nuevo lead
          </Link>
          <form action={signOutAction} className="flex items-center gap-2 text-xs text-stone-400">
            <span className="hidden sm:inline">
              {email}
              {role === "staff" ? " · colaborador" : ""}
            </span>
            <button className="underline hover:text-[var(--crema)]">Salir</button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </>
  );
}
