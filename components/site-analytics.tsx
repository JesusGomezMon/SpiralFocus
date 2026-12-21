"use client";

import { Analytics } from "@vercel/analytics/next";

/**
 * Visitas del sitio público (sin cookies). El CRM no se mide.
 * Las solicitudes de cotización se cuentan como visitas a /cotiza/gracias.
 */
export function SiteAnalytics() {
  return <Analytics beforeSend={(e) => (new URL(e.url).pathname.startsWith("/admin") ? null : e)} />;
}
