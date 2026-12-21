import { test } from "node:test";
import assert from "node:assert/strict";
import {
  activeMinutes,
  elapsed,
  initialData,
  suggestedPlan,
  validateData,
  validDate,
  weekDates,
  exercises,
  stages,
  workoutFocus,
  mergeDailyWorkouts,
} from "./domain.ts";
import type { CoachProfile, Workout } from "./domain.ts";
import {
  coachOverview,
  coachSession,
  offsetDate,
  stageReadiness,
  strengthSchedule,
} from "./coach.ts";

const coachingProfile = (): CoachProfile => ({
  goal: "Build strength and muscle",
  days: [0, 1, 2, 3, 4, 5],
  sessionMinutes: 60,
  experience: "new",
  challenge: "challenging",
  diabetes: false,
  needsReview: false,
  restrictions: "",
  stage: "foundation",
  stageStartedOn: "2026-12-07",
});
const strengthWorkout = (date: string, id = date): Workout => ({
  id,
  date,
  start: "08:00",
  end: "09:00",
  title: "Strength practice",
  notes: "",
  entries: [
    { exerciseId: "chest-press", minutes: 0, sets: 2, reps: 12, weight: 5 },
  ],
  coachingStage: "foundation",
});

test("first workout preserves the actual session and exercise durations", () => {
  const data = validateData(initialData());
  assert.equal(activeMinutes(data.workouts[0]!), 28);
  assert.equal(elapsed(data.workouts[0]!.start, data.workouts[0]!.end), 65);
  assert.equal(data.health.length, 0);
});
test("session focus uses primary strength muscles and preserves cardio-only labels", () => {
  assert.equal(
    workoutFocus([
      { exerciseId: "chest-press" },
      { exerciseId: "triceps-pushdown" },
    ]),
    "Chest / Triceps",
  );
  assert.equal(
    workoutFocus([{ exerciseId: "seated-row" }, { exerciseId: "biceps-curl" }]),
    "Back / Biceps",
  );
  assert.equal(
    workoutFocus([{ exerciseId: "cycle" }, { exerciseId: "rowing" }]),
    "Cardio",
  );
  assert.equal(
    workoutFocus([{ exerciseId: "barbell-squat" }, { exerciseId: "cycle" }]),
    "Legs",
  );
});
test("dated default workout titles become muscle-group names without changing custom titles or session data", () => {
  const workout = {
    ...strengthWorkout("2026-12-11"),
    notes: "Machine setup checked",
  };
  for (const title of [
    "Workout - 11 December",
    "Workout \u2013 11 December",
    "Workout \u2014 11 december",
  ]) {
    assert.deepEqual(mergeDailyWorkouts([{ ...workout, title }]), [
      { ...workout, title: "Chest" },
    ]);
  }
  for (const title of [
    "The first of many",
    "Workout - 11 December fundraiser",
    "Workout - 12 December",
  ]) {
    assert.deepEqual(mergeDailyWorkouts([{ ...workout, title }]), [
      { ...workout, title },
    ]);
  }
});
test("daily merge preserves exercises, timestamps, notes, and custom names across dates", () => {
  const early: Workout = {
    ...strengthWorkout("2026-12-19", "early"),
    title: "Warm-up",
    start: "09:37",
    end: "09:42",
    notes: "Easy pace",
    entries: [
      {
        exerciseId: "cycle",
        minutes: 5,
        sets: 0,
        reps: 0,
        weight: 0,
        start: "09:37",
        end: "09:42",
        liveId: "cardio",
      },
    ],
  };
  const late: Workout = {
    ...strengthWorkout("2026-12-19", "late"),
    title: "Legs",
    start: "10:32",
    end: "10:45",
    notes: "Machine setup checked",
    entries: [
      {
        exerciseId: "barbell-squat",
        minutes: 0,
        sets: 3,
        reps: 12,
        weight: 20,
        start: "10:32",
        end: "10:40",
        liveId: "legs",
      },
      {
        exerciseId: "barbell-squat",
        minutes: 0,
        sets: 2,
        reps: 10,
        weight: 25,
        start: "10:40",
        end: "10:45",
        liveId: "legs-2",
      },
    ],
  };
  const previous = strengthWorkout("2026-12-18", "previous");
  const merged = mergeDailyWorkouts([late, previous, early]);
  assert.equal(merged.length, 2);
  const daily = merged.find((workout) => workout.date === early.date)!;
  assert.deepEqual(daily.entries, [...early.entries, ...late.entries]);
  assert.equal(daily.id, early.id);
  assert.equal(daily.title, "Legs");
  assert.equal(daily.start, "09:37");
  assert.equal(daily.end, "10:45");
  assert.match(daily.notes, /Easy pace/);
  assert.match(daily.notes, /Machine setup checked/);
  assert.match(daily.notes, /Warm-up/);
  assert.deepEqual(
    merged.find((workout) => workout.date === previous.date),
    previous,
  );
  validateData({ version: 1, workouts: merged, health: [] });
  assert.deepEqual(mergeDailyWorkouts([...merged, late]), merged);
});

test("merged feedback keeps recovery warnings and preserves original assessments in notes", () => {
  const early = {
    ...strengthWorkout("2026-12-19", "early"),
    entries: [
      { ...strengthWorkout("2026-12-19").entries[0]!, liveId: "early-entry" },
    ],
    feedback: { effort: 8, technique: "learning", recovery: "pain" } as const,
  };
  const late = {
    ...strengthWorkout("2026-12-19", "late"),
    start: "10:00",
    end: "11:00",
    entries: [
      { ...strengthWorkout("2026-12-19").entries[0]!, liveId: "late-entry" },
    ],
    coachingStage: "beginner" as const,
    feedback: { effort: 4, technique: "confident", recovery: "ready" } as const,
  };
  const [merged] = mergeDailyWorkouts([early, late]);
  assert.deepEqual(merged!.feedback, early.feedback);
  assert.equal(merged!.coachingStage, "foundation");
  assert.match(merged!.notes, /"recovery":"ready"/);
  assert.match(merged!.notes, /beginner/);
  assert.deepEqual(mergeDailyWorkouts([merged!, late]), [merged]);
});

test("backup validation rejects invalid numbers, missing exercises, duplicate ids and impossible dates", () => {
  for (const mutate of [
    (d: ReturnType<typeof initialData>) => {
      d.workouts[0]!.entries[0]!.minutes = -1;
    },
    (d: ReturnType<typeof initialData>) => {
      d.workouts[0]!.entries[0]!.exerciseId = "unknown";
    },
    (d: ReturnType<typeof initialData>) => {
      d.workouts[0]!.date = "2026-02-30";
    },
    (d: ReturnType<typeof initialData>) => {
      d.workouts.push(d.workouts[0]!);
    },
    (d: ReturnType<typeof initialData>) => {
      d.workouts[0]!.end = "07:00";
    },
    (d: ReturnType<typeof initialData>) => {
      d.workouts[0]!.entries[0]!.minutes = 100;
    },
    (d: ReturnType<typeof initialData>) => {
      d.workouts[0]!.entries = [];
    },
  ]) {
    const data = initialData();
    mutate(data);
    assert.throws(() => validateData(data));
  }
});
test("health backups allow context and notes but reject nonfinite readings", () => {
  const data = initialData();
  data.health.push({
    id: "reading",
    date: "2026-12-08",
    time: "09:00",
    kind: "glucose",
    value: 110,
    context: "Post gym",
    notes: "Breakfast afterward",
  });
  assert.equal(validateData(data).health.length, 1);
  data.health[0]!.value = Infinity;
  assert.throws(() => validateData(data));
});
test("weeks cross year boundaries and dates are checked strictly", () => {
  assert.deepEqual(weekDates("2027-01-01"), [
    "2026-12-28",
    "2026-12-29",
    "2026-12-30",
    "2026-12-31",
    "2027-01-01",
    "2027-01-02",
    "2027-01-03",
  ]);
  assert.equal(validDate("2026-02-29"), false);
  assert.equal(validDate("2028-02-29"), true);
});
test("exercise suggestions remain available after logging, with explicit recovery guidance", () => {
  const logged = suggestedPlan(initialData().workouts, "2026-12-07");
  const unlogged = suggestedPlan(initialData().workouts, "2026-12-08");
  assert.equal(logged.completed, true);
  assert.equal(logged.date, "2026-12-08");
  assert.match(logged.title, /Recovery/);
  assert.match(logged.subtitle, /No additional workout needed today/);
  assert.equal(unlogged.completed, false);
  assert.equal(unlogged.date, "2026-12-08");
  assert.match(unlogged.subtitle, /Optional beginner-friendly/);
  assert.deepEqual(logged.items, unlogged.items);
  assert.equal(logged.items.length, 3);
});

test("exercise suggestions rotate muscle groups based on recent strength workouts", () => {
  const workouts: Workout[] = [
    {
      id: "w-legs",
      date: "2026-12-12",
      title: "Leg day",
      start: "08:30",
      end: "09:30",
      notes: "",
      entries: [
        {
          exerciseId: "goblet-squat",
          minutes: 0,
          sets: 3,
          reps: 12,
          weight: 0,
        },
      ],
    },
    {
      id: "w-chest",
      date: "2026-12-15",
      title: "Chest & Triceps",
      start: "08:30",
      end: "10:00",
      notes: "",
      entries: [
        {
          exerciseId: "dumbbell-incline-bench-press",
          minutes: 0,
          sets: 3,
          reps: 15,
          weight: 7.5,
        },
        {
          exerciseId: "triceps-pushdown",
          minutes: 0,
          sets: 3,
          reps: 15,
          weight: 20,
        },
      ],
    },
  ];
  const plan = suggestedPlan(workouts, "2026-12-16");
  assert.equal(plan.completed, false);
  assert.match(plan.title, /Back & Biceps/);
  assert.match(plan.subtitle, /2026-12-15/);
  assert.match(plan.subtitle, /Cardio is optional/);
  assert.equal(plan.items.length, 4);
  assert.equal(plan.items[0]!.exerciseId, "lat-pulldown");
  assert.equal(plan.items[3]!.exerciseId, "cycle");
  assert.match(plan.items[3]!.guidance, /10–15 min easy pace/);
  const legFocus = plan.options.find((option) => option.id === "legs-core");
  assert.equal(legFocus?.items[3]!.exerciseId, "walking");
  assert.match(legFocus?.items[3]!.guidance ?? "", /otherwise rest/);
});

test("suggestions consider training frequency across the previous seven days", () => {
  const workout = (date: string, exerciseId: string): Workout => ({
    id: date,
    date,
    title: date,
    start: "08:00",
    end: "09:00",
    notes: "",
    entries: [{ exerciseId, minutes: 0, sets: 3, reps: 10, weight: 0 }],
  });
  const workouts = [
    workout("2026-12-11", "lat-pulldown"),
    workout("2026-12-13", "lat-pulldown"),
    workout("2026-12-15", "goblet-squat"),
    workout("2026-12-17", "chest-press"),
  ];
  assert.match(suggestedPlan(workouts, "2026-12-17").title, /Legs & Core/);
  assert.match(suggestedPlan(workouts, "2026-12-17").subtitle, /past week/);
});

test("advanced coach considers the week's actual upper and lower workouts", () => {
  const profile = {
    ...coachingProfile(),
    stage: "intermediate" as const,
    days: [0, 1, 2, 3, 4, 5, 6],
  };
  const date = "2026-12-18";
  const scheduled = strengthSchedule(profile);
  const target = weekDates(date).find((day) =>
    scheduled.includes((new Date(`${day}T12:00:00`).getDay() + 6) % 7),
  )!;
  const previous = offsetDate(target, -2);
  const workout = strengthWorkout(previous);
  workout.entries = [
    { exerciseId: "chest-press", minutes: 0, sets: 3, reps: 10, weight: 0 },
  ];
  assert.match(coachSession(profile, [workout], target).title, /Lower body/);
});

test("strength entries require complete sets and reps while supporting untimed sessions", () => {
  const data = initialData();
  data.workouts[0]!.entries = [
    { exerciseId: "chest-press", minutes: 0, sets: 2, reps: 10, weight: 5 },
  ];
  assert.equal(validateData(data).workouts.length, 1);
  data.workouts[0]!.entries[0]!.reps = 0;
  assert.throws(() => validateData(data));
  data.workouts[0]!.entries[0]!.minutes = 5;
  assert.throws(() => validateData(data));
});

test("exercise timestamps round-trip and must fit within the session", () => {
  const data = initialData();
  Object.assign(data.workouts[0]!.entries[0]!, {
    start: "08:00",
    end: "08:10",
    liveId: "entry-1",
  });
  assert.equal(validateData(data).workouts[0]!.entries[0]!.end, "08:10");
  data.workouts[0]!.entries[0]!.end = "09:06";
  assert.throws(() => validateData(data));
});

test("step-only walks retain their count without inventing duration and reject invalid counts", () => {
  const data = initialData();
  data.workouts[0]!.entries = [
    {
      exerciseId: "walking",
      minutes: 0,
      sets: 0,
      reps: 0,
      weight: 0,
      steps: 1000,
    },
  ];
  assert.equal(validateData(data).workouts[0]!.entries[0]!.steps, 1000);
  assert.equal(activeMinutes(data.workouts[0]!), 0);
  for (const steps of [0, -1, 1.5, Infinity, NaN, 1000001]) {
    data.workouts[0]!.entries[0]!.steps = steps;
    assert.throws(() => validateData(data));
  }
});

test("six-day beginner programs alternate three full-body days with easy days and weekly rest", () => {
  const profile = coachingProfile();
  const result = coachOverview(profile, [], "2026-12-07");
  assert.deepEqual(strengthSchedule(profile), [0, 2, 4]);
  assert.deepEqual(
    result.week.map((session) => session.kind),
    [
      "strength",
      "recovery",
      "strength",
      "recovery",
      "strength",
      "recovery",
      "rest",
    ],
  );
  assert.match(result.week[0]!.title, /Full body A/);
  assert.match(result.week[2]!.title, /Full body B/);
  assert.match(result.week[4]!.title, /Full body A/);
  assert.ok(
    result.session.movements.some(
      (item) =>
        item.exerciseId === "sled-45-degrees-wide-stance-leg-press" &&
        item.prescription.includes("2 × 10–12"),
    ),
  );
  for (const stage of stages) {
    for (const day of [
      "2026-12-07",
      "2026-12-08",
      "2026-12-10",
      "2026-12-11",
    ]) {
      for (const item of coachSession({ ...profile, stage }, [], day).movements)
        assert.ok(
          exercises.some((exercise) => exercise.id === item.exerciseId),
        );
    }
  }
});

test("actual off-schedule lifting and symptoms override scheduled strength without prescribing a second workout", () => {
  const profile = coachingProfile();
  const tuesday = strengthWorkout("2026-12-08");
  assert.equal(coachSession(profile, [tuesday], "2026-12-09").kind, "recovery");
  assert.equal(coachSession(profile, [tuesday], "2026-12-11").kind, "strength");
  const overview = coachOverview(profile, [tuesday], "2026-12-08");
  assert.equal(overview.completed, true);
  assert.equal(overview.session.date, "2026-12-09");
  assert.equal(overview.session.kind, "recovery");
  for (const recovery of ["pain", "unwell", "sore", "ready"] as const) {
    tuesday.feedback = { effort: 6, technique: "confident", recovery };
    assert.equal(
      coachSession(profile, [tuesday], "2026-12-11").kind,
      recovery === "ready"
        ? "strength"
        : recovery === "sore"
          ? "recovery"
          : "review",
    );
    if (recovery === "pain" || recovery === "unwell")
      assert.equal(
        coachSession(profile, [tuesday], "2026-12-21").kind,
        "review",
      );
  }
  tuesday.feedback = { effort: 9, technique: "confident", recovery: "ready" };
  assert.equal(coachSession(profile, [tuesday], "2026-12-11").kind, "recovery");
  assert.equal(
    coachSession({ ...profile, needsReview: true }, [], "2026-12-07").movements
      .length,
    0,
  );
  delete tuesday.feedback;
  tuesday.entries = [
    { exerciseId: "plank", minutes: 2, sets: 0, reps: 0, weight: 0 },
  ];
  assert.equal(coachSession(profile, [tuesday], "2026-12-09").kind, "recovery");
});

test("logging today switches to the immediate next day, including rest days and year boundaries", () => {
  const profile = coachingProfile();
  const saturday = "2026-12-12";
  assert.equal(coachOverview(profile, [], saturday).session.date, saturday);
  const logged = coachOverview(profile, [strengthWorkout(saturday)], saturday);
  assert.equal(logged.session.date, "2026-12-13");
  assert.equal(logged.session.kind, "rest");
  assert.equal(logged.session.movements.length, 0);
  assert.equal(logged.nextStrength?.date, "2026-12-14");
  const yearEnd = strengthWorkout("2026-12-31");
  assert.equal(
    coachOverview(profile, [yearEnd], yearEnd.date).session.date,
    "2027-01-01",
  );
  assert.equal(suggestedPlan([yearEnd], yearEnd.date).date, "2027-01-01");
});

test("readiness needs distinct reviewed strength days, time in stage and no recent symptoms, without auto-promotion", () => {
  const profile = coachingProfile();
  const workouts = [0, 2, 4, 7, 9, 11].map((day) =>
    strengthWorkout(offsetDate("2026-12-07", day)),
  );
  assert.equal(stageReadiness(profile, workouts, "2027-01-01").eligible, false);
  for (const workout of workouts)
    workout.feedback = { effort: 7, technique: "confident", recovery: "ready" };
  assert.equal(stageReadiness(profile, workouts, "2026-12-19").eligible, false);
  assert.equal(stageReadiness(profile, workouts, "2026-12-21").eligible, true);
  assert.equal(
    stageReadiness(
      profile,
      Array.from({ length: 6 }, (_, index) => ({
        ...workouts[0]!,
        id: String(index),
      })),
      "2026-12-21",
    ).reviewedDays,
    1,
  );
  const problem = strengthWorkout("2026-12-20");
  problem.feedback = { effort: 6, technique: "confident", recovery: "pain" };
  assert.equal(
    stageReadiness(profile, [...workouts, problem], "2026-12-21").eligible,
    false,
  );
  assert.equal(
    stageReadiness(profile, [...workouts, problem], "2027-01-03").eligible,
    false,
  );
  problem.feedback.recovery = "ready";
  assert.equal(
    stageReadiness(profile, [...workouts, problem], "2027-01-03").eligible,
    true,
  );
  assert.equal(
    stageReadiness(
      { ...profile, stage: "beginner", stageStartedOn: "2026-12-21" },
      workouts,
      "2027-02-01",
    ).reviewedDays,
    0,
  );
  coachOverview(profile, workouts, "2027-01-01");
  assert.equal(profile.stage, "foundation");
});

test("session budgets adjust volume, historical loads stay references and health flags do not prescribe glucose-based exercise", () => {
  const profile = coachingProfile();
  const workouts = [
    strengthWorkout("2026-12-03"),
    strengthWorkout("2026-12-04"),
  ];
  const full = coachSession(profile, workouts, "2026-12-07");
  const short = coachSession(
    { ...profile, sessionMinutes: 30 },
    workouts,
    "2026-12-07",
  );
  assert.ok(short.movements.length < full.movements.length);
  assert.match(
    full.movements.find((item) => item.exerciseId === "chest-press")!.lastLoad!,
    /5 kg.*not a prescribed load/,
  );
  assert.deepEqual(
    coachSession({ ...profile, diabetes: true }, workouts, "2026-12-07"),
    full,
  );
});

test("optional coaching data round-trips with old backups while malformed profiles or feedback reject the whole backup", () => {
  const data = initialData();
  assert.equal(validateData(data).coach, undefined);
  data.coach = coachingProfile();
  data.workouts.push({
    ...strengthWorkout("2026-12-08"),
    feedback: { effort: 6, technique: "learning", recovery: "ready" },
  });
  assert.deepEqual(validateData(JSON.parse(JSON.stringify(data))), data);
  for (const patch of [
    { days: [0, 0] },
    { days: [] },
    { days: [7] },
    { sessionMinutes: 25 },
    { stage: "elite" },
    { diabetes: "yes" },
    { experience: ["new"] },
    { stageStartedOn: "2026-02-30" },
  ]) {
    assert.throws(() =>
      validateData({ ...data, coach: { ...data.coach, ...patch } }),
    );
  }
  for (const feedback of [
    { effort: 11, technique: "confident", recovery: "ready" },
    { effort: 6, technique: "perfect", recovery: "ready" },
    { effort: 6, technique: "confident", recovery: "unknown" },
    { effort: 6, technique: "confident", recovery: ["pain"] },
  ]) {
    assert.throws(() =>
      validateData({ ...data, workouts: [{ ...data.workouts[1], feedback }] }),
    );
  }
});
