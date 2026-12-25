const MAX_SKEW_SECONDS = 300;
const MAX_BODY_BYTES = 64 * 1024;
// Gumroad gives up on a ping after 5 seconds.
const PUSH_TIMEOUT_MS = 4000;
const FCM_TOPIC = "gumroad_sales";
const FCM_SCOPE = "https://www.googleapis.com/auth/firebase.messaging";
const TOKEN_URL = "https://oauth2.googleapis.com/token";

let cachedToken = null;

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
    await sendPush(JSON.parse(env.FCM_SERVICE_ACCOUNT), ping.get("test") === "true");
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

async function sendPush(account, isTest) {
  const signal = AbortSignal.timeout(PUSH_TIMEOUT_MS);
  const res = await fetch(`https://fcm.googleapis.com/v1/projects/${account.project_id}/messages:send`, {
    method: "POST",
    signal,
    headers: { Authorization: `Bearer ${await accessToken(account, signal)}`, "Content-Type": "application/json" },
    // Nothing about the sale goes through here; the app reads it back from Gumroad's API.
    body: JSON.stringify({
      message: {
        topic: FCM_TOPIC,
        data: { type: "gumroad_sale", test: String(isTest) },
        android: { priority: "HIGH", ttl: "86400s" },
      },
    }),
  });
  if (res.status === 401) cachedToken = null;
  if (!res.ok) throw new Error(`FCM responded with HTTP ${res.status}`);
}

async function accessToken(account, signal) {
  const now = Math.floor(Date.now() / 1000);
  if (cachedToken && cachedToken.expiresAt > now + 60) return cachedToken.value;

  const claims = { iss: account.client_email, scope: FCM_SCOPE, aud: TOKEN_URL, iat: now, exp: now + 3600 };
  const unsigned = `${base64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }))}.${base64Url(JSON.stringify(claims))}`;
  const pem = account.private_key.replace(/-----[^-]+-----|\s/g, "");
  const key = await crypto.subtle.importKey(
    "pkcs8",
    Uint8Array.from(atob(pem), (char) => char.charCodeAt(0)),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(unsigned));
  const assertion = `${unsigned}.${base64Url(String.fromCharCode(...new Uint8Array(signature)))}`;

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    signal,
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
  });
  if (!res.ok) throw new Error(`Google token endpoint responded with HTTP ${res.status}`);
  const token = await res.json();
  cachedToken = { value: token.access_token, expiresAt: now + token.expires_in };
  return cachedToken.value;
}

function base64Url(text) {
  return btoa(text).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
