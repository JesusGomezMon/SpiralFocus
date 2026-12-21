import type { Metadata } from "next";
import { HomeView } from "@/components/views/home-view";
import { alternates } from "@/lib/i18n";

export const metadata: Metadata = {
  alternates: alternates("/", "es"),
};

export default function Page() {
  return <HomeView lang="es" />;
}
