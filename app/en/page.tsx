import type { Metadata } from "next";
import { HomeView } from "@/components/views/home-view";
import { alternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Spiral Focus | Photography & video production in Cancun and the Riviera Maya",
  description: "Photography and video production in Cancun and the Riviera Maya for brands, businesses and people. Images with identity, intention and a cinematic look.",
  alternates: alternates("/", "en"),
};

export default function Page() {
  return <HomeView lang="en" />;
}
