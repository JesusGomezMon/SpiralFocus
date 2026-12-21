import type { Metadata } from "next";
import Link from "next/link";
import { RootDocument } from "@/components/root-document";
import { SiteFooter, SiteHeader } from "@/components/site-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: "Página no encontrada | Spiral Focus",
  robots: { index: false },
};

/** 404 para direcciones que no existen (con dos layouts raíz no hay uno solo del que colgarlo). */
export default function GlobalNotFound() {
  return (
    <RootDocument lang="es">
      <div className="sf-shell">
        <SiteHeader />
        <main className="sf-section">
          <div className="sf-wrap max-w-2xl text-center">
            <p className="sf-eyebrow">404</p>
            <h1 className="mt-4 text-[clamp(2.4rem,6vw,4rem)]">Esta página no existe.</h1>
            <p className="mt-4 text-[var(--muted)]">Puede que el enlace esté mal escrito o que la página se haya movido.</p>
            <p className="mt-1 text-[var(--muted)]" lang="en">
              This page doesn&apos;t exist.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link className="sf-cta" href="/">
                Ir al inicio
              </Link>
              <Link className="sf-cta !bg-transparent !text-[var(--violeta)] ring-2 ring-[var(--violeta)]" href="/en">
                English site
              </Link>
            </div>
          </div>
        </main>
        <SiteFooter />
      </div>
    </RootDocument>
  );
}
