import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { caseHref } from "@/components/case-cards";
import { CaseView } from "@/components/views/case-view";
import { findCase, publishedCases, tx } from "@/lib/cases";

export const dynamicParams = false;

export function generateStaticParams() {
  return publishedCases().map((c) => ({ slug: c.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = findCase((await params).slug);
  if (!c) return {};
  return {
    title: `${c.client} · ${tx(c.service, "es")} | Spiral Focus`,
    description: tx(c.goal, "es"),
    alternates: { canonical: caseHref("es", c.slug), languages: { es: caseHref("es", c.slug), en: caseHref("en", c.slug) } },
    robots: c.published ? undefined : { index: false, follow: false },
  };
}

export default async function CasePage({ params }: Props) {
  const c = findCase((await params).slug);
  if (!c) notFound();
  return <CaseView c={c} lang="es" />;
}
