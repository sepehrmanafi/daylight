import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, Volume2, VolumeX, Plus, Minus, Target, Bell, BellOff } from "lucide-react";
import { playHalfwayChime, startAmbientSound, stopAmbientSound } from "./audio.js";
import { FocusCelebrate } from "./FocusRefresh.jsx";
import { DewMascot, dewStage } from "./DewMascot.jsx";
import { FocusDial } from "./FocusDial.jsx";
import { markAway, isAway } from "./focusAway.js";
import "./phoneFocus.css";

const LENGTHS = [5, 10, 15, 25, 30, 45, 60];
const SOUNDS = [
  { id: "brown", label: "Brown" },
  { id: "pink", label: "Pink" },
  { id: "rain", label: "Rain" },
  { id: "waves", label: "Waves" },
];
const STAGE_KEY = "daylight.dewStage";

const BUBBLE = {
  idle: "Hi! I'm ready when you are.",
  focus: "Shh... we're focusing together.",
  rest: "Stretch, sip some water, breathe.",
  sleep: "Taking a breather? I'll wait right here.",
  away: "You left me! Come back and we'll start again.",
  cheer: "You did it! I'm so proud of you.",
};

function readFlag(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : raw === "on";
  } catch {
    return fallback;
  }
}

function writeFlag(key, on) {
  try {
    localStorage.setItem(key, on ? "on" : "off");
  } catch {}
}

function dayKey(value) {
  const d = new Date(value);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function streakDays(sessions) {
  const days = new Set(sessions.map((s) => dayKey(s.at)));
  const d = new Date();
  let n = 0;
  while (days.has(dayKey(d))) {
    n += 1;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

function formatTime(totalSec) {
  const s = Math.max(0, Math.floor(totalSec));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function PhoneFocus({
  seconds,
  timer,
  tasks,
  profile,
  onToggle,
  onReset,
  onSelect,
  onAdjustDuration,
  onSetDuration,
  sessions = [],
  celebrateId = null,
}) {
  const total = (timer.duration || profile.focus || 25) * 60;
  const ratio = total > 0 ? Math.min(1, Math.max(0, 1 - seconds / total)) : 0;
  const mode = timer.mode === "break" ? "break" : "focus";
  const minutes = Math.round(total / 60);

  const [sound, setSound] = useState(false);
  const [soundType, setSoundType] = useState("brown");
  const [bellOn, setBellOn] = useState(() => readFlag("daylight.focusBell", false));
  const [autoNext, setAutoNext] = useState(() => readFlag("daylight.autoNext", true));
  const [celebrating, setCelebrating] = useState(false);
  const [stageUp, setStageUp] = useState(null);

  const initialCelebrate = useRef(celebrateId);
  const prevSeconds = useRef(seconds);
  const timerRef = useRef(timer);
  timerRef.current = timer;

  // Stop ambient sound when leaving the page
  useEffect(() => () => stopAmbientSound(), []);

  // Cheer only when a session finishes while this page is open
  useEffect(() => {
    if (!celebrateId || celebrateId === initialCelebrate.current) return;
    setCelebrating(true);
    const t = setTimeout(() => setCelebrating(false), 2800);
    return () => clearTimeout(t);
  }, [celebrateId]);

  // Halfway bell: rings once when the countdown crosses half of the session
  useEffect(() => {
    const before = prevSeconds.current;
    prevSeconds.current = seconds;
    if (bellOn && timer.running && mode === "focus" && before > total / 2 && seconds <= total / 2 && seconds > 0) {
      playHalfwayChime();
    }
  }, [seconds]);

  // Leaving the page during a running session makes Dew sad
  useEffect(() => {
    const leave = () => {
      const t = timerRef.current;
      if (t.running && t.until) markAway(t.until);
    };
    const onVisibility = () => {
      if (document.hidden) leave();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", leave);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", leave);
      leave();
    };
  }, []);
  const away = isAway(timer.until) && (timer.running || seconds === 0);

  // Dew grows with lifetime focus time. A stage-up gets its own moment.
  const lifetime = sessions.reduce((n, s) => n + s.minutes, 0);
  const stage = dewStage(lifetime);
  useEffect(() => {
    let stored = null;
    try {
      const v = localStorage.getItem(STAGE_KEY);
      stored = v === null ? null : Number(v);
    } catch {}
    try {
      localStorage.setItem(STAGE_KEY, String(stage.index));
    } catch {}
    if (stored !== null && stage.index > stored) {
      setStageUp(stage.name);
      const t = setTimeout(() => setStageUp(null), 3800);
      return () => clearTimeout(t);
    }
  }, [stage.index]);

  const state = celebrating
    ? "cheer"
    : away
      ? "away"
      : timer.running
        ? mode === "focus"
          ? "focus"
          : "rest"
        : seconds < total
          ? "sleep"
          : "idle";

  const today = dayKey(Date.now());
  const todaySessions = sessions.filter((s) => dayKey(s.at) === today);
  const todayMinutes = todaySessions.reduce((n, s) => n + s.minutes, 0);
  const streak = streakDays(sessions);

  const doneOnTask = timer.taskId ? sessions.filter((s) => s.taskId === timer.taskId).length : 0;
  const inCycle = doneOnTask === 0 ? 0 : doneOnTask % 4 === 0 ? 4 : doneOnTask % 4;

  const finishTime = () => {
    if (!seconds) return "";
    return new Date(Date.now() + seconds * 1000).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  };

  const toggleBell = () => {
    setBellOn((v) => {
      writeFlag("daylight.focusBell", !v);
      return !v;
    });
  };
  const toggleAutoNext = () => {
    setAutoNext((v) => {
      writeFlag("daylight.autoNext", !v);
      return !v;
    });
  };
  const toggleSound = () => {
    if (sound) {
      stopAmbientSound();
      setSound(false);
    } else {
      startAmbientSound(soundType, 0.4);
      setSound(true);
    }
  };
  const changeSound = (id) => {
    setSoundType(id);
    if (sound) startAmbientSound(id, 0.4);
  };

  const running = timer.running;
  const canChangeLength = !running && mode === "focus";

  return (
    <section className={`pf is-${state} ${running ? "is-running" : ""}`} aria-label="Focus">
      <header className="pf-top">
        <div className="pf-modes" role="group" aria-label="Mode">
          <button
            type="button"
            className={`pf-mode ${mode === "focus" ? "is-active" : ""}`}
            aria-pressed={mode === "focus"}
            onClick={() => onReset("focus")}
          >
            Focus
          </button>
          <button
            type="button"
            className={`pf-mode ${mode === "break" ? "is-active" : ""}`}
            aria-pressed={mode === "break"}
            onClick={() => onReset("break")}
          >
            Short break
          </button>
        </div>
        <div className="pf-tools">
          <button
            type="button"
            className={`pf-tool ${bellOn ? "is-on" : ""}`}
            aria-pressed={bellOn}
            aria-label={bellOn ? "Halfway bell on" : "Halfway bell off"}
            title="A soft bell at the halfway point"
            onClick={toggleBell}
          >
            {bellOn ? <Bell size={18} /> : <BellOff size={18} />}
          </button>
          <button
            type="button"
            className={`pf-tool ${sound ? "is-on" : ""}`}
            aria-pressed={sound}
            aria-label={sound ? "Mute ambient audio" : "Play ambient sound"}
            title="Calming ambient sound"
            onClick={toggleSound}
          >
            {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
        </div>
      </header>

      {sound && (
        <div className="pf-sounds" role="group" aria-label="Sound choice">
          {SOUNDS.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`pf-sound ${soundType === s.id ? "is-active" : ""}`}
              aria-pressed={soundType === s.id}
              onClick={() => changeSound(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>
      )}

      <div className="pf-hero">
        <div className="pf-glow" aria-hidden="true" />
        <DewMascot state={state} stage={stage.index} />
        <p className="pf-bubble" aria-live="polite">
          {BUBBLE[state]}
        </p>
        <div className="pf-stage">
          <div className="pf-stage-line">
            <b>{stage.name}</b>
            <span>
              {stage.nextName ? `${stage.left} min to ${stage.nextName}` : "Max stage reached"}
            </span>
          </div>
          <div className="pf-stage-bar" aria-hidden="true">
            <i style={{ width: `${Math.round(stage.progress * 100)}%` }} />
          </div>
        </div>
      </div>

      <FocusDial ratio={ratio} running={running}>
        <div className="pf-dial-inner">
          <span className="pf-status">
            <span className={`pf-dot ${running ? "is-on" : ""}`} aria-hidden="true" />
            {running ? (mode === "focus" ? "Flow state" : "Break time") : "Ready"}
          </span>
          <div className="big-clock pf-clock" aria-label="Time remaining">
            {formatTime(seconds)}
          </div>
          {running && seconds > 0 && <span className="pf-finish">Finishes around {finishTime()}</span>}
        </div>
      </FocusDial>

      <div className="pf-task">
        <label className="pf-task-select">
          <Target size={18} aria-hidden="true" />
          <select
            aria-label="Task to focus on"
            value={timer.taskId || ""}
            onChange={(e) => onSelect(e.target.value)}
          >
            <option value="">Just quiet, unstructured flow</option>
            {tasks
              .filter((t) => t.status !== "done" || t.id === timer.taskId)
              .map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
          </select>
        </label>
        <div className="pf-pomo" aria-label={`Pomodoros on this task: ${doneOnTask}`}>
          <div className="pf-pomo-dots" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={`pf-pomo-dot ${i < inCycle ? "is-done" : ""}`} style={{ "--i": i }} />
            ))}
          </div>
          <p>
            {!timer.taskId
              ? "Link a task to track its pomodoros."
              : doneOnTask === 0
                ? "No pomodoros on this task yet."
                : `${doneOnTask} ${doneOnTask === 1 ? "pomodoro" : "pomodoros"} on this task`}
          </p>
        </div>
      </div>

      {canChangeLength && (
        <div className="pf-lengths" role="group" aria-label="Session length">
          {LENGTHS.map((m) => {
            const active = minutes === m;
            return (
              <button
                key={m}
                type="button"
                className={`pf-length ${active ? "is-active" : ""}`}
                aria-pressed={active}
                onClick={() => onSetDuration?.(m)}
              >
                {m}m
              </button>
            );
          })}
        </div>
      )}

      <div className="pf-adjust">
        <button type="button" className="pf-step" onClick={() => onAdjustDuration?.(-5)} aria-label="Subtract 5 minutes">
          <Minus size={16} /> 5m
        </button>
        <span className="pf-total">Total {minutes} min</span>
        <button type="button" className="pf-step" onClick={() => onAdjustDuration?.(5)} aria-label="Add 5 minutes">
          <Plus size={16} /> 5m
        </button>
      </div>

      <div className="pf-actions">
        <button type="button" className={`pf-primary ${running ? "is-active" : ""}`} onClick={onToggle}>
          {running ? <Pause size={20} /> : <Play size={20} />}
          <span>{running ? "Pause session" : "Start session"}</span>
        </button>
        <button type="button" className="pf-reset" onClick={() => onReset()} aria-label="Reset timer" title="Reset to default duration">
          <RotateCcw size={18} />
        </button>
      </div>

      <button type="button" className={`pf-auto ${autoNext ? "is-on" : ""}`} aria-pressed={autoNext} onClick={toggleAutoNext}>
        <span className="pf-auto-dot" aria-hidden="true" />
        <span>
          Auto-start next: {autoNext ? "on" : "off"}
          <small>Break after focus, then focus again.</small>
        </span>
      </button>

      <section className="pf-stats" aria-label="Today">
        <div>
          <b>{todaySessions.length}</b>
          <span>sessions today</span>
        </div>
        <div>
          <b>
            {todayMinutes}
            <small> min</small>
          </b>
          <span>focused today</span>
        </div>
        <div>
          <b>
            {streak}
            <small> {streak === 1 ? "day" : "days"}</small>
          </b>
          <span>streak</span>
        </div>
      </section>

      {stageUp && (
        <div className="pf-stageup" role="status">
          <span>Dew grew into {stageUp}!</span>
        </div>
      )}
      {celebrating && <FocusCelebrate />}
    </section>
  );
}
