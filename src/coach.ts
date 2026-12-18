import {
  exercises,
  localDate,
  parseDate,
  stages,
  targetsMuscleGroup,
  weekDates,
} from "./domain.ts";
import type { CoachProfile, Stage, Workout } from "./domain.ts";

export const stageDetails: Record<
  Stage,
  {
    name: string;
    focus: string;
    sets: number;
    reps: string;
    reserve: string;
    sessions: number;
    weeks: number;
    strengthDays: number;
  }
> = {
  foundation: {
    name: "Foundation · New beginner",
    focus: "Learn machine setup, controlled reps, and a repeatable routine.",
    sets: 2,
    reps: "10–12",
    reserve: "Finish with 3–4 good reps still possible.",
    sessions: 6,
    weeks: 2,
    strengthDays: 3,
  },
  beginner: {
    name: "Beginner · Build the base",
    focus: "Repeat key movements and build reps before adding load.",
    sets: 3,
    reps: "8–12",
    reserve: "Keep 2–3 good reps in reserve.",
    sessions: 12,
    weeks: 4,
    strengthDays: 3,
  },
  intermediate: {
    name: "Intermediate · Structured progression",
    focus: "Use an upper/lower split with consistent technique and recovery.",
    sets: 3,
    reps: "8–12",
    reserve: "Keep 2–3 good reps in reserve.",
    sessions: 24,
    weeks: 8,
    strengthDays: 4,
  },
  advanced: {
    name: "Advanced · Refine and specialize",
    focus:
      "Prioritize quality, targeted volume, and trainer-reviewed adjustments.",
    sets: 3,
    reps: "6–10",
    reserve: "Keep at least 2 good reps in reserve; no forced reps.",
    sessions: 40,
    weeks: 12,
    strengthDays: 4,
  },
  specialization: {
    name: "Advanced+ · Coach-led specialization",
    focus:
      "Specialist programming requires an in-person qualified trainer. The app keeps a conservative maintenance split.",
    sets: 3,
    reps: "8–12",
    reserve:
      "Stay within your reviewed plan; no automatic intensity escalation.",
    sessions: 0,
    weeks: 0,
    strengthDays: 4,
  },
};

export type CoachMovement = {
  exerciseId: string;
  prescription: string;
  cue: string;
  lastLoad: string | null;
};
export type CoachSession = {
  date: string;
  kind: "strength" | "recovery" | "rest" | "review";
  title: string;
  reason: string;
  movements: CoachMovement[];
  challenge: string;
};

const dayIndex = (date: string) => (parseDate(date).getDay() + 6) % 7;
export function offsetDate(date: string, days: number): string {
  const result = parseDate(date);
  result.setDate(result.getDate() + days);
  return localDate(result);
}
export function isStrength(workout: Workout): boolean {
  return workout.entries.some(
    (entry) =>
      exercises.some(
        (exercise) =>
          exercise.id === entry.exerciseId && exercise.category === "Strength",
      ) &&
      (entry.minutes > 0 || (entry.sets > 0 && entry.reps > 0)),
  );
}
export function strengthSchedule(profile: CoachProfile): number[] {
  const selected = [...profile.days].sort((a, b) => a - b);
  const target = stageDetails[profile.stage].strengthDays;
  if (target === 4 && selected.length >= 4) {
    return selected.length >= 5
      ? [selected[0]!, selected[1]!, selected[3]!, selected[4]!]
      : selected;
  }
  const result: number[] = [];
  for (const day of selected) {
    if (
      result.length < target &&
      result.every(
        (previous) =>
          Math.min(Math.abs(day - previous), 7 - Math.abs(day - previous)) >= 2,
      )
    )
      result.push(day);
  }
  return result;
}

function lastLoad(
  workouts: Workout[],
  exerciseId: string,
  date: string,
): string | null {
  const last = [...workouts]
    .filter((workout) => workout.date <= date)
    .sort((a, b) => `${b.date}${b.start}`.localeCompare(`${a.date}${a.start}`))
    .flatMap((workout) =>
      workout.entries.filter(
        (entry) => entry.exerciseId === exerciseId && entry.sets > 0,
      ),
    )[0];
  if (!last) return null;
  return last.weight > 0
    ? `Last recorded: ${last.weight} kg — reference, not a prescribed load.`
    : "Last recorded: no added weight. Machine resistance may still apply.";
}
export function coachSession(
  profile: CoachProfile,
  workouts: Workout[],
  date: string,
  plannedStrengthSessions = 0,
): CoachSession {
  const prior = [...workouts]
    .filter((workout) => workout.date < date)
    .sort((a, b) => `${b.date}${b.start}`.localeCompare(`${a.date}${a.start}`));
  const latestFeedback = prior.find((workout) => workout.feedback)?.feedback;
  const recentFeedback = prior.find(
    (workout) => workout.feedback && workout.date >= offsetDate(date, -7),
  )?.feedback;
  const safetyHold =
    profile.needsReview ||
    latestFeedback?.recovery === "pain" ||
    latestFeedback?.recovery === "unwell";
  const selected = profile.days.includes(dayIndex(date));
  const scheduled = strengthSchedule(profile);
  const earlyStage =
    profile.stage === "foundation" || profile.stage === "beginner";
  const recentStrength = prior.some(
    (workout) => isStrength(workout) && workout.date > offsetDate(date, -2),
  );
  const kind: CoachSession["kind"] = safetyHold
    ? "review"
    : !selected
      ? "rest"
      : (earlyStage && recentStrength) ||
          recentFeedback?.recovery === "sore" ||
          (recentFeedback?.effort ?? 0) >= 9
        ? "recovery"
        : scheduled.includes(dayIndex(date))
          ? "strength"
          : "recovery";
  const base = { date, kind, movements: [] as CoachMovement[] };
  if (kind === "review")
    return {
      ...base,
      title: "Pause progression. Get a check-in.",
      reason:
        "A restriction, pain, or feeling unwell needs appropriate professional guidance before the app suggests more training. This is not a diagnosis.",
      challenge: "Your win: address the concern, not push through it.",
    };
  if (kind === "rest")
    return {
      ...base,
      title: "Rest day · Protect your progress",
      reason:
        "Outside your selected gym schedule. Recovery supports your next quality session.",
      challenge:
        "Your win: take the planned rest, without trying to make up extra sets.",
    };
  const movement = (
    exerciseId: string,
    prescription: string,
    cue: string,
  ): CoachMovement => ({
    exerciseId,
    prescription,
    cue,
    lastLoad: lastLoad(workouts, exerciseId, date),
  });
  if (kind === "recovery")
    return {
      ...base,
      title: "Easy day · Cardio & mobility",
      reason:
        earlyStage && recentStrength
          ? `Strength work is logged for ${parseDate(offsetDate(date, -1)).toLocaleDateString("en-US", { month: "short", day: "numeric" })}. Keep a day between full-body lifting sessions at this stage.`
          : recentFeedback?.recovery === "sore" ||
              (recentFeedback?.effort ?? 0) >= 9
            ? "Your recent feedback calls for an easier day. Update your recovery check before returning to strength work."
            : "This visit is intentionally light. More gym visits should not mean more hard lifting days.",
      movements: [
        movement(
          "walking",
          "10–15 min, optional",
          "Easy conversational pace; stop if you feel unwell.",
        ),
        movement(
          "shoulder-roll",
          "1–2 min, gentle",
          "Slow circles in a comfortable range.",
        ),
        movement(
          "hip-flexor",
          "1–2 min, gentle",
          "Mild tension only; never force a stretch.",
        ),
      ],
      challenge:
        "Your challenge: keep this easy day easy. Recovery is part of the program.",
    };
  const strengthCount =
    prior.filter(isStrength).length + plannedStrengthSessions;
  const recent = prior.filter((workout) => workout.date >= offsetDate(date, -7));
  const trainedDays = (
    groups: Array<"Chest" | "Back" | "Shoulders" | "Biceps" | "Triceps" | "Legs">,
  ) =>
    new Set(
      recent
        .filter((workout) =>
          workout.entries.some((entry) => {
            const exercise = exercises.find((item) => item.id === entry.exerciseId);
            return (
              exercise?.category === "Strength" &&
              groups.some((group) => targetsMuscleGroup(exercise, group))
            );
          }),
        )
        .map((workout) => workout.date),
    ).size;
  const upperDays = trainedDays([
    "Chest", "Back", "Shoulders", "Biceps", "Triceps",
  ]);
  const lowerDays = trainedDays(["Legs"]);
  const scheduledSequence = scheduled.indexOf(dayIndex(date)) % 2;
  const recentSequence =
    upperDays === lowerDays ? scheduledSequence : upperDays < lowerDays ? 0 : 1;
  const sequence = earlyStage
    ? strengthCount % 2
    : (recentSequence + plannedStrengthSessions) % 2;
  const ids = earlyStage
    ? sequence === 0
      ? ["sled-45-degrees-wide-stance-leg-press", "chest-press", "seated-row", "biceps-curl"]
      : ["sled-45-degrees-wide-stance-leg-press", "lat-pulldown", "shoulder-press", "leg-curl"]
    : sequence === 0
      ? [
          "chest-press",
          "seated-row",
          "lat-pulldown",
          "lateral-raise",
          "biceps-curl",
        ]
      : ["sled-45-degrees-wide-stance-leg-press", "leg-curl", "leg-extension", "calf-raise", "plank"];
  const stage = stageDetails[profile.stage];
  const sets =
    profile.sessionMinutes <= 40 ? Math.min(stage.sets, 2) : stage.sets;
  const chosen = profile.sessionMinutes <= 40 ? ids.slice(0, 3) : ids;
  const repRange = profile.goal === "Improve endurance" ? "12–15" : stage.reps;
  const rest = earlyStage
    ? "90–120 sec rest between sets"
    : "90–150 sec rest between sets";
  return {
    ...base,
    title: `${earlyStage ? "Full body" : sequence === 0 ? "Upper body" : "Lower body"} ${sequence === 0 ? "A" : "B"} · ${earlyStage ? "Learn & build" : "Quality progression"}`,
    reason: `${profile.goal}. Up to ${profile.sessionMinutes} minutes available, including warm-up and rest—not a target to fill. ${stage.reserve}`,
    movements: [
      movement(
        "cycle",
        "5–8 min warm-up",
        "Start easy; this is preparation, not a sprint.",
      ),
      ...chosen.map((id) =>
        movement(
          id,
          id === "plank"
            ? `${sets} × 15–20 sec; 60 sec rest`
            : `${sets} × ${repRange} reps; ${rest}`,
          id === "plank"
            ? "Keep breathing and stop before form breaks."
            : "Use a trainer-checked setup and a load you control. No forced reps.",
        ),
      ),
      movement(
        "hamstring-stretch",
        "2–3 min cool-down, gentle",
        "Comfortable movement only; no bouncing.",
      ),
    ],
    challenge:
      profile.challenge === "challenging"
        ? "Your challenge: finish clean reps, record every actual set, and leave the ego out. Earn the next rep before the next weight."
        : "Your focus: controlled form and an honest log. A repeatable session beats an exhausting one.",
  };
}
export function coachOverview(
  profile: CoachProfile,
  workouts: Workout[],
  today: string,
) {
  const completed = workouts.some((workout) => workout.date === today);
  let plannedStrengthSessions = 0;
  const projected = Array.from({ length: 15 }, (_, index) => {
    const date = offsetDate(today, index);
    const session = coachSession(
      profile,
      workouts,
      date,
      plannedStrengthSessions,
    );
    if (
      session.kind === "strength" &&
      !workouts.some((workout) => workout.date === date)
    )
      plannedStrengthSessions++;
    return session;
  });
  const upcoming = projected.slice(1);
  return {
    completed,
    session: completed ? upcoming[0]! : projected[0]!,
    nextStrength: upcoming.find((session) => session.kind === "strength"),
    week: weekDates(today).map(
      (date) =>
        projected.find((session) => session.date === date) ??
        coachSession(profile, workouts, date),
    ),
  };
}
export function stageReadiness(
  profile: CoachProfile,
  workouts: Workout[],
  today: string,
) {
  const stage = stageDetails[profile.stage];
  const relevant = workouts.filter(
    (workout) =>
      workout.coachingStage === profile.stage &&
      workout.date >= profile.stageStartedOn &&
      workout.date <= today &&
      isStrength(workout),
  );
  const reviewedDays = new Set(
    relevant
      .filter(
        (workout) =>
          workout.feedback?.technique === "confident" &&
          workout.feedback.recovery === "ready" &&
          workout.feedback.effort <= 7,
      )
      .map((workout) => workout.date),
  ).size;
  const span = Math.max(
    0,
    Math.round(
      (parseDate(today).getTime() -
        parseDate(profile.stageStartedOn).getTime()) /
        86400000,
    ),
  );
  const recentConcern = workouts.some(
    (workout) =>
      workout.date >= offsetDate(today, -7) &&
      workout.date <= today &&
      workout.feedback &&
      ["pain", "unwell"].includes(workout.feedback.recovery),
  );
  const latestFeedback = [...workouts]
    .filter((workout) => workout.date <= today && workout.feedback)
    .sort((a, b) =>
      `${b.date}${b.start}`.localeCompare(`${a.date}${a.start}`),
    )[0]?.feedback;
  const unresolvedConcern =
    latestFeedback?.recovery === "pain" ||
    latestFeedback?.recovery === "unwell";
  const next = stages[stages.indexOf(profile.stage) + 1];
  return {
    reviewedDays,
    requiredDays: stage.sessions,
    elapsedWeeks: Math.floor(span / 7),
    requiredWeeks: stage.weeks,
    next,
    eligible:
      !!next &&
      !profile.needsReview &&
      !recentConcern &&
      !unresolvedConcern &&
      reviewedDays >= stage.sessions &&
      span >= stage.weeks * 7,
  };
}
