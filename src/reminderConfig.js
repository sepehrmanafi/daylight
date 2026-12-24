// Set these when the reminder Worker is deployed (see push-server/README.md).
// They are public values: the reminder server URL and the VAPID public key.
// Leave them empty and the app shows reminders as "not set up yet".
export const PUSH_API = import.meta.env.VITE_PUSH_API || "";
export const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY || "";
export const REMINDER_SLOTS = [
  { id: "morning", label: "Morning" },
  { id: "noon", label: "Noon" },
  { id: "night", label: "Night" },
];
