// Time-of-day groups for rituals (habits). Habits saved before this field existed count as "anytime".
export const RITUAL_TIMES = [
  { id: "morning", label: "Morning" },
  { id: "afternoon", label: "Afternoon" },
  { id: "evening", label: "Evening" },
  { id: "anytime", label: "Anytime" },
];

export const ritualTime = (habit) =>
  RITUAL_TIMES.some((t) => t.id === habit?.time) ? habit.time : "anytime";
