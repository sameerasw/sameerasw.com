// Gumroad gives up on a ping after 5 seconds.
const PUSH_TIMEOUT_MS = 4000;
const FCM_SCOPE = "https://www.googleapis.com/auth/firebase.messaging";
const TOKEN_URL = "https://oauth2.googleapis.com/token";

let cachedToken = null;

// Anyone with the app can listen to a topic, so messages must not carry anything private.
export default async function sendPush(env, topic, data) {
  const account = JSON.parse(env.FCM_SERVICE_ACCOUNT);
  const signal = AbortSignal.timeout(PUSH_TIMEOUT_MS);
  const res = await fetch(`https://fcm.googleapis.com/v1/projects/${account.project_id}/messages:send`, {
    method: "POST",
    signal,
    headers: { Authorization: `Bearer ${await accessToken(account, signal)}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      message: {
        topic,
        data,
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
