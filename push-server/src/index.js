// Daylight reminder server (Cloudflare Worker).
// Stores only: push subscription (endpoint + 2 keys), chosen time of day, time zone, last sent date.
// Never stores habit names, tasks, notes or moods.
import { sendPush } from "./webpush.js";

// Time-of-day buckets. Each maps to one local hour.
const SLOT_HOUR = { morning: 8, noon: 13, night: 20 };
// Generic, positive, public text. Never includes personal details.
const MESSAGE = {
  morning: "A gentle start for your little rituals.",
  noon: "A small pause for your little rituals.",
  night: "A calm moment to close your day kindly.",
};
// Only real browser push services are accepted as endpoints.
const PUSH_HOSTS = /(^|\.)(push\.apple\.com|googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/;

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = (env.ALLOWED_ORIGIN || "").split(",").map((s) => s.trim()).filter(Boolean);
  return {
    "Access-Control-Allow-Origin": allowed.includes(origin) ? origin : allowed[0] || "null",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin",
  };
}

const json = (data, headers, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...headers, "Content-Type": "application/json" } });

// Storage key is a hash of the endpoint, so the raw endpoint is not used as a key.
async function keyFor(endpoint) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(endpoint));
  return "s:" + [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function validEndpoint(endpoint) {
  try {
    const u = new URL(endpoint);
    return u.protocol === "https:" && PUSH_HOSTS.test(u.hostname);
  } catch {
    return false;
  }
}

function validTz(tz) {
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
    return typeof tz === "string" && tz.length < 64;
  } catch {
    return false;
  }
}

function localParts(date, tz) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (t) => parts.find((p) => p.type === t)?.value;
  return { date: `${get("year")}-${get("month")}-${get("day")}`, hour: Number(get("hour")) };
}

async function subscribe(body, env, headers) {
  const { subscription, slot, tz } = body || {};
  if (!SLOT_HOUR[slot] || !validTz(tz)) return json({ error: "bad input" }, headers, 400);
  if (!subscription || !validEndpoint(subscription.endpoint)) return json({ error: "bad endpoint" }, headers, 400);
  const keys = subscription.keys || {};
  if (typeof keys.p256dh !== "string" || typeof keys.auth !== "string") return json({ error: "bad keys" }, headers, 400);
  const key = await keyFor(subscription.endpoint);
  const old = await env.SUBS.get(key, "json");
  const record = {
    endpoint: subscription.endpoint,
    p256dh: keys.p256dh,
    auth: keys.auth,
    slot,
    tz,
    // Keep the last-sent date so re-subscribing never sends a second reminder today.
    lastSent: old?.lastSent || "",
  };
  await env.SUBS.put(key, JSON.stringify(record));
  return json({ ok: true }, headers);
}

async function updateSlot(body, env, headers) {
  const { endpoint, slot, tz } = body || {};
  if (!SLOT_HOUR[slot] || !validEndpoint(endpoint)) return json({ error: "bad input" }, headers, 400);
  const key = await keyFor(endpoint);
  const rec = await env.SUBS.get(key, "json");
  if (!rec) return json({ error: "not subscribed" }, headers, 404);
  rec.slot = slot;
  if (validTz(tz)) rec.tz = tz;
  await env.SUBS.put(key, JSON.stringify(rec));
  return json({ ok: true }, headers);
}

async function unsubscribe(body, env, headers) {
  const { endpoint } = body || {};
  if (!validEndpoint(endpoint)) return json({ error: "bad endpoint" }, headers, 400);
  await env.SUBS.delete(await keyFor(endpoint));
  return json({ ok: true }, headers);
}

// Runs every 15 minutes. Sends at most one reminder per device per day, at its chosen hour.
export async function runReminders(env, now = new Date()) {
  const vapid = {
    publicKey: env.VAPID_PUBLIC_KEY,
    privateJwk: JSON.parse(env.VAPID_PRIVATE_JWK),
    subject: env.VAPID_SUBJECT,
  };
  let cursor;
  do {
    const page = await env.SUBS.list({ prefix: "s:", cursor });
    for (const k of page.keys) {
      const rec = await env.SUBS.get(k.name, "json");
      if (!rec) continue;
      const local = localParts(now, rec.tz);
      if (local.hour !== SLOT_HOUR[rec.slot] || rec.lastSent === local.date) continue;
      const status = await sendPush(rec, { title: "Daylight", body: MESSAGE[rec.slot] }, vapid);
      if (status === 404 || status === 410) {
        await env.SUBS.delete(k.name); // permission revoked or app removed
      } else if (status >= 200 && status < 300) {
        rec.lastSent = local.date;
        await env.SUBS.put(k.name, JSON.stringify(rec));
      }
      // Other statuses are retried on the next run; no endpoint is logged.
    }
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
}

export default {
  async fetch(request, env) {
    const headers = corsHeaders(request, env);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    const { pathname } = new URL(request.url);
    if (request.method === "GET" && pathname === "/api/health") return json({ ok: true }, headers);
    if (request.method !== "POST") return json({ error: "not found" }, headers, 404);
    let body = null;
    try {
      body = await request.json();
    } catch {
      return json({ error: "bad json" }, headers, 400);
    }
    if (pathname === "/api/subscribe") return subscribe(body, env, headers);
    if (pathname === "/api/slot") return updateSlot(body, env, headers);
    if (pathname === "/api/unsubscribe") return unsubscribe(body, env, headers);
    return json({ error: "not found" }, headers, 404);
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(runReminders(env, new Date(event.scheduledTime)));
  },
};
