import type { Metadata } from "next";
import { HtmlLang } from "@/components/html-lang";

export const metadata: Metadata = {
  openGraph: { locale: "en_US" },
};

/** Todo lo que cuelga de /en está en inglés: el atributo lang también va en el contenedor. */
export default function EnLayout({ children }: { children: React.ReactNode }) {
  return (
    <div lang="en">
      <HtmlLang lang="en" />
      {children}
    </div>
  );
}
