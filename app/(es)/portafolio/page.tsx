import type { Metadata } from "next";
import { PortfolioView } from "@/components/views/portfolio-view";
import { alternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Portafolio | Spiral Focus",
  description: "Fotografía gastronómica, de producto, espacios, eventos, retrato y parejas en Cancún y Riviera Maya.",
  alternates: alternates("/portafolio", "es"),
};

export default function Page() {
  return <PortfolioView lang="es" />;
}
