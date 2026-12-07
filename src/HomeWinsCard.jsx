import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Sparkles } from "lucide-react";
import "./homeRefresh.css";

/*
 * Phone Home top card: "Today's wins".
 * Shows how many daily tasks are done. On mount the ring fills, the number
 * counts up, and the dots pop in one by one. When the goal is reached, the
 * little character cheers and small sparks burst out. Replaces the old
 * "Find my focus" banner. Motion lives in homeRefresh.css (phone only,
 * switched off for reduced motion).
 */

const SKIN = "#e8b58c";
const HAIR = "#2b2320";
const SHIRT = "#f08a6c";
const PANTS = "#2f3b52";
const CHEEK = "#f4a39a";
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
          <b>{shown}</b>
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
          <g className="hw-figure" key={completed}>
            <g className={`hw-body${reached ? " is-cheer" : ""}`}>
              {/* arms: relaxed by default, raised when the goal is reached */}
              <path
                className="hw-arm hw-arm-l"
                d={reached ? "M46 74 L34 50" : "M46 74 L38 92"}
                stroke={SHIRT}
                strokeWidth="8"
                strokeLinecap="round"
                fill="none"
              />
              <path
                className="hw-arm hw-arm-r"
                d={reached ? "M74 74 L86 50" : "M74 74 L82 92"}
                stroke={SHIRT}
                strokeWidth="8"
                strokeLinecap="round"
                fill="none"
              />
              <rect x="46" y="70" width="28" height="30" rx="12" fill={SHIRT} />
              <circle cx="60" cy="56" r="17" fill={SKIN} />
              <path
                d="M42 54 Q44 36 60 37 Q76 36 78 54 Q74 44 60 44 Q48 44 42 54Z"
                fill={HAIR}
              />
              <circle cx="54" cy="58" r="2" fill={HAIR} className="hw-eye" />
              <circle cx="66" cy="58" r="2" fill={HAIR} className="hw-eye" />
              <circle cx="50" cy="64" r="3" fill={CHEEK} opacity="0.7" />
              <circle cx="70" cy="64" r="3" fill={CHEEK} opacity="0.7" />
              <path
                d={reached ? "M54 65 Q60 71 66 65" : "M55 66 Q60 69 65 66"}
                stroke={HAIR}
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M52 100 L50 112 M68 100 L70 112"
                stroke={PANTS}
                strokeWidth="7"
                strokeLinecap="round"
              />
            </g>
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
