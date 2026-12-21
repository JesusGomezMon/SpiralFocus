import type { Metadata } from "next";
import { AboutView } from "@/components/views/about-view";
import { alternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Sobre mí | Spiral Focus",
  description: "Jesús Gómez, fotógrafo y creador audiovisual detrás de Spiral Focus, en Cancún y Riviera Maya.",
  alternates: alternates("/sobre-mi", "es"),
};

export default function Page() {
  return <AboutView lang="es" />;
}
