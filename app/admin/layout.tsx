import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CRM | Spiral Focus",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="sf-admin min-h-dvh bg-stone-50 text-stone-900">{children}</div>;
}
