import React from "react";
import "./homeRefresh.css";

/*
 * Original flat illustrations for the "Your little big plans" cards on phones.
 * They share the flat-character style of the onboarding scenes. Colors are
 * fixed per scene so each card reads well on every palette. Motion uses the
 * hs-* classes in homeRefresh.css (phone only, off for reduced motion).
 */

const SKIN = "#e8b58c";
const HAIR = "#2b2320";
const PANTS = "#2f3b52";
const INK = "#26313f";

function Figure({ x, base, shirt, armUp = false }) {
  const headY = base - 62;
  return (
    <g className="hs-figure">
      <path
        d={`M${x - 4} ${base - 22} L${x - 5} ${base} M${x + 4} ${base - 22} L${x + 5} ${base}`}
        stroke={PANTS}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d={`M${x - 8} ${base - 44} L${x - 13} ${base - 26}`}
        stroke={shirt}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        className={armUp ? "hs-wave" : ""}
        d={
          armUp
            ? `M${x + 8} ${base - 44} L${x + 16} ${base - 62}`
            : `M${x + 8} ${base - 44} L${x + 13} ${base - 26}`
        }
        stroke={shirt}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <rect x={x - 9} y={base - 46} width="18" height="24" rx="7" fill={shirt} />
      <circle cx={x} cy={headY} r="10" fill={SKIN} />
      <path
        d={`M${x - 10} ${headY} Q${x} ${headY - 13} ${x + 10} ${headY} Q${x + 5} ${headY - 6} ${x} ${headY - 6} Q${x - 5} ${headY - 6} ${x - 10} ${headY}Z`}
        fill={HAIR}
      />
      <circle cx={x - 3} cy={headY + 1} r="1.2" fill={INK} />
      <circle cx={x + 3} cy={headY + 1} r="1.2" fill={INK} />
    </g>
  );
}

function WorkScene() {
  return (
    <svg viewBox="0 0 200 104" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="200" height="104" fill="#dfe9f2" />
      <circle className="hs-pulse" cx="168" cy="22" r="14" fill="#fff4d6" />
      <rect x="0" y="84" width="200" height="20" fill="#c9d8e6" />
      <rect x="18" y="70" width="164" height="7" rx="3" fill="#9c7b64" />
      <rect x="28" y="77" width="6" height="19" fill="#7d6250" />
      <rect x="166" y="77" width="6" height="19" fill="#7d6250" />
      <rect x="104" y="36" width="54" height="30" rx="3" fill={INK} />
      <rect className="hs-glow" x="108" y="40" width="46" height="22" rx="2" fill="#8fd3c4" />
      <rect x="98" y="66" width="66" height="4" rx="2" fill="#c3cad4" />
      <rect x="146" y="56" width="16" height="14" rx="3" fill="#d9825b" />
      <g className="hs-sway">
        <ellipse cx="146" cy="46" rx="8" ry="13" fill="#6fae7a" transform="rotate(-25 146 46)" />
        <ellipse cx="162" cy="46" rx="8" ry="13" fill="#7bbf85" transform="rotate(25 162 46)" />
      </g>
      <Figure x={76} base={96} shirt="#f08a6c" armUp />
    </svg>
  );
}

function PersonalScene() {
  return (
    <svg viewBox="0 0 200 104" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="200" height="104" fill="#f7e7c4" />
      <circle className="hs-pulse" cx="138" cy="30" r="16" fill="#ffd27a" />
      <g className="hs-drift">
        <ellipse cx="44" cy="22" rx="16" ry="6" fill="#fffaf0" />
        <ellipse cx="56" cy="20" rx="10" ry="6" fill="#fffaf0" />
      </g>
      <path d="M0 78 Q50 50 100 74 T200 70 L200 104 L0 104Z" fill="#b9d7a4" />
      <path d="M0 94 Q70 72 130 92 T200 90 L200 104 L0 104Z" fill="#94c28a" />
      <rect x="34" y="62" width="22" height="16" rx="2" fill="#f4b6a0" />
      <path d="M30 63 L45 50 L60 63Z" fill="#c0664f" />
      <rect x="41" y="68" width="6" height="10" rx="1" fill="#8c5b48" />
      <path d="M92 104 Q104 92 124 90" stroke="#f5deb0" strokeWidth="5" fill="none" strokeLinecap="round" />
      <Figure x={126} base={96} shirt="#9a8fe0" armUp />
    </svg>
  );
}

function SproutScene() {
  return (
    <svg viewBox="0 0 200 104" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="200" height="104" fill="#e4ecd6" />
      <circle className="hs-pulse" cx="158" cy="26" r="16" fill="#fff1bd" />
      <path d="M0 84 Q100 70 200 84 L200 104 L0 104Z" fill="#bcd6a4" />
      <path d="M86 74 L114 74 L110 96 L90 96Z" fill="#d9825b" />
      <rect x="84" y="70" width="32" height="6" rx="2" fill="#c96e47" />
      <path d="M100 72 L100 42" stroke="#4f8c5f" strokeWidth="3" strokeLinecap="round" />
      <g className="hs-sway">
        <ellipse cx="88" cy="56" rx="11" ry="6" fill="#7bbf85" transform="rotate(-35 88 56)" />
        <ellipse cx="112" cy="50" rx="11" ry="6" fill="#6fae7a" transform="rotate(35 112 50)" />
      </g>
      <circle className="hs-pulse" cx="100" cy="36" r="7" fill="#f6a9b8" />
    </svg>
  );
}

export default function ProjectScene({ name = "" }) {
  const norm = name.toLowerCase();
  if (/work|code|desk|side|dev|study|job/.test(norm)) return <WorkScene />;
  if (/personal|home|life|family|\bme\b/.test(norm)) return <PersonalScene />;
  return <SproutScene />;
}
