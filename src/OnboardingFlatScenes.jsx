import React from "react";
import "./onboardFlat.css";

/*
 * Original flat character scenes for the setup questions on phone widths.
 * They match the welcome slider style (flat people, soft blobs, simple props).
 * Colors are fixed per scene so each scene reads well on every palette.
 * Motion uses the classes in onboardFlat.css on compositor-friendly transforms.
 */

const SKIN = "#e8b58c";
const HAIR = "#2b2320";
const INK = "#26313f";
const PANTS = "#2f3b52";
const PAPER = "#fffdf6";
const SUN = "#ffd27a";

function Person({ x, shirt, left, right, eyesClosed = false, children }) {
  // A figure that holds a prop keeps its arms still so the prop stays in its hands.
  const holding = Boolean(children);
  return (
    <g className="onboard-flat__figure">
      <path
        d={`M${x - 9} 214L${x - 12} 296M${x + 9} 214L${x + 12} 296`}
        stroke={PANTS}
        strokeWidth="18"
        strokeLinecap="round"
      />
      <ellipse cx={x - 17} cy="300" rx="13" ry="6" fill={INK} />
      <ellipse cx={x + 17} cy="300" rx="13" ry="6" fill={INK} />
      <rect x={x - 30} y="142" width="60" height="80" rx="26" fill={shirt} />
      {holding ? (
        <>
          <path
            d={`M${x - 24} 152L${left[0]} ${left[1]}M${x + 24} 152L${right[0]} ${right[1]}`}
            stroke={shirt}
            strokeWidth="16"
            strokeLinecap="round"
          />
          {children}
          <circle cx={left[0]} cy={left[1]} r="8" fill={SKIN} />
          <circle cx={right[0]} cy={right[1]} r="8" fill={SKIN} />
        </>
      ) : (
        <>
          {/* Free hands: the left arm sways, the right arm waves. */}
          <g className="onboard-flat__arm onboard-flat__arm--left" style={{ transformOrigin: `${x - 24}px 152px` }}>
            <path
              d={`M${x - 24} 152L${left[0]} ${left[1]}`}
              stroke={shirt}
              strokeWidth="16"
              strokeLinecap="round"
            />
            <circle cx={left[0]} cy={left[1]} r="8" fill={SKIN} />
          </g>
          <g className="onboard-flat__arm onboard-flat__arm--right" style={{ transformOrigin: `${x + 24}px 152px` }}>
            <path
              d={`M${x + 24} 152L${right[0]} ${right[1]}`}
              stroke={shirt}
              strokeWidth="16"
              strokeLinecap="round"
            />
            <circle cx={right[0]} cy={right[1]} r="8" fill={SKIN} />
          </g>
        </>
      )}
      <g className="onboard-flat__head" style={{ transformOrigin: `${x}px 130px` }}>
        <circle cx={x} cy="108" r="22" fill={SKIN} />
        <path
          d={`M${x - 22} 106C${x - 22} 82 ${x + 22} 82 ${x + 22} 106C${x + 14} 96 ${x - 14} 96 ${x - 22} 106Z`}
          fill={HAIR}
        />
        {eyesClosed ? (
          <path
            d={`M${x - 11} 111Q${x - 7} 115 ${x - 3} 111M${x + 3} 111Q${x + 7} 115 ${x + 11} 111`}
            stroke={INK}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        ) : (
          <>
            <circle cx={x - 7} cy="111" r="2.6" fill={INK} />
            <circle cx={x + 7} cy="111" r="2.6" fill={INK} />
          </>
        )}
        <path
          d={`M${x - 5} 119Q${x} 124 ${x + 5} 119`}
          stroke={INK}
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}

const SPARK_RAYS = [0, 45, 90, 135, 180, 225, 270, 315];
const SPARK_TONES = ["#ffd27a", "#f2b84b", "#ffffff", "#ffd27a"];

function sparkle(cx, cy, s) {
  return `M${cx} ${cy - s}Q${cx + s * 0.18} ${cy - s * 0.18} ${cx + s} ${cy}Q${cx + s * 0.18} ${cy + s * 0.18} ${cx} ${cy + s}Q${cx - s * 0.18} ${cy + s * 0.18} ${cx - s} ${cy}Q${cx - s * 0.18} ${cy - s * 0.18} ${cx} ${cy - s}Z`;
}

/* A one-time burst of sparkles when a step arrives. */
function Burst({ x, y }) {
  return (
    <g aria-hidden="true">
      {SPARK_RAYS.map((angle, i) => (
        <g key={angle} transform={`translate(${x} ${y}) rotate(${angle})`}>
          <path
            d={sparkle(0, -44, 7 + (i % 3) * 2)}
            fill={SPARK_TONES[i % SPARK_TONES.length]}
            stroke={INK}
            strokeWidth="1.5"
            className="onboard-flat__spark"
            style={{ "--d": 16 + (i % 4) * 7, "--i": i }}
          />
        </g>
      ))}
    </g>
  );
}

/* A small round companion that hops, blinks, and sways its leaf. */
function Buddy({ x, y, body, delay = "0s" }) {
  return (
    <g aria-hidden="true">
      <ellipse
        cx={x}
        cy={y + 24}
        rx="15"
        ry="4.5"
        fill={INK}
        opacity=".14"
        className="onboard-flat__shadow"
        style={{ "--delay": delay }}
      />
      <g className="onboard-flat__hop" style={{ "--delay": delay }}>
        <path
          d={`M${x} ${y - 19}Q${x + 2} ${y - 31} ${x + 12} ${y - 30}Q${x + 7} ${y - 20} ${x} ${y - 19}Z`}
          fill="#7bb27a"
          stroke={INK}
          strokeWidth="2.5"
          strokeLinejoin="round"
          className="onboard-flat__leaf"
        />
        <circle cx={x} cy={y} r="19" fill={body} stroke={INK} strokeWidth="3" />
        <ellipse cx={x - 7} cy={y - 3} rx="2.8" ry="3.6" fill={INK} className="onboard-flat__blink" />
        <ellipse cx={x + 7} cy={y - 3} rx="2.8" ry="3.6" fill={INK} className="onboard-flat__blink" />
        <circle cx={x - 12} cy={y + 5} r="3.2" fill="#fff" opacity=".55" />
        <circle cx={x + 12} cy={y + 5} r="3.2" fill="#fff" opacity=".55" />
        <path
          d={`M${x - 6} ${y + 6}Q${x} ${y + 11} ${x + 6} ${y + 6}`}
          stroke={INK}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}

/* Two soft rings that pulse outward behind the main figure. */
function Rings({ x, y }) {
  return (
    <g aria-hidden="true">
      {["0s", "1.6s"].map((delay) => (
        <circle
          key={delay}
          cx={x}
          cy={y}
          r="58"
          fill="none"
          stroke="#ffffff"
          strokeWidth="3"
          className="onboard-flat__ring"
          style={{ "--delay": delay }}
        />
      ))}
    </g>
  );
}

export function FlatStep1() {
  return (
    <div className="onboard-svg-scene scene-1" aria-hidden="true">
      <svg viewBox="0 0 340 320" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M60 90C40 160 30 240 100 270C180 300 280 280 300 190C320 100 260 40 180 40C110 40 80 50 60 90Z"
          fill="#fff3d6"
          opacity=".9"
          className="onboard-flat__blob"
        />
        <g className="onboard-flat__float">
          <rect x="222" y="48" width="92" height="74" rx="12" fill={PAPER} stroke={INK} strokeWidth="4" />
          <circle cx="242" cy="72" r="9" fill={SUN} stroke={INK} strokeWidth="3" />
          <path d="M238 88H300M238 102H286" stroke={INK} strokeWidth="5" strokeLinecap="round" opacity=".3" />
        </g>
        <path d="M290 150L294 160L304 164L294 168L290 178L286 168L276 164L286 160Z" fill="#e69c24" className="onboard-flat__float onboard-flat__float--late" />
        <circle cx="46" cy="70" r="5" fill="#e69c24" opacity=".7" />
        <Rings x={120} y={150} />
        <Person x={120} shirt="#f2b84b" left={[118, 196]} right={[200, 188]}>
          <rect x="110" y="156" width="98" height="62" rx="7" fill={PAPER} stroke={INK} strokeWidth="4" />
          <path d="M159 156V218" stroke={INK} strokeWidth="3" />
          <path d="M122 172H150M122 184H146M168 172H196M168 184H190" stroke={INK} strokeWidth="3" strokeLinecap="round" opacity=".3" />
        </Person>
        <Buddy x={40} y={196} body="#ffb3a1" delay="0s" />
        <Burst x={120} y={100} />
      </svg>
    </div>
  );
}

export function FlatStep2() {
  return (
    <div className="onboard-svg-scene scene-2" aria-hidden="true">
      <svg viewBox="0 0 340 320" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M70 80C110 40 250 40 292 96C326 142 316 232 262 268C200 304 110 296 70 236C40 190 36 118 70 80Z"
          fill="#f7d7e5"
          opacity=".9"
          className="onboard-flat__blob"
        />
        <g className="onboard-flat__float">
          <rect x="182" y="46" width="132" height="176" rx="14" fill={PAPER} stroke={INK} strokeWidth="5" />
          <rect x="190" y="104" width="116" height="28" rx="8" fill="#f9d5a0" />
          {[72, 104, 136, 168].map((y) => (
            <g key={y}>
              <circle cx="206" cy={y + 12} r="7" fill={y === 104 ? "#e69c24" : "#e8dfcf"} stroke={INK} strokeWidth="2.5" />
              <path d={`M222 ${y + 12}H298`} stroke={INK} strokeWidth="6" strokeLinecap="round" opacity=".25" />
            </g>
          ))}
        </g>
        <g className="onboard-flat__float onboard-flat__float--late">
          <rect x="34" y="48" width="78" height="30" rx="15" fill="#f2b84b" stroke={INK} strokeWidth="3" />
          <path d="M50 63H96" stroke={INK} strokeWidth="5" strokeLinecap="round" opacity=".45" />
        </g>
        <Rings x={96} y={130} />
        <Person x={96} shirt="#7d8fd6" left={[116, 200]} right={[190, 118]} />
        <Buddy x={30} y={196} body="#9ed0e8" delay="-1.1s" />
        <Burst x={96} y={96} />
      </svg>
    </div>
  );
}

export function FlatStep3() {
  return (
    <div className="onboard-svg-scene scene-3" aria-hidden="true">
      <svg viewBox="0 0 340 320" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M90 96C120 50 230 46 280 90C322 128 306 214 252 254C194 296 102 282 72 224C48 178 60 124 90 96Z"
          fill="#e4dcf5"
          opacity=".95"
          className="onboard-flat__blob"
        />
        <g className="onboard-flat__float">
          <circle cx="170" cy="108" r="62" fill="none" stroke="#ffffff" strokeWidth="3" opacity=".7" />
          <circle cx="170" cy="108" r="86" fill="none" stroke="#ffffff" strokeWidth="3" opacity=".4" strokeDasharray="4 12" />
        </g>
        <circle cx="62" cy="70" r="18" fill={SUN} className="onboard-flat__float" />
        <path d="M250 268C262 258 280 258 292 268" stroke={INK} strokeWidth="5" strokeLinecap="round" opacity=".2" />
        <Rings x={170} y={150} />
        <Person x={170} shirt="#8fb7e8" left={[112, 178]} right={[228, 178]} eyesClosed />
        <Buddy x={40} y={196} body="#b8e0a8" delay="-0.6s" />
        <Buddy x={300} y={196} body="#ffb3a1" delay="-1.5s" />
        <Burst x={170} y={100} />
      </svg>
    </div>
  );
}

export function FlatStep4() {
  return (
    <div className="onboard-svg-scene scene-4" aria-hidden="true">
      <svg viewBox="0 0 340 320" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="270" cy="82" r="34" fill={SUN} opacity=".9" className="onboard-flat__float" />
        <path d="M168 300L220 230L252 264L284 220L330 300Z" fill="#b8d8b0" opacity=".85" />
        <g className="onboard-flat__float onboard-flat__float--late">
          <rect x="268" y="250" width="44" height="42" rx="7" fill="#e8866b" stroke={INK} strokeWidth="4" />
          <circle cx="282" cy="236" r="14" fill="#7bb27a" stroke={INK} strokeWidth="3" />
          <circle cx="300" cy="232" r="11" fill="#7bb27a" stroke={INK} strokeWidth="3" />
        </g>
        <Rings x={130} y={150} />
        <Person x={130} shirt="#e8866b" left={[106, 194]} right={[168, 186]}>
          <rect x="98" y="170" width="76" height="50" rx="8" fill={INK} />
          <rect x="104" y="176" width="64" height="38" rx="4" fill="#cfe9ff" />
          <path d="M112 200L128 188L142 194L158 180" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </Person>
        <Buddy x={40} y={196} body="#9ed0e8" delay="-0.9s" />
        <Burst x={130} y={100} />
      </svg>
    </div>
  );
}

/* Theme-specific top scenes for the palette step (phone widths only). */
const SUN_RAYS = [0, 45, 90, 135, 180, 225, 270, 315];

function ThemeFlower({ x, y, r = 16, petal = "#f7a8cf", delay = "0s" }) {
  return (
    <g className="theme-bloom" style={{ "--delay": delay }} aria-hidden="true">
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse
          key={a}
          cx={x}
          cy={y - r * 0.62}
          rx={r * 0.5}
          ry={r * 0.62}
          fill={petal}
          stroke={INK}
          strokeWidth="2.5"
          transform={`rotate(${a} ${x} ${y})`}
        />
      ))}
      <circle cx={x} cy={y} r={r * 0.34} fill="#ffd27a" stroke={INK} strokeWidth="2.5" />
    </g>
  );
}

function ThemePetal({ x, delay, color }) {
  return (
    <ellipse
      cx={x}
      cy="-12"
      rx="5"
      ry="9"
      fill={color}
      stroke={INK}
      strokeWidth="1.5"
      className="theme-fall"
      style={{ "--delay": delay }}
    />
  );
}

function SunshineScene() {
  return (
    <>
      <path
        d="M60 90C40 160 30 240 100 270C180 300 280 280 300 190C320 100 260 40 180 40C110 40 80 50 60 90Z"
        fill="#fff0c2"
        className="onboard-flat__blob"
      />
      <g className="theme-spin">
        {SUN_RAYS.map((a) => (
          <rect
            key={a}
            x="246"
            y="34"
            width="8"
            height="22"
            rx="4"
            fill="#ffc94d"
            stroke={INK}
            strokeWidth="2.5"
            transform={`rotate(${a} 250 96)`}
          />
        ))}
      </g>
      <circle cx="250" cy="96" r="30" fill="#ffd27a" stroke={INK} strokeWidth="4" className="onboard-flat__float" />
      <path d="M0 292C60 246 120 248 180 290L180 320L0 320Z" fill="#e7c25a" opacity=".85" />
      <Rings x={120} y={150} />
      <Person x={120} shirt="#f2b84b" left={[100, 196]} right={[186, 118]} />
      <Buddy x={36} y={196} body="#ffb3a1" delay="0s" />
      <Buddy x={300} y={206} body="#9ed0e8" delay="-1.1s" />
      <Burst x={120} y={100} />
    </>
  );
}

function BlossomScene() {
  return (
    <>
      <path
        d="M70 80C110 40 250 40 292 96C326 142 316 232 262 268C200 304 110 296 70 236C40 190 36 118 70 80Z"
        fill="#fbd3e6"
        className="onboard-flat__blob"
      />
      <ThemeFlower x={60} y={80} r={18} petal="#f6a6cc" delay="0s" />
      <ThemeFlower x={286} y={206} r={22} petal="#ffc2dd" delay="-1s" />
      <ThemeFlower x={270} y={70} r={12} petal="#ffffff" delay="-2s" />
      {[40, 110, 190, 260].map((x, i) => (
        <ThemePetal key={x} x={x} delay={`${-i * 1.2}s`} color="#f7a8cf" />
      ))}
      <Rings x={96} y={130} />
      <Person x={96} shirt="#c9559a" left={[76, 196]} right={[164, 186]} />
      <Buddy x={40} y={236} body="#b8e0a8" delay="-0.5s" />
      <Buddy x={160} y={250} body="#ffd27a" delay="-1.4s" />
      <Burst x={96} y={96} />
    </>
  );
}

function SageScene() {
  return (
    <>
      <path
        d="M90 96C120 50 230 46 280 90C322 128 306 214 252 254C194 296 102 282 72 224C48 178 60 124 90 96Z"
        fill="#dcecd0"
        className="onboard-flat__blob"
      />
      <path d="M0 300C70 258 130 262 190 300L190 320L0 320Z" fill="#b8d8b0" opacity=".9" />
      <g className="onboard-flat__float">
        <path
          d="M236 250L300 250L292 292L244 292Z"
          fill="#d9946f"
          stroke={INK}
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path d="M268 250C250 230 242 204 254 186C266 204 272 226 268 250Z" fill="#7bb27a" stroke={INK} strokeWidth="3" className="onboard-flat__leaf" />
        <path d="M268 250C286 226 300 208 300 186C284 194 274 220 268 250Z" fill="#8fc78a" stroke={INK} strokeWidth="3" className="onboard-flat__leaf" style={{ animationDelay: "-1s" }} />
        <path d="M268 250C262 220 270 196 286 184C290 204 282 232 268 250Z" fill="#a6d59b" stroke={INK} strokeWidth="3" className="onboard-flat__leaf" style={{ animationDelay: "-0.5s" }} />
      </g>
      <Rings x={150} y={150} />
      <Person x={150} shirt="#8fb7e8" left={[124, 200]} right={[178, 200]} />
      <Buddy x={40} y={214} body="#ffd27a" delay="0s" />
      <Buddy x={206} y={262} body="#ffb3a1" delay="-1.2s" />
      <Burst x={150} y={100} />
    </>
  );
}


function MidnightScene() {
  const stars = [
    [48, 62, 9, 0], [96, 34, 6, -0.8], [262, 46, 8, -1.6], [300, 118, 6, -0.4],
    [36, 150, 5, -1.2], [228, 262, 6, -2], [292, 196, 5, -1.0], [188, 26, 5, -2.6],
  ];
  return (
    <>
      <path
        d="M60 90C40 160 30 240 100 270C180 300 280 280 300 190C320 100 260 40 180 40C110 40 80 50 60 90Z"
        fill="#4b4586"
        className="onboard-flat__blob"
      />
      {stars.map(([x, y, s, d], i) => (
        <path
          key={i}
          d={sparkle(x, y, s)}
          fill="#fff6d8"
          className="mid-twinkle"
          style={{ "--delay": `${d}s` }}
        />
      ))}
      <g className="mid-moon">
        <mask id="midnight-moon-mask">
          <rect x="0" y="0" width="340" height="320" fill="#fff" />
          <circle cx="252" cy="96" r="50" fill="#000" />
        </mask>
        <circle cx="222" cy="118" r="60" fill="#f4e7b5" mask="url(#midnight-moon-mask)" />
      </g>
      <Rings x={120} y={150} />
      <Person x={120} shirt="#9a8fe0" left={[100, 196]} right={[150, 196]} eyesClosed />
      <Buddy x={40} y={206} body="#ffe9a8" delay="0s" />
      <Buddy x={296} y={222} body="#b9b3f2" delay="-1.2s" />
      <Burst x={120} y={100} />
    </>
  );
}

function hexPoints(cx, cy, r) {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i + Math.PI / 6;
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
}

function HoneyScene() {
  const cells = [
    [48, 78, 22, "#f5c98a"], [84, 56, 22, "#f1b869"], [84, 100, 22, "#f7d59e"],
    [262, 226, 22, "#f1b869"], [298, 204, 22, "#f7d59e"], [298, 248, 22, "#f5c98a"],
  ];
  return (
    <>
      <path
        d="M70 80C110 40 250 40 292 96C326 142 316 232 262 268C200 304 110 296 70 236C40 190 36 118 70 80Z"
        fill="#fbe1b8"
        className="onboard-flat__blob"
      />
      {cells.map(([x, y, r, fill], i) => (
        <polygon
          key={i}
          points={hexPoints(x, y, r)}
          fill={fill}
          stroke={INK}
          strokeWidth="2.5"
          className="onboard-flat__float"
          style={{ animationDelay: `${-i * 0.6}s` }}
        />
      ))}
      <Rings x={120} y={150} />
      <Person x={120} shirt="#e8a24a" left={[100, 196]} right={[178, 150]} />
      <Buddy x={40} y={214} body="#ffd27a" delay="0s" />
      <Buddy x={206} y={256} body="#ffb3a1" delay="-1.2s" />
      <Burst x={120} y={100} />
    </>
  );
}

function DuskScene() {
  const stars = [
    [56, 56, 7, 0], [110, 30, 5, -1.1], [262, 50, 6, -0.6], [300, 140, 5, -1.8], [44, 150, 5, -1.4],
  ];
  return (
    <>
      <path
        d="M60 90C40 160 30 240 100 270C180 300 280 280 300 190C320 100 260 40 180 40C110 40 80 50 60 90Z"
        fill="#2a3f52"
        className="onboard-flat__blob"
      />
      {stars.map(([x, y, s, d], i) => (
        <path
          key={i}
          d={sparkle(x, y, s)}
          fill="#fff6d8"
          className="mid-twinkle"
          style={{ "--delay": `${d}s` }}
        />
      ))}
      <circle cx="240" cy="168" r="44" fill="#f2a57a" stroke={INK} strokeWidth="3" className="onboard-flat__float" />
      <path d="M0 262C60 226 130 232 190 268L190 320L0 320Z" fill="#1f3a44" />
      <path d="M150 300C210 270 270 274 340 300L340 320L150 320Z" fill="#274a50" />
      <Rings x={120} y={150} />
      <Person x={120} shirt="#8fb9c9" left={[100, 196]} right={[150, 196]} eyesClosed />
      <Buddy x={40} y={214} body="#9cc9d8" delay="0s" />
      <Buddy x={296} y={222} body="#c9b8f0" delay="-1.2s" />
      <Burst x={120} y={100} />
    </>
  );
}

export function FlatThemeScene({ theme }) {
  const scene =
    theme === "blossom" ? <BlossomScene /> : theme === "sage" ? <SageScene /> : theme === "midnight" ? <MidnightScene /> : theme === "honey" ? <HoneyScene /> : theme === "dusk" ? <DuskScene /> : <SunshineScene />;
  return (
    <div className={`onboard-svg-scene scene-theme scene-${theme}`} aria-hidden="true">
      <svg viewBox="0 0 340 320" fill="none" xmlns="http://www.w3.org/2000/svg">
        {scene}
      </svg>
    </div>
  );
}
