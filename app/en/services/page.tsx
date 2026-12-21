import type { Metadata } from "next";
import { ServicesView } from "@/components/views/services-view";
import { alternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Services | Spiral Focus",
  description: "Commercial, product and food photography, reels, monthly content, events and personal sessions in Cancun and the Riviera Maya.",
  alternates: alternates("/servicios", "en"),
};

export default function Page() {
  return <ServicesView lang="en" />;
}
