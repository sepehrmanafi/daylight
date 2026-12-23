// Time-of-day groups for rituals (habits). Habits saved before this field existed count as "anytime".
export const RITUAL_TIMES = [
  { id: "morning", label: "Morning" },
  { id: "afternoon", label: "Afternoon" },
  { id: "evening", label: "Evening" },
  { id: "anytime", label: "Anytime" },
];

export const ritualTime = (habit) =>
  RITUAL_TIMES.some((t) => t.id === habit?.time) ? habit.time : "anytime";

// Tasks saved before this field existed count as "anytime".
export const taskTime = (task) =>
  RITUAL_TIMES.some((t) => t.id === task?.timeOfDay) ? task.timeOfDay : "anytime";

// Suggests a time of day for a new task: if the title contains the name of one
// of the user's rituals (habits), that ritual's time is used. Otherwise "anytime".
// Returns { time, from } where from is the ritual name, or null.
export function suggestTaskTime(title, habits = []) {
  const t = (title || "").trim().toLowerCase();
  if (!t) return { time: "anytime", from: null };
  const match = habits.find((h) => {
    const name = (h.title || "").trim().toLowerCase();
    return name.length >= 4 && t.includes(name);
  });
  if (!match) return { time: "anytime", from: null };
  return { time: ritualTime(match), from: match.title };
}

// Which part of the day it is now. Used to pick the one ritual to show first.
export function currentSlot(now = new Date()) {
  const h = now.getHours();
  return h < 12 ? "morning" : h < 17 ? "afternoon" : "evening";
}

// The one ritual to show first today: not done yet, in the current part of the
// day first, then "anytime", then the rest in day order. Null when all are done.
export function pickFocus(habits, todayKey, now = new Date()) {
  const open = habits.filter((h) => !h.history.includes(todayKey));
  if (!open.length) return null;
  const order = [currentSlot(now), "anytime", ...RITUAL_TIMES.map((t) => t.id)];
  for (const id of order) {
    const hit = open.find((h) => ritualTime(h) === id);
    if (hit) return hit;
  }
  return open[0];
}

// Plant stage 0-4. It counts how many of the last 7 days had at least one
// check. Missed days never push it down into a penalty; they just do not add.
export function plantStage(habits, lastWeekKeys) {
  const days = lastWeekKeys.filter((d) =>
    habits.some((h) => h.history.includes(d)),
  ).length;
  if (days === 0) return 0;
  if (days <= 2) return 1;
  if (days <= 4) return 2;
  if (days <= 6) return 3;
  return 4;
}
