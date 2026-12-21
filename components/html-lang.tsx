"use client";

import { useEffect } from "react";

/** Ajusta <html lang> en las páginas en inglés (el layout raíz es compartido y dice «es»). */
export function HtmlLang({ lang }: { lang: string }) {
  useEffect(() => {
    const prev = document.documentElement.lang;
    document.documentElement.lang = lang;
    return () => {
      document.documentElement.lang = prev;
    };
  }, [lang]);
  return null;
}
