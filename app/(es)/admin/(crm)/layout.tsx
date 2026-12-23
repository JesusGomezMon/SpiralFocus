import Link from "next/link";
import { signOutAction } from "@/lib/crm/actions";
import { requireUser } from "@/lib/crm/session";
import { AdminNav } from "../_components/admin-nav";

const nav = [
  { href: "/admin", label: "Panel", adminOnly: false },
  { href: "/admin/agenda", label: "Agenda", adminOnly: false },
  { href: "/admin/calendario", label: "Calendario", adminOnly: false },
  { href: "/admin/leads", label: "Leads", adminOnly: false },
  { href: "/admin/proyectos", label: "Proyectos", adminOnly: false },
  { href: "/admin/gastos", label: "Gastos", adminOnly: true },
  { href: "/admin/reporte", label: "Reporte", adminOnly: true },
  { href: "/admin/integraciones", label: "Integraciones", adminOnly: true },
];

export default async function CrmLayout({ children }: { children: React.ReactNode }) {
  const { email, role } = await requireUser();
  const items = nav.filter((n) => role === "admin" || !n.adminOnly).map(({ href, label }) => ({ href, label }));
  return (
    <>
      <header className="sticky top-0 z-40 bg-[var(--negro)] text-[var(--crema)] shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 pt-3 lg:pb-3">
          <Link href="/admin" className="shrink-0 text-lg font-semibold tracking-wide">
            Spiral Focus <span className="text-[var(--dorado)]">CRM</span>
          </Link>
          <div className="hidden flex-1 lg:block">
            <AdminNav items={items} />
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <Link href="/admin/agenda" className="rounded-md border border-white/25 px-3 py-1.5 text-sm font-medium hover:border-[var(--dorado)]" title="Agendar sesión">
              <span aria-hidden>📅</span>
              <span className="hidden sm:inline"> Agendar</span>
            </Link>
            <Link href="/admin/leads/nuevo" className="rounded-md bg-[var(--dorado)] px-3 py-1.5 text-sm font-medium text-[var(--negro)]">
              + Lead
            </Link>
            <form autoComplete="off" action={signOutAction} className="flex items-center gap-2 text-xs text-stone-400">
              <span className="hidden xl:inline">
                {email}
                {role === "staff" ? " · colaborador" : ""}
              </span>
              <button className="px-1 py-1.5 underline hover:text-[var(--crema)]">Salir</button>
            </form>
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-4 pb-1 lg:hidden">
          <AdminNav items={items} />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-3 py-5 sm:px-4 sm:py-6">{children}</main>
    </>
  );
}
