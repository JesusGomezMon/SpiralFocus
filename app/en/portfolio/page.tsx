import type { Metadata } from "next";
import { PortfolioView } from "@/components/views/portfolio-view";
import { alternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Portfolio | Spiral Focus",
  description: "Food, product, hospitality, event, portrait and couples photography in Cancun and the Riviera Maya.",
  alternates: alternates("/portafolio", "en"),
};

export default function Page() {
  return <PortfolioView lang="en" />;
}
