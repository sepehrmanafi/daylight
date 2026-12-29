import React from "react";

// Phone focus garden. Colours come from the active palette (CSS variables),
// so every theme gets its own plant, flowers and motes.

export const WILT_KEY = "daylight.plantWilted";

// Leaving the page during a running session wilts the plant. The mark is kept in
// sessionStorage, keyed by the session's end time, so it survives a reload or a
// trip to another tab, and it ends when the next session starts.
export function markPlantWilted(until) {
  if (!until) return;
  try {
    sessionStorage.setItem(WILT_KEY, String(until));
  } catch {}
}

export function plantWiltedFor(until) {
  if (!until) return false;
  try {
    return sessionStorage.getItem(WILT_KEY) === String(until);
  } catch {
    return false;
  }
}

const LEAVES = [
  { y: 150, at: 0.2 },
  { y: 118, at: 0.45 },
  { y: 90, at: 0.7 },
];
const MOTES = [
  { x: 22, d: 0, s: 1 },
  { x: 36, d: 1.3, s: 0.7 },
  { x: 150, d: 0.6, s: 0.9 },
  { x: 168, d: 2.1, s: 0.6 },
  { x: 92, d: 2.8, s: 0.8 },
];

export function stageFor(ratio, wilted) {
  if (wilted) return "wilted";
  if (ratio < 0.05) return "seed";
  if (ratio < 0.2) return "sprout";
  if (ratio < 0.45) return "young";
  if (ratio < 0.7) return "leafy";
  if (ratio < 0.95) return "budding";
  return "bloom";
}

export const STAGE_TEXT = {
  seed: "Planted. Start to watch it grow.",
  sprout: "A sprout is breaking the soil.",
  young: "Growing strong.",
  leafy: "Leafy and green.",
  budding: "Almost in bloom.",
  bloom: "In full bloom.",
  wilted: "Wilted. You left the page, so it drooped. Your bloom still counts.",
};

function Flower({ cx, cy, r, scale = 1, className = "" }) {
  return (
    <g
      className={className}
      style={{ transform: `scale(${scale})`, transformOrigin: `${cx}px ${cy}px` }}
    >
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse
          key={a}
          cx={cx}
          cy={cy - r * 0.95}
          rx={r * 0.62}
          ry={r * 0.9}
          transform={`rotate(${a} ${cx} ${cy})`}
          style={{ fill: "var(--ui-accent)", stroke: "var(--ui-strong)" }}
          strokeWidth="2"
        />
      ))}
      <circle cx={cx} cy={cy} r={r * 0.5} style={{ fill: "var(--ui-hero)", stroke: "var(--ui-strong)" }} strokeWidth="2" />
    </g>
  );
}

export function GrowingPlant({ ratio = 0, wilted = false, running = false, resting = false }) {
  const r = Math.min(1, Math.max(0, ratio));
  const stage = stageFor(r, wilted);
  const scale = wilted ? 0.92 : 0.45 + 0.55 * r;
  const flowerScale = stage === "bloom" ? 1 : stage === "budding" ? 0.5 : 0;
  const label = resting && !wilted ? "Resting. Your plant waits for the next focus." : STAGE_TEXT[stage];
  return (
    <figure
      className={`fg-plant is-${stage} ${running ? "is-running" : ""} ${resting ? "is-resting" : ""}`}
      role="img"
      aria-label={`Focus plant. ${label}`}
    >
      <div className="fg-stage" aria-hidden="true">
        {MOTES.map((m, i) => (
          <i
            key={i}
            className="fg-mote"
            style={{ "--x": `${m.x}px`, "--d": `${m.d}s`, "--s": m.s }}
          />
        ))}
      </div>
      <svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">
        <ellipse className="fg-soil" cx="100" cy="188" rx="48" ry="9" />
        <g className="fg-sway">
          <g
            className="fg-body"
            style={{
              transform: `rotate(${wilted ? 16 : 0}deg) scale(${scale})`,
              transformOrigin: "100px 188px",
            }}
          >
            <path
              className="fg-stem"
              d="M100 188 C96 150, 104 112, 100 62"
              fill="none"
              strokeLinecap="round"
              strokeWidth="6"
              style={{ stroke: wilted ? "var(--ui-muted)" : "var(--ui-strong)" }}
            />
            {LEAVES.map((p) => {
              const on = r >= p.at || wilted;
              return ["L", "R"].map((side) => {
                const dir = side === "L" ? -1 : 1;
                const x = 100 + dir * 4;
                return (
                  <g
                    key={`${p.y}${side}`}
                    className="fg-leaf"
                    style={{
                      transform: `scale(${on ? 1 : 0}) rotate(${wilted ? dir * 70 : 0}deg)`,
                      transformOrigin: `${x}px ${p.y}px`,
                    }}
                  >
                    <ellipse
                      cx={x + dir * 12}
                      cy={p.y - 7}
                      rx="17"
                      ry="8.5"
                      transform={`rotate(${dir * -32} ${x + dir * 12} ${p.y - 7})`}
                      style={{
                        fill: wilted ? "var(--ui-muted)" : "var(--ui-accent)",
                        stroke: "var(--ui-strong)",
                      }}
                      strokeWidth="2"
                    />
                  </g>
                );
              });
            })}
            <g className="fg-head">
              <Flower cx={100} cy={56} r={18} scale={flowerScale} className="fg-flower" />
            </g>
          </g>
        </g>
      </svg>
    </figure>
  );
}

// Dots that show progress through a four-session pomodoro cycle for the chosen task.
export function PomodoroTrack({ done = 0, hasTask = false }) {
  const inCycle = done === 0 ? 0 : done % 4 === 0 ? 4 : done % 4;
  return (
    <div className="fg-pomo" aria-label={`Pomodoros: ${done} on this task`}>
      <div className="fg-pomo-dots" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`fg-pomo-dot ${i < inCycle ? "is-done" : ""}`} style={{ "--i": i }} />
        ))}
      </div>
      <p>
        {!hasTask
          ? "Link a task to track its pomodoros."
          : done === 0
            ? "No pomodoros on this task yet."
            : `${done} ${done === 1 ? "pomodoro" : "pomodoros"} on this task`}
      </p>
    </div>
  );
}

// One small flower for every completed session today. The newest one pops in.
export function GardenRow({ sessions = [] }) {
  const shown = sessions.slice(-12);
  const extra = sessions.length - shown.length;
  return (
    <section className="fg-garden" aria-label="Your garden today">
      <div className="fg-garden-head">
        <h3>Your garden today</h3>
        <span>
          {sessions.length} {sessions.length === 1 ? "bloom" : "blooms"}
        </span>
      </div>
      {sessions.length === 0 ? (
        <p className="fg-garden-empty">Finish a session and a bloom appears here.</p>
      ) : (
        <ol className="fg-garden-row">
          {shown.map((s, i) => (
            <li key={s.id || i} className={i === shown.length - 1 ? "is-new" : ""} style={{ "--i": i }}>
              <svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">
                <Flower cx={20} cy={20} r={8} />
              </svg>
            </li>
          ))}
          {extra > 0 && <li className="fg-garden-more">+{extra}</li>}
        </ol>
      )}
    </section>
  );
}
