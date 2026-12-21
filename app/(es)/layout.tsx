import type { Metadata } from "next";
import { RootDocument } from "@/components/root-document";
import "../globals.css";

export const metadata: Metadata = {
  title: "Spiral Focus | Fotografía y producción audiovisual en Cancún y Riviera Maya",
  description:
    "Fotografía y producción audiovisual en Cancún y Riviera Maya para marcas, negocios y personas. Imágenes con identidad, intención y una estética cinematográfica.",
  metadataBase: new URL("https://spiralfocus.mx"),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <RootDocument lang="es">{children}</RootDocument>;
}
