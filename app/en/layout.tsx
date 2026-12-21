import type { Metadata } from "next";
import { RootDocument } from "@/components/root-document";
import "../globals.css";

export const metadata: Metadata = {
  title: "Spiral Focus | Photography and video production in Cancun and the Riviera Maya",
  description:
    "Photography and video production in Cancun and the Riviera Maya for brands, businesses and people. Images with identity, intention and a cinematic look.",
  metadataBase: new URL("https://spiralfocus.mx"),
  openGraph: { locale: "en_US" },
};

/** Layout raíz en inglés: el servidor ya manda <html lang="en">. */
export default function EnLayout({ children }: { children: React.ReactNode }) {
  return <RootDocument lang="en">{children}</RootDocument>;
}
