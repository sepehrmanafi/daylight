import React, { useMemo, useState } from "react";
import { ArrowRight, Calendar, Circle, Flag, LayoutGrid, Plus, Repeat2, Sparkles, Tag, X } from "lucide-react";
import { addDaysKey, keyOf, nextWeekKey, parseQuickAdd } from "./quickAddParse.js";
import "./quickAdd.css";

// Phone-only "Add a task" sheet. Used only when adding a new task on a phone.
// Editing an existing task and the desktop form still use TaskEditor.
const uid = () => crypto.randomUUID();
const PRIORITIES = [
  { value: "high", label: "P1", name: "High" },
  { value: "medium", label: "P2", name: "Medium" },
  { value: "low", label: "P3", name: "Low" },
];

export default function QuickAddSheet({ Modal, due, projectId, projects, onSave, onClose }) {
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [pickedDue, setPickedDue] = useState(due ?? "");
  const [priority, setPriority] = useState("medium");
  const [project, setProject] = useState(projectId || "");
  const [repeat, setRepeat] = useState("none");
  const [status, setStatus] = useState("todo");
  const [tagText, setTagText] = useState("");
  const [subs, setSubs] = useState([]);
  const [sub, setSub] = useState("");
  const [saving, setSaving] = useState(false);

  const parsed = useMemo(() => parseQuickAdd(title), [title]);
  const finalDue = parsed.due ?? pickedDue;
  const finalPriority = parsed.priority ?? priority;
  const todayKey = keyOf(new Date());
  const tomorrowKey = addDaysKey(1);
  const nextWeek = nextWeekKey();
  const dateChips = [
    { label: "Today", value: todayKey },
    { label: "Tomorrow", value: tomorrowKey },
    { label: "Next week", value: nextWeek },
    { label: "No date", value: "" },
  ];

  const addSub = () => {
    if (!sub.trim()) return;
    setSubs((s) => [...s, { id: uid(), title: sub.trim(), done: false }]);
    setSub("");
  };

  function submit(e) {
    e.preventDefault();
    if (!parsed.title || saving) return;
    const task = {
      id: uid(),
      title: parsed.title,
      notes,
      projectId: project,
      due: finalDue,
      priority: finalPriority,
      repeat,
      status,
      tags: tagText
        .split(",")
        .map((x) => x.trim().replace(/^#/, ""))
        .filter(Boolean),
      subtasks: subs,
      createdAt: Date.now(),
      completedAt: null,
    };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      onSave(task);
      return;
    }
    setSaving(true);
    window.setTimeout(() => onSave(task), 260);
  }

  return (
    <Modal title="Add a task" onClose={onClose}>
      <form className={`qa-root ${saving ? "is-saving" : ""}`} onSubmit={submit}>
        <h2>One less thing on your mind.</h2>
        <input
          className="task-title-input qa-title"
          aria-label="Task title"
          placeholder="What would you like to do?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          maxLength={200}
        />
        <div className="qa-live" aria-live="polite">
          {parsed.chips.map((c, i) => (
            <span key={`${c.kind}-${c.label}-${i}`} className={`qa-live-chip is-${c.kind}`}>
              {c.label}
            </span>
          ))}
          {parsed.chips.length === 0 && (
            <span className="quick-hint">
              <Sparkles size={12} />
              Try “Read a chapter tomorrow p2”
            </span>
          )}
        </div>

        <div className="qa-group" role="group" aria-label="When">
          <span className="qa-label">
            <Calendar size={14} /> When
          </span>
          <div className="qa-row">
            {dateChips.map((c) => (
              <button
                key={c.label}
                type="button"
                className={`qa-chip ${finalDue === c.value ? "is-active" : ""}`}
                aria-pressed={finalDue === c.value}
                onClick={() => setPickedDue(c.value)}
              >
                {c.label}
              </button>
            ))}
            <label className="qa-chip qa-chip-date">
              <span>Pick</span>
              <input
                type="date"
                aria-label="Date"
                value={finalDue}
                onChange={(e) => setPickedDue(e.target.value)}
              />
            </label>
          </div>
        </div>

        <div className="qa-group" role="group" aria-label="Priority">
          <span className="qa-label">
            <Flag size={14} /> Priority
          </span>
          <div className="qa-row">
            {PRIORITIES.map((p) => (
              <button
                key={p.value}
                type="button"
                className={`qa-chip qa-prio prio-${p.value} ${finalPriority === p.value ? "is-active" : ""}`}
                aria-pressed={finalPriority === p.value}
                onClick={() => setPriority(p.value)}
              >
                <i aria-hidden="true" />
                {p.label} · {p.name}
              </button>
            ))}
          </div>
        </div>

        <div className="qa-group" role="group" aria-label="Project">
          <span className="qa-label">
            <LayoutGrid size={14} /> Project
          </span>
          <div className="qa-row qa-scroll">
            {[{ id: "", name: "Inbox" }, ...projects].map((p) => (
              <button
                key={p.id || "inbox"}
                type="button"
                className={`qa-chip ${project === p.id ? "is-active" : ""}`}
                aria-pressed={project === p.id}
                onClick={() => setProject(p.id)}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        <details className="qa-details">
          <summary>More details</summary>
          <div className="qa-details-body">
            <textarea
              aria-label="Task notes"
              placeholder="A few notes, a little context…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              maxLength={5000}
            />
            <div className="form-grid">
              <label>
                <span>
                  <Repeat2 size={14} /> Repeat
                </span>
                <select aria-label="Repeat" value={repeat} onChange={(e) => setRepeat(e.target.value)}>
                  <option value="none">Does not repeat</option>
                  <option value="daily">Every day</option>
                  <option value="weekly">Every week</option>
                  <option value="monthly">Every month</option>
                </select>
              </label>
              <label>
                <span>
                  <Circle size={14} /> Status
                </span>
                <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
                  <option value="todo">To do</option>
                  <option value="doing">In progress</option>
                </select>
              </label>
              <label>
                <span>
                  <Tag size={14} /> Tags
                </span>
                <input
                  aria-label="Tags"
                  value={tagText}
                  onChange={(e) => setTagText(e.target.value)}
                  placeholder="e.g. home, creative"
                />
              </label>
            </div>
            <div className="subtasks">
              <label className="field-label">
                Little steps <span>{subs.length}</span>
              </label>
              {subs.map((s) => (
                <div className="subtask" key={s.id}>
                  <span>{s.title}</span>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Remove subtask ${s.title}`}
                    onClick={() => setSubs((list) => list.filter((x) => x.id !== s.id))}
                  >
                    <X size={13} />
                  </button>
                </div>
              ))}
              <div className="subtask-add">
                <Plus size={16} />
                <input
                  aria-label="New subtask"
                  placeholder="Break it into a smaller step…"
                  value={sub}
                  onChange={(e) => setSub(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addSub();
                    }
                  }}
                />
                <button type="button" onClick={addSub}>
                  Add
                </button>
              </div>
            </div>
          </div>
        </details>

        <div className="modal-actions">
          <button type="button" className="text-btn" onClick={onClose}>
            Cancel
          </button>
          <button className="btn dark" type="submit" disabled={!parsed.title}>
            Add task
            <ArrowRight size={16} />
          </button>
        </div>
      </form>
    </Modal>
  );
}
