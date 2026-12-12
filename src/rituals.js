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
