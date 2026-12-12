import React, { useMemo, useState } from "react";
import { ArrowRight, Calendar, Check, Circle, Clock, Flag, LayoutGrid, Play, Plus, Repeat2, Sparkles, Tag, Trash2, X } from "lucide-react";
import { addDaysKey, keyOf, nextWeekKey, parseQuickAdd } from "./quickAddParse.js";
import { RITUAL_TIMES, suggestTaskTime, taskTime } from "./rituals.js";
import "./quickAdd.css";

// Phone-only task sheet. Used for adding a new task and for editing an existing one on phones.
// Desktop keeps TaskEditor.
const uid = () => crypto.randomUUID();
const PRIORITIES = [
  { value: "high", label: "P1", name: "High" },
  { value: "medium", label: "P2", name: "Medium" },
  { value: "low", label: "P3", name: "Low" },
];
const buzz = () => {
  try {
    navigator.vibrate?.(8);
  } catch {}
};

export default function QuickAddSheet({
  Modal,
  task,
  due,
  projectId,
  projects,
  habits = [],
  onSave,
  onDelete,
  onFocus,
  onClose,
}) {
  const editing = !!task;
  const [title, setTitle] = useState(task?.title || "");
  const [notes, setNotes] = useState(task?.notes || "");
  const [pickedDue, setPickedDue] = useState(editing ? task.due || "" : due ?? "");
  const [priority, setPriority] = useState(task?.priority || "medium");
  const [project, setProject] = useState(editing ? task.projectId || "" : projectId || "");
  const [repeat, setRepeat] = useState(task?.repeat || "none");
  const [status, setStatus] = useState(task?.status === "doing" ? "doing" : "todo");
  const [tagText, setTagText] = useState(task?.tags?.join(", ") || "");
  // null = the user has not picked a time yet, so the suggestion is used.
  const [pickedTime, setPickedTime] = useState(editing ? taskTime(task) : null);
  const [subs, setSubs] = useState(task?.subtasks || []);
  const [sub, setSub] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // A task that is already done keeps its status; the sheet does not offer "Done".
  const keepsDone = editing && task.status === "done";

  const parsed = useMemo(() => parseQuickAdd(title), [title]);
  const finalDue = parsed.due ?? pickedDue;
  const finalPriority = parsed.priority ?? priority;
  const suggestion = suggestTaskTime(parsed.title, habits);
  const finalTime = pickedTime ?? suggestion.time;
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
    const finalStatus = keepsDone ? "done" : status;
    const base = editing ? task : { id: uid(), createdAt: Date.now() };
    const next = {
      ...base,
      title: parsed.title,
      notes,
      projectId: project,
      due: finalDue,
      priority: finalPriority,
      repeat,
      status: finalStatus,
      tags: tagText
        .split(",")
        .map((x) => x.trim().replace(/^#/, ""))
        .filter(Boolean),
      subtasks: subs,
      timeOfDay: finalTime,
      completedAt:
        finalStatus === "done" ? base.completedAt || Date.now() : null,
    };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      onSave(next);
      return;
    }
    setSaving(true);
    window.setTimeout(() => onSave(next), 720);
  }

  return (
    <Modal title={editing ? "Edit task" : "Add a task"} onClose={onClose}>
      <form className={`qa-root ${saving ? "is-saving" : ""}`} onSubmit={submit}>
        <h2>{editing ? "A little more detail." : "One less thing on your mind."}</h2>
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
                onClick={() => {
                  buzz();
                  setPickedDue(c.value);
                }}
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

        <div className="qa-group" role="group" aria-label="Time of day">
          <span className="qa-label">
            <Clock size={14} /> Time of day
          </span>
          <div className="qa-row">
            {RITUAL_TIMES.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`qa-chip ${finalTime === t.id ? "is-active" : ""}`}
                aria-pressed={finalTime === t.id}
                onClick={() => {
                  buzz();
                  setPickedTime(t.id);
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
          {pickedTime === null && suggestion.from && (
            <span className="quick-hint">Suggested from “{suggestion.from}”</span>
          )}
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
                onClick={() => {
                  buzz();
                  setPriority(p.value);
                }}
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
                onClick={() => {
                  buzz();
                  setProject(p.id);
                }}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        <details className="qa-details" open={editing || undefined}>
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
              {!keepsDone && (
                <label>
                  <span>
                    <Circle size={14} /> Status
                  </span>
                  <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="todo">To do</option>
                    <option value="doing">In progress</option>
                  </select>
                </label>
              )}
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
                Little steps <span>{subs.filter((s) => s.done).length}/{subs.length}</span>
              </label>
              {subs.map((s) => (
                <div className="subtask" key={s.id}>
                  <input
                    aria-label={`Complete subtask ${s.title}`}
                    type="checkbox"
                    checked={s.done}
                    onChange={(e) =>
                      setSubs((list) =>
                        list.map((x) => (x.id === s.id ? { ...x, done: e.target.checked } : x)),
                      )
                    }
                  />
                  <span className={s.done ? "struck" : ""}>{s.title}</span>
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
          {editing ? (
            <div className="row">
              <button
                type="button"
                className={`icon-btn ${confirmDelete ? "danger" : ""}`}
                aria-label={confirmDelete ? "Confirm delete task" : "Delete task"}
                onClick={() => (confirmDelete ? onDelete(task.id) : setConfirmDelete(true))}
              >
                {confirmDelete ? <span>Delete?</span> : <Trash2 size={17} />}
              </button>
              <button type="button" className="text-btn" onClick={() => onFocus(task)}>
                <Play size={14} />
                Focus
              </button>
            </div>
          ) : (
            <button type="button" className="text-btn" onClick={onClose}>
              Cancel
            </button>
          )}
          <button className="btn dark" type="submit" disabled={!parsed.title}>
            {editing ? "Save changes" : "Add task"}
            <ArrowRight size={16} />
          </button>
        </div>

        {saving && (
          <div className="qa-stamp" aria-hidden="true">
            <span>
              <Check size={18} />
              {editing ? "Saved" : "Added"}
            </span>
          </div>
        )}
      </form>
    </Modal>
  );
}
