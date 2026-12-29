import React, { useRef, useState, useEffect } from "react";
import {
  Sun,
  Leaf,
  Moon,
  ArrowRight,
  ArrowLeft,
  Check,
  BriefcaseBusiness,
  Heart,
  Sparkles,
  ShieldCheck,
  Timer,
  Target,
  ChevronRight,
  Bell,
} from "lucide-react";
import { themeVars, useThemeChrome } from "./themes.js";
import ThemePreview from "./ThemePreview.jsx";
import InteractiveSlider from "./InteractiveSlider.jsx";
import {
  IllustrationStep1,
  IllustrationStep2,
  IllustrationStep3,
  IllustrationStep4,
  IllustrationThemeStep4,
} from "./OnboardingIllustrations.jsx";
import { useSwipe } from "./useSwipe.js";
import "./flatControls.css";
import "./bottomBars.css";
import "./journeyMotion.css";
import "./journeyRefresh.css";
import SparkBurst from "./MotionBurst.jsx";
import { turnOnReminders, isIosBrowser, DEFAULT_SLOT } from "./reminders.js";
import "./journeyReminder.css";

const stories = [
  {
    kicker: "WELCOME TO DAYLIGHT",
    title: (
      <>
        A calm space for
        <br />
        <em>your biggest ideas.</em>
      </>
    ),
    copy: "Quiet the noise. Organize your life, creative projects, and daily tasks in one tranquil space.",
    art: "onboard-momentum",
    color: "#f6c588",
  },
  {
    kicker: "STREAMLINED WORKFLOW",
    title: (
      <>
        Focus on what
        <br />
        <em>truly matters.</em>
      </>
    ),
    copy: "Break down ambitious visions into gentle, bite-sized daily rituals without feeling overwhelmed.",
    art: "onboard-space",
    color: "#efc5d8",
  },
  {
    kicker: "DEEP WORK WITHOUT LIMITS",
    title: (
      <>
        Enter flow on
        <br />
        <em>your own terms.</em>
      </>
    ),
    copy: "An open-ended, tranquil focus environment designed to foster genuine creative momentum.",
    art: "focus-sculpture",
    color: "#d2c3ec",
  },
  {
    kicker: "YOUR SANCTUARY",
    title: (
      <>
        Work with clarity,
        <br />
        <em>anywhere.</em>
      </>
    ),
    copy: "Zero intrusive trackers or noisy alerts. Just you, your day, and room for possibility.",
    art: "mindful-morning",
    color: "#e1e7c8",
  },
];

// Phone adds one reminder step before the palette step. Desktop stays as it was.
const REMINDER_STORY = {
  kicker: "GENTLE REMINDERS",
  title: (
    <>
      Little nudges,
      <br />
      <em>only if you wish.</em>
    </>
  ),
  copy: "One calm reminder a day, at the time you choose. Never more, and never with your habit names.",
  color: "#e1e7c8",
};
const SCREENS_PHONE = ["name", "areas", "rhythm", "reminder", "palette"];
const SCREENS_DESKTOP = ["name", "areas", "rhythm", "palette"];
const HEADINGS = {
  name: "What should we call you?",
  areas: "What matters to you?",
  rhythm: "What feels manageable?",
  palette: "Ready for a fresh start?",
};
const SUBHEADINGS = {
  name: "A few small choices. A space that’s actually yours.",
  areas: "Pick your life areas. We’ll make them your first projects.",
  rhythm: "A realistic pace feels better than an impossible plan.",
  palette: "Every space in Daylight begins right here.",
};
const REMINDER_NOTES = {
  denied: "Notifications are blocked for Daylight. You can allow them later in your browser or phone settings.",
  notset: "Reminders aren’t set up in this copy of Daylight yet. You can turn them on later in Settings.",
  unsupported: "This browser can’t send reminders, so we’ll skip them for now.",
};

export default function SetupJourney({
  initialProfile,
  areas,
  themes,
  onFinish,
  phone = false,
}) {
  const [p, setP] = useState(initialProfile),
    [step, setStep] = useState(0),
    [direction, setDirection] = useState(1);
  const [furthest, setFurthest] = useState(0);
  const heading = useRef(null);
  const screens = phone ? SCREENS_PHONE : SCREENS_DESKTOP;
  const LAST = screens.length - 1;
  const kind = screens[step];
  const isPalette = kind === "palette";
  const total = String(screens.length).padStart(2, "0");
  const [ios] = useState(() => isIosBrowser());
  const [remBusy, setRemBusy] = useState(false);
  const [remMsg, setRemMsg] = useState("");

  async function turnOn() {
    setRemBusy(true);
    setRemMsg("");
    try {
      await turnOnReminders(p.reminders?.slot || DEFAULT_SLOT);
      change(step + 1);
    } catch (e) {
      setRemMsg(
        REMINDER_NOTES[e?.message] ||
          "We couldn’t turn reminders on just now. You can try again later in Settings.",
      );
    } finally {
      setRemBusy(false);
    }
  }

  const upd = (key, value) => setP((prev) => ({ ...prev, [key]: value }));

  const change = (n) => {
    n = Math.max(0, Math.min(LAST, n));
    if (n > 1 && !p.areas.length) n = 1;
    if (n === step || (n > step && kind === "areas" && !p.areas.length)) return;
    setDirection(n > step ? 1 : -1);
    setStep(n);
    setFurthest((v) => Math.max(v, n));
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "instant" });
      heading.current?.focus({ preventScroll: true });
    });
  };

  const next = () => {
    if (step < LAST) change(step + 1);
    else
      onFinish({
        ...p,
        name: p.name.trim() || "friend",
        routine: p.routine || "Anytime",
      });
  };

  const swipe = useSwipe(
    () => {
      if (step < LAST) change(step + 1);
    },
    () => change(step - 1),
  );

  const story =
    kind === "reminder" ? REMINDER_STORY : stories[Math.min(step, 3)];
  useThemeChrome(isPalette ? p.theme : "sunshine");

  return (
    <div
      className={`setup-journey ${isPalette ? "is-palette-step" : ""}`}
      data-theme={isPalette ? p.theme : undefined}
      style={{
        ...themeVars(p.theme),
        "--story-color": isPalette ? themes[p.theme].tokens.hero : story.color,
        "--journey-dir": direction,
      }}
    >
      {isPalette && (
        <div
          key={p.theme}
          className="journey-wash"
          aria-hidden="true"
          style={{
            "--wash": themes[p.theme].tokens.hero,
            "--wash-soft": themes[p.theme].tokens.cardA,
          }}
        />
      )}
      <header className="journey-header">
        <div className="journey-brand">
          <Sun size={24} />
          daylight<span>.</span>
        </div>
        <button
          className="journey-skip"
          onClick={() =>
            onFinish({
              ...p,
              name: p.name.trim() || "friend",
              areas: p.areas.length ? p.areas : initialProfile.areas,
              routine: p.routine || "Anytime",
            })
          }
        >
          Use these defaults <ArrowRight size={14} />
        </button>
      </header>
      <main
        className="journey-stage"
        aria-roledescription="carousel"
        aria-label="Make Daylight yours"
        onKeyDown={(e) => {
          if (e.target.closest("button,input,textarea,select")) return;
          if (e.key === "ArrowRight") {
            e.preventDefault();
            if (step < LAST) change(step + 1);
          }
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            change(step - 1);
          }
        }}
        {...swipe}
      >
        <div
          className="journey-slide"
          key={step}
          role="group"
          aria-roledescription="slide"
          aria-label={`Step ${step + 1} of ${screens.length}`}
        >
          {/* Animated Onboarding Poster with bespoke illustrations */}
          <section className="journey-poster">
            <div className="journey-art">
              {kind === "name" ? (
                <IllustrationStep1 />
              ) : kind === "areas" ? (
                <IllustrationStep2 />
              ) : kind === "rhythm" ? (
                <IllustrationStep3 />
              ) : isPalette && p.theme === "midnight" ? (
                <>
                  <div className="midnight-flat-scene">
                    <IllustrationThemeStep4 key={p.theme} theme={p.theme} />
                    <span>A little calm. A softer glow.</span>
                  </div>
                  <div
                    className="night-illustration"
                    aria-label="A quiet moonlit sky"
                  >
                    <Moon size={115} strokeWidth={0.9} />
                    <i />
                    <i />
                    <i />
                    <i />
                    <span>A little calm. A softer glow.</span>
                  </div>
                </>
              ) : isPalette ? (
                <IllustrationThemeStep4 key={p.theme} theme={p.theme} />
              ) : (
                <IllustrationStep4 />
              )}
              <SparkBurst key={isPalette ? `t-${p.theme}` : `s-${step}`} />
              <span className="journey-orbit">
                <Sparkles size={23} />
              </span>
            </div>
            <div className="journey-story">
              <span>
                {story.kicker} · STEP {step + 1}
              </span>
              <h2>{story.title}</h2>
              <p>{story.copy}</p>
            </div>
            <span className="poster-index">
              0{step + 1}
              <i> / {total}</i>
            </span>
          </section>

          {/* Onboarding-style Questions Flow */}
          <section className="journey-questions">
            <div className="journey-question-heading">
              <span className="journey-eyebrow">
                MAKE IT YOURS · 0{step + 1} / {total}
              </span>
              <h1 ref={heading} tabIndex={-1}>
                {kind === "reminder"
                  ? ios
                    ? "Add Daylight to your Home Screen"
                    : "Gentle reminders, if you want them"
                  : HEADINGS[kind]}
              </h1>
              <p>
                {kind === "reminder"
                  ? ios
                    ? "Reminders work from the app on your Home Screen."
                    : "One calm reminder a day, at a time you choose."
                  : SUBHEADINGS[kind]}
              </p>
            </div>

            {kind === "name" && (
              <>
                <div className="journey-field">
                  <label htmlFor="name-input">What should we call you?</label>
                  <input
                    id="name-input"
                    value={p.name}
                    placeholder="Your name or nickname"
                    maxLength={28}
                    onChange={(e) => upd("name", e.target.value)}
                    autoFocus
                  />
                </div>
                <fieldset>
                  <legend>What brings you to Daylight?</legend>
                  <div className="journey-purposes">
                    {[
                      {
                        name: "Everyday life",
                        desc: "Small steps, gentle habits, less mental clutter.",
                        icon: Heart,
                      },
                      {
                        name: "Work & projects",
                        desc: "Big ideas, milestones, deep quiet focus.",
                        icon: BriefcaseBusiness,
                      },
                      {
                        name: "Everything together",
                        desc: "A calm blend of work, home, and mindful moments.",
                        icon: Sparkles,
                      },
                    ].map(({ name, desc, icon: Icon }) => (
                      <button
                        key={name}
                        className={p.purpose === name ? "selected" : ""}
                        aria-pressed={p.purpose === name}
                        onClick={() =>
                          setP((prev) => ({
                            ...prev,
                            purpose: name,
                            areas:
                              name === "Work & projects"
                                ? ["Work", "Learning", "Creative"]
                                : name === "Everyday life"
                                  ? ["Personal", "Wellbeing", "Travel"]
                                  : initialProfile.areas,
                          }))
                        }
                      >
                        <Icon size={19} />
                        <span>{name}</span>
                        <i>{p.purpose === name && <Check size={13} />}</i>
                      </button>
                    ))}
                  </div>
                </fieldset>
                <p className="journey-helper">
                  <Sparkles size={14} />
                  Your answer shapes your suggested projects.
                </p>
              </>
            )}

            {kind === "areas" && (
              <>
                <div className="journey-areas">
                  {areas.map((a) => (
                    <button
                      key={a.name}
                      className={`area-choice ${p.areas.includes(a.name) ? "selected" : ""}`}
                      aria-pressed={p.areas.includes(a.name)}
                      onClick={() =>
                        upd(
                          "areas",
                          p.areas.includes(a.name)
                            ? p.areas.filter((x) => x !== a.name)
                            : [...p.areas, a.name],
                        )
                      }
                    >
                      <a.icon size={22} />
                      <b>{a.name}</b>
                      <small>{a.desc}</small>
                      <i>{p.areas.includes(a.name) && <Check size={12} />}</i>
                    </button>
                  ))}
                </div>
                <p className="journey-helper" aria-live="polite">
                  {p.areas.length
                    ? `${p.areas.length} spaces to make your own.`
                    : "Choose at least one space to continue."}
                </p>
              </>
            )}

            {kind === "rhythm" && (
              <>
                <fieldset>
                  <legend className="sr-only">What feels like a good daily task goal?</legend>
                  <InteractiveSlider
                    label="Daily little wins goal"
                    value={p.goal}
                    unit="tasks"
                    ariaLabel="Daily task goal slider"
                    onChange={(val) => upd("goal", val)}
                    options={[
                      { value: 3, desc: "Easy does it" },
                      { value: 5, desc: "A steady flow" },
                      { value: 8, desc: "Feeling ambitious" },
                    ]}
                  />
                </fieldset>

                {/* Starting rhythm selector: unconstrained, open-ended focus mode */}
                <fieldset>
                  <legend className="sr-only">Optional starting rhythm (can be adjusted anytime)</legend>
                  <InteractiveSlider
                    label="Starting focus rhythm"
                    value={p.focus || 25}
                    unit="min"
                    ariaLabel="Focus duration slider"
                    onChange={(val) => upd("focus", val)}
                    options={[
                      { value: 15, desc: "A quick reset" },
                      { value: 25, desc: "A little focus" },
                      { value: 50, desc: "Deep work" },
                    ]}
                  />
                </fieldset>

                <fieldset>
                  <legend>When does a little focus fit your day?</legend>
                  <div className="journey-routine">
                    {["Morning", "Afternoon", "Evening", "Anytime"].map((r) => (
                      <button
                        key={r}
                        aria-pressed={(p.routine || "Anytime") === r}
                        className={
                          (p.routine || "Anytime") === r ? "selected" : ""
                        }
                        onClick={() => upd("routine", r)}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <p className="journey-helper">
                  A gentle cue on Home, not a notification. Focus is open-ended whenever you start.
                </p>
              </>
            )}

            {kind === "reminder" &&
              (ios ? (
                <ol className="journey-reminder-steps">
                  <li>Tap the Share button in Safari.</li>
                  <li>Choose “Add to Home Screen”.</li>
                  <li>Open Daylight from your Home Screen to turn on reminders.</li>
                </ol>
              ) : (
                <div className="journey-reminder">
                  <div className="journey-reminder-actions">
                    <button
                      type="button"
                      className="journey-reminder-on"
                      disabled={remBusy}
                      onClick={turnOn}
                    >
                      <Bell size={18} />
                      {remBusy ? "Working…" : "Turn on reminders"}
                    </button>
                    <button
                      type="button"
                      className="journey-reminder-off"
                      disabled={remBusy}
                      onClick={() => change(step + 1)}
                    >
                      Not now
                    </button>
                  </div>
                  {remMsg && (
                    <p className="journey-helper" role="status">
                      {remMsg}
                    </p>
                  )}
                </div>
              ))}

            {isPalette && (
              <>
                <fieldset>
                  <legend>Choose your everyday palette</legend>
                  <div className="journey-palettes">
                    {Object.entries(themes).map(([id, t]) => (
                      <button
                        key={id}
                        style={{
                          "--swatch": t.mode === "dark" ? "#242938" : t.color,
                        }}
                        data-theme-option={id}
                        aria-pressed={p.theme === id}
                        className={p.theme === id ? "selected" : ""}
                        onClick={() => upd("theme", id)}
                      >
                        <i>
                          {p.theme === id ? (
                            <Check size={17} />
                          ) : id === "dusk" ? (
                            <Leaf size={17} />
                          ) : t.mode === "dark" ? (
                            <Moon size={17} />
                          ) : null}
                        </i>
                        <span>
                          {t.name}
                          <small>{t.desc}</small>
                        </span>
                      </button>
                    ))}
                  </div>
                </fieldset>
                <ThemePreview value={p.theme} />
                <div className="journey-recap">
                  <span>
                    <Target size={18} />
                    <b>{p.goal}</b> daily little wins
                  </span>
                  <span>
                    <Timer size={18} />
                    <b>Open-ended</b> focus mode
                  </span>
                  <span>
                    <Sun size={18} />
                    <b>{p.routine || "Anytime"}</b> is your time
                  </span>
                </div>
                <label className="journey-examples">
                  <input
                    type="checkbox"
                    checked={p.examples}
                    onChange={(e) => upd("examples", e.target.checked)}
                  />
                  <span>
                    Start with a little inspiration
                    <small>
                      Add editable sample tasks and everyday rituals.
                    </small>
                  </span>
                </label>
                <p className="journey-helper">
                  <ShieldCheck size={14} />
                  No account. Your workspace stays in this browser.
                </p>
              </>
            )}
          </section>
        </div>
      </main>
      <footer className="journey-footer">
        <button
          className="journey-back"
          onClick={() => change(step - 1)}
          disabled={step === 0}
          aria-label="Previous onboarding slide"
        >
          <ArrowLeft size={21} />
        </button>
        <div className="journey-dots" aria-label="Onboarding progress">
          {screens.map((_, i) => (
            <button
              key={i}
              disabled={i > furthest}
              aria-label={`Go to onboarding step ${i + 1}`}
              aria-current={step === i ? "step" : undefined}
              onClick={() => change(i)}
            >
              <i />
            </button>
          ))}
        </div>
        <button
          className="journey-next"
          disabled={kind === "areas" && !p.areas.length}
          onClick={next}
        >
          {isPalette ? "Let the good days begin" : "Continue"}
          <ArrowRight size={19} />
        </button>
      </footer>
    </div>
  );
}
