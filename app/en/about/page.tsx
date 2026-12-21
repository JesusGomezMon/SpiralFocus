import type { Metadata } from "next";
import { AboutView } from "@/components/views/about-view";
import { alternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "About | Spiral Focus",
  description: "Jesús Gómez, the photographer and visual creator behind Spiral Focus, in Cancun and the Riviera Maya.",
  alternates: alternates("/sobre-mi", "en"),
};

export default function Page() {
  return <AboutView lang="en" />;
}
