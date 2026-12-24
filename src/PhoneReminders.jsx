import React, { useEffect, useState } from "react";
import { Bell, BellOff } from "lucide-react";
import { REMINDER_SLOTS } from "./reminderConfig.js";
import {
  reminderState,
  turnOnReminders,
  turnOffReminders,
  changeReminderSlot,
  DEFAULT_SLOT,
} from "./reminders.js";

const MESSAGES = {
  ios: "On iPhone, first add Daylight to your Home Screen (Share, then Add to Home Screen). Then open it from there to turn on reminders.",
  unsupported: "This browser can’t send reminders. Daylight works just as well without them.",
  notset: "Reminders aren’t set up in this copy of Daylight yet.",
  denied: "Notifications are blocked for Daylight. You can allow them in your phone or browser settings.",
  server: "We couldn’t save your reminder just now. Please try again.",
  failed: "Something got in the way. Please try again.",
};

// Settings card for phone reminders. The switch shows the real state of this device.
export default function PhoneReminders({ slot = DEFAULT_SLOT, onSlotChange }) {
  const [state, setState] = useState({ phase: "checking" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    reminderState()
      .then((s) => alive && setState(s))
      .catch(() => alive && setState({ phase: "unsupported" }));
    return () => {
      alive = false;
    };
  }, []);

  const on = state.phase === "on";
  const blocked = ["ios", "unsupported", "notset", "denied", "checking"].includes(state.phase);

  async function toggle() {
    if (busy || blocked) return;
    setBusy(true);
    setError("");
    try {
      const next = on ? await turnOffReminders() : await turnOnReminders(slot);
      setState(next);
    } catch (e) {
      const code = e?.message;
      if (code === "denied") setState({ phase: "denied" });
      else if (code === "notset" || code === "unsupported") setState({ phase: code });
      else setError(code === "server" ? MESSAGES.server : MESSAGES.failed);
    } finally {
      setBusy(false);
    }
  }

  async function pick(next) {
    if (next === slot) return;
    onSlotChange(next);
    if (!on) return;
    try {
      await changeReminderSlot(next);
    } catch {
      setError(MESSAGES.server);
    }
  }

  const note = MESSAGES[state.phase];

  return (
    <section className="ps-card" aria-label="Reminders">
      <span className="ps-label">Gentle reminders</span>
      <p className="ps-small">
        One calm reminder a day, at the time you choose. It arrives even when Daylight is closed.
      </p>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label="Turn reminders on"
        className="ps-btn"
        disabled={busy || blocked}
        onClick={toggle}
      >
        {on ? <Bell size={16} /> : <BellOff size={16} />}
        {state.phase === "checking"
          ? "Checking…"
          : on
            ? "Reminders are on"
            : busy
              ? "Working…"
              : "Reminders are off"}
      </button>
      <span className="ps-label" id="ps-remind-time">
        Reminder time
      </span>
      <div className="ps-seg ps-seg-3" role="radiogroup" aria-labelledby="ps-remind-time">
        {REMINDER_SLOTS.map((s) => (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={slot === s.id}
            className={slot === s.id ? "on" : ""}
            onClick={() => pick(s.id)}
          >
            <b>{s.label}</b>
          </button>
        ))}
      </div>
      {note && <p className="ps-hint">{note}</p>}
      {error && (
        <p className="error-text" role="alert">
          {error}
        </p>
      )}
      <p className="ps-small">
        We store only a delivery address for your device and your chosen time of day. Your habit names and notes stay on this device.
      </p>
    </section>
  );
}
