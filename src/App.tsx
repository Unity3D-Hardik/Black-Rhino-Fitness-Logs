import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bike,
  BookOpen,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Clock3,
  Cloud,
  Download,
  Droplet,
  Dumbbell,
  Flame,
  Heart,
  LayoutDashboard,
  Leaf,
  ListFilter,
  Plus,
  RefreshCw,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
  Upload,
  Weight,
  X,
} from "lucide-react";
import {
  contexts,
  elapsed,
  exercises,
  initialData,
  localDate,
  normalizeWorkoutTitle,
  muscleGroups,
  parseDate,
  suggestedPlan,
  targetsMuscleGroup,
  validateData,
  weekDates,
  workoutFocus,
} from "./domain";
import type {
  AppData,
  Category,
  CoachProfile,
  Exercise,
  HealthEntry,
  MuscleGroup,
  Workout,
  WorkoutEntry,
  WorkoutFeedback,
} from "./domain";
import CoachPage, { DailyCoachCard } from "./CoachPanel";
import {
  defaultSheetsConfig,
  isValidSyncUrl,
  loadSheetsConfig,
  pullFromSheet,
  pushToSheet,
  saveSheetsConfig,
} from "./sheetsSync";
import type { SheetsSyncConfig } from "./sheetsSync";
import { draftKey, LiveWorkout, loadDraft } from "./LiveWorkout";
import type { LiveDraft } from "./LiveWorkout";
import {
  journalStorageKey as storageKey,
  switchTestingMode,
  testingMode,
} from "./runtimeMode";

type Page =
  | "Overview"
  | "Suggestions"
  | "Workout log"
  | "Exercise library"
  | "Health journal"
  | "Your coach"
  | "Progress"
  | "Settings";
type Modal =
  | { type: "profile" }
  | { type: "workout"; workout?: Workout; exerciseId?: string }
  | { type: "live-workout"; exerciseId?: string; entryId?: string }
  | { type: "day-logs"; date: string }
  | { type: "health"; kind: "weight" | "glucose"; context?: string }
  | { type: "exercise"; exercise: Exercise }
  | { type: "workout-detail"; workout: Workout }
  | null;
const nav = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Suggestions", icon: Leaf },
  { name: "Workout log", icon: Dumbbell },
  { name: "Exercise library", icon: BookOpen },
  { name: "Health journal", icon: Heart },
  { name: "Your coach", icon: Sparkles },
  { name: "Progress", icon: TrendingUp },
] as const;
const formatDate = (
  date: string,
  options: Intl.DateTimeFormatOptions = {
    month: "short",
    day: "numeric",
    year: "numeric",
  },
) => parseDate(date).toLocaleDateString("en-US", options);
const clockLabel = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return `${hours! % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours! >= 12 ? "PM" : "AM"}`;
};
const pendingSheetKey = testingMode
  ? "form-journal-test-sheet-pending-v1"
  : "form-journal-sheet-pending-v1";
const profileStorageKey = testingMode
  ? "form-journal-test-profile-v1"
  : "form-journal-profile-v1";
function loadProfile(): { name: string; error: string } {
  try {
    const stored = localStorage.getItem(profileStorageKey);
    if (stored !== null && (!stored.trim() || stored.trim().length > 80)) {
      throw new Error("The saved name must contain 1–80 characters.");
    }
    return { name: stored?.trim() ?? "", error: "" };
  } catch (error) {
    return {
      name: "",
      error: `Your profile could not be loaded. Open your profile to save a valid name. ${error instanceof Error ? error.message : ""}`,
    };
  }
}
const freshData = (): AppData =>
  testingMode ? { version: 1, workouts: [], health: [] } : initialData();
const latestHealth = (health: HealthEntry[], kind: HealthEntry["kind"]) =>
  health
    .filter((h) => h.kind === kind)
    .sort((a, b) =>
      `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`),
    )[0];
function loadData(): { data: AppData; error: string } {
  try {
    const stored = localStorage.getItem(storageKey);
    return {
      data: stored ? validateData(JSON.parse(stored)) : freshData(),
      error: "",
    };
  } catch (error) {
    return {
      data: freshData(),
      error: `Your saved journal could not be loaded. Saving is disabled to protect it. Use Settings to restore a backup or reset storage. ${error instanceof Error ? error.message : ""}`,
    };
  }
}

function ModalShell({
  title,
  eyebrow,
  children,
  onClose,
  wide = false,
}: {
  title: string;
  eyebrow?: string;
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const previous = document.activeElement;
    const dialog = ref.current!;
    dialog.showModal();
    const cancel = (event: Event) => {
      event.preventDefault();
      closeRef.current();
    };
    dialog.addEventListener("cancel", cancel);
    return () => {
      dialog.removeEventListener("cancel", cancel);
      dialog.close();
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={`modal ${wide ? "modal-wide" : ""}`}
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-header">
        <div>
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h2 id="modal-title">{title}</h2>
        </div>
        <button
          className="icon-button"
          onClick={onClose}
          aria-label="Close dialog"
        >
          <X size={21} />
        </button>
      </div>
      {children}
    </dialog>
  );
}

function WorkoutForm({
  workout,
  exerciseId,
  date,
  onSave,
  onClose,
}: {
  workout?: Workout | undefined;
  exerciseId?: string | undefined;
  date: string;
  onSave: (workout: Workout) => boolean;
  onClose: () => void;
}) {
  const [entries, setEntries] = useState<WorkoutEntry[]>(
    workout?.entries.map((e) => ({ ...e })) ??
      (exerciseId
        ? [{ exerciseId, minutes: 0, sets: 0, reps: 0, weight: 0 }]
        : []),
  );
  const [selected, setSelected] = useState(exerciseId || exercises[0]!.id);
  const [error, setError] = useState("");
  const [recordFeedback, setRecordFeedback] = useState(!!workout?.feedback);
  const update = (
    index: number,
    key: keyof Omit<WorkoutEntry, "exerciseId">,
    value: string,
  ) =>
    setEntries((current) =>
      current.map((e, i) =>
        i === index ? { ...e, [key]: value === "" ? 0 : Number(value) } : e,
      ),
    );
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const start = String(form.get("start")),
      end = String(form.get("end"));
    if (!entries.length) {
      setError("Add at least one exercise to your session.");
      return;
    }
    if (!String(form.get("title")).trim()) {
      setError("Give your session a name before saving.");
      return;
    }
    if (entries.some((e) => e.sets > 0 !== e.reps > 0)) {
      setError(
        "Enter both sets and reps, or leave both empty for a timed exercise.",
      );
      return;
    }
    if (elapsed(start, end) <= 0) {
      setError(
        "End time must be after start time. Log overnight sessions as two sessions.",
      );
      return;
    }
    if (
      entries.some(
        (e) =>
          e.minutes <= 0 &&
          !(e.sets > 0 && e.reps > 0) &&
          !(e.steps && e.steps > 0),
      )
    ) {
      setError(
        "For each exercise, enter minutes, steps, or both sets and reps.",
      );
      return;
    }
    if (entries.reduce((sum, e) => sum + e.minutes, 0) > elapsed(start, end)) {
      setError(
        "Exercise minutes cannot exceed the full session duration. Adjust the times or exercise minutes.",
      );
      return;
    }
    let feedback: WorkoutFeedback | undefined;
    if (recordFeedback) {
      const technique = (["learning", "confident"] as const).find(
        (value) => value === form.get("technique"),
      );
      const recovery = (["ready", "sore", "pain", "unwell"] as const).find(
        (value) => value === form.get("recovery"),
      );
      const effort = Number(form.get("effort"));
      if (
        !technique ||
        !recovery ||
        !Number.isInteger(effort) ||
        effort < 1 ||
        effort > 10
      ) {
        setError(
          "Complete the effort, technique, and recovery feedback, or turn off optional feedback.",
        );
        return;
      }
      feedback = { effort, technique, recovery };
    }
    const item: Workout = {
      id: workout?.id ?? crypto.randomUUID(),
      date: String(form.get("date")),
      title: String(form.get("title")).trim(),
      start,
      end,
      notes: String(form.get("notes")).trim(),
      entries,
      ...(workout?.coachingStage
        ? { coachingStage: workout.coachingStage }
        : {}),
      ...(feedback ? { feedback } : {}),
    };
    if (onSave(item)) onClose();
    else
      setError(
        "Your workout could not be saved. Check storage permissions, or close this dialog and open Settings to recover your journal. Your entries are still here.",
      );
  }
  return (
    <ModalShell
      title={workout ? "Edit your session" : "Make today count."}
      eyebrow="YOUR WORKOUT JOURNAL"
      onClose={onClose}
      wide
    >
      <form onSubmit={submit} className="form">
        <label>
          Session name
          <input
            name="title"
            required
            maxLength={100}
            defaultValue={workout?.title ?? "My daily workout"}
            placeholder="e.g. Morning cardio"
          />
        </label>
        <div className="form-row three">
          <label>
            Date
            <input
              type="date"
              name="date"
              required
              defaultValue={workout?.date ?? date}
            />
          </label>
          <label>
            Start time
            <input
              type="time"
              name="start"
              required
              defaultValue={workout?.start ?? "08:00"}
            />
          </label>
          <label>
            End time
            <input
              type="time"
              name="end"
              required
              defaultValue={workout?.end ?? "09:00"}
            />
          </label>
        </div>
        <div className="form-section-title">
          <h3>
            Your exercises <span className="count">{entries.length}</span>
          </h3>
          <span>kg · minutes · steps</span>
        </div>
        <div className="exercise-add">
          <select
            aria-label="Choose an exercise"
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
          >
            {exercises.map((e) => (
              <option value={e.id} key={e.id}>
                {e.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="button secondary"
            onClick={() =>
              setEntries([
                ...entries,
                {
                  exerciseId: selected,
                  minutes: 0,
                  sets: 0,
                  reps: 0,
                  weight: 0,
                },
              ])
            }
          >
            <Plus size={17} /> Add
          </button>
        </div>
        <div className="entry-list">
          {entries.length === 0 && (
            <div className="small-empty">
              Start by adding an exercise above. Every little bit counts.
            </div>
          )}
          {entries.map((entry, index) => (
            <div className="workout-entry" key={index}>
              <div className="entry-name">
                <span className="number">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <strong>
                  {exercises.find((e) => e.id === entry.exerciseId)!.name}
                </strong>
                <button
                  type="button"
                  className="icon-button danger"
                  aria-label={`Remove exercise ${index + 1}`}
                  onClick={() =>
                    setEntries(entries.filter((_, i) => i !== index))
                  }
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <div className="form-row four">
                {(["minutes", "sets", "reps", "weight", "steps"] as const).map(
                  (key) => (
                    <label key={key}>
                      {key === "weight"
                        ? "Weight (kg)"
                        : key === "minutes"
                          ? "Minutes"
                          : key === "sets"
                            ? "Sets"
                            : key === "steps"
                              ? "Steps"
                              : "Reps"}
                      <input
                        type="number"
                        min="0"
                        max={
                          key === "minutes"
                            ? 1440
                            : key === "sets"
                              ? 100
                              : key === "steps"
                                ? 1000000
                                : 1000
                        }
                        step={
                          key === "weight" || key === "minutes" ? "0.1" : "1"
                        }
                        value={entry[key] || ""}
                        placeholder="—"
                        onChange={(e) => update(index, key, e.target.value)}
                      />
                    </label>
                  ),
                )}
              </div>
            </div>
          ))}
        </div>
        <label>
          Session notes <span className="optional">optional</span>
          <textarea
            name="notes"
            rows={2}
            maxLength={2000}
            defaultValue={workout?.notes}
            placeholder="How did you feel? Any small wins?"
          />
        </label>
        <div className="coach-feedback">
          <label className="coach-confirm">
            <input
              type="checkbox"
              checked={recordFeedback}
              onChange={(event) => setRecordFeedback(event.target.checked)}
            />
            Add coaching feedback (optional)
          </label>
          {recordFeedback && (
            <>
              <p>
                Self-reported feedback helps plan recovery and readiness. Update
                your recovery check before the next visit. Never ignore pain or
                feeling unwell.
              </p>
              <div className="form-row three">
                <label>
                  Session effort (1–10)
                  <select
                    name="effort"
                    required
                    defaultValue={workout?.feedback?.effort ?? ""}
                  >
                    <option value="" disabled>
                      Choose effort
                    </option>
                    {Array.from({ length: 10 }, (_, index) => (
                      <option key={index + 1} value={index + 1}>
                        {index + 1}
                        {index === 0
                          ? " · Very easy"
                          : index === 6
                            ? " · Challenging"
                            : index === 9
                              ? " · Maximum"
                              : ""}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Technique confidence
                  <select
                    name="technique"
                    required
                    defaultValue={workout?.feedback?.technique ?? ""}
                  >
                    <option value="" disabled>
                      Choose confidence
                    </option>
                    <option value="learning">
                      Still learning / need form check
                    </option>
                    <option value="confident">
                      Confident, controlled form
                    </option>
                  </select>
                </label>
                <label>
                  Recovery check
                  <select
                    name="recovery"
                    required
                    defaultValue={workout?.feedback?.recovery ?? ""}
                  >
                    <option value="" disabled>
                      Choose how you feel
                    </option>
                    <option value="ready">Recovered / feeling good</option>
                    <option value="sore">Sore / need an easier day</option>
                    <option value="pain">Pain / needs attention</option>
                    <option value="unwell">Feeling unwell</option>
                  </select>
                </label>
              </div>
            </>
          )}
        </div>
        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}
        <div className="modal-footer">
          <span>
            <ShieldCheck size={15} /> Saved on this device
          </span>
          <button className="button primary" type="submit">
            <Check size={17} /> Save workout
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

function HealthForm({
  kind,
  date,
  context,
  onSave,
  onClose,
}: {
  kind: "weight" | "glucose";
  date: string;
  context?: string | undefined;
  onSave: (entry: HealthEntry) => boolean;
  onClose: () => void;
}) {
  const isWeight = kind === "weight";
  const [error, setError] = useState("");
  return (
    <ModalShell
      title={
        isWeight ? "A check-in with yourself." : "Log a blood-sugar reading"
      }
      eyebrow={isWeight ? "BODY WEIGHT" : "BLOOD SUGAR"}
      onClose={onClose}
    >
      <form
        className="form"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          if (
            onSave({
              id: crypto.randomUUID(),
              date: String(form.get("date")),
              time: String(form.get("time")),
              kind,
              value: Number(form.get("value")),
              context: isWeight ? "" : String(form.get("context")),
              notes: String(form.get("notes")).trim(),
            })
          )
            onClose();
          else
            setError(
              "Your reading could not be saved. Check storage permissions, or close this dialog and open Settings to recover your journal. Your entries are still here.",
            );
        }}
      >
        <div className="reading-input">
          <label>
            {isWeight ? "Weight" : "Blood sugar"}
            <div>
              <input
                name="value"
                aria-label={
                  isWeight ? "Weight in kilograms" : "Blood sugar in mg/dL"
                }
                type="number"
                min="0.1"
                max={isWeight ? 1000 : 2000}
                step="0.1"
                required
                placeholder={isWeight ? "72.0" : "110"}
                autoFocus
              />
              <span>{isWeight ? "kg" : "mg/dL"}</span>
            </div>
          </label>
        </div>
        <div className="form-row">
          <label>
            Date
            <input type="date" name="date" required defaultValue={date} />
          </label>
          <label>
            Time
            <input
              type="time"
              name="time"
              required
              defaultValue={new Date().toTimeString().slice(0, 5)}
            />
          </label>
        </div>
        {!isWeight && (
          <label>
            When was this reading?
            <select name="context" defaultValue={context ?? contexts[0]}>
              {contexts.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        )}
        <label>
          Notes <span className="optional">optional</span>
          <textarea
            name="notes"
            rows={3}
            maxLength={2000}
            placeholder={
              isWeight
                ? "Anything you would like to remember…"
                : "Meal details, how you felt, or notes for your clinician…"
            }
          />
        </label>
        {!isWeight && (
          <p className="info-note">
            <CircleHelp size={17} /> For record-keeping only. Follow your
            clinician’s guidance for targets and readings. This app does not
            diagnose or recommend treatment.
          </p>
        )}
        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}
        <div className="modal-footer">
          <span>
            <ShieldCheck size={15} /> Private, on this device
          </span>
          <button className="button primary" type="submit">
            <Check size={17} /> Save reading
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

function Stat({
  icon,
  label,
  value,
  unit,
  detail,
  color,
  children,
}: {
  icon: ReactNode;
  label: string;
  value: string | number;
  unit?: string;
  detail: string;
  color: string;
  children?: ReactNode;
}) {
  return (
    <section className="stat-card">
      <div className="stat-top">
        <span className={`stat-icon ${color}`}>{icon}</span>
        <span>{label}</span>
      </div>
      <div className="stat-value">
        {value}
        <span>{unit}</span>
        {children}
      </div>
      <div className="stat-detail">{detail}</div>
    </section>
  );
}

function Trend({
  entries,
  kind,
}: {
  entries: HealthEntry[];
  kind: HealthEntry["kind"];
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const values = entries
    .filter((h) => h.kind === kind)
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
    .slice(-12);
  if (!values.length)
    return (
      <div className="trend-empty">
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <p>Your story starts with a check-in</p>
      </div>
    );
  const unit = kind === "weight" ? "kg" : "mg/dL";
  const accent = kind === "weight" ? "#8760dc" : "#dc8d60";
  const min = Math.min(...values.map((v) => v.value));
  const max = Math.max(...values.map((v) => v.value));
  const points = values.map((entry, index) => {
    const x =
      values.length === 1 ? 150 : 28 + (index * 244) / (values.length - 1);
    const y = max === min ? 54 : 78 - ((entry.value - min) / (max - min)) * 50;
    return { x, y, entry, index };
  });
  const latest = values[values.length - 1]!;
  const previous = values.length >= 2 ? values[values.length - 2]! : null;
  const delta = previous
    ? Number((latest.value - previous.value).toFixed(1))
    : null;
  const activePoint =
    activeIndex !== null && points[activeIndex]
      ? points[activeIndex]!
      : points[points.length - 1]!;

  return (
    <div className="trend-chart">
      <div className="trend-compare">
        {previous ? (
          <>
            <span className="trend-compare-item">
              <small>Previous</small>
              <strong>
                {previous.value} {unit}
              </strong>
              <span>
                {formatDate(previous.date, { month: "short", day: "numeric" })}
              </span>
            </span>
            <span className="trend-compare-item">
              <small>Now</small>
              <strong>
                {latest.value} {unit}
              </strong>
              <span>
                {formatDate(latest.date, { month: "short", day: "numeric" })}
              </span>
            </span>
            <span
              className={`trend-delta ${kind === "glucose" || delta === 0 ? "neutral" : delta! < 0 ? "down" : "up"}`}
            >
              {delta === 0
                ? "No change"
                : `${delta! > 0 ? "+" : ""}${delta} ${unit}`}
            </span>
          </>
        ) : (
          <span className="trend-compare-item">
            <small>Latest</small>
            <strong>
              {latest.value} {unit}
            </strong>
            <span>
              {formatDate(latest.date, { month: "short", day: "numeric" })} ·
              Log another check-in to compare
            </span>
          </span>
        )}
      </div>
      <svg
        viewBox="0 0 300 112"
        role="group"
        aria-label={`${kind === "weight" ? "Weight" : "Blood sugar"} trend: ${values.map((v) => `${v.value} on ${formatDate(v.date)}`).join(", ")}`}
      >
        <path
          d="M 24 28 H 292 M 24 54 H 292 M 24 78 H 292"
          stroke="#ececf3"
          strokeDasharray="4 5"
          fill="none"
        />
        <text x="0" y="31" className="trend-axis-label">
          {max}
        </text>
        {max !== min && (
          <text x="0" y="81" className="trend-axis-label">
            {min}
          </text>
        )}
        {points.length > 1 && (
          <polyline
            points={points.map((p) => `${p.x},${p.y}`).join(" ")}
            fill="none"
            stroke={accent}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        )}
        {points.map((p) => {
          const isLast = p.index === points.length - 1;
          const isPrev = p.index === points.length - 2;
          const isSelected = activePoint.index === p.index;
          const showLabel =
            points.length <= 6 ||
            p.index === 0 ||
            isLast ||
            isPrev ||
            isSelected;
          const showDate = points.length <= 4 || p.index === 0 || isLast;
          const description = `${p.entry.value} ${unit} on ${formatDate(p.entry.date)}`;
          return (
            <g
              key={p.entry.id}
              className="trend-point"
              tabIndex={0}
              role="button"
              aria-label={!showLabel && !showDate ? description : undefined}
              aria-describedby={`trend-${kind}-${p.entry.id}`}
              onMouseEnter={() => setActiveIndex(p.index)}
              onFocus={() => setActiveIndex(p.index)}
              onClick={() => setActiveIndex(p.index)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setActiveIndex(p.index);
                }
              }}
            >
              <desc id={`trend-${kind}-${p.entry.id}`}>{description}</desc>
              <circle
                cx={p.x}
                cy={p.y}
                r={isSelected || isLast ? "5" : "3.8"}
                fill={isLast ? accent : "#fff"}
                stroke={accent}
                strokeWidth="2.2"
              />
              {showLabel && (
                <text
                  x={p.x}
                  y={Math.max(12, p.y - 9)}
                  textAnchor="middle"
                  className={`trend-point-label ${isLast || isSelected ? "current" : ""}`}
                >
                  {p.entry.value}
                </text>
              )}
              {showDate && (
                <text
                  x={p.x}
                  y="102"
                  textAnchor="middle"
                  className="trend-axis-label"
                >
                  {formatDate(p.entry.date, {
                    month: "short",
                    day: "numeric",
                  })}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function ProfileForm({
  name,
  error,
  onSave,
  onClose,
}: {
  name: string;
  error: string;
  onSave: (name: string) => void;
  onClose: () => void;
}) {
  const [nameDraft, setNameDraft] = useState(name);
  return (
    <ModalShell title="Your profile" onClose={onClose}>
      <form
        className="form"
        onSubmit={(event) => {
          event.preventDefault();
          onSave(nameDraft);
        }}
      >
        <p className="profile-note">
          Your name appears in your workspace. It stays in this browser and is
          not sent to Google Sheets.
        </p>
        <label>
          Your name
          <input
            autoComplete="name"
            value={nameDraft}
            maxLength={80}
            required
            onChange={(event) => setNameDraft(event.target.value)}
          />
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="modal-footer">
          <button type="button" className="button secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="button primary">
            Save profile
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export default function App() {
  const [loaded] = useState(loadData);
  const [loadedProfile] = useState(loadProfile);
  const [profileName, setProfileName] = useState(loadedProfile.name);
  const [profileError, setProfileError] = useState(loadedProfile.error);
  const displayName = profileName || "Your name";
  const profileInitial = Array.from(displayName)[0]!.toLocaleUpperCase();
  const [loadedDraft] = useState(loadDraft);
  const [draft, setDraft] = useState<LiveDraft | null>(loadedDraft.draft);
  const [data, setData] = useState(loaded.data);
  const [storageError, setStorageError] = useState(loaded.error);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [page, setPage] = useState<Page>("Overview");
  const [date, setDate] = useState(localDate());
  const [modal, setModal] = useState<Modal>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<Category | "All exercises">(
    "All exercises",
  );
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup | "All muscles">(
    "All muscles",
  );
  const [healthFilter, setHealthFilter] = useState<
    "All readings" | "weight" | "glucose"
  >("All readings");
  const [logSearch, setLogSearch] = useState("");
  const [logRange, setLogRange] = useState<"all" | "week">("all");
  const [selectedSuggestionId, setSelectedSuggestionId] = useState<
    string | null
  >(null);
  const [pendingImport, setPendingImport] = useState<AppData | null>(null);
  const [resetConfirm, setResetConfirm] = useState(false);
  const [sheetsConfig, setSheetsConfig] =
    useState<SheetsSyncConfig>(loadSheetsConfig);
  const [sheetUrlDraft, setSheetUrlDraft] = useState(
    () => loadSheetsConfig().url,
  );
  const [sheetKeyDraft, setSheetKeyDraft] = useState(
    () => loadSheetsConfig().key,
  );
  const [sheetAutoDraft, setSheetAutoDraft] = useState(
    () => loadSheetsConfig().autoSync,
  );
  const [syncStatus, setSyncStatus] = useState<
    "idle" | "syncing" | "synced" | "error"
  >("idle");
  const [syncMessage, setSyncMessage] = useState("");
  const importRef = useRef<HTMLInputElement>(null);
  const initialSyncStarted = useRef(false);
  const syncInProgress = useRef(false);
  function saveProfile(name: string): void {
    const trimmed = name.trim();
    if (!trimmed || trimmed.length > 80) {
      setProfileError("Enter a name between 1 and 80 characters.");
      return;
    }
    try {
      localStorage.setItem(profileStorageKey, trimmed);
      setProfileName(trimmed);
      setProfileError("");
      setModal(null);
      setToast("Profile saved on this browser.");
    } catch (error) {
      setProfileError(
        `Your profile could not be saved. ${error instanceof Error ? error.message : ""}`,
      );
    }
  }
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(""), 4500);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  async function syncPull(
    cfg: SheetsSyncConfig,
    showToast = false,
  ): Promise<boolean> {
    if (testingMode) {
      setError("Google Sheets sync is disabled in testing mode.");
      return false;
    }
    if (syncInProgress.current) {
      setError("Wait for the current Google Sheet sync to finish.");
      return false;
    }
    syncInProgress.current = true;
    setSyncStatus("syncing");
    setSyncMessage("Syncing from Google Sheet…");
    try {
      if (localStorage.getItem(pendingSheetKey) === cfg.url.trim()) {
        throw new Error(
          "Local changes have not synced yet. Push local → Sheet before pulling.",
        );
      }
      const result = await pullFromSheet(cfg);
      const syncedAt = result.fetchedAt || new Date().toISOString();
      const updatedCfg: SheetsSyncConfig = { ...cfg, lastSyncedAt: syncedAt };
      saveSheetsConfig(updatedCfg);
      setSheetsConfig(updatedCfg);
      if (result.empty || !result.data) {
        setSyncStatus("idle");
        setSyncMessage(
          "Connected, but the Google Sheet is empty. Click Push local → Sheet to upload your current workouts.",
        );
        if (showToast) {
          setToast("Google Sheet is empty. Push local data to initialize it.");
        }
        return true;
      }
      localStorage.setItem(storageKey, JSON.stringify(result.data));
      setData(result.data);
      setStorageError("");
      setError("");
      setSyncStatus("synced");
      setSyncMessage("Synced with Google Sheet.");
      if (showToast) setToast("Synced latest workouts from Google Sheet.");
      return true;
    } catch (cause) {
      const msg =
        cause instanceof Error
          ? cause.message
          : "Could not reach Google Sheet.";
      setSyncStatus("error");
      setSyncMessage(msg);
      if (showToast) setError(`Google Sheet sync failed: ${msg}`);
      return false;
    } finally {
      syncInProgress.current = false;
    }
  }

  async function syncPush(
    cfg: SheetsSyncConfig,
    payload: AppData,
    showToast = false,
  ): Promise<boolean> {
    if (testingMode) {
      setError("Google Sheets sync is disabled in testing mode.");
      return false;
    }
    if (syncInProgress.current) {
      setError("Wait for the current Google Sheet sync to finish.");
      return false;
    }
    syncInProgress.current = true;
    setSyncStatus("syncing");
    setSyncMessage("Saving to Google Sheet…");
    try {
      const result = await pushToSheet(cfg, payload);
      if (
        localStorage.getItem(pendingSheetKey) === cfg.url.trim() &&
        localStorage.getItem(storageKey) === JSON.stringify(payload)
      ) {
        localStorage.removeItem(pendingSheetKey);
      }
      const syncedAt = result.savedAt || new Date().toISOString();
      const updatedCfg: SheetsSyncConfig = { ...cfg, lastSyncedAt: syncedAt };
      saveSheetsConfig(updatedCfg);
      setSheetsConfig(updatedCfg);
      setSyncStatus("synced");
      setSyncMessage("Synced with Google Sheet.");
      if (showToast) setToast("Journal pushed to Google Sheet.");
      return true;
    } catch (cause) {
      const msg =
        cause instanceof Error
          ? cause.message
          : "Could not write to Google Sheet.";
      setSyncStatus("error");
      setSyncMessage(msg);
      setError(`Saved on this device, but Google Sheet sync failed: ${msg}`);
      return false;
    } finally {
      syncInProgress.current = false;
    }
  }

  useEffect(() => {
    if (initialSyncStarted.current) return;
    initialSyncStarted.current = true;
    if (testingMode) return;
    const params = new URLSearchParams(window.location.search);
    const paramUrl = params.get("sheet")?.trim();
    let activeCfg = sheetsConfig;
    if (paramUrl && isValidSyncUrl(paramUrl)) {
      activeCfg = { ...sheetsConfig, url: paramUrl };
      saveSheetsConfig(activeCfg);
      setSheetsConfig(activeCfg);
      setSheetUrlDraft(paramUrl);
      params.delete("sheet");
      const nextSearch = params.toString();
      window.history.replaceState(
        {},
        "",
        `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}${window.location.hash}`,
      );
    }
    if (activeCfg.url && activeCfg.autoSync && !storageError) {
      try {
        if (localStorage.getItem(pendingSheetKey) === activeCfg.url.trim()) {
          void syncPush(activeCfg, loaded.data, false);
        } else {
          void syncPull(activeCfg, false);
        }
      } catch (cause) {
        setError(
          `Could not check pending Sheet changes. ${cause instanceof Error ? cause.message : "Check browser storage."}`,
        );
      }
    }
    // Run once on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function save(next: AppData, message: string, restore = false): boolean {
    if (syncInProgress.current) {
      setError(
        "Wait for the current Google Sheet sync to finish before saving changes.",
      );
      return false;
    }
    if (storageError && !restore) {
      setError(
        "Storage needs attention. Open Settings to restore a backup or reset your journal.",
      );
      return false;
    }
    try {
      const valid = validateData({
        ...next,
        workouts: next.workouts.map(normalizeWorkoutTitle),
      });
      if (!testingMode && sheetsConfig.url && sheetsConfig.autoSync) {
        localStorage.setItem(pendingSheetKey, sheetsConfig.url.trim());
      }
      localStorage.setItem(storageKey, JSON.stringify(valid));
      setData(valid);
      setStorageError("");
      setError("");
      setToast(message);
      if (!testingMode && sheetsConfig.url && sheetsConfig.autoSync) {
        void syncPush(sheetsConfig, valid, false);
      }
      return true;
    } catch (cause) {
      setError(
        `Could not save your journal. ${cause instanceof Error ? cause.message : "Check browser storage permissions."}`,
      );
      return false;
    }
  }
  const saveWorkout = (workout: Workout) => {
    setSelectedSuggestionId(null);
    return save(
      {
        ...data,
        workouts: [
          ...data.workouts.filter((w) => w.id !== workout.id),
          data.coach && !workout.coachingStage
            ? { ...workout, coachingStage: data.coach.stage }
            : workout,
        ],
      },
      "Workout saved. One step stronger!",
    );
  };
  useEffect(() => {
    if (storageError || syncInProgress.current) return;
    const normalized = data.workouts.map(normalizeWorkoutTitle);
    if (
      normalized.length === data.workouts.length &&
      normalized.every((workout, index) => workout === data.workouts[index])
    )
      return;
    save(data, "Workout history updated.");
  }, [data, syncStatus, storageError]);

  function changeDraft(next: LiveDraft | null): boolean {
    if (loadedDraft.error) {
      setError(loadedDraft.error);
      return false;
    }
    try {
      if (next) localStorage.setItem(draftKey, JSON.stringify(next));
      else localStorage.removeItem(draftKey);
      setDraft(next);
      setError("");
      return true;
    } catch (cause) {
      setError(
        `Could not save your workout draft on this device. ${cause instanceof Error ? cause.message : "Check browser storage."}`,
      );
      return false;
    }
  }
  function finishSession(workout: Workout): boolean {
    if (!saveWorkout(workout)) return false;
    if (!changeDraft(null)) {
      setError(
        "Workout saved, but the draft could not be cleared. Retry finishing the session; it will not be duplicated.",
      );
      return false;
    }
    setModal(null);
    return true;
  }
  const saveHealth = (entry: HealthEntry) =>
    save(
      { ...data, health: [...data.health, entry] },
      "Check-in saved to your health journal.",
    );
  function exportData() {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `form-journal-${testingMode ? "testing-" : ""}${localDate()}.json`;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setToast("Backup downloaded. Keep it somewhere private.");
  }
  async function importData(file: File | undefined) {
    if (!file) return;
    try {
      if (file.size > 10 * 1024 * 1024)
        throw new Error("Choose a backup smaller than 10 MB.");
      setPendingImport(validateData(JSON.parse(await file.text())));
      setError("");
    } catch (cause) {
      setError(
        `Could not import backup. ${cause instanceof Error ? cause.message : "Please choose a valid JSON file."}`,
      );
    }
    if (importRef.current) importRef.current.value = "";
  }
  const days = weekDates(date);
  const weekWorkouts = data.workouts.filter((w) => days.includes(w.date));
  const sortedWorkouts = [...data.workouts].sort((a, b) =>
    `${b.date}${b.start}`.localeCompare(`${a.date}${a.start}`),
  );
  const weight = latestHealth(data.health, "weight");
  const glucose = latestHealth(data.health, "glucose");
  const plan = suggestedPlan(data.workouts, localDate());
  const activeSuggestion =
    plan.options.find((opt) => opt.id === selectedSuggestionId) ??
    plan.options[0];
  const suggestionItems = activeSuggestion?.items ?? plan.items;
  const sessionDays = new Set(weekWorkouts.map((w) => w.date)).size;
  const firstDay = parseDate("2026-12-07");
  const journeyDay = Math.max(
    1,
    Math.round((parseDate(date).getTime() - firstDay.getTime()) / 86400000) + 1,
  );
  const navigate = (next: Page) => {
    setPage(next);
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  };
  const shiftWeek = (delta: number) => {
    const next = parseDate(date);
    next.setDate(next.getDate() + delta * 7);
    setDate(localDate(next));
  };
  const addWorkout = () => setModal({ type: "live-workout" });
  const saveCoach = (coach: CoachProfile) =>
    save({ ...data, coach }, "Coaching profile saved privately.");
  const viewHealth = () => navigate("Health journal");
  const completedToday = data.workouts
    .filter((workout) => workout.date === localDate())
    .sort((a, b) => a.start.localeCompare(b.start));
  const startedToday = new Set(
    draft?.date === localDate()
      ? draft.entries.map((entry) => entry.exerciseId)
      : [],
  );
  const filteredExercises = exercises.filter(
    (exercise) =>
      !startedToday.has(exercise.id) &&
      (category === "All exercises" || exercise.category === category) &&
      (muscleGroup === "All muscles" ||
        targetsMuscleGroup(exercise, muscleGroup)) &&
      `${exercise.name} ${exercise.muscle}`
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );

  function ExerciseCard({ exercise }: { exercise: Exercise }) {
    return (
      <article className="exercise-card">
        <div className="exercise-image-wrap">
          <button
            className="exercise-image"
            onClick={() => setModal({ type: "exercise", exercise })}
            aria-label={`View ${exercise.name}`}
          >
            <img
              src={exercise.image}
              alt={
                exercise.photoNote ??
                `${exercise.name} equipment and movement reference`
              }
              loading="lazy"
            />
            <span className="image-arrow">
              <ArrowUpRight size={17} />
            </span>
          </button>
          <span className={`category-tag ${exercise.category.toLowerCase()}`}>
            {exercise.category}
          </span>
          {exercise.photoNote && (
            <span className="reference-note">Reference image</span>
          )}
        </div>
        <div className="exercise-card-body">
          <span className="muscle">{exercise.muscle}</span>
          <h3>
            <button onClick={() => setModal({ type: "exercise", exercise })}>
              {exercise.name}
            </button>
          </h3>
          <div className="exercise-card-bottom">
            <span>View movement reference</span>
            <button
              className="add-circle"
              aria-label={`Log ${exercise.name}`}
              onClick={() =>
                setModal({ type: "live-workout", exerciseId: exercise.id })
              }
            >
              <Plus size={19} />
            </button>
          </div>
        </div>
      </article>
    );
  }

  function WorkoutRow({ workout }: { workout: Workout }) {
    return (
      <button
        className="workout-row"
        onClick={() => setModal({ type: "workout-detail", workout })}
      >
        <span className="workout-date">
          <strong>{parseDate(workout.date).getDate()}</strong>
          <span>
            {formatDate(workout.date, { month: "short" }).toUpperCase()}
          </span>
        </span>
        <span className="workout-info">
          <strong>{workout.title}</strong>
          <span>
            {workout.entries.length} exercises <i /> {clockLabel(workout.start)}{" "}
            – {clockLabel(workout.end)}
          </span>
        </span>
        <ChevronRight size={18} />
      </button>
    );
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <aside className="sidebar">
        <a
          className="brand"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            navigate("Overview");
          }}
          aria-label={`${displayName} home`}
        >
          <span className="brand-mark">
            <Dumbbell size={23} strokeWidth={2.5} />
          </span>
          <span className="brand-name">{displayName}</span>
        </a>
        <div className="workspace-label">YOUR PERSONAL SPACE</div>
        <nav aria-label="Main navigation">
          {nav.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${page === item.name ? "active" : ""}`}
              onClick={() => navigate(item.name)}
              aria-current={page === item.name ? "page" : undefined}
            >
              <item.icon size={19} strokeWidth={1.8} />
              <span>{item.name}</span>
              {item.name === "Workout log" && (
                <span className="nav-count">{data.workouts.length}</span>
              )}
              {page === item.name && <span className="active-dot" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="journey-card">
            <span className="journey-icon">
              <Leaf size={21} />
            </span>
            <strong>
              Small steps.
              <br />
              Stronger you.
            </strong>
            <p>
              You don’t have to be perfect.
              <br />
              Just keep showing up.
            </p>
            <span className="journey-since">
              YOUR JOURNEY BEGAN
              <br />
              <b>December 7, 2026</b>
            </span>
          </div>
          <button
            className={`nav-item ${page === "Settings" ? "active" : ""}`}
            onClick={() => navigate("Settings")}
          >
            <Settings2 size={19} />
            Settings & backups
          </button>
          <div className="sidebar-profile">
            <span className="avatar">{profileInitial}</span>
            <div>
              <strong>{displayName}</strong>
              <span>
                <span className="green-dot" /> Personal workspace
              </span>
            </div>
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <span>My workspace</span> <ChevronRight size={13} />
            <strong>{page}</strong>
          </div>
          <div className="topbar-right">
            {testingMode && (
              <span className="testing-badge">Testing · Local only</span>
            )}
            {sheetsConfig.url && (
              <button
                type="button"
                className={`sync-badge ${syncStatus}`}
                onClick={() => void syncPull(sheetsConfig, true)}
                disabled={syncStatus === "syncing"}
                title="Refresh workouts and health readings from your Google Sheet"
              >
                <RefreshCw
                  size={13}
                  className={syncStatus === "syncing" ? "spin" : ""}
                />
                {syncStatus === "syncing"
                  ? "Syncing…"
                  : syncStatus === "error"
                    ? "Sync error · Retry"
                    : "Sheet synced"}
              </button>
            )}
            <span className="private-badge">
              <ShieldCheck size={14} /> Private by design
            </span>
            <span className="header-divider" />
            <button
              className="icon-button"
              aria-label="Open workspace settings"
              onClick={() => navigate("Settings")}
            >
              <Settings2 size={20} />
            </button>
            <button
              className="avatar"
              aria-label={`Edit profile for ${displayName}`}
              onClick={() => setModal({ type: "profile" })}
            >
              {profileInitial}
            </button>
          </div>
        </header>
        <main id="main-content" tabIndex={-1}>
          {testingMode && (
            <section className="testing-banner" aria-label="Testing mode">
              <div>
                <strong>Testing mode · Local only</strong>
                <p>
                  Separate test data. Google Sheets is disabled; your real
                  journal is untouched.
                </p>
              </div>
              <button className="button secondary" onClick={switchTestingMode}>
                Exit testing mode
              </button>
            </section>
          )}
          {(error || storageError) && (
            <div className="error-banner" role="alert">
              <div>{error || storageError}</div>
              <button
                className="text-button"
                onClick={() => {
                  navigate("Settings");
                  setError("");
                }}
              >
                Open settings <ArrowRight size={15} />
              </button>
              {error && (
                <button
                  className="icon-button"
                  aria-label="Dismiss error"
                  onClick={() => setError("")}
                >
                  <X size={16} />
                </button>
              )}
              {profileError && modal?.type !== "profile" && (
                <div className="error-banner" role="alert">
                  <div>{profileError}</div>
                  <button
                    className="text-button"
                    onClick={() => setModal({ type: "profile" })}
                  >
                    Open profile
                  </button>
                </div>
              )}
            </div>
          )}
          <div className="page-heading">
            <div>
              <div className="eyebrow">
                {page === "Overview"
                  ? "A LITTLE BETTER, EVERY DAY"
                  : "YOUR PERSONAL FITNESS JOURNAL"}
              </div>
              <h1>
                {page === "Overview"
                  ? "Your workout workspace."
                  : page === "Suggestions"
                    ? "Let’s make progress."
                    : page === "Workout log"
                      ? "Every session is a step forward."
                      : page === "Exercise library"
                        ? "Find your next move."
                        : page === "Health journal"
                          ? "The bigger picture of you."
                          : page === "Progress"
                            ? "Look how far you’ve come."
                            : page === "Your coach"
                              ? "Train with a direction."
                              : "Your space. Your data."}
                <span className="heading-dot">
                  {page === "Overview" ? "✦" : ""}
                </span>
              </h1>
              <p>
                {page === "Overview"
                  ? "Start an exercise, track your session, and review your logs."
                  : page === "Suggestions"
                    ? "Your training, your health, your journey. All in one place."
                    : page === "Workout log"
                      ? "A home for your hard work, small wins, and everything in between."
                      : page === "Exercise library"
                        ? "Get to know the equipment. Build confidence, one movement at a time."
                        : page === "Health journal"
                          ? "Keep track of your weight, blood sugar, and how you feel."
                          : page === "Progress"
                            ? "Real progress is built on consistency, not perfection."
                            : page === "Your coach"
                              ? "A clear session, an honest log, and a stronger foundation."
                              : "Manage your private journal and keep a backup of your progress."}
              </p>
            </div>
            <div className="page-heading-action">
              {page === "Overview" || page === "Workout log" ? (
                <button className="button primary" onClick={addWorkout}>
                  <Plus size={18} /> Log workout
                </button>
              ) : page === "Health journal" ? (
                <button
                  className="button primary"
                  onClick={() => setModal({ type: "health", kind: "glucose" })}
                >
                  <Plus size={18} /> Add a reading
                </button>
              ) : page === "Exercise library" ? (
                <span className="library-count">
                  <Dumbbell size={17} /> {exercises.length} movements to explore
                </span>
              ) : null}
            </div>
          </div>

          {page === "Overview" && (
            <>
              <section
                className="panel current-session"
                aria-label="Current workout session"
              >
                <div className="section-heading">
                  <div>
                    <h2>Current session</h2>
                    <p>
                      {draft
                        ? `Started ${formatDate(draft.date)} · Finish when you're done.`
                        : completedToday.length
                          ? "Today's completed sessions. Start another whenever you're ready."
                          : "Choose an exercise to start your next session."}
                    </p>
                  </div>
                </div>
                {loadedDraft.error ? (
                  <div className="form-error" role="alert">
                    {loadedDraft.error}
                  </div>
                ) : draft || !completedToday.length ? (
                  <LiveWorkout
                    draft={draft}
                    savedWorkouts={data.workouts}
                    storageError=""
                    onChange={changeDraft}
                    onSave={finishSession}
                    onAdd={addWorkout}
                    onEdit={(entryId) =>
                      setModal({ type: "live-workout", entryId })
                    }
                  />
                ) : null}
                {completedToday.map((workout, index) => (
                  <section
                    className="completed-session"
                    aria-label={`Completed session ${index + 1}: ${workout.title}`}
                    key={workout.id}
                  >
                    <div className="section-heading">
                      <div>
                        <h3>
                          Session {index + 1} · {workout.title}
                        </h3>
                        <p>
                          Completed · {clockLabel(workout.start)} –{" "}
                          {clockLabel(workout.end)}
                        </p>
                      </div>
                      <button
                        className="button secondary"
                        aria-label={`Edit session ${index + 1}: ${workout.title}`}
                        onClick={() => setModal({ type: "workout", workout })}
                      >
                        Edit session
                      </button>
                    </div>
                    <WorkoutExercises entries={workout.entries} />
                  </section>
                ))}
                {!draft && completedToday.length > 0 && (
                  <div className="button-row">
                    <button className="button primary" onClick={addWorkout}>
                      <Plus size={18} /> Start another session
                    </button>
                  </div>
                )}
              </section>
            </>
          )}
          {page === "Suggestions" && (
            <>
              <div
                className={`overview-top${data.coach ? " coached-overview" : ""}`}
              >
                {!data.coach && (
                  <section className="hero-card">
                    <div className="hero-photo" />
                    <div className="hero-content">
                      <span className="hero-badge">
                        <span /> THE START OF SOMETHING GOOD
                      </span>
                      <h2>
                        Show up for yourself.
                        <br />
                        <span>The rest will follow.</span>
                      </h2>
                      <p>
                        You’ve taken the first step. Let’s turn
                        <br className="desktop-break" /> a good start into a
                        lasting habit.
                      </p>
                      <button
                        className="button hero-button"
                        onClick={addWorkout}
                      >
                        Let’s get moving <ArrowUpRight size={17} />
                      </button>
                      <div className="hero-footnote">
                        <span className="tiny-spark">✦</span> YOUR JOURNEY, NOT
                        A RACE.
                      </div>
                    </div>
                    <span className="hero-day">
                      DAY <strong>{String(journeyDay).padStart(2, "0")}</strong>
                      <span>of your journey</span>
                    </span>
                  </section>
                )}
                {data.coach ? (
                  <DailyCoachCard
                    profile={data.coach}
                    workouts={data.workouts}
                    onExercise={(exercise) =>
                      setModal({ type: "exercise", exercise })
                    }
                    onOpenCoach={() => navigate("Your coach")}
                  />
                ) : (
                  <section
                    className="panel plan-card"
                    aria-labelledby="daily-suggestions-title"
                  >
                    <div className="section-heading">
                      <span className="section-eyebrow">
                        <Sparkles size={16} /> BEGINNER FITNESS GUIDANCE
                      </span>
                      <span className="soft-tag">
                        {plan.completed ? "Tomorrow" : "Today"}
                      </span>
                    </div>
                    <h2 id="daily-suggestions-title">
                      {plan.completed
                        ? "Tomorrow’s exercise suggestions"
                        : "Today’s exercise suggestions"}
                    </h2>
                    <p>{plan.subtitle}</p>
                    <div
                      className={`plan-status ${plan.completed ? "completed" : ""}`}
                    >
                      {plan.completed ? (
                        <Check size={15} />
                      ) : (
                        <Leaf size={15} />
                      )}
                      <span>{plan.title}</span>
                    </div>
                    <span className="plan-list-label">
                      {plan.completed ? "TOMORROW" : "TODAY"} ·{" "}
                      {formatDate(plan.date, {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                    {plan.options.length > 0 && (
                      <div
                        className="plan-focus-pills"
                        role="group"
                        aria-label="Choose muscle group focus"
                      >
                        {plan.options.map((opt) => {
                          const isActive = activeSuggestion?.id === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              className={`plan-focus-pill ${isActive ? "active" : ""}`}
                              aria-pressed={isActive}
                              onClick={() => setSelectedSuggestionId(opt.id)}
                            >
                              {opt.label}
                              {opt.recommended ? " · Suggested" : ""}
                            </button>
                          );
                        })}
                      </div>
                    )}
                    <div className="plan-list">
                      {suggestionItems.map((item, index) => {
                        const exercise = exercises.find(
                          (exercise) => exercise.id === item.exerciseId,
                        )!;
                        return (
                          <button
                            key={item.exerciseId}
                            className="plan-movement"
                            onClick={() =>
                              setModal({ type: "exercise", exercise })
                            }
                          >
                            <span className="plan-movement-icon">
                              {index === 0 ? (
                                <Bike size={17} />
                              ) : index === 1 ? (
                                <Flame size={17} />
                              ) : (
                                <Leaf size={17} />
                              )}
                            </span>
                            <span className="plan-movement-copy">
                              <strong>{exercise.name}</strong>
                              <small>{item.guidance}</small>
                            </span>
                            <ChevronRight size={14} />
                          </button>
                        );
                      })}
                    </div>
                    {activeSuggestion && (
                      <button
                        type="button"
                        className="text-button plan-browse-link"
                        onClick={() => {
                          setMuscleGroup(activeSuggestion.primaryGroup);
                          setCategory("All exercises");
                          setSearch("");
                          navigate("Exercise library");
                        }}
                      >
                        Browse all {activeSuggestion.label} exercises{" "}
                        <ArrowRight size={14} />
                      </button>
                    )}
                    <div className="plan-footer">
                      <span>
                        General guidance, not a medical or trainer-prescribed
                        plan.
                      </span>
                      <button
                        aria-label="Read beginner exercise guidance"
                        onClick={() => navigate("Progress")}
                      >
                        <ArrowRight size={17} />
                      </button>
                    </div>
                    <button
                      className="button primary full-width"
                      onClick={() => navigate("Your coach")}
                    >
                      Build my personal program <ArrowRight size={16} />
                    </button>
                  </section>
                )}
              </div>
            </>
          )}
          {page === "Overview" && (
            <>
              <div className="section-toolbar">
                <h2>
                  Your week at a glance{" "}
                  <span>A little consistency goes a long way.</span>
                </h2>
                <div className="date-switcher">
                  <button
                    aria-label="Previous week"
                    onClick={() => shiftWeek(-1)}
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <span>
                    <CalendarDays size={15} />
                    {formatDate(days[0]!, {
                      month: "short",
                      day: "numeric",
                    })}{" "}
                    –{" "}
                    {formatDate(days[6]!, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                  <button aria-label="Next week" onClick={() => shiftWeek(1)}>
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
              <div className="stats-grid">
                <Stat
                  icon={<Dumbbell size={20} />}
                  color="purple"
                  label="Workouts"
                  value={weekWorkouts.length.toString().padStart(2, "0")}
                  detail={`${sessionDays} active ${sessionDays === 1 ? "day" : "days"} this week`}
                >
                  <div className="mini-bars">
                    {days.map((day) => (
                      <span
                        key={day}
                        className={
                          weekWorkouts.some((w) => w.date === day)
                            ? "filled"
                            : ""
                        }
                        style={{
                          height: weekWorkouts.some((w) => w.date === day)
                            ? 29
                            : 9,
                        }}
                      />
                    ))}
                  </div>
                </Stat>
                <Stat
                  icon={<Weight size={20} />}
                  color="blue"
                  label="Latest weight"
                  value={weight?.value ?? "—"}
                  unit="kg"
                  detail={
                    weight
                      ? `Recorded ${formatDate(weight.date, { month: "short", day: "numeric" })}`
                      : "Your starting point is yours to set"
                  }
                >
                  <button
                    className="stat-add"
                    aria-label="Log body weight"
                    onClick={() => setModal({ type: "health", kind: "weight" })}
                  >
                    <Plus size={16} />
                  </button>
                </Stat>
                <Stat
                  icon={<Droplet size={20} />}
                  color="rose"
                  label="Latest blood sugar"
                  value={glucose?.value ?? "—"}
                  unit="mg/dL"
                  detail={
                    glucose
                      ? `${glucose.context} · ${formatDate(glucose.date, { month: "short", day: "numeric" })}`
                      : "A little awareness, a healthier you"
                  }
                >
                  <button
                    className="stat-add"
                    aria-label="Log blood sugar"
                    onClick={() =>
                      setModal({ type: "health", kind: "glucose" })
                    }
                  >
                    <Plus size={16} />
                  </button>
                </Stat>
              </div>
              <div className="dashboard-middle">
                <section className="panel activity-panel">
                  <div className="section-heading">
                    <div>
                      <h2>Build your rhythm</h2>
                      <p>See your training and open any day’s logs.</p>
                    </div>
                    <span className="legend">
                      <span /> Workout logged
                    </span>
                  </div>
                  <div className="training-week">
                    {days.map((day) => {
                      const dayWorkouts = weekWorkouts.filter(
                        (w) => w.date === day,
                      );
                      const count = dayWorkouts.length;
                      const focus = count
                        ? workoutFocus(
                            dayWorkouts.flatMap((workout) => workout.entries),
                          )
                        : "";
                      return (
                        <button
                          key={day}
                          className={`training-day ${day === date ? "selected" : ""}`}
                          onClick={() => {
                            setDate(day);
                            setModal({ type: "day-logs", date: day });
                          }}
                          aria-pressed={day === date}
                        >
                          <span
                            className={`training-marker ${count ? "logged" : ""}`}
                            aria-hidden="true"
                          >
                            {count ? <Check size={18} /> : <span>—</span>}
                          </span>
                          <span className="day-name">
                            {formatDate(day, { weekday: "short" })}
                          </span>
                          <span
                            className={`day-number ${day === localDate() ? "today" : ""}`}
                          >
                            {parseDate(day).getDate()}
                          </span>
                          <span className="training-count">
                            {count
                              ? `${count} ${count === 1 ? "log" : "logs"}`
                              : "No log"}
                          </span>
                          {focus && (
                            <span className="training-focus">{focus}</span>
                          )}
                          <span className="sr-only">
                            {formatDate(day)}: {count} workout{" "}
                            {count === 1 ? "log" : "logs"}
                            {focus ? ` · ${focus}` : ""}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {!sessionDays && (
                    <div className="week-empty">
                      <Dumbbell size={24} aria-hidden="true" />
                      <div>
                        <strong>No workouts logged this week</strong>
                        <p>
                          Your days are ready when you are. Start a session or
                          open a day to review its logs.
                        </p>
                      </div>
                      <button className="button secondary" onClick={addWorkout}>
                        Start a session
                      </button>
                    </div>
                  )}
                  <div className="activity-footer">
                    <span>
                      <span className="green-dot" />
                      {sessionDays
                        ? "A great start. Keep your own pace."
                        : "A fresh week. A new opportunity."}
                    </span>
                    <button
                      className="text-button"
                      onClick={() => setDate(localDate())}
                    >
                      Back to today <ArrowRight size={14} />
                    </button>
                  </div>
                </section>
                <section className="panel recent-panel">
                  <div className="section-heading">
                    <div>
                      <h2>Recent workouts</h2>
                      <p>Your effort, remembered.</p>
                    </div>
                    <button
                      className="text-button"
                      onClick={() => navigate("Workout log")}
                    >
                      View all <ArrowUpRight size={15} />
                    </button>
                  </div>
                  {sortedWorkouts.slice(0, 2).map((workout) => (
                    <WorkoutRow key={workout.id} workout={workout} />
                  ))}
                  {!sortedWorkouts.length && (
                    <div className="small-empty">
                      Your next chapter starts with a workout.
                    </div>
                  )}
                  <button className="add-session" onClick={addWorkout}>
                    <Plus size={17} />{" "}
                    {data.workouts.some(
                      (workout) => workout.date === localDate(),
                    )
                      ? "Add more to today’s session"
                      : "Start today’s session"}
                  </button>
                  {data.workouts.some(
                    (workout) => workout.id === "first-session",
                  ) && (
                    <div className="first-milestone">
                      <span>✦</span>
                      <div>
                        <strong>The hardest part? Starting.</strong>
                        <p>
                          Your first gym day: December 7, 2026. You did that.
                        </p>
                      </div>
                    </div>
                  )}
                </section>
              </div>
              <div className="section-toolbar">
                <h2>
                  A little check-in{" "}
                  <span>Because wellness goes beyond your workout.</span>
                </h2>
                <button className="text-button" onClick={viewHealth}>
                  Open health journal <ArrowUpRight size={15} />
                </button>
              </div>
              <div className="wellness-grid">
                <section className="panel wellness-card">
                  <div className="wellness-heading">
                    <span className="stat-icon blue">
                      <Weight size={20} />
                    </span>
                    <div>
                      <h3>Body weight</h3>
                      <p>See the trend, not just the number.</p>
                    </div>
                    <button
                      className="icon-button"
                      aria-label="Add weight reading"
                      onClick={() =>
                        setModal({ type: "health", kind: "weight" })
                      }
                    >
                      <Plus size={19} />
                    </button>
                  </div>
                  <div className="wellness-reading">
                    {weight ? (
                      <>
                        <strong>{weight.value}</strong>
                        <span>
                          kg ·{" "}
                          {formatDate(weight.date, {
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      </>
                    ) : (
                      <>
                        <strong>—</strong>
                        <span>No check-ins yet. No rush.</span>
                      </>
                    )}
                    <button
                      className="text-button"
                      onClick={() =>
                        setModal({ type: "health", kind: "weight" })
                      }
                    >
                      {weight ? "Add check-in" : "Log your first weight"}
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </section>
                <section className="panel wellness-card">
                  <div className="wellness-heading">
                    <span className="stat-icon rose">
                      <Droplet size={20} />
                    </span>
                    <div>
                      <h3>Blood sugar</h3>
                      <p>Your readings, with the full context.</p>
                    </div>
                    <button
                      className="icon-button"
                      aria-label="Add glucose reading"
                      onClick={() =>
                        setModal({ type: "health", kind: "glucose" })
                      }
                    >
                      <Plus size={19} />
                    </button>
                  </div>
                  <div className="context-pills">
                    {["After breakfast", "Post gym", "After lunch"].map(
                      (context) => (
                        <button
                          key={context}
                          onClick={() =>
                            setModal({
                              type: "health",
                              kind: "glucose",
                              context,
                            })
                          }
                        >
                          <span />
                          {context}
                        </button>
                      ),
                    )}
                  </div>
                  <div className="wellness-bottom">
                    <span>
                      {glucose
                        ? `Latest: ${glucose.value} mg/dL · ${glucose.context}`
                        : "Make space for your daily health check-ins."}
                    </span>
                    <button className="text-button" onClick={viewHealth}>
                      View journal <ArrowRight size={14} />
                    </button>
                  </div>
                </section>
              </div>
              <div className="section-toolbar">
                <h2>
                  Get familiar. Feel confident.{" "}
                  <span>Explore your gym, one machine at a time.</span>
                </h2>
                <button
                  className="text-button"
                  onClick={() => navigate("Exercise library")}
                >
                  Explore the library <ArrowUpRight size={15} />
                </button>
              </div>
              <div className="exercise-grid preview-grid">
                {exercises
                  .filter(
                    (e) =>
                      !startedToday.has(e.id) &&
                      [
                        "cycle",
                        "rowing",
                        "chest-press",
                        "biceps-curl",
                      ].includes(e.id),
                  )
                  .map((exercise) => (
                    <ExerciseCard key={exercise.id} exercise={exercise} />
                  ))}
              </div>
            </>
          )}

          {page === "Workout log" && (
            <>
              <div className="summary-strip">
                <span>
                  <Dumbbell size={20} />
                  <strong>{data.workouts.length}</strong> sessions logged
                </span>
                <span>
                  <CalendarDays size={20} />
                  <strong>
                    {new Set(data.workouts.map((w) => w.date)).size}
                  </strong>{" "}
                  days you showed up
                </span>
              </div>
              <div className="filter-toolbar">
                <button
                  className="button secondary"
                  onClick={() => setModal({ type: "workout" })}
                >
                  Enter a past workout instead
                </button>
                <label className="search-field">
                  <Search size={18} />
                  <input
                    placeholder="Find a session or exercise…"
                    value={logSearch}
                    onChange={(e) => setLogSearch(e.target.value)}
                    aria-label="Search workout logs"
                  />
                </label>
                <select
                  aria-label="Filter workout date range"
                  value={logRange}
                  onChange={(e) =>
                    setLogRange(e.target.value as "all" | "week")
                  }
                >
                  <option value="all">All time</option>
                  <option value="week">Selected week</option>
                </select>
                {logRange === "week" && (
                  <input
                    type="date"
                    aria-label="Select week containing date"
                    value={date}
                    onChange={(e) => {
                      if (e.target.value) setDate(e.target.value);
                    }}
                  />
                )}
              </div>
              <section className="panel workout-log-panel">
                {sortedWorkouts
                  .filter(
                    (w) =>
                      (logRange === "all" || days.includes(w.date)) &&
                      `${w.title} ${w.notes} ${w.entries.map((e) => exercises.find((x) => x.id === e.exerciseId)!.name).join(" ")}`
                        .toLowerCase()
                        .includes(logSearch.toLowerCase()),
                  )
                  .map((workout) => (
                    <WorkoutRow key={workout.id} workout={workout} />
                  ))}
                {!sortedWorkouts.some(
                  (w) =>
                    (logRange === "all" || days.includes(w.date)) &&
                    `${w.title} ${w.notes} ${w.entries.map((e) => exercises.find((x) => x.id === e.exerciseId)!.name).join(" ")}`
                      .toLowerCase()
                      .includes(logSearch.toLowerCase()),
                ) && (
                  <Empty
                    icon={<Dumbbell size={28} />}
                    title="A fresh page is waiting."
                    text="No sessions match this view. Try another search, or log your next workout."
                    action={
                      <button className="button primary" onClick={addWorkout}>
                        <Plus size={17} /> Log workout
                      </button>
                    }
                  />
                )}
              </section>
            </>
          )}

          {page === "Exercise library" && (
            <>
              <div className="library-banner">
                <div className="library-banner-icon">
                  <Dumbbell size={28} />
                </div>
                <div>
                  <h3>A little knowledge. A lot more confidence.</h3>
                  <p>
                    Browse movement notes, learn the basics, and add exercises
                    directly to your log. Exercises started today are hidden
                    here until tomorrow.
                  </p>
                </div>
                <span>
                  {exercises.length} MOVEMENTS
                  <br />
                  <b>One stronger you.</b>
                </span>
              </div>
              <section
                className="muscle-browser"
                aria-labelledby="muscle-browser-title"
              >
                <div>
                  <h3 id="muscle-browser-title">Browse by muscle group</h3>
                  <p>
                    Choose an area to explore exercises. Some movements work
                    more than one group.
                  </p>
                </div>
                <div
                  className="muscle-filters"
                  role="group"
                  aria-label="Muscle group"
                >
                  {(
                    [
                      "All muscles",
                      ...(Object.keys(muscleGroups) as MuscleGroup[]),
                    ] as const
                  ).map((group) => (
                    <button
                      key={group}
                      className={muscleGroup === group ? "selected" : ""}
                      aria-pressed={muscleGroup === group}
                      onClick={() => setMuscleGroup(group)}
                    >
                      {group}
                    </button>
                  ))}
                </div>
              </section>
              <div className="filter-toolbar">
                <div
                  className="filter-tabs"
                  role="group"
                  aria-label="Exercise category"
                >
                  {(
                    ["All exercises", "Cardio", "Strength", "Mobility"] as const
                  ).map((item) => (
                    <button
                      key={item}
                      className={category === item ? "selected" : ""}
                      aria-pressed={category === item}
                      onClick={() => setCategory(item)}
                    >
                      {item}
                      {item === "All exercises" && (
                        <span>{exercises.length - startedToday.size}</span>
                      )}
                    </button>
                  ))}
                </div>
                <label className="search-field">
                  <Search size={17} />
                  <input
                    placeholder="Search a machine or muscle…"
                    aria-label="Search exercises"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </label>
              </div>
              <div className="results-caption">
                <span>
                  {filteredExercises.length} movements to make your own
                </span>
                <span>
                  <ListFilter size={14} /> Movement guidance
                </span>
              </div>
              <div className="exercise-grid">
                {filteredExercises.map((exercise) => (
                  <ExerciseCard key={exercise.id} exercise={exercise} />
                ))}
              </div>
              {filteredExercises.length === 0 && (
                <Empty
                  icon={<Search size={28} />}
                  title="Let’s try another search."
                  text="Try another search, muscle group, or exercise category."
                />
              )}
              <p className="library-disclaimer">
                <CircleHelp size={15} /> Equipment models vary. The cycle cross
                trainer entry uses an exercise reference. Ask your trainer to
                identify equipment and demonstrate correct setup. Some movement
                photos:{" "}
                <a
                  href="https://github.com/yuhonas/free-exercise-db"
                  target="_blank"
                  rel="noreferrer"
                >
                  Free Exercise DB (image rights unverified)
                </a>
                .
              </p>
            </>
          )}

          {page === "Health journal" && (
            <>
              <div className="health-top">
                <section className="panel health-trend">
                  <div className="section-heading">
                    <div className="inline-heading">
                      <span className="stat-icon blue">
                        <Weight size={20} />
                      </span>
                      <div>
                        <h2>Body weight</h2>
                        <p>Your last 12 check-ins · kg</p>
                      </div>
                    </div>
                    <button
                      className="button secondary small"
                      onClick={() =>
                        setModal({ type: "health", kind: "weight" })
                      }
                    >
                      <Plus size={15} /> Log weight
                    </button>
                  </div>
                  <div className="big-reading">
                    {weight?.value ?? "—"}
                    <span>kg</span>
                  </div>
                  <Trend entries={data.health} kind="weight" />
                </section>
                <section className="panel health-trend">
                  <div className="section-heading">
                    <div className="inline-heading">
                      <span className="stat-icon rose">
                        <Droplet size={20} />
                      </span>
                      <div>
                        <h2>Blood sugar</h2>
                        <p>Your last 12 readings · mg/dL</p>
                      </div>
                    </div>
                    <button
                      className="button secondary small"
                      onClick={() =>
                        setModal({ type: "health", kind: "glucose" })
                      }
                    >
                      <Plus size={15} /> Log reading
                    </button>
                  </div>
                  <div className="big-reading">
                    {glucose?.value ?? "—"}
                    <span>mg/dL</span>
                  </div>
                  <Trend entries={data.health} kind="glucose" />
                </section>
              </div>
              <div className="section-toolbar">
                <h2>
                  Your check-ins{" "}
                  <span>The numbers, and the story behind them.</span>
                </h2>
                <select
                  aria-label="Filter health readings"
                  value={healthFilter}
                  onChange={(e) =>
                    setHealthFilter(e.target.value as typeof healthFilter)
                  }
                >
                  <option>All readings</option>
                  <option value="weight">Body weight</option>
                  <option value="glucose">Blood sugar</option>
                </select>
              </div>
              <section className="panel health-history">
                {data.health.filter(
                  (h) =>
                    healthFilter === "All readings" || h.kind === healthFilter,
                ).length ? (
                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>Date & time</th>
                          <th>Check-in</th>
                          <th>Reading</th>
                          <th>Context & notes</th>
                          <th>
                            <span className="sr-only">Actions</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {[...data.health]
                          .filter(
                            (h) =>
                              healthFilter === "All readings" ||
                              h.kind === healthFilter,
                          )
                          .sort((a, b) =>
                            `${b.date}${b.time}`.localeCompare(
                              `${a.date}${a.time}`,
                            ),
                          )
                          .map((h) => (
                            <tr key={h.id}>
                              <td>
                                <strong>{formatDate(h.date)}</strong>
                                <small>{clockLabel(h.time)}</small>
                              </td>
                              <td>
                                <span className={`reading-type ${h.kind}`}>
                                  {h.kind === "weight" ? (
                                    <Weight size={14} />
                                  ) : (
                                    <Droplet size={14} />
                                  )}
                                  {h.kind === "weight"
                                    ? "Body weight"
                                    : "Blood sugar"}
                                </span>
                              </td>
                              <td className="reading-number">
                                {h.value}
                                <small>
                                  {h.kind === "weight" ? "kg" : "mg/dL"}
                                </small>
                              </td>
                              <td>
                                <strong>{h.context || "Check-in"}</strong>
                                <small className="notes-cell">
                                  {h.notes || "No notes added"}
                                </small>
                              </td>
                              <td>
                                <button
                                  className="icon-button danger"
                                  aria-label={`Delete ${h.kind} reading on ${h.date} at ${h.time}`}
                                  onClick={() => {
                                    if (
                                      window.confirm(
                                        "Delete this reading? This cannot be undone.",
                                      )
                                    )
                                      save(
                                        {
                                          ...data,
                                          health: data.health.filter(
                                            (entry) => entry.id !== h.id,
                                          ),
                                        },
                                        "Reading deleted.",
                                      );
                                  }}
                                >
                                  <Trash2 size={16} />
                                </button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <Empty
                    icon={<Heart size={28} />}
                    title="A little check-in goes a long way."
                    text="Log your weight or a blood-sugar reading, and start seeing your own patterns over time."
                    action={
                      <div className="button-row">
                        <button
                          className="button secondary"
                          onClick={() =>
                            setModal({ type: "health", kind: "weight" })
                          }
                        >
                          Log weight
                        </button>
                        <button
                          className="button primary"
                          onClick={() =>
                            setModal({ type: "health", kind: "glucose" })
                          }
                        >
                          Log blood sugar
                        </button>
                      </div>
                    }
                  />
                )}
              </section>
              <div className="medical-note">
                <ShieldCheck size={20} />
                <div>
                  <strong>A journal, not a medical device.</strong>
                  <p>
                    These are your recorded readings, not a diagnosis.
                    Blood-sugar targets and exercise needs are individual.
                    Follow your clinician’s care plan, and ask them about
                    exercise if you have a health condition. Suggestions never
                    use your blood-sugar readings. If you feel unwell, stop
                    exercising and seek appropriate medical help.
                  </p>
                </div>
              </div>
            </>
          )}

          {page === "Your coach" && (
            <CoachPage
              profile={data.coach}
              workouts={data.workouts}
              onSave={saveCoach}
              onExercise={(exercise) =>
                setModal({ type: "exercise", exercise })
              }
              onLog={addWorkout}
            />
          )}
          {page === "Progress" && (
            <>
              <div className="progress-banner">
                <span className="progress-medal">
                  <Target size={36} />
                </span>
                <div>
                  <span className="eyebrow">YOUR CHAPTER ONE</span>
                  <h2>You chose to begin.</h2>
                  <p>
                    Since December 7, 2026. Keep collecting days that you show
                    up for yourself.
                  </p>
                </div>
                <div className="progress-total">
                  <strong>{data.workouts.length}</strong>
                  <span>sessions & counting</span>
                </div>
              </div>
              <div className="stats-grid progress-stats">
                <Stat
                  icon={<Dumbbell size={20} />}
                  color="purple"
                  label="Total workouts"
                  value={data.workouts.length}
                  detail="Each one is a step forward"
                />
                <Stat
                  icon={<CalendarDays size={20} />}
                  color="blue"
                  label="Days you showed up"
                  value={new Set(data.workouts.map((w) => w.date)).size}
                  detail="Unique workout days, all time"
                />
                <Stat
                  icon={<BookOpen size={20} />}
                  color="rose"
                  label="Movements explored"
                  value={
                    new Set(
                      data.workouts.flatMap((w) =>
                        w.entries.map((e) => e.exerciseId),
                      ),
                    ).size
                  }
                  unit={`/ ${exercises.length}`}
                  detail="Your movement toolkit is growing"
                />
              </div>
              <div className="health-top">
                <section className="panel health-trend">
                  <div className="section-heading">
                    <div>
                      <h2>Your weight over time</h2>
                      <p>Last 12 check-ins. Progress is more than a number.</p>
                    </div>
                    <Weight size={21} />
                  </div>
                  <Trend entries={data.health} kind="weight" />
                  <button
                    className="text-button"
                    onClick={() => setModal({ type: "health", kind: "weight" })}
                  >
                    Add a weight check-in <Plus size={15} />
                  </button>
                </section>
                <section className="panel movement-breakdown">
                  <h2>A balanced beginning</h2>
                  <p>Your logged exercises, by movement type.</p>
                  {(["Cardio", "Strength", "Mobility"] as const).map((cat) => {
                    const count = data.workouts
                      .flatMap((w) => w.entries)
                      .filter(
                        (e) =>
                          exercises.find((x) => x.id === e.exerciseId)!
                            .category === cat,
                      ).length;
                    const total = data.workouts.reduce(
                      (s, w) => s + w.entries.length,
                      0,
                    );
                    return (
                      <div className="breakdown-row" key={cat}>
                        <div>
                          <span>{cat}</span>
                          <strong>{count} logged</strong>
                        </div>
                        <div className="breakdown-track">
                          <span
                            className={cat.toLowerCase()}
                            style={{
                              width: `${total ? (count / total) * 100 : 0}%`,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </section>
              </div>
              <section className="panel guidance-panel">
                <div className="inline-heading">
                  <span className="stat-icon purple">
                    <Sparkles size={21} />
                  </span>
                  <div>
                    <h2>Make room for a sustainable routine.</h2>
                    <p>
                      General beginner guidance. Not a personalized training or
                      medical plan.
                    </p>
                  </div>
                </div>
                <div className="guidance-grid">
                  <div>
                    <span>01</span>
                    <h3>Start comfortable</h3>
                    <p>
                      Choose an easy pace where you can talk. Short sessions
                      count. You do not need to increase duration every day.
                    </p>
                  </div>
                  <div>
                    <span>02</span>
                    <h3>Learn before you load</h3>
                    <p>
                      Ask a qualified trainer to show you machine setup and form
                      before trying strength equipment. Use light resistance.
                    </p>
                  </div>
                  <div>
                    <span>03</span>
                    <h3>Recovery is part of it</h3>
                    <p>
                      Take rest when you need it. Don’t train through pain or
                      feeling unwell. Follow any exercise advice from your
                      clinician.
                    </p>
                  </div>
                </div>
              </section>
            </>
          )}

          {page === "Settings" && (
            <div className="settings-stack">
              <section className="panel settings-card">
                <span className="stat-icon purple">
                  <ShieldCheck size={23} />
                </span>
                <div className="settings-card-body">
                  <h2>
                    {testingMode
                      ? "Isolated testing workspace"
                      : "Developer testing mode"}
                  </h2>
                  <p>
                    Test workouts, health logs, coaching, imports, and backups
                    using separate browser storage. Google Sheets connections
                    and online data cannot be changed in testing mode.
                  </p>
                  <button
                    className="button secondary"
                    onClick={switchTestingMode}
                  >
                    {testingMode ? "Exit testing mode" : "Enter testing mode"}
                  </button>
                </div>
              </section>
              {!testingMode && (
                <section className="panel settings-card">
                  <span className="stat-icon green">
                    <Cloud size={23} />
                  </span>
                  <div className="settings-card-body">
                    <h2>Google Sheets sync</h2>
                    <p>
                      Connect your private Google Sheet via Apps Script to
                      access and edit your workouts from any browser or device.
                      Your browser stays cached locally, and changes sync with
                      your Sheet.
                    </p>
                    <div className="sheets-form">
                      <label>
                        Apps Script Web App URL
                        <input
                          type="url"
                          value={sheetUrlDraft}
                          onChange={(e) => setSheetUrlDraft(e.target.value)}
                          placeholder="https://script.google.com/macros/s/.../exec"
                        />
                      </label>
                      <label>
                        Sync key <span className="optional">optional</span>
                        <input
                          type="password"
                          value={sheetKeyDraft}
                          onChange={(e) => setSheetKeyDraft(e.target.value)}
                          placeholder="Optional passcode matching SYNC_KEY in Code.gs"
                        />
                      </label>
                      <label className="coach-confirm">
                        <input
                          type="checkbox"
                          checked={sheetAutoDraft}
                          onChange={(e) => setSheetAutoDraft(e.target.checked)}
                        />
                        Automatically sync on load and when saving changes
                      </label>
                    </div>
                    <div className="button-row">
                      <button
                        type="button"
                        className="button primary"
                        disabled={syncStatus === "syncing"}
                        onClick={() => {
                          if (!isValidSyncUrl(sheetUrlDraft)) {
                            setError(
                              "Enter a valid https:// Apps Script Web App URL.",
                            );
                            return;
                          }
                          const nextCfg: SheetsSyncConfig = {
                            url: sheetUrlDraft.trim(),
                            key: sheetKeyDraft,
                            autoSync: sheetAutoDraft,
                            ...(sheetsConfig.lastSyncedAt
                              ? { lastSyncedAt: sheetsConfig.lastSyncedAt }
                              : {}),
                          };
                          saveSheetsConfig(nextCfg);
                          setSheetsConfig(nextCfg);
                          void syncPull(nextCfg, true);
                        }}
                      >
                        <RefreshCw size={16} /> Save & pull from Sheet
                      </button>
                      <button
                        type="button"
                        className="button secondary"
                        disabled={syncStatus === "syncing"}
                        onClick={() => {
                          if (!isValidSyncUrl(sheetUrlDraft)) {
                            setError(
                              "Enter a valid https:// Apps Script Web App URL.",
                            );
                            return;
                          }
                          const nextCfg: SheetsSyncConfig = {
                            url: sheetUrlDraft.trim(),
                            key: sheetKeyDraft,
                            autoSync: sheetAutoDraft,
                            ...(sheetsConfig.lastSyncedAt
                              ? { lastSyncedAt: sheetsConfig.lastSyncedAt }
                              : {}),
                          };
                          saveSheetsConfig(nextCfg);
                          setSheetsConfig(nextCfg);
                          void syncPush(nextCfg, data, true);
                        }}
                      >
                        <Upload size={16} /> Push local → Sheet
                      </button>
                      {sheetsConfig.url && (
                        <button
                          type="button"
                          className="button secondary"
                          disabled={syncStatus === "syncing"}
                          onClick={() => {
                            const cleared: SheetsSyncConfig = {
                              url: "",
                              key: "",
                              autoSync: true,
                              disconnected: true,
                            };
                            saveSheetsConfig(cleared);
                            setSheetsConfig(cleared);
                            setSheetUrlDraft("");
                            setSheetKeyDraft("");
                            setSheetAutoDraft(true);
                            setSyncStatus("idle");
                            setSyncMessage("");
                            setToast("Google Sheets sync disconnected.");
                          }}
                        >
                          Disconnect
                        </button>
                      )}
                    </div>
                    {(syncMessage || sheetsConfig.lastSyncedAt) && (
                      <p className="small-text">
                        {syncMessage ? `${syncMessage} ` : ""}
                        {sheetsConfig.lastSyncedAt
                          ? `Last synced: ${new Date(sheetsConfig.lastSyncedAt).toLocaleString()}`
                          : ""}
                      </p>
                    )}
                  </div>
                </section>
              )}
              <section className="panel settings-card">
                <span className="stat-icon purple">
                  <ShieldCheck size={23} />
                </span>
                <div>
                  <h2>Personal means personal.</h2>
                  <p>
                    Your workouts and health readings are stored in this
                    browser’s local storage. Google Sheets sync is optional and
                    disabled in testing mode. GitHub Pages serves the app, not
                    your personal logs. Anyone with access to this browser
                    profile can access this journal.
                  </p>
                  <div className="privacy-bullets">
                    <span>
                      <Check size={15} /> No analytics or tracking scripts
                    </span>
                    <span>
                      <Check size={15} /> No health data sent to GitHub
                    </span>
                    <span>
                      <CircleHelp size={15} /> Exercise reference photos are
                      bundled locally. The cover photo and fonts load
                      externally; your health logs are never included in those
                      requests.
                    </span>
                  </div>
                </div>
              </section>
              <section className="panel settings-card">
                <span className="stat-icon blue">
                  <Download size={23} />
                </span>
                <div>
                  <h2>A backup is a good habit, too.</h2>
                  <p>
                    Clearing browser data or switching devices will not carry
                    your journal with you. Download a JSON backup regularly. It
                    contains sensitive health information; store it privately
                    and never commit it to a public repository.
                  </p>
                  <div className="button-row">
                    <button className="button primary" onClick={exportData}>
                      <Download size={16} /> Export journal
                    </button>
                    <button
                      className="button secondary"
                      onClick={() => importRef.current?.click()}
                    >
                      <Upload size={16} /> Import backup
                    </button>
                    <input
                      ref={importRef}
                      className="sr-only"
                      type="file"
                      accept=".json,application/json"
                      aria-label="Import journal JSON backup"
                      onChange={(e) => {
                        void importData(e.target.files?.[0]);
                      }}
                    />
                  </div>
                  <p className="small-text">
                    Import replaces your current journal after confirmation.
                    Separate same-day sessions in the backup are preserved.
                  </p>
                </div>
              </section>
              <section className="panel settings-card">
                <span className="stat-icon peach">
                  <BookOpen size={23} />
                </span>
                <div>
                  <h2>Your journal at a glance</h2>
                  <p>
                    {data.workouts.length} workout sessions ·{" "}
                    {data.health.filter((h) => h.kind === "weight").length}{" "}
                    weight check-ins ·{" "}
                    {data.health.filter((h) => h.kind === "glucose").length}{" "}
                    blood-sugar readings
                  </p>
                  <p>
                    Measurement units: kilograms (kg), minutes, and milligrams
                    per deciliter (mg/dL). If your meter uses mmol/L, convert
                    with your clinician’s guidance before recording.
                  </p>
                </div>
              </section>
              <section className="panel settings-card reset-card">
                <span className="stat-icon rose">
                  <Trash2 size={22} />
                </span>
                <div>
                  <h2>Start fresh</h2>
                  <p>
                    {testingMode
                      ? "Reset your testing journal to an empty workspace. This"
                      : "Reset your journal to the original December 7 session. This"}
                    removes all added workouts and health readings on this
                    device. Export a backup first.
                  </p>
                  <button
                    className="button danger-button"
                    onClick={() => setResetConfirm(true)}
                  >
                    Reset journal
                  </button>
                </div>
              </section>
            </div>
          )}
          <footer className="page-footer">
            <span>
              <span className="footer-brand">form.</span> Built for your
              everyday better.
            </span>
            <span>
              <ShieldCheck size={13} /> Your data stays on this device.{" "}
              <button onClick={() => navigate("Settings")}>
                Back it up <ArrowUpRight size={12} />
              </button>
            </span>
          </footer>
        </main>
      </div>
      {toast && (
        <div className="toast" role="status">
          <span>
            <Check size={17} />
          </span>
          {toast}
          <button
            aria-label="Dismiss notification"
            onClick={() => setToast("")}
          >
            <X size={16} />
          </button>
        </div>
      )}
      {modal?.type === "profile" && (
        <ProfileForm
          name={profileName}
          error={profileError}
          onSave={saveProfile}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === "workout" && (
        <WorkoutForm
          workout={modal.workout}
          exerciseId={modal.exerciseId}
          date={date}
          onSave={saveWorkout}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === "live-workout" && (
        <ModalShell
          title={modal.entryId ? "Edit exercise" : "Start an exercise"}
          eyebrow="YOUR WORKOUT JOURNAL"
          onClose={() => setModal(null)}
          wide
        >
          {loadedDraft.error ? (
            <div className="form-error" role="alert">
              {loadedDraft.error}
            </div>
          ) : (
            <LiveWorkout
              draft={draft}
              setup
              initialExerciseId={modal.exerciseId}
              initialEntryId={modal.entryId}
              savedWorkouts={data.workouts}
              storageError={error || storageError}
              onChange={changeDraft}
              onSave={finishSession}
              onStarted={() => {
                setModal(null);
                navigate("Overview");
              }}
            />
          )}
        </ModalShell>
      )}
      {modal?.type === "day-logs" && (
        <ModalShell
          title={`Workout logs · ${formatDate(modal.date)}`}
          onClose={() => setModal(null)}
          wide
        >
          <div className="day-log-list">
            {sortedWorkouts
              .filter((workout) => workout.date === modal.date)
              .map((workout) => (
                <WorkoutRow key={workout.id} workout={workout} />
              ))}
            {!sortedWorkouts.some((workout) => workout.date === modal.date) && (
              <p>No completed sessions logged for this day.</p>
            )}
            {draft?.date === modal.date && (
              <p>
                Your current session is still in progress. Finish it from the
                homepage to add it to these logs.
              </p>
            )}
          </div>
        </ModalShell>
      )}
      {modal?.type === "health" && (
        <HealthForm
          kind={modal.kind}
          context={modal.context}
          date={date}
          onSave={saveHealth}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === "exercise" && (
        <ModalShell
          title={modal.exercise.name}
          eyebrow={`${modal.exercise.category.toUpperCase()} · ${modal.exercise.muscle.toUpperCase()}`}
          onClose={() => setModal(null)}
        >
          <div
            className={`movement-photos${modal.exercise.combinedImage ? " combined" : ""}`}
          >
            <figure>
              <img
                src={modal.exercise.image}
                alt={
                  modal.exercise.photoNote ??
                  (modal.exercise.combinedImage
                    ? `${modal.exercise.name}, movement reference`
                    : `${modal.exercise.name}, position one`)
                }
              />
              <figcaption>
                {modal.exercise.combinedImage
                  ? "Movement reference"
                  : "01 / Movement reference"}
              </figcaption>
            </figure>
            {!modal.exercise.combinedImage && (
              <figure>
                <img
                  src={modal.exercise.image.replace("-0.jpg", "-1.jpg")}
                  alt={
                    modal.exercise.photoNote ??
                    `${modal.exercise.name}, position two`
                  }
                />
                <figcaption>02 / Alternate position</figcaption>
              </figure>
            )}
          </div>
          <div className="exercise-details">
            <p>{modal.exercise.description}</p>
            <div className="tip-box">
              <Sparkles size={19} />
              <div>
                <strong>A little form check</strong>
                <p>{modal.exercise.tip}</p>
              </div>
            </div>
            {modal.exercise.photoNote && (
              <p className="photo-note">
                <CircleHelp size={15} />
                {modal.exercise.photoNote}
              </p>
            )}
            <p className="small-text">
              Equipment models vary. Ask a trainer to identify your machine and
              show you the correct setup. Work within your comfort and any
              clinician’s advice.
            </p>
            <button
              className="button primary full-width"
              onClick={() =>
                setModal({
                  type: "live-workout",
                  exerciseId: modal.exercise.id,
                })
              }
            >
              <Plus size={17} /> Add to a workout
            </button>
          </div>
        </ModalShell>
      )}
      {modal?.type === "workout-detail" && (
        <WorkoutDetail
          workout={modal.workout}
          onClose={() => setModal(null)}
          onEdit={() => setModal({ type: "workout", workout: modal.workout })}
          onDelete={() => {
            if (window.confirm("Delete this workout? This cannot be undone.")) {
              if (
                save(
                  {
                    ...data,
                    workouts: data.workouts.filter(
                      (w) => w.id !== modal.workout.id,
                    ),
                  },
                  "Workout deleted.",
                )
              )
                setModal(null);
            }
          }}
        />
      )}
      {pendingImport && (
        <ModalShell
          title="Restore this journal?"
          eyebrow="BACKUP IMPORT"
          onClose={() => setPendingImport(null)}
        >
          <div className="confirm-content">
            <p>
              This backup contains{" "}
              <strong>{pendingImport.workouts.length} workouts</strong> and{" "}
              <strong>{pendingImport.health.length} health readings</strong>.
              Restoring will replace all current journal data on this device.
            </p>
            <p>Export your current journal first if you want to keep it.</p>
            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}
            <div className="button-row">
              <button
                className="button secondary"
                onClick={() => setPendingImport(null)}
              >
                Cancel
              </button>
              <button
                className="button primary"
                onClick={() => {
                  if (
                    save(pendingImport, "Your backup has been restored.", true)
                  )
                    setPendingImport(null);
                }}
              >
                <Upload size={16} /> Replace & restore
              </button>
            </div>
          </div>
        </ModalShell>
      )}
      {resetConfirm && (
        <ModalShell
          title="Start a fresh journal?"
          eyebrow="THIS CANNOT BE UNDONE"
          onClose={() => setResetConfirm(false)}
        >
          <div className="confirm-content">
            <p>
              All added workouts and health readings will be removed. Only your
              {testingMode
                ? "testing journal will become empty"
                : "original December 7 session will remain"}
              . Download a backup first if you want to keep your data.
            </p>
            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}
            <div className="button-row">
              <button
                className="button secondary"
                onClick={() => setResetConfirm(false)}
              >
                Keep my journal
              </button>
              <button
                className="button danger-button"
                onClick={() => {
                  if (
                    save(
                      freshData(),
                      testingMode
                        ? "Testing journal reset."
                        : "Journal reset to your first session.",
                      true,
                    )
                  ) {
                    if (testingMode && !changeDraft(null)) return;
                    setResetConfirm(false);
                  }
                }}
              >
                Reset journal
              </button>
            </div>
          </div>
        </ModalShell>
      )}
    </div>
  );
}

function Empty({
  icon,
  title,
  text,
  action,
}: {
  icon: ReactNode;
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon">{icon}</span>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}
function WorkoutExercises({ entries }: { entries: Workout["entries"] }) {
  return entries.map((entry, index) => {
    const exercise = exercises.find((e) => e.id === entry.exerciseId)!;
    return (
      <div className="detail-exercise" key={index}>
        <img src={exercise.image} alt="" />
        <div>
          <strong>{exercise.name}</strong>
          <span>
            {exercise.category} · {exercise.muscle}
          </span>
          {entry.start && entry.end && (
            <span>
              {clockLabel(entry.start)} – {clockLabel(entry.end)}
            </span>
          )}
        </div>
        <div className="detail-exercise-value">
          {entry.minutes > 0 && (
            <strong>
              {entry.minutes} <small>min</small>
            </strong>
          )}
          {entry.sets > 0 && (
            <span>
              {entry.sets} × {entry.reps} reps
              {entry.weight > 0 ? ` · ${entry.weight} kg` : ""}
            </span>
          )}
          {!!entry.steps && (
            <strong>
              {entry.steps.toLocaleString("en-US")} <small>steps</small>
            </strong>
          )}
        </div>
      </div>
    );
  });
}

function WorkoutDetail({
  workout,
  onClose,
  onEdit,
  onDelete,
}: {
  workout: Workout;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <ModalShell
      title={workout.title}
      eyebrow={formatDate(workout.date, {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      }).toUpperCase()}
      onClose={onClose}
      wide
    >
      <div className="workout-detail-body">
        <div className="detail-summary">
          <span>
            <Clock3 size={17} />
            {clockLabel(workout.start)} – {clockLabel(workout.end)}
          </span>
          <span>
            <Dumbbell size={17} />
            {workout.entries.length} exercises
          </span>
        </div>
        <div className="detail-time-grid">
          <div>
            <strong>
              {elapsed(workout.start, workout.end)}
              <small> min</small>
            </strong>
            <span>Full session, including breaks</span>
          </div>
        </div>
        <WorkoutExercises entries={workout.entries} />
        {workout.feedback && (
          <div className="session-notes">
            <span className="eyebrow">YOUR COACHING FEEDBACK</span>
            <p>
              Effort {workout.feedback.effort}/10 · Technique:{" "}
              {workout.feedback.technique === "confident"
                ? "confident"
                : "still learning"}{" "}
              · Recovery: {workout.feedback.recovery}
            </p>
            <small>Self-reported, not a medical or technique assessment.</small>
          </div>
        )}
        {workout.notes && (
          <div className="session-notes">
            <span className="eyebrow">YOUR NOTES</span>
            <p>{workout.notes}</p>
          </div>
        )}
        <div className="modal-footer">
          <button className="text-button delete-text" onClick={onDelete}>
            <Trash2 size={15} />
            Delete session
          </button>
          <button className="button primary" onClick={onEdit}>
            Edit session <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
