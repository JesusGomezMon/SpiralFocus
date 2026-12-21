"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Menú del CRM: en celular es una tira que se desliza de lado; marca la sección activa. */
export function AdminNav({ items }: { items: { href: string; label: string }[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="CRM" className="sf-scroll-x -mx-1 flex gap-1 overflow-x-auto">
      {items.map((n) => {
        const active = n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href);
        return (
          <Link
            aria-current={active ? "page" : undefined}
            className={`shrink-0 rounded-md px-3 py-2 text-sm whitespace-nowrap transition-colors ${
              active ? "bg-white/10 font-medium text-[var(--dorado)]" : "text-stone-300 hover:text-[var(--crema)]"
            }`}
            href={n.href}
            key={n.href}
          >
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}
