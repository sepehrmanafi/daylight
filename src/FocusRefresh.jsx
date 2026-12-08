import React, { useState } from "react";
import "./focusRefresh.css";

// Phone-only pieces for the Focus page. Everything here is original SVG/CSS (no photos, no external assets).

// A small, cute sun-flower companion that matches the app icon (yellow sun, dark line art).
// mood: "focus" (eyes closed, calm), "sleepy" (paused), "idle" (ready), "cheer" (session done).
export function FocusCompanion({ mood = "idle", poked = false, onPoke }) {
  const label =
    mood === "focus"
      ? "Sunny is focusing with you"
      : mood === "sleepy"
        ? "Sunny is resting while paused"
        : mood === "cheer"
          ? "Sunny is cheering: session complete"
          : "Sunny is ready when you are";
  return (
    <button
      type="button"
      className={`fr-companion fr-mood-${mood} ${poked ? "is-poked" : ""}`}
      onClick={onPoke}
      aria-label={`${label}. Tap to say hi.`}
    >
      <svg viewBox="0 0 160 160" aria-hidden="true" focusable="false">
        <g className="fr-petals-svg" fill="#ffe38a" stroke="#30372a" strokeWidth="4" strokeLinejoin="round">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse key={deg} cx="80" cy="30" rx="13" ry="22" transform={`rotate(${deg} 80 80)`} />
          ))}
        </g>
        <circle cx="80" cy="80" r="44" fill="#f7df83" stroke="#30372a" strokeWidth="4" />
        <circle cx="62" cy="94" r="7" fill="#ffa997" opacity="0.75" />
        <circle cx="98" cy="94" r="7" fill="#ffa997" opacity="0.75" />
        {mood === "focus" || mood === "sleepy" ? (
          <>
            <path d="M62 80 q6 6 12 0" fill="none" stroke="#30372a" strokeWidth="4" strokeLinecap="round" />
            <path d="M86 80 q6 6 12 0" fill="none" stroke="#30372a" strokeWidth="4" strokeLinecap="round" />
          </>
        ) : mood === "cheer" ? (
          <>
            <path d="M60 82 q8 -10 16 0" fill="none" stroke="#30372a" strokeWidth="4" strokeLinecap="round" />
            <path d="M84 82 q8 -10 16 0" fill="none" stroke="#30372a" strokeWidth="4" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="68" cy="80" r="5" fill="#30372a" />
            <circle cx="92" cy="80" r="5" fill="#30372a" />
            <circle cx="69.5" cy="78.5" r="1.6" fill="#fff" />
            <circle cx="93.5" cy="78.5" r="1.6" fill="#fff" />
          </>
        )}
        {mood === "cheer" ? (
          <path d="M68 100 q12 14 24 0 z" fill="#c2412d" stroke="#30372a" strokeWidth="3" strokeLinejoin="round" />
        ) : mood === "sleepy" ? (
          <ellipse cx="80" cy="102" rx="4" ry="5" fill="#30372a" />
        ) : (
          <path d="M70 100 q10 8 20 0" fill="none" stroke="#30372a" strokeWidth="4" strokeLinecap="round" />
        )}
        {mood === "cheer" && (
          <g className="fr-arms" stroke="#30372a" strokeWidth="5" strokeLinecap="round" fill="none">
            <path d="M38 92 l-16 -22" />
            <path d="M122 92 l16 -22" />
          </g>
        )}
      </svg>
      {mood === "sleepy" && <span className="fr-zzz" aria-hidden="true">z z</span>}
    </button>
  );
}

// 12 petals around the dial. Each petal opens as the session moves forward.
export function FocusPetalRing({ ratio = 0 }) {
  const open = Math.round(Math.max(0, Math.min(1, ratio)) * 12);
  return (
    <div className="fr-petal-ring" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => (
        <i
          key={i}
          className={`fr-petal ${i < open ? "on" : ""}`}
          style={{ "--r": `${i * 30}deg`, "--i": i }}
        />
      ))}
    </div>
  );
}

// Short celebration after a session ends. The text stays visible even with reduced motion.
export function FocusCelebrate() {
  return (
    <div className="fr-celebrate" role="status" aria-live="polite">
      <div className="fr-confetti-layer" aria-hidden="true">
        {Array.from({ length: 16 }, (_, i) => (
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

// Last 7 days as small flowers. More sessions in a day means a fuller flower.
export function FocusWeek({ days = [], total = 0 }) {
  return (
    <section className="fr-week" aria-label="Your last seven days">
      <div className="fr-week-head">
        <h3>Your week</h3>
        <span>{total} sessions</span>
      </div>
      <ol className="fr-week-row">
        {days.map((d) => {
          const bloom = Math.min(d.count, 6);
          return (
            <li key={d.key} className={`fr-day ${d.isToday ? "is-today" : ""}`}>
              <svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">
                {d.count === 0 ? (
                  <circle cx="20" cy="20" r="3.5" fill="#d8d3c6" />
                ) : (
                  <>
                    {Array.from({ length: bloom }, (_, k) => (
                      <ellipse
                        key={k}
                        cx="20"
                        cy="11"
                        rx="4.2"
                        ry="8"
                        fill="#ffd66b"
                        stroke="#30372a"
                        strokeWidth="1.5"
                        transform={`rotate(${(360 / bloom) * k} 20 20)`}
                      />
                    ))}
                    <circle cx="20" cy="20" r="4" fill="#f08a5d" stroke="#30372a" strokeWidth="1.5" />
                  </>
                )}
              </svg>
              <span>{d.label}</span>
              <small>{d.count}</small>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
