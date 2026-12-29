import React, { useId } from "react";

// Round timer dial: a gradient arc that fills as the session runs, a glowing knob
// at its tip, minute ticks, and sparkles that orbit only while a session is running.
const R = 112;
const C = 2 * Math.PI * R;
const CX = 130;

function pointAt(fraction, radius) {
  const a = -Math.PI / 2 + 2 * Math.PI * fraction;
  return { x: CX + radius * Math.cos(a), y: CX + radius * Math.sin(a) };
}

export function FocusDial({ ratio = 0, running = false, children }) {
  const uid = useId().replace(/:/g, "");
  const gradId = `pf-grad-${uid}`;
  const knob = pointAt(ratio, R);
  const ticks = Array.from({ length: 60 }, (_, i) => {
    const outer = pointAt(i / 60, 124);
    const inner = pointAt(i / 60, i % 5 === 0 ? 114 : 118);
    return (
      <line
        key={i}
        x1={inner.x}
        y1={inner.y}
        x2={outer.x}
        y2={outer.y}
        className={i % 5 === 0 ? "pf-tick is-major" : "pf-tick"}
      />
    );
  });
  return (
    <div className={`pf-dial ${running ? "is-running" : ""}`}>
      <svg viewBox="0 0 260 260" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" style={{ stopColor: "var(--ui-hero)" }} />
            <stop offset="55%" style={{ stopColor: "var(--ui-accent)" }} />
            <stop offset="100%" style={{ stopColor: "var(--ui-strong)" }} />
          </linearGradient>
        </defs>
        <g className="pf-ticks">{ticks}</g>
        <circle className="pf-track" cx={CX} cy={CX} r={R} fill="none" strokeWidth="10" />
        <circle
          className="pf-arc"
          cx={CX}
          cy={CX}
          r={R}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          stroke={`url(#${gradId})`}
          strokeDasharray={C}
          strokeDashoffset={C * (1 - ratio)}
          transform={`rotate(-90 ${CX} ${CX})`}
        />
        {ratio > 0 && ratio < 1 && (
          <circle className="pf-knob" cx={knob.x} cy={knob.y} r="8" />
        )}
        <g className="pf-orbit" style={{ transformOrigin: `${CX}px ${CX}px` }}>
          {[0, 120, 240].map((deg) => {
            const p = pointAt(deg / 360, 130);
            return <path key={deg} className="pf-orbit-star" d={`M${p.x} ${p.y - 6} L${p.x + 2} ${p.y - 2} L${p.x + 6} ${p.y} L${p.x + 2} ${p.y + 2} L${p.x} ${p.y + 6} L${p.x - 2} ${p.y + 2} L${p.x - 6} ${p.y} L${p.x - 2} ${p.y - 2} Z`} />;
          })}
        </g>
      </svg>
      {children}
    </div>
  );
}
