import type { Metadata } from "next";
import { Anton, Figtree } from "next/font/google";
import RevealController from "@/components/reveal-controller";
import { SiteAnalytics } from "@/components/site-analytics";
import "./globals.css";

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

export const metadata: Metadata = {
  title: "Spiral Focus | Fotografía y producción audiovisual en Cancún y Riviera Maya",
  description:
    "Fotografía y producción audiovisual en Cancún y Riviera Maya para marcas, negocios y personas. Imágenes con identidad, intención y una estética cinematográfica.",
  metadataBase: new URL("https://spiralfocus.mx"),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html className={`${display.variable} ${body.variable}`} lang="es" suppressHydrationWarning>
      <body>
        {children}
        <RevealController />
        <SiteAnalytics />
      </body>
    </html>
  );
}
