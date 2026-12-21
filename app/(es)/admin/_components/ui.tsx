import clsx from "clsx";
import type { ReactNode } from "react";

export const inputClass =
  "w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-[var(--dorado)] focus:outline-none focus:ring-2 focus:ring-[var(--dorado)]/30";
export const buttonClass =
  "inline-flex items-center justify-center rounded-md bg-[var(--negro)] px-4 py-2 text-sm font-medium text-[var(--crema)] hover:bg-black disabled:opacity-50";
export const ghostButtonClass =
  "inline-flex items-center justify-center rounded-md border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-800 hover:border-stone-500 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-stone-300";

export function Card({ title, children, className, id }: { title?: string; children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={clsx("rounded-lg border border-stone-200 bg-white p-5 shadow-sm", className)}>
      {title && <h2 className="mb-4 text-xl text-stone-900">{title}</h2>}
      {children}
    </section>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-stone-700">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-stone-500">{hint}</span>}
    </label>
  );
}

export function Badge({ children, tone }: { children: ReactNode; tone?: string }) {
  return <span className={clsx("inline-block rounded-full px-2.5 py-0.5 text-xs font-medium", tone ?? "bg-stone-100 text-stone-800")}>{children}</span>;
}

export function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-lg border border-stone-200 bg-white p-4">
      <div className="text-xs uppercase tracking-wide text-stone-500">{label}</div>
      <div className="mt-1 text-2xl font-medium text-stone-900">{value}</div>
      {hint && <div className="mt-1 text-xs text-stone-500">{hint}</div>}
    </div>
  );
}

export function Notice({ error, aviso }: { error?: string; aviso?: string }) {
  if (!error && !aviso) return null;
  return (
    <div
      role={error ? "alert" : "status"}
      className={clsx(
        "mb-4 rounded-md border px-4 py-3 text-sm",
        error ? "border-red-300 bg-red-50 text-red-900" : "border-amber-300 bg-amber-50 text-amber-900",
      )}
    >
      {error ?? aviso}
    </div>
  );
}
