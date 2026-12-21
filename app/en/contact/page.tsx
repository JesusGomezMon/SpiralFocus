import type { Metadata } from "next";
import { ContactView } from "@/components/views/contact-view";
import { alternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Contact | Spiral Focus",
  description: "Message me on WhatsApp or leave your details to get a quote for your photo or video project in Cancun and the Riviera Maya.",
  alternates: alternates("/contacto", "en"),
};

export default function Page() {
  return <ContactView lang="en" />;
}
