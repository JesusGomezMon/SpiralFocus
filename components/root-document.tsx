import { Anton, Figtree } from "next/font/google";
import RevealController from "@/components/reveal-controller";
import { SiteAnalytics } from "@/components/site-analytics";
import type { Lang } from "@/lib/i18n";

const display = Anton({
  subsets: ["latin"],
  variable: "--font-display",
  weight: "400",
});

const body = Figtree({
  subsets: ["latin"],
  variable: "--font-body",
  // Sin «weight»: Figtree es variable y llega en un solo archivo en vez de cuatro.
});

/**
 * Documento HTML del sitio. Hay dos layouts raíz (español en app/(es) e inglés en app/en)
 * para que el servidor mande <html lang> correcto desde el primer byte.
 */
export function RootDocument({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    <html className={`${display.variable} ${body.variable}`} lang={lang} suppressHydrationWarning>
      <body>
        {children}
        <RevealController />
        <SiteAnalytics />
      </body>
    </html>
  );
}
