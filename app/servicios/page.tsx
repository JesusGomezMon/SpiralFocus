import type { Metadata } from "next";
import { ServicesView } from "@/components/views/services-view";
import { alternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Servicios | Spiral Focus",
  description: "Fotografía comercial, de producto y gastronomía, reels, contenido mensual, eventos y sesiones personales en Cancún y Riviera Maya.",
  alternates: alternates("/servicios", "es"),
};

export default function Page() {
  return <ServicesView lang="es" />;
}
