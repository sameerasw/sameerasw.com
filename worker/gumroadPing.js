import sendPush from "./push.js";

const MAX_SKEW_SECONDS = 300;
const MAX_BODY_BYTES = 64 * 1024;
const FCM_TOPIC = "gumroad_sales";

export default async function handleGumroadPing(request, env) {
  if (request.method !== "POST") return new Response(null, { status: 405, headers: { Allow: "POST" } });
  if (!env.GUMROAD_PING_SECRET || !env.FCM_SERVICE_ACCOUNT) {
    console.error("GUMROAD_PING_SECRET or FCM_SERVICE_ACCOUNT is not set in Worker secrets.");
    return new Response(null, { status: 503 });
  }

  if (Number(request.headers.get("Content-Length") ?? 0) > MAX_BODY_BYTES) return new Response(null, { status: 413 });
  const body = new Uint8Array(await request.arrayBuffer());
  if (body.byteLength > MAX_BODY_BYTES) return new Response(null, { status: 413 });
  if (!(await isSigned(request.headers.get("X-Gumroad-Signature"), body, env.GUMROAD_PING_SECRET))) {
    return new Response(null, { status: 400 });
  }

  const ping = new URLSearchParams(new TextDecoder().decode(body));
  if ((ping.get("resource_name") ?? "sale") !== "sale") return new Response(null, { status: 204 });

  try {
    // Nothing about the sale goes through here; the app reads it back from Gumroad's API.
    await sendPush(env, FCM_TOPIC, { type: "gumroad_sale", test: String(ping.get("test") === "true") });
    return new Response(null, { status: 204 });
  } catch (err) {
    console.error("Error forwarding Gumroad ping:", err.message);
    // Gumroad retries a 503.
    return new Response(null, { status: 503 });
  }
}

async function isSigned(header, body, secret) {
  const { t, v1 } = Object.fromEntries((header ?? "").split(",").map((part) => part.trim().split("=", 2)));
  if (!/^\d+$/.test(t ?? "") || !/^[0-9a-f]{64}$/.test(v1 ?? "")) return false;
  if (Math.abs(Date.now() / 1000 - Number(t)) > MAX_SKEW_SECONDS) return false;

  const encoder = new TextEncoder();
  const prefix = encoder.encode(`${t}.`);
  const signed = new Uint8Array(prefix.length + body.length);
  signed.set(prefix);
  signed.set(body, prefix.length);
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  const signature = Uint8Array.from(v1.match(/../g), (byte) => parseInt(byte, 16));
  return crypto.subtle.verify("HMAC", key, signature, signed);
}
