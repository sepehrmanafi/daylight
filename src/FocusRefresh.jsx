import React, { useState } from "react";
import "./focusRefresh.css";

// Short celebration after a session ends. The text stays visible even with reduced motion.
export function FocusCelebrate() {
  return (
    <div className="fr-celebrate" role="status" aria-live="polite">
      <div className="fr-confetti-layer" aria-hidden="true">
        {Array.from({ length: 22 }, (_, i) => (
          <i
            key={i}
            className="fr-confetti"
            style={{
              "--x": `${(i * 37) % 100}%`,
              "--d": `${(i % 6) * 0.12}s`,
              "--spin": `${(i * 53) % 360}deg`,
            }}
          />
        ))}
      </div>
      <p className="fr-celebrate-text">Session complete. Nicely done!</p>
    </div>
  );
}

// Optional note after a session. Skipping is always allowed.
export function FocusNoteCard({ minutes, taskTitle, onSave, onSkip }) {
  const [text, setText] = useState("");
  return (
    <section className="fr-note-card" aria-label="Session note">
      <div className="fr-note-head">
        <span className="fr-note-kicker">{minutes} min session</span>
        <h3>What did you do?</h3>
        {taskTitle && <p className="fr-note-task">For: {taskTitle}</p>}
      </div>
      <label className="fr-note-label">
        <span className="visually-hidden">Session note</span>
        <textarea
          value={text}
          maxLength={140}
          rows={2}
          placeholder="A few words are enough."
          onChange={(e) => setText(e.target.value)}
        />
      </label>
      <div className="fr-note-actions">
        <button type="button" className="fr-note-skip" onClick={onSkip}>
          Skip
        </button>
        <button type="button" className="fr-note-save" onClick={() => onSave(text)}>
          Save note
        </button>
      </div>
    </section>
  );
}

// Last 7 days: a bar per day for focus minutes, with the session count under it.
export function FocusWeek({ days = [], total = 0, totalMinutes = 0 }) {
  const peak = Math.max(1, ...days.map((d) => d.minutes));
  const average = Math.round(totalMinutes / 7);
  return (
    <section className="fr-week" aria-label="Your last seven days">
      <div className="fr-week-head">
        <h3>This week</h3>
        <span>
          {total} {total === 1 ? "session" : "sessions"} · {totalMinutes} min
        </span>
      </div>
      <ol className="fr-week-row">
        {days.map((d, i) => (
          <li
            key={d.key}
            className={`fr-day ${d.isToday ? "is-today" : ""}`}
            style={{ "--i": i, "--h": `${Math.max(d.minutes ? 8 : 4, (d.minutes / peak) * 100)}%` }}
          >
            <div className="fr-bar-track" aria-hidden="true">
              <i className="fr-bar" />
            </div>
            <span>{d.label}</span>
            <small>{d.minutes ? `${d.minutes}m` : "–"}</small>
          </li>
        ))}
      </ol>
      <p className="fr-week-avg">Daily average: {average} min</p>
    </section>
  );
}
