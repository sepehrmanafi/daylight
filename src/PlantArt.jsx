import React from "react";

// A small potted plant drawn in SVG. It has five stages (0-4), matching plantStage().
// Stage 0: a seed in soil. 1: a sprout. 2: leaves. 3: a bud. 4: a flower in bloom.
// Animations live on inner groups, so the placement transforms stay intact.
// The parent sets a new `key` when the plant should grow, which replays the entrance.
export default function PlantArt({ stage = 0, bump = 0 }) {
  // [first stage it appears at, x, y, rotation, side]
  const leaves = [
    [1, 60, 80, -42, -1],
    [1, 60, 80, 42, 1],
    [2, 60, 64, -58, -1],
    [2, 60, 60, 58, 1],
    [3, 60, 48, -50, -1],
    [3, 60, 46, 50, 1],
    [4, 60, 36, -42, -1],
    [4, 60, 34, 42, 1],
  ];
  const stemTop = [0, 86, 70, 56, 44, 34][stage] ?? 86;
  const petals = [0, 72, 144, 216, 288];
  return (
    <svg className="rh-art" viewBox="0 0 120 120" aria-hidden="true" data-stage={stage}>
      <g className="rh-art-glowwrap">
        <ellipse className="rh-art-glow" cx="60" cy="56" rx="48" ry="46" />
      </g>
      {/* pot and soil */}
      <path className="rh-art-pot" d="M36 92 H84 L78 112 Q77 114 74 114 H46 Q43 114 42 112 Z" />
      <rect className="rh-art-rim" x="32" y="86" width="56" height="8" rx="4" />
      <ellipse className="rh-art-soil" cx="60" cy="88" rx="24" ry="3.5" />
      {stage === 0 ? (
        <ellipse key={`seed-${bump}`} className="rh-art-seed" cx="60" cy="86" rx="4" ry="3" />
      ) : (
        <path
          key={`stem-${bump}`}
          className="rh-art-stem"
          pathLength="1"
          d={`M60 88 Q${stage >= 3 ? 56 : 63} ${(88 + stemTop) / 2} 60 ${stemTop}`}
        />
      )}
      {leaves
        .filter(([s]) => s <= stage)
        .map(([, x, y, rot, side], i) => (
          <g key={`leaf-${bump}-${i}`} transform={`translate(${x} ${y}) rotate(${rot}) translate(${side * 1} 0)`}>
            <g className="rh-art-leaf" style={{ "--i": i }}>
              <path d="M0 0 C 8 -10 22 -10 28 -2 C 22 8 8 10 0 0 Z" />
            </g>
          </g>
        ))}
      {stage === 3 && (
        <g key={`bud-${bump}`} className="rh-art-bud" style={{ transformOrigin: "60px 34px" }}>
          <path className="rh-art-sepal" d="M52 38 Q60 46 68 38 Q60 42 52 38 Z" />
          <ellipse cx="60" cy="30" rx="6" ry="8" />
        </g>
      )}
      {stage >= 4 && (
        <g key={`flower-${bump}`} className="rh-art-flower" style={{ transformOrigin: "60px 30px" }}>
          {petals.map((r, i) => (
            <g key={r} transform={`rotate(${r} 60 30)`}>
              <g className="rh-art-petal" style={{ "--i": i, transformOrigin: "60px 30px" }}>
                <ellipse className="rh-art-petal-shape" cx="60" cy="21" rx="7" ry="11" />
              </g>
            </g>
          ))}
          <circle className="rh-art-center" cx="60" cy="30" r="5.5" />
        </g>
      )}
      {bump > 0 && (
        <g key={`drop-${bump}`} className="rh-art-drop-wrap">
          <path className="rh-art-drop" d="M60 2 Q55 10 55 14 A5 5 0 0 0 65 14 Q65 10 60 2 Z" />
        </g>
      )}
      {stage >= 4 && (
        <>
          <g transform="translate(22 46)">
            <path className="rh-art-fall fall1" d="M0 0 Q4 -4 8 0 Q4 4 0 0 Z" />
          </g>
          <g transform="translate(96 60)">
            <path className="rh-art-fall fall2" d="M0 0 Q4 -4 8 0 Q4 4 0 0 Z" />
          </g>
          <g transform="translate(40 18)">
            <path className="rh-art-fall fall3" d="M0 0 Q4 -4 8 0 Q4 4 0 0 Z" />
          </g>
        </>
      )}
      {stage >= 1 && (
        <>
          <g transform="translate(20 22)">
            <path className="rh-art-spark s1" d="M0 -4 L1 -1 L4 0 L1 1 L0 4 L-1 1 L-4 0 L-1 -1 Z" />
          </g>
          <g transform="translate(100 30)">
            <path className="rh-art-spark s2" d="M0 -3 L1 -1 L3 0 L1 1 L0 3 L-1 1 L-3 0 L-1 -1 Z" />
          </g>
        </>
      )}
    </svg>
  );
}
