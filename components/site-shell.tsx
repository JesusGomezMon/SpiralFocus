"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Signature } from "@/components/brand-art";
import { LogoMark } from "@/components/logo";
import { EMAIL, INSTAGRAM, waLink } from "@/lib/brand";
import { langFromPath, route, switchPath, ui, type Lang } from "@/lib/i18n";

const NAV = [
  { es: "/", key: "home" },
  { es: "/portafolio", key: "portfolio" },
  { es: "/servicios", key: "services" },
  { es: "/sobre-mi", key: "about" },
  { es: "/contacto", key: "contact" },
] as const;

function navFor(lang: Lang) {
  return NAV.map((n) => ({ href: route(lang, n.es), label: ui[lang].nav[n.key] }));
}

/** Idioma de la página actual, según la URL (/en/... = inglés). */
function useLang() {
  const pathname = usePathname() || "/";
  return { pathname, lang: langFromPath(pathname) };
}

function LangSwitch({ pathname, lang, className = "" }: { pathname: string; lang: Lang; className?: string }) {
  const t = ui[lang];
  return (
    <Link
      aria-label={t.switchLabel}
      className={`sf-label rounded-full border-2 border-[var(--violeta)] px-3 py-1.5 text-[var(--violeta)] transition-colors hover:bg-[var(--violeta)] hover:text-[var(--crema)] ${className}`}
      href={switchPath(pathname)}
      hrefLang={lang === "es" ? "en" : "es"}
      lang={lang === "es" ? "en" : "es"}
      title={t.switchLabel}
    >
      {t.switchShort}
    </Link>
  );
}


export function SiteHeader() {
  const { pathname, lang } = useLang();
  const t = ui[lang];
  const nav = navFor(lang);
  const home = route(lang, "/");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-colors ${
        scrolled || open ? "border-b-2 border-[var(--line)] bg-[color-mix(in_srgb,var(--crema)_94%,transparent)] backdrop-blur-md" : "bg-[var(--crema)]"
      }`}
    >
      <div className="sf-wrap flex items-center justify-between gap-4 py-3">
        <Link aria-label={t.homeLabel} className="sf-logo-lockup" href={home}>
          <LogoMark className="sf-logo-mark" priority />
          <span className="sf-logo-text">
            Spiral <em>Focus</em>
          </span>
        </Link>
        <nav aria-label={t.mainNav} className="hidden items-center gap-7 lg:flex">
          {nav.map((item) => {
            const active = item.href === home ? pathname === home : pathname.startsWith(item.href);
            return (
              <Link
                aria-current={active ? "page" : undefined}
                className={`sf-label transition-colors hover:text-[var(--naranja)] ${active ? "text-[var(--naranja)]" : "text-[var(--violeta)]"}`}
                href={item.href}
                key={item.href}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          <LangSwitch className="max-lg:hidden" lang={lang} pathname={pathname} />
          <Link className="sf-cta !py-3 max-sm:!hidden" href={t.quoteHref}>
            {t.quote}
          </Link>
          <button
            aria-expanded={open}
            aria-label={open ? t.closeMenu : t.openMenu}
            className="flex h-11 w-11 items-center justify-center text-[var(--violeta)] lg:hidden"
            onClick={() => setOpen((v) => !v)}
            type="button"
          >
            <svg aria-hidden fill="none" height="26" stroke="currentColor" strokeLinecap="round" strokeWidth="2.2" viewBox="0 0 24 24" width="26">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h10" />}
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <nav aria-label={t.mainNav} className="sf-wrap pb-6 lg:hidden">
          {nav.map((item) => (
            <Link className="sf-display block border-t-2 border-[var(--line)] py-3 text-3xl text-[var(--violeta)]" href={item.href} key={item.href} onClick={() => setOpen(false)}>
              {item.label}
            </Link>
          ))}
          <Link className="sf-cta mt-5 w-full" href={t.quoteHref} onClick={() => setOpen(false)}>
            {t.quote}
          </Link>
          <div className="mt-4 flex justify-center">
            <LangSwitch lang={lang} pathname={pathname} />
          </div>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  const { lang } = useLang();
  const t = ui[lang];
  const nav = navFor(lang);
  return (
    <footer className="sf-section-dark !bg-[var(--violeta-hondo)]">
      <div className="sf-wrap grid gap-12 py-16 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <div className="sf-logo-lockup">
            <LogoMark className="sf-logo-mark" />
            <span className="sf-logo-text text-[var(--crema)]">
              Spiral <em>Focus</em>
            </span>
          </div>
          <p className="mt-5 max-w-sm text-sm text-[var(--lila)]">
            {t.footerPitch}
          </p>
        </div>
        <div>
          <p className="sf-eyebrow">{t.explore}</p>
          <ul className="mt-4 space-y-2 text-sm font-medium">
            {nav.slice(1).map((item) => (
              <li key={item.href}>
                <Link className="hover:text-[var(--amarillo)]" href={item.href}>
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link className="hover:text-[var(--amarillo)]" href={t.quoteHref}>
                {t.quote}
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="sf-eyebrow">{t.nav.contact}</p>
          <ul className="mt-4 space-y-2 text-sm font-medium">
            <li>
              <a className="hover:text-[var(--amarillo)]" href={waLink(t.waGeneral)} rel="noreferrer" target="_blank">
                WhatsApp
              </a>
            </li>
            <li>
              <a className="break-all hover:text-[var(--amarillo)]" href={`mailto:${EMAIL}`}>
                {EMAIL}
              </a>
            </li>
            <li>
              <a className="hover:text-[var(--amarillo)]" href={`https://instagram.com/${INSTAGRAM}`} rel="noreferrer" target="_blank">
                Instagram
              </a>
            </li>
            <li className="text-[var(--lila)]">{t.location}</li>
          </ul>
        </div>
      </div>
      <Signature className="pb-10 text-[var(--crema)]" motto={t.motto} />
      <div className="sf-wrap flex flex-wrap justify-between gap-4 border-t border-[var(--line-dark)] py-6 text-xs text-[var(--lila)]">
        <p>© 2026 Spiral Focus</p>
        <Link className="hover:text-[var(--amarillo)]" href="/aviso-de-privacidad">
          {t.privacy}
        </Link>
      </div>
    </footer>
  );
}

export function WhatsAppFab({ message }: { message?: string }) {
  const { lang } = useLang();
  const t = ui[lang];
  return (
    <a aria-label={t.waFab} className="sf-fab" href={waLink(message ?? t.waGeneral)} rel="noreferrer" target="_blank">
      <svg aria-hidden fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.870 9.870 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.885-9.885 9.885m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
      </svg>
    </a>
  );
}
