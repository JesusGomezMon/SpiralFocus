import type { Metadata } from "next";
import { ContactView } from "@/components/views/contact-view";
import { alternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Contacto | Spiral Focus",
  description: "Escríbeme por WhatsApp o pide una cotización para tu proyecto de foto o video en Cancún y Riviera Maya.",
  alternates: alternates("/contacto", "es"),
};

export default function Page() {
  return <ContactView lang="es" />;
}
