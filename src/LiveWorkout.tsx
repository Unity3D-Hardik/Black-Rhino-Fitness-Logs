import { useEffect, useState } from "react";
import { elapsed, exercises, localDate, workoutFocus } from "./domain";
import type { Workout, WorkoutEntry } from "./domain";
import { testingMode } from "./runtimeMode";

export const draftKey = testingMode
  ? "form-journal-test-live-workout-v1"
  : "form-journal-live-workout-v1";

type LiveEntry = {
  id: string;
  exerciseId: string;
  start: string;
  end: string | null;
  sets: number;
  reps: number;
  weight: number;
};
export type LiveDraft = {
  id: string;
  date: string;
  startedAt?: string;
  entries: LiveEntry[];
};

function sessionStart(draft: LiveDraft): string {
  return (
    draft.startedAt ?? draft.entries.map((entry) => entry.start).sort()[0]!
  );
}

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
    draft.entries.filter((entry) => entry.end === null).length <= 1 &&
    (draft.startedAt === undefined ||
      (typeof draft.startedAt === "string" &&
        !Number.isNaN(new Date(draft.startedAt).getTime()) &&
        localDate(new Date(draft.startedAt)) === draft.date &&
        draft.entries.every(
          (entry) => new Date(draft.startedAt!) <= new Date(entry.start),
        )))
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
  initialEntryId,
  setup = false,
  savedWorkouts,
  onChange,
  onSave,
  onStarted,
  onAdd,
  onEdit,
  storageError,
}: {
  draft: LiveDraft | null;
  initialExerciseId?: string | undefined;
  initialEntryId?: string | undefined;
  setup?: boolean;
  savedWorkouts: Workout[];
  onChange: (draft: LiveDraft | null) => boolean;
  onSave: (workout: Workout) => boolean;
  onStarted?: () => void;
  onAdd?: () => void;
  onEdit?: (id: string) => void;
  storageError: string;
}) {
  const editing = draft?.entries.find((entry) => entry.id === initialEntryId);
  const [selected, setSelected] = useState(
    editing?.exerciseId ?? initialExerciseId ?? exercises[0]!.id,
  );
  const [sets, setSets] = useState(editing ? String(editing.sets) : "");
  const [reps, setReps] = useState(editing ? String(editing.reps) : "");
  const [weight, setWeight] = useState(editing ? String(editing.weight) : "");
  const [error, setError] = useState("");
  useEffect(() => setError(""), [draft]);
  const exercise = exercises.find((item) => item.id === selected)!;
  const active = draft?.entries.find((entry) => !entry.end);

  function start() {
    const now = new Date();
    if (!editing && draft && draft.date !== localDate(now)) {
      setError(
        "This draft is from another day. Record it as a past workout or delete its exercises before starting today.",
      );
      return;
    }
    if (!editing && active) {
      setError("End the current exercise before starting another.");
      return;
    }
    if (
      !editing &&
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
    if (editing && draft) {
      const updated = {
        ...draft,
        entries: draft.entries.map((entry) =>
          entry.id === editing.id
            ? {
                ...entry,
                sets: exercise.category === "Strength" ? setCount : 0,
                reps: exercise.category === "Strength" ? repCount : 0,
                weight: exercise.category === "Strength" ? load : 0,
              }
            : entry,
        ),
      };
      if (onChange(updated)) onStarted?.();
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
        startedAt: draft ? sessionStart(draft) : entry.start,
        entries: [...(draft?.entries ?? []), entry],
      })
    ) {
      setError("");
      setSets("");
      setReps("");
      setWeight("");
      onStarted?.();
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
    const start = clock(sessionStart(draft));
    const now = new Date();
    if (localDate(now) !== draft.date) {
      setError(
        "Sessions must finish on the day they started. Record these exercises as a past workout from Workout log.",
      );
      return;
    }
    if (draft.entries.some((entry) => new Date(entry.end!) > now)) {
      setError(
        "The clock is earlier than an exercise end. Check your device clock.",
      );
      return;
    }
    const end = clock(now.toISOString());
    if (elapsed(start, end) <= 0) {
      setError(
        "The session must span at least one clock minute before it can be saved.",
      );
      return;
    }
    const alreadySaved = savedWorkouts.find(
      (workout) => workout.id === draft.id,
    );
    const workout: Workout = alreadySaved ?? {
      id: draft.id,
      date: draft.date,
      title: workoutFocus(entries),
      start,
      end,
      notes: "",
      entries,
    };
    if (onSave(workout)) setError("");
  }

  return (
    <div className="form live-workout">
      {!setup && (
        <p>
          Every exercise is saved on this browser automatically. End each
          exercise, then finish the session to save it to your workout history.
        </p>
      )}
      {!setup && draft && (
        <p>
          <strong>
            Session started at {clock(sessionStart(draft))} on {draft.date}
          </strong>{" "}
          · {draft.entries.length} exercises
        </p>
      )}
      {setup && (
        <>
          <label>
            Choose an exercise
            <select
              value={selected}
              disabled={!!editing}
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
          {editing && (
            <p>
              Started at {clock(editing.start)} ·{" "}
              {editing.end ? `Ended at ${clock(editing.end)}` : "In progress"}.
              Times are recorded automatically and cannot be edited.
            </p>
          )}
          {exercise.category !== "Strength" && (
            <p>
              Start and end times are recorded automatically. End after at least
              one minute.
            </p>
          )}
          <button type="button" className="button primary" onClick={start}>
            {editing ? "Save changes" : "Start exercise"}
          </button>
        </>
      )}
      {!setup && (
        <>
          <div className="entry-list">
            {draft?.entries.map((entry) => (
              <div className="workout-entry" key={entry.id}>
                <div className="entry-name live-entry-name">
                  <strong>
                    {
                      exercises.find((item) => item.id === entry.exerciseId)!
                        .name
                    }
                  </strong>
                  <span>
                    {clock(entry.start)} –{" "}
                    {entry.end ? clock(entry.end) : "In progress"}
                  </span>
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => onEdit?.(entry.id)}
                    aria-label={`Edit ${exercises.find((item) => item.id === entry.exerciseId)!.name}`}
                  >
                    Edit
                  </button>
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
                    aria-label={`Delete ${exercises.find((item) => item.id === entry.exerciseId)!.name}`}
                    onClick={() => {
                      const entries = draft.entries.filter(
                        (item) => item.id !== entry.id,
                      );
                      if (
                        onChange(
                          entries.length
                            ? {
                                ...draft,
                                startedAt: sessionStart(draft),
                                entries,
                              }
                            : null,
                        )
                      )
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
          <div className="modal-footer">
            <button type="button" className="button secondary" onClick={onAdd}>
              Add exercise
            </button>
            {draft && (
              <button type="button" className="button primary" onClick={save}>
                Finish session
              </button>
            )}
          </div>
        </>
      )}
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
    </div>
  );
}
