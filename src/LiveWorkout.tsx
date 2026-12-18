import { useState } from "react";
import { elapsed, exercises, localDate } from "./domain";
import type { Workout, WorkoutEntry } from "./domain";

export const draftKey = "form-journal-live-workout-v1";

type LiveEntry = {
  id: string;
  exerciseId: string;
  start: string;
  end: string | null;
  sets: number;
  reps: number;
  weight: number;
};
export type LiveDraft = { id: string; date: string; entries: LiveEntry[] };

function isLiveDraft(value: unknown): value is LiveDraft {
  if (!value || typeof value !== "object") return false;
  const draft = value as LiveDraft;
  return (
    typeof draft.id === "string" &&
    !!draft.id &&
    typeof draft.date === "string" &&
    /^\d{4}-\d\d-\d\d$/.test(draft.date) &&
    Array.isArray(draft.entries) &&
    draft.entries.length > 0 &&
    draft.entries.every((entry) => {
      if (!entry || typeof entry !== "object") return false;
      const start = new Date(entry.start);
      const end = entry.end === null ? null : new Date(entry.end);
      return (
        typeof entry.id === "string" &&
        !!entry.id &&
        exercises.some((exercise) => exercise.id === entry.exerciseId) &&
        typeof entry.start === "string" &&
        !Number.isNaN(start.getTime()) &&
        localDate(start) === draft.date &&
        (end === null ||
          (typeof entry.end === "string" &&
            !Number.isNaN(end.getTime()) &&
            localDate(end) === draft.date &&
            end >= start)) &&
        Number.isInteger(entry.sets) &&
        entry.sets >= 0 &&
        entry.sets <= 100 &&
        Number.isInteger(entry.reps) &&
        entry.reps >= 0 &&
        entry.reps <= 1000 &&
        Number.isFinite(entry.weight) &&
        entry.weight >= 0 &&
        entry.weight <= 1000 &&
        ((entry.sets > 0 && entry.reps > 0) ||
          (entry.sets === 0 && entry.reps === 0))
      );
    }) &&
    draft.entries.filter((entry) => entry.end === null).length <= 1
  );
}

export function loadDraft(): { draft: LiveDraft | null; error: string } {
  try {
    const raw = localStorage.getItem(draftKey);
    if (!raw) return { draft: null, error: "" };
    const parsed: unknown = JSON.parse(raw);
    if (!isLiveDraft(parsed)) throw new Error("The saved draft is invalid.");
    return { draft: parsed, error: "" };
  } catch (error) {
    return {
      draft: null,
      error: `Your workout draft could not be loaded and has not been changed. ${error instanceof Error ? error.message : "Check browser storage."}`,
    };
  }
}

function clock(value: string): string {
  const date = new Date(value);
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}
function duration(start: string, end: string): number {
  return Math.floor(
    (new Date(end).getTime() - new Date(start).getTime()) / 60000,
  );
}

export function LiveWorkout({
  draft,
  initialExerciseId,
  savedWorkouts,
  onChange,
  onSave,
  onManual,
  storageError,
}: {
  draft: LiveDraft | null;
  initialExerciseId?: string | undefined;
  savedWorkouts: Workout[];
  onChange: (draft: LiveDraft | null) => boolean;
  onSave: (workout: Workout) => boolean;
  onManual: () => void;
  storageError: string;
}) {
  const [selected, setSelected] = useState(
    initialExerciseId ?? exercises[0]!.id,
  );
  const [sets, setSets] = useState("");
  const [reps, setReps] = useState("");
  const [weight, setWeight] = useState("");
  const [error, setError] = useState("");
  const exercise = exercises.find((item) => item.id === selected)!;
  const active = draft?.entries.find((entry) => !entry.end);

  function start() {
    const now = new Date();
    if (draft && draft.date !== localDate(now)) {
      setError(
        "This draft is from another day. Save its finished exercises or remove them before starting today.",
      );
      return;
    }
    if (active) {
      setError("End the current exercise before starting another.");
      return;
    }
    if (
      draft?.entries.some((entry) => entry.end && new Date(entry.end) > now)
    ) {
      setError(
        "The clock is earlier than the previous exercise. Check your device clock.",
      );
      return;
    }
    const setCount = Number(sets),
      repCount = Number(reps),
      load = Number(weight);
    if (
      exercise.category === "Strength" &&
      (!Number.isInteger(setCount) ||
        setCount < 1 ||
        setCount > 100 ||
        !Number.isInteger(repCount) ||
        repCount < 1 ||
        repCount > 1000 ||
        !Number.isFinite(load) ||
        load < 0 ||
        load > 1000)
    ) {
      setError("Enter sets and reps; weight must be between 0 and 1000 kg.");
      return;
    }
    const entry: LiveEntry = {
      id: crypto.randomUUID(),
      exerciseId: selected,
      start: now.toISOString(),
      end: null,
      sets: exercise.category === "Strength" ? setCount : 0,
      reps: exercise.category === "Strength" ? repCount : 0,
      weight: exercise.category === "Strength" ? load : 0,
    };
    if (
      onChange({
        id: draft?.id ?? crypto.randomUUID(),
        date: localDate(now),
        entries: [...(draft?.entries ?? []), entry],
      })
    ) {
      setError("");
      setSets("");
      setReps("");
      setWeight("");
    }
  }

  function end(entry: LiveEntry) {
    if (!draft) return;
    const now = new Date();
    if (localDate(now) !== draft.date) {
      setError(
        "This exercise crossed midnight. Remove the unfinished exercise; sessions must stay within one day.",
      );
      return;
    }
    if (now.getTime() < new Date(entry.start).getTime()) {
      setError(
        "The clock is earlier than the exercise start. Check your device clock.",
      );
      return;
    }
    const item = exercises.find((item) => item.id === entry.exerciseId)!;
    if (
      item.category !== "Strength" &&
      duration(entry.start, now.toISOString()) < 1
    ) {
      setError("For timed exercises, end after at least one minute.");
      return;
    }
    if (
      onChange({
        ...draft,
        entries: draft.entries.map((item) =>
          item.id === entry.id ? { ...item, end: now.toISOString() } : item,
        ),
      })
    )
      setError("");
  }

  function save() {
    if (!draft || !draft.entries.length) {
      setError("Start and end at least one exercise before saving.");
      return;
    }
    if (active) {
      setError("End or remove the current exercise before saving.");
      return;
    }
    const entries: WorkoutEntry[] = draft.entries.map((entry) => {
      const start = clock(entry.start),
        end = clock(entry.end!);
      const kind = exercises.find(
        (item) => item.id === entry.exerciseId,
      )!.category;
      return {
        exerciseId: entry.exerciseId,
        start,
        end,
        liveId: entry.id,
        minutes: kind === "Strength" ? 0 : duration(entry.start, entry.end!),
        sets: entry.sets,
        reps: entry.reps,
        weight: entry.weight,
      };
    });
    const existing = [...savedWorkouts]
      .filter((w) => w.date === draft.date)
      .sort((a, b) => b.start.localeCompare(a.start))[0];
    const start = [existing?.start, ...entries.map((entry) => entry.start!)]
      .filter((v): v is string => !!v)
      .sort()[0]!;
    const now = new Date();
    const end = [
      existing?.end,
      ...entries.map((entry) => entry.end!),
      ...(localDate(now) === draft.date ? [clock(now.toISOString())] : []),
    ]
      .filter((v): v is string => !!v)
      .sort()
      .pop()!;
    if (elapsed(start, end) <= 0) {
      setError(
        "The session must span at least one clock minute before it can be saved.",
      );
      return;
    }
    const alreadySaved = savedWorkouts.find(
      (workout) => workout.id === draft.id,
    );
    const newEntries = entries.filter(
      (entry) =>
        !existing?.entries.some((saved) => saved.liveId === entry.liveId),
    );
    const workout: Workout =
      alreadySaved ??
      (existing
        ? {
            ...existing,
            start,
            end,
            entries: [...existing.entries, ...newEntries],
          }
        : {
            id: draft.id,
            date: draft.date,
            title: "My daily workout",
            start,
            end,
            notes: "",
            entries,
          });
    if (onSave(workout)) setError("");
  }

  return (
    <div className="form live-workout">
      <p>
        Exercises stay on this browser until you save the daily workout. Press
        End when you finish each exercise; times are recorded automatically.
      </p>
      {draft && (
        <p>
          <strong>Draft for {draft.date}</strong> · {draft.entries.length}{" "}
          exercises
        </p>
      )}
      <label>
        Choose an exercise
        <select
          value={selected}
          onChange={(event) => setSelected(event.target.value)}
        >
          {exercises.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      {exercise.category === "Strength" && (
        <div className="form-row three">
          <label>
            Sets
            <input
              type="number"
              min="1"
              max="100"
              step="1"
              value={sets}
              onChange={(event) => setSets(event.target.value)}
            />
          </label>
          <label>
            Reps
            <input
              type="number"
              min="1"
              max="1000"
              step="1"
              value={reps}
              onChange={(event) => setReps(event.target.value)}
            />
          </label>
          <label>
            Weight (kg)
            <input
              type="number"
              min="0"
              max="1000"
              step="0.1"
              value={weight}
              onChange={(event) => setWeight(event.target.value)}
              placeholder="0"
            />
          </label>
        </div>
      )}
      <button type="button" className="button secondary" onClick={start}>
        Start exercise
      </button>
      <div className="entry-list">
        {draft?.entries.map((entry) => (
          <div className="workout-entry" key={entry.id}>
            <div className="entry-name live-entry-name">
              <strong>
                {exercises.find((item) => item.id === entry.exerciseId)!.name}
              </strong>
              <span>
                {clock(entry.start)} –{" "}
                {entry.end ? clock(entry.end) : "In progress"}
              </span>
              {!entry.end && (
                <button
                  className="button secondary"
                  type="button"
                  onClick={() => end(entry)}
                >
                  End exercise
                </button>
              )}
              <button
                type="button"
                className="icon-button danger"
                aria-label={`Remove ${exercises.find((item) => item.id === entry.exerciseId)!.name}`}
                onClick={() => {
                  const entries = draft.entries.filter(
                    (item) => item.id !== entry.id,
                  );
                  if (onChange(entries.length ? { ...draft, entries } : null))
                    setError("");
                }}
              >
                ×
              </button>
            </div>
            {entry.sets > 0 && (
              <span>
                {entry.sets} × {entry.reps} reps · {entry.weight} kg
              </span>
            )}
            {entry.end &&
              exercises.find((item) => item.id === entry.exerciseId)!
                .category !== "Strength" && (
                <span>{duration(entry.start, entry.end)} min</span>
              )}
          </div>
        ))}
      </div>
      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}
      {storageError && (
        <div className="form-error" role="alert">
          {storageError}
        </div>
      )}
      <div className="modal-footer">
        <button type="button" className="text-button" onClick={onManual}>
          Enter a past workout instead
        </button>
        <button type="button" className="button primary" onClick={save}>
          Save daily workout
        </button>
      </div>
    </div>
  );
}
