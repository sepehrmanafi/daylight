import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Sparkles } from "lucide-react";
import "./homeRefresh.css";

/*
 * Phone Home top card: "Today's wins".
 * Shows how many daily tasks are done. On mount the ring fills, the number
 * counts up, and the dots pop in one by one. A flower blooms petal by petal
 * with each finished task, and small sparks burst out when the goal is reached. Replaces the old
 * "Find my focus" banner. Motion lives in homeRefresh.css (phone only,
 * switched off for reduced motion).
 */

const RING = 2 * Math.PI * 50;
const SPARKS = [
  [14, 20],
  [104, 16],
  [112, 70],
  [8, 80],
  [60, 4],
  [60, 116],
];

function useCountUp(target) {
  const [shown, setShown] = useState(0);
  const shownRef = useRef(0);
  useEffect(() => {
    const from = shownRef.current;
    if (from === target) return undefined;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const span = Math.abs(target - from);
    const duration = reduce ? 0 : Math.min(1800, 900 + span * 160);
    const start = performance.now();
    let raf = 0;
    const tick = (now) => {
      const t = duration ? Math.min(1, (now - start) / duration) : 1;
      const eased = 1 - Math.pow(1 - t, 3);
      const value = Math.round(from + (target - from) * eased);
      shownRef.current = value;
      setShown(value);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return shown;
}

export function HomeWinsCard({ completed, goal, onOpen }) {
  const safeGoal = Math.max(1, goal || 1);
  const shown = useCountUp(completed);
  const reached = completed >= safeGoal;
  const ratio = Math.min(1, shown / safeGoal);
  const petalsOn = Math.round(ratio * 8);
  const dotCount = Math.min(safeGoal, 10);
  const dotsOn = Math.round((Math.min(shown, safeGoal) / safeGoal) * dotCount);
  const label = reached
    ? "Goal reached. Look at you, growing."
    : completed === 0
      ? "Your first win is waiting."
      : "Every little win counts.";

  return (
    <button
      className={`hw-card${reached ? " is-reached" : ""}`}
      onClick={onOpen}
      aria-label={`Today's wins: ${completed} of ${safeGoal} done. See my tasks.`}
    >
      <span className="hw-glow" aria-hidden="true" />
      <div className="hw-copy">
        <span className="hw-kicker">
          <Sparkles size={12} />
          TODAY’S WINS
        </span>
        <h2>
          <b key={completed} className="hw-num">{shown}</b>
          <small>/ {safeGoal}</small>
        </h2>
        <p className="hw-label">{label}</p>
        <div className="hw-dots" aria-hidden="true">
          {Array.from({ length: dotCount }, (_, i) => (
            <i key={i} className={i < dotsOn ? "is-on" : ""} />
          ))}
        </div>
        <span className="hw-link">
          See my tasks
          <ArrowUpRight size={14} />
        </span>
      </div>
      <div className="hw-art" aria-hidden="true">
        <span className="hw-float hw-float--a" />
        <span className="hw-float hw-float--b" />
        <span className="hw-float hw-float--c" />
        <svg viewBox="0 0 120 120">
          <circle className="hw-ring-track" cx="60" cy="60" r="50" />
          <circle
            className="hw-ring-fill"
            cx="60"
            cy="60"
            r="50"
            pathLength="100"
            strokeDasharray={`${ratio * 100} 100`}
            transform="rotate(-90 60 60)"
          />
          <g className="hw-bloom">
            {Array.from({ length: 8 }, (_, i) => (
              <g key={i} transform={`rotate(${i * 45} 60 60)`}>
                <ellipse
                  className={`hw-petal${i < petalsOn ? " is-on" : ""}`}
                  style={{ "--i": i }}
                  cx="60"
                  cy="41"
                  rx="9"
                  ry="17"
                />
              </g>
            ))}
            <circle className="hw-core" cx="60" cy="60" r="11" />
          </g>
        </svg>
        {reached && (
          <span className="hw-sparks">
            {SPARKS.map(([x, y], i) => (
              <Check
                key={i}
                className="hw-spark"
                style={{
                  left: `${(x / 120) * 100}%`,
                  top: `${(y / 120) * 100}%`,
                  animationDelay: `${i * 90}ms`,
                }}
                size={12}
              />
            ))}
          </span>
        )}
      </div>
    </button>
  );
}

export default HomeWinsCard;
