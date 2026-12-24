// Reminder server URL and VAPID public key. Both are public values (no secrets).
// Empty values show reminders as "not set up yet". See push-server/README.md.
export const PUSH_API =
  import.meta.env.VITE_PUSH_API ||
  "https://daylight-reminders.daylight-reminders-sepehr55.workers.dev";
export const VAPID_PUBLIC_KEY =
  import.meta.env.VITE_VAPID_PUBLIC_KEY ||
  "BIHu_J3Mi_HWNeMOLjNfBWwtH4xdYcq75-B324O-AZj_qnhtdwpDHuwEGFYr4zNu7dMFM6iRgn-1OSDuVfS4lzc";
export const REMINDER_SLOTS = [
  { id: "morning", label: "Morning" },
  { id: "noon", label: "Noon" },
  { id: "night", label: "Night" },
];
