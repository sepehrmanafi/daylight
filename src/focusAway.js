// Leaving the phone Focus page during a running session makes Dew sad.
// The mark is kept in sessionStorage, keyed by the session's end time, so it
// survives a reload or a trip to another view. It ends when the next session starts.
const AWAY_KEY = "daylight.focusAway";

export function markAway(until) {
  if (!until) return;
  try {
    sessionStorage.setItem(AWAY_KEY, String(until));
  } catch {}
}

export function isAway(until) {
  if (!until) return false;
  try {
    return sessionStorage.getItem(AWAY_KEY) === String(until);
  } catch {
    return false;
  }
}
