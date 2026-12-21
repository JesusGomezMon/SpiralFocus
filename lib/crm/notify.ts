import "server-only";

/**
 * Aviso interno por correo vía Resend (opcional). Sin RESEND_API_KEY no envía nada y no falla.
 * Los avisos llevan solo lo mínimo (nombre, servicio, enlace), nunca teléfono ni correo del lead.
 */
export async function notifyInternal(subject: string, text: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL;
  const from = process.env.RESEND_FROM;
  if (!key || !to || !from) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: to.split(",").map((s) => s.trim()), subject, text }),
      signal: AbortSignal.timeout(8000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function adminUrl(path: string): string {
  const base = process.env.ADMIN_HOST ? `https://${process.env.ADMIN_HOST.trim()}` : (process.env.APP_URL ?? "https://spiralfocus.mx");
  return `${base.replace(/\/$/, "")}${path}`;
}
