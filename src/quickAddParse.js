// Shared text rules for the phone "Add a task" sheet.
// The same rules are used for the live chips under the title and for saving,
// so what the user sees is what gets saved.

const pad = (n) => String(n).padStart(2, "0");
export const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const addDaysKey = (n, base = new Date()) => {
  const d = new Date(base);
  d.setDate(d.getDate() + n);
  return keyOf(d);
};
// Next Monday (never today). Matches how most task apps read "next week".
export const nextWeekKey = (base = new Date()) => {
  const day = base.getDay(); // 0 = Sunday
  const untilMonday = ((1 - day + 7) % 7) || 7;
  return addDaysKey(untilMonday, base);
};

// Reads "tomorrow", "today" and "p1"/"p2"/"p3" out of the title.
// Returns the cleaned title plus any date or priority found.
export function parseQuickAdd(raw, base = new Date()) {
  let title = (raw || "").trim();
  let due = null;
  let priority = null;
  const chips = [];
  if (/\btomorrow\b/i.test(title)) {
    due = addDaysKey(1, base);
    title = title.replace(/\btomorrow\b/i, "").trim();
    chips.push({ kind: "due", label: "Tomorrow" });
  } else if (/\btoday\b/i.test(title)) {
    due = keyOf(base);
    title = title.replace(/\btoday\b/i, "").trim();
    chips.push({ kind: "due", label: "Today" });
  }
  const m = title.match(/\bp([123])\b/i);
  if (m) {
    priority = { 1: "high", 2: "medium", 3: "low" }[m[1]];
    title = title.replace(m[0], "").trim();
    chips.push({ kind: "priority", label: `P${m[1]}` });
  }
  return { title, due, priority, chips };
}
