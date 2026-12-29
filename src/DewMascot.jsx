import React from "react";

// Dew: an original water-drop companion. Its look follows the timer (state) and
// grows with the user's lifetime focus time (stage). Colours come from the theme.

export const DEW_STAGES = [
  { name: "Droplet", from: 0 },
  { name: "Sprout", from: 120 },
  { name: "Spark", from: 600 },
  { name: "Legend", from: 1500 },
];

export function dewStage(totalMinutes) {
  let index = 0;
  DEW_STAGES.forEach((s, i) => {
    if (totalMinutes >= s.from) index = i;
  });
  const next = DEW_STAGES[index + 1] || null;
  const floor = DEW_STAGES[index].from;
  const ceil = next ? next.from : floor;
  const progress = next ? (totalMinutes - floor) / (ceil - floor) : 1;
  return {
    index,
    name: DEW_STAGES[index].name,
    nextName: next ? next.name : null,
    left: next ? Math.max(0, ceil - totalMinutes) : 0,
    progress: Math.min(1, Math.max(0, progress)),
  };
}

const LABEL = {
  idle: "ready when you are",
  focus: "focusing with you",
  rest: "resting",
  sleep: "taking a breather",
  away: "missed you",
  cheer: "cheering you on",
};

export function DewMascot({ state = "idle", stage = 0 }) {
  return (
    <figure
      className="dw"
      data-state={state}
      data-stage={stage}
      role="img"
      aria-label={`Dew, ${DEW_STAGES[stage].name}, ${LABEL[state]}`}
    >
      <svg viewBox="0 0 160 160" aria-hidden="true" focusable="false">
        <ellipse className="dw-shadow" cx="80" cy="148" rx="34" ry="6" />
        <g className="dw-float">
          <g className="dw-body">
            {stage >= 1 && (
              <path className="dw-leaf" d="M80 30 C88 12, 106 10, 112 16 C108 32, 94 38, 80 30 Z" />
            )}
            {stage >= 3 && <ellipse className="dw-halo" cx="80" cy="14" rx="26" ry="6" />}
            <path
              className="dw-drop"
              d="M80 24 C116 58, 134 84, 132 108 C130 136, 108 144, 80 144 C52 144, 30 136, 28 108 C26 84, 44 58, 80 24 Z"
            />
            <ellipse className="dw-shine" cx="60" cy="66" rx="8" ry="13" />
            {stage >= 2 && (
              <path
                className="dw-spark"
                d="M128 22 L131 30 L139 33 L131 36 L128 44 L125 36 L117 33 L125 30 Z"
              />
            )}
            <ellipse className="dw-cheek" cx="54" cy="116" rx="7" ry="4.5" />
            <ellipse className="dw-cheek" cx="106" cy="116" rx="7" ry="4.5" />

            <g className="dw-eyes-open">
              <ellipse className="dw-eye" cx="63" cy="102" rx="7.5" ry="9.5" />
              <ellipse className="dw-eye" cx="97" cy="102" rx="7.5" ry="9.5" />
              <circle className="dw-glint" cx="66" cy="98" r="2.8" />
              <circle className="dw-glint" cx="100" cy="98" r="2.8" />
              <ellipse className="dw-lid" cx="63" cy="102" rx="9" ry="10.5" />
              <ellipse className="dw-lid" cx="97" cy="102" rx="9" ry="10.5" />
            </g>
            <g className="dw-eyes-closed">
              <path d="M55 104 Q63 94 71 104" />
              <path d="M89 104 Q97 94 105 104" />
            </g>
            <g className="dw-eyes-away">
              <path d="M55 98 Q63 106 71 98" />
              <path d="M89 98 Q97 106 105 98" />
            </g>

            <path className="dw-mouth-smile" d="M70 124 Q80 132 90 124" />
            <path className="dw-mouth-sad" d="M72 130 Q80 122 88 130" />
            <ellipse className="dw-mouth-open" cx="80" cy="126" rx="6" ry="5.5" />
          </g>
          <ellipse className="dw-arm dw-arm-l" cx="22" cy="112" rx="8" ry="6" />
          <ellipse className="dw-arm dw-arm-r" cx="138" cy="112" rx="8" ry="6" />
        </g>
        <text className="dw-zz" x="118" y="46">
          z
        </text>
        <text className="dw-zz dw-zz2" x="130" y="32">
          z
        </text>
      </svg>
    </figure>
  );
}
