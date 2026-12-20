import { ingestMetaLead } from "@/lib/crm/ingest";
import { parseLeadgenEvents, verifyMetaSignature } from "@/lib/crm/meta";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Verificación de suscripción: Meta envía hub.mode, hub.verify_token y hub.challenge. */
export function GET(request: Request) {
  const url = new URL(request.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");
  const expected = process.env.META_VERIFY_TOKEN;
  if (mode === "subscribe" && expected && token === expected && challenge) {
    return new Response(challenge, { status: 200, headers: { "Content-Type": "text/plain" } });
  }
  return new Response("Forbidden", { status: 403 });
}

/** Notificaciones de leads. Solo se procesan si la firma con el app secret es válida. */
export async function POST(request: Request) {
  const secret = process.env.META_APP_SECRET;
  if (!secret) return new Response("Not configured", { status: 503 });

  const raw = await request.text();
  if (!verifyMetaSignature(raw, request.headers.get("x-hub-signature-256"), secret)) {
    return new Response("Invalid signature", { status: 401 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return new Response("Bad JSON", { status: 400 });
  }

  const results: string[] = [];
  for (const ev of parseLeadgenEvents(payload)) {
    results.push(await ingestMetaLead(ev));
  }
  // 200 aunque un lead falle: el error queda en integration_errors y un reintento de Meta no lo resolvería.
  return Response.json({ received: results.length, results });
}
