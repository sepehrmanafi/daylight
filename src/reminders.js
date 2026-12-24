// Phone reminders: Web Push through a service worker. Works with the app closed.
// Only the subscription and the time of day reach the server. See push-server/README.md.
import { PUSH_API, VAPID_PUBLIC_KEY } from "./reminderConfig.js";

export const DEFAULT_SLOT = "morning";

export function isIosBrowser() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  const ios =
    /iPhone|iPad|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  return ios && !isInstalled();
}

// True when opened from the Home Screen (or any installed app window).
export function isInstalled() {
  if (typeof window === "undefined") return false;
  return (
    navigator.standalone === true ||
    (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches)
  );
}

export function pushSupported() {
  return (
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window &&
    !import.meta.env.DEV
  );
}

export function pushConfigured() {
  return Boolean(PUSH_API && VAPID_PUBLIC_KEY);
}

function base64UrlToBytes(value) {
  const pad = "=".repeat((4 - (value.length % 4)) % 4);
  const bin = atob(value.replace(/-/g, "+").replace(/_/g, "/") + pad);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

const timeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

async function post(path, body) {
  const res = await fetch(PUSH_API + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return res;
}

async function currentSubscription() {
  const reg = await navigator.serviceWorker.ready;
  return reg.pushManager.getSubscription();
}

// Reads the real state: does this device hold a live subscription?
export async function reminderState() {
  if (isIosBrowser()) return { phase: "ios" };
  if (!pushSupported()) return { phase: "unsupported" };
  if (!pushConfigured()) return { phase: "notset" };
  if (Notification.permission === "denied") return { phase: "denied" };
  const sub = await currentSubscription();
  return { phase: sub ? "on" : "off" };
}

// Must run from a tap: asks for permission, subscribes, and registers with the server.
export async function turnOnReminders(slot = DEFAULT_SLOT) {
  if (!pushSupported()) throw new Error("unsupported");
  if (!pushConfigured()) throw new Error("notset");
  if (Notification.permission === "denied") throw new Error("denied");
  const permission = await Notification.requestPermission();
  if (permission !== "granted") throw new Error("denied");
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: base64UrlToBytes(VAPID_PUBLIC_KEY),
    });
  }
  const res = await post("/api/subscribe", { subscription: sub.toJSON(), slot, tz: timeZone() });
  if (!res.ok) {
    await sub.unsubscribe().catch(() => {});
    throw new Error("server");
  }
  return { phase: "on" };
}

export async function turnOffReminders() {
  const sub = await currentSubscription();
  if (sub) {
    await post("/api/unsubscribe", { endpoint: sub.endpoint }).catch(() => {});
    await sub.unsubscribe();
  }
  return { phase: "off" };
}

// Changes the time of day. Keeps today's sent date on the server.
export async function changeReminderSlot(slot) {
  const sub = await currentSubscription();
  if (!sub) return;
  const res = await post("/api/slot", { endpoint: sub.endpoint, slot, tz: timeZone() });
  if (res.status === 404) await turnOnReminders(slot);
  else if (!res.ok) throw new Error("server");
}
