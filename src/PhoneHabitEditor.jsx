import React, { useState } from "react";
import { Check, Sparkles, Trash2 } from "lucide-react";
import { RITUAL_TIMES, ritualTime } from "./rituals.js";
import { RITUAL_ICONS, ritualIcon } from "./ritualIcons.js";

// Phone-only editor for a ritual (habit). Desktop keeps HabitEditor in main.jsx.
const uid = () => crypto.randomUUID();

// Starter rituals. Tapping one fills the name, the icon and a time of day.
const SUGGESTIONS = [
  { title: "Morning sunlight", icon: "sun", time: "morning" },
  { title: "Drink a glass of water", icon: "water", time: "anytime" },
  { title: "Take a 10-minute walk", icon: "walk", time: "afternoon" },
  { title: "Stretch or move", icon: "move", time: "morning" },
  { title: "Write one line in a journal", icon: "journal", time: "evening" },
  { title: "Be kind to yourself", icon: "heart", time: "anytime" },
  { title: "Listen to a favourite song", icon: "music", time: "afternoon" },
  { title: "Eat a piece of fruit", icon: "fruit", time: "afternoon" },
  { title: "Three slow breaths", icon: "breathe", time: "evening" },
  { title: "Sleep before 11", icon: "moon", time: "evening" },
];

export default function PhoneHabitEditor({ Modal, habit, onSave, onDelete, onClose }) {
  const [h, setH] = useState(
    habit || { id: uid(), title: "", icon: "leaf", history: [] },
  );
  const [saving, setSaving] = useState(false);
  const name = h.title.trim();
  const time = ritualTime(h);
  const timeIndex = Math.max(0, RITUAL_TIMES.findIndex((t) => t.id === time));
  const Icon = ritualIcon(h.icon);
  const timeLabel = RITUAL_TIMES[timeIndex].label;

  function submit(e) {
    e.preventDefault();
    if (!name || saving) return;
    const next = { ...h, title: name, time };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      onSave(next);
      return;
    }
    setSaving(true);
    window.setTimeout(() => onSave(next), 720);
  }

  return (
    <Modal title="Your daily ritual" onClose={onClose}>
      <form className={`ph-habit ${saving ? "is-saving" : ""}`} onSubmit={submit}>
        <div className="ph-habit-hero">
          <span key={h.icon} className="ph-habit-badge" aria-hidden="true">
            <Icon size={28} />
          </span>
          <div>
            <h2>{habit ? "A ritual, reimagined." : "Small things. Good days."}</h2>
            <p>Choose one little thing you’d like to do every day.</p>
          </div>
        </div>

        {!habit && (
          <div className="ph-habit-suggest">
            <span className="ph-label">
              <Sparkles size={14} /> Need an idea?
            </span>
            <div className="ph-habit-suggest-row">
              {SUGGESTIONS.map((s, k) => {
                const SI = ritualIcon(s.icon);
                return (
                  <button
                    key={s.title}
                    type="button"
                    style={{ "--k": k }}
                    className={name === s.title ? "is-on" : ""}
                    onClick={() => setH({ ...h, title: s.title, icon: s.icon, time: s.time })}
                  >
                    <SI size={14} />
                    {s.title}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <label className="field-label" htmlFor="ph-habit-name">
          Your daily ritual
        </label>
        <div className="ph-habit-field">
          <input
            id="ph-habit-name"
            aria-label="Habit name"
            required
            placeholder="e.g. Take a 10-minute walk"
            maxLength={80}
            value={h.title}
            onChange={(e) => setH({ ...h, title: e.target.value })}
          />
          <small aria-hidden="true">{h.title.length}/80</small>
        </div>

        <span className="field-label">Pick a little icon</span>
        <div className="ph-habit-icons" role="radiogroup" aria-label="Icon">
          {RITUAL_ICONS.map(({ id, label, Icon: I }) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={h.icon === id}
              aria-label={`${id} icon`}
              className={h.icon === id ? "is-on" : ""}
              onClick={() => setH({ ...h, icon: id })}
            >
              <I size={22} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <span className="field-label">When in your day?</span>
        <div
          className="ph-habit-times"
          role="radiogroup"
          aria-label="When in your day"
          style={{ "--n": RITUAL_TIMES.length, "--i": timeIndex }}
        >
          <span className="ph-habit-thumb" aria-hidden="true" />
          {RITUAL_TIMES.map((t) => (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={time === t.id}
              className={time === t.id ? "is-on" : ""}
              onClick={() => setH({ ...h, time: t.id })}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="ph-habit-preview" aria-live="polite">
          <span
            key={`${h.icon}-${time}`}
            className="ph-habit-preview-icon"
            aria-hidden="true"
          >
            <Icon size={20} />
          </span>
          <div>
            <b>{name || "Your ritual name"}</b>
            <small>{timeLabel} · One kind thing for yourself.</small>
          </div>
        </div>

        <p className="ph-habit-note">You can change this later.</p>

        <div className="modal-actions">
          {habit ? (
            <button
              type="button"
              className="text-btn danger"
              onClick={() => onDelete(h.id)}
            >
              <Trash2 size={16} />
              Remove ritual
            </button>
          ) : (
            <button type="button" className="text-btn" onClick={onClose}>
              Cancel
            </button>
          )}
          <button type="submit" className="btn dark" disabled={!name}>
            Save ritual
            <Check size={16} />
          </button>
        </div>

        {saving && (
          <div className="ph-habit-stamp" aria-hidden="true">
            <span>
              <Check size={18} />
              Saved
            </span>
          </div>
        )}
      </form>
    </Modal>
  );
}
