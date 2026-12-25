import sendPush from "./push.js";

const MAX_BODY_BYTES = 256 * 1024;
const FCM_TOPIC = "coffee_events";
const KEY_PREFIX = "coffee:";
// KV allows 1024 bytes of metadata, which lets one list call return every event.
const MAX_METADATA_BYTES = 1000;
const PAYMENTS = ["donation", "extra_purchase", "commission_order", "wishlist_payment"];
const SUBSCRIPTIONS = ["membership", "recurring_donation"];

const encoder = new TextEncoder();

export async function handleCoffeeWebhook(request, env) {
  if (request.method !== "POST") return new Response(null, { status: 405, headers: { Allow: "POST" } });
  if (!env.BMC_WEBHOOK_SECRET) {
    console.error("BMC_WEBHOOK_SECRET is not set in Worker secrets.");
    return new Response(null, { status: 503 });
  }

  if (Number(request.headers.get("Content-Length") ?? 0) > MAX_BODY_BYTES) return new Response(null, { status: 413 });
  const body = new Uint8Array(await request.arrayBuffer());
  if (body.byteLength > MAX_BODY_BYTES) return new Response(null, { status: 413 });
  if (!(await isSigned(request.headers.get("x-signature-sha256"), body, env.BMC_WEBHOOK_SECRET))) {
    return new Response(null, { status: 400 });
  }

  let event;
  try {
    event = JSON.parse(new TextDecoder().decode(body));
  } catch {
    return new Response(null, { status: 400 });
  }

  const isTest = event.live_mode === false;
  if (!isTest) {
    const record = toRecord(event);
    if (!record) return new Response(null, { status: 200 });
    // A failure here answers with an error, so Buy Me a Coffee sends the event again.
    if (!(await store(env, record))) return new Response(null, { status: 200 });
  }

  try {
    await sendPush(env, FCM_TOPIC, { type: "coffee_event", test: String(isTest) });
  } catch (err) {
    // The event is saved, and the app checks for new ones by itself too.
    console.error("Error announcing Buy Me a Coffee event:", err.message);
  }
  return new Response(null, { status: 200 });
}

export async function handleCoffeeEvents(request, env) {
  if (request.method !== "GET") return new Response(null, { status: 405, headers: { Allow: "GET" } });
  if (!env.COFFEE_APP_KEY) {
    console.error("COFFEE_APP_KEY is not set in Worker secrets.");
    return new Response(null, { status: 503 });
  }
  const key = (request.headers.get("Authorization") ?? "").replace(/^Bearer /, "");
  if (!(await isSameText(key, env.COFFEE_APP_KEY))) return new Response(null, { status: 401 });

  const cursor = new URL(request.url).searchParams.get("cursor") ?? undefined;
  const page = await env.DATA.list({ prefix: KEY_PREFIX, cursor });
  return Response.json(
    { events: page.keys.map((entry) => entry.metadata).filter(Boolean), cursor: page.list_complete ? null : page.cursor },
    { headers: { "Cache-Control": "no-store" } },
  );
}

function toRecord({ type, created, data }) {
  const family = String(type).split(".")[0];
  const isPayment = PAYMENTS.includes(family);
  if ((!isPayment && !SUBSCRIPTIONS.includes(family)) || data?.id == null) return null;

  const isTrue = (value) => value === true || value === "true";
  let status;
  if (isPayment) {
    status = isTrue(data.refunded) || data.status === "refunded" ? "refunded" : "succeeded";
  } else if (isTrue(data.canceled) || data.status === "canceled") {
    status = "canceled";
  } else {
    status = isTrue(data.paused) || data.status === "paused" ? "paused" : "active";
  }

  // The supporter's email is left out on purpose.
  return fit({
    id: `${family}:${data.id}`,
    kind: family,
    status,
    amountCents: Math.round(Number(data.amount ?? 0) * 100),
    currency: data.currency ?? "USD",
    at: Number((isPayment ? data.created_at : data.started_at) ?? created),
    updated: Number(created),
    interval: isPayment ? undefined : data.duration_type,
    coffees: family === "donation" ? data.coffee_count : undefined,
    name: data.supporter_name || undefined,
    title: titleOf(data) || undefined,
    txn: (isPayment ? data.transaction_id : data.psp_id) || undefined,
    note: data.support_note || undefined,
  });
}

function titleOf(data) {
  const items = (data.extras ?? []).map((extra) => extra.title).filter(Boolean);
  return items.join(", ") || data.commission?.name || data.wishlist?.title || data.membership_level_name;
}

function fit(record) {
  const fitted = { ...record, name: cut(record.name, 80), title: cut(record.title, 120), note: cut(record.note, 600) };
  while (fitted.note && encoder.encode(JSON.stringify(fitted)).length > MAX_METADATA_BYTES) {
    fitted.note = cut(fitted.note, Math.floor([...fitted.note].length * 0.8)) || undefined;
  }
  if (encoder.encode(JSON.stringify(fitted)).length > MAX_METADATA_BYTES) fitted.title = cut(fitted.title, 40);
  return fitted;
}

// By character, so an emoji is never split.
function cut(text, length) {
  return text == null ? undefined : [...String(text)].slice(0, length).join("");
}

// Returns false for an older version of an event that was already saved, since deliveries can be retried out of order.
async function store(env, record) {
  // Listed newest first
  const key = `${KEY_PREFIX}${String(9999999999 - record.at).padStart(10, "0")}:${record.id}`;
  const { metadata } = await env.DATA.getWithMetadata(key);
  if (metadata && metadata.updated > record.updated) return false;
  await env.DATA.put(key, "", { metadata: record });
  return true;
}

async function isSigned(header, body, secret) {
  const hex = (header ?? "").trim().toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(hex)) return false;
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  return crypto.subtle.verify("HMAC", key, Uint8Array.from(hex.match(/../g), (byte) => parseInt(byte, 16)), body);
}

// Compares digests, so the time taken says nothing about the key.
async function isSameText(a, b) {
  const [left, right] = await Promise.all([a, b].map((text) => crypto.subtle.digest("SHA-256", encoder.encode(text))));
  const [x, y] = [new Uint8Array(left), new Uint8Array(right)];
  return x.reduce((difference, byte, index) => difference | (byte ^ y[index]), 0) === 0;
}
