export type Category = "Cardio" | "Strength" | "Mobility";
export type Exercise = {
  id: string;
  name: string;
  category: Category;
  muscle: string;
  image: string;
  description: string;
  tip: string;
  photoNote?: string;
};
const photo = (id: string) => `./exercises/${id}-0.jpg`;

export const exercises: Exercise[] = [
  {
    id: "cycle",
    name: "Stationary Cycle",
    category: "Cardio",
    muscle: "Legs · Endurance",
    image: photo("cycle"),
    description: "Low-impact cardio on a seated stationary bike.",
    tip: "Adjust the seat so your knee stays slightly bent at the bottom of each pedal stroke.",
  },
  {
    id: "air-cycle",
    name: "Air Cycle",
    category: "Cardio",
    muscle: "Full body · Endurance",
    image: photo("air-cycle"),
    description: "A fan-resistance bike that uses both your arms and legs.",
    tip: "Start slowly and keep your shoulders relaxed. Resistance increases as you pedal harder.",
    photoNote:
      "A stationary bike is shown for reference; your fan-resistance air bike will have a different wheel and moving handles.",
  },
  {
    id: "rowing",
    name: "Rowing Machine",
    category: "Cardio",
    muscle: "Full body · Endurance",
    image: photo("rowing"),
    description: "A seated pull-and-drive movement for full-body cardio.",
    tip: "Drive with your legs, lean back slightly, then pull. Ask a trainer to check your technique.",
  },
  {
    id: "elliptical",
    name: "Elliptical / Cross Trainer",
    category: "Cardio",
    muscle: "Full body · Endurance",
    image: photo("elliptical"),
    description: "Smooth, low-impact stepping using moving handles.",
    tip: "Stand tall, keep your feet flat, and begin with a low resistance.",
  },
  {
    id: "treadmill",
    name: "Treadmill Walk",
    category: "Cardio",
    muscle: "Legs · Endurance",
    image: photo("treadmill"),
    description: "A comfortable indoor walk at your own pace.",
    tip: "Attach the safety clip. Start at an easy walking speed before adding incline.",
  },
  {
    id: "walking",
    name: "Walking",
    category: "Cardio",
    muscle: "Legs · Endurance",
    image: photo("walking"),
    description:
      "An easy walk, indoors or outdoors. Record steps, time, or both.",
    tip: "Choose a comfortable pace and a safe route. No need to estimate time from your step count.",
    photoNote:
      "Treadmill walking is shown as a reference; a walking log can also be outdoors.",
  },
  {
    id: "stair-climber",
    name: "Stair Climber",
    category: "Cardio",
    muscle: "Glutes · Legs",
    image: photo("stair-climber"),
    description: "A rotating staircase for a steady climbing workout.",
    tip: "Begin at the lowest setting and use the rails for balance, not to support your body weight.",
  },
  {
    id: "recumbent-bike",
    name: "Recumbent Bike",
    category: "Cardio",
    muscle: "Legs · Low impact",
    image: photo("recumbent-bike"),
    description: "A supported seated bike with pedals in front of you.",
    tip: "Keep your back against the pad and leave a slight bend in your knees.",
  },
  {
    id: "chest-press",
    name: "Chest Press Machine",
    category: "Strength",
    muscle: "Chest · Triceps",
    image: photo("chest-press"),
    description: "A guided seated press for the chest and arms.",
    tip: "Set the handles at mid-chest height. Try it with a trainer before adding weight.",
  },
  {
    id: "lat-pulldown",
    name: "Lat Pulldown",
    category: "Strength",
    muscle: "Back · Biceps",
    image: photo("lat-pulldown"),
    description: "Pull an overhead cable bar down toward your upper chest.",
    tip: "Keep your chest lifted. Pull in front of your head, never behind your neck.",
  },
  {
    id: "seated-row",
    name: "Seated Cable Row",
    category: "Strength",
    muscle: "Back · Biceps",
    image: photo("seated-row"),
    description: "A horizontal cable pull while seated upright.",
    tip: "Keep your spine neutral and avoid rocking your torso to move the weight.",
  },
  {
    id: "leg-press",
    name: "Leg Press",
    category: "Strength",
    muscle: "Quads · Glutes",
    image: photo("leg-press"),
    description: "A supported machine press using your legs.",
    tip: "Keep your knees aligned with your toes and avoid locking them at the top.",
  },
  {
    id: "leg-curl",
    name: "Seated Leg Curl",
    category: "Strength",
    muscle: "Hamstrings",
    image: photo("leg-curl"),
    description: "Bend your knees against a padded machine lever.",
    tip: "Align the machine pivot with your knee. Use a light, controlled movement.",
  },
  {
    id: "leg-extension",
    name: "Leg Extension",
    category: "Strength",
    muscle: "Quadriceps",
    image: photo("leg-extension"),
    description: "A seated machine movement that straightens your knees.",
    tip: "Adjust the pad above your ankles. Move slowly and use a comfortable range.",
  },
  {
    id: "shoulder-press",
    name: "Shoulder Press",
    category: "Strength",
    muscle: "Shoulders · Triceps",
    image: photo("shoulder-press"),
    description: "A seated overhead press with a machine or light dumbbells.",
    tip: "Keep your ribs down and avoid arching your lower back.",
  },
  {
    id: "biceps-curl",
    name: "Dumbbell Biceps Curl",
    category: "Strength",
    muscle: "Biceps",
    image: photo("biceps-curl"),
    description: "Curl a dumbbell while keeping your upper arm still.",
    tip: "Start light. Keep your elbows near your sides and avoid swinging.",
  },
  {
    id: "overhead-triceps-extension",
    name: "Dumbbell Overhead Triceps Extension",
    category: "Strength",
    muscle: "Triceps · Arms",
    image: photo("overhead-triceps-extension"),
    description:
      "Extend your elbows to raise a dumbbell overhead, seated or standing.",
    tip: "Keep the movement controlled and avoid arching your lower back. Ask your trainer to check your setup.",
  },
  {
    id: "lateral-raise",
    name: "Dumbbell Lateral Raise",
    category: "Strength",
    muscle: "Shoulders",
    image: photo("lateral-raise"),
    description:
      "Raise light dumbbells out to your sides through a comfortable range.",
    tip: "Keep a slight elbow bend, avoid swinging, and stop at a comfortable height.",
  },
  {
    id: "triceps-pushdown",
    name: "Triceps Pushdown",
    category: "Strength",
    muscle: "Triceps",
    image: photo("triceps-pushdown"),
    description: "Press a cable handle down by straightening your elbows.",
    tip: "Keep your elbows tucked in and your shoulders still.",
  },
  {
    id: "goblet-squat",
    name: "Goblet Squat",
    category: "Strength",
    muscle: "Quads · Glutes · Core",
    image: photo("goblet-squat"),
    description: "Squat while holding a light dumbbell at your chest.",
    tip: "Learn the bodyweight movement first with a trainer. Use a pain-free depth.",
  },
  {
    id: "calf-raise",
    name: "Standing Calf Raise",
    category: "Strength",
    muscle: "Calves",
    image: photo("calf-raise"),
    description: "Rise onto the balls of your feet, then lower slowly.",
    tip: "Use light resistance on a machine and avoid bouncing. Ask your trainer about a supported bodyweight alternative.",
  },
  {
    id: "plank",
    name: "Forearm Plank",
    category: "Strength",
    muscle: "Core",
    image: photo("plank"),
    description:
      "Hold a straight body position supported on forearms and toes.",
    tip: "Keep breathing. Start with a short hold or place your knees on the floor.",
  },
  {
    id: "chest-stretch",
    name: "Standing Chest Stretch",
    category: "Mobility",
    muscle: "Chest · Shoulders",
    image: photo("chest-stretch"),
    description: "A gentle standing movement to open the chest.",
    tip: "Open your arms slowly through a comfortable range. Never force the movement or stretch into pain.",
  },
  {
    id: "hamstring-stretch",
    name: "Hamstring Stretch",
    category: "Mobility",
    muscle: "Hamstrings · Hips",
    image: photo("hamstring-stretch"),
    description: "A comfortable seated or standing back-of-leg stretch.",
    tip: "Keep your back long and stop at mild tension, not pain.",
  },
  {
    id: "hip-flexor",
    name: "Hip Flexor Stretch",
    category: "Mobility",
    muscle: "Hips · Legs",
    image: photo("hip-flexor"),
    description: "A supported split-stance stretch for the front of the hip.",
    tip: "Keep your torso upright and gently tuck your pelvis.",
  },
  {
    id: "shoulder-roll",
    name: "Shoulder Rolls",
    category: "Mobility",
    muscle: "Shoulders · Upper back",
    image: photo("shoulder-roll"),
    description: "Slow, relaxed circles to mobilize your shoulders.",
    tip: "Use a small, comfortable range and keep your neck relaxed.",
  },
  {
    id: "cat-cow",
    name: "Cat–Cow Stretch",
    category: "Mobility",
    muscle: "Spine · Core",
    image: photo("cat-cow"),
    description:
      "Gently alternate rounding and extending your back on all fours.",
    tip: "Move with your breath without forcing your back into an extreme position.",
  },
];

export type WorkoutEntry = {
  exerciseId: string;
  minutes: number;
  sets: number;
  reps: number;
  weight: number;
  steps?: number;
};
export type Workout = {
  id: string;
  date: string;
  title: string;
  start: string;
  end: string;
  notes: string;
  entries: WorkoutEntry[];
  coachingStage?: Stage;
  feedback?: WorkoutFeedback;
};
export const stages = [
  "foundation",
  "beginner",
  "intermediate",
  "advanced",
  "specialization",
] as const;
export type Stage = (typeof stages)[number];
export const trainingGoals = [
  "Build strength and muscle",
  "Lose fat while building strength",
  "Improve general fitness and consistency",
  "Improve endurance",
] as const;
export const weekdays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;
export type WorkoutFeedback = {
  effort: number;
  technique: "learning" | "confident";
  recovery: "ready" | "sore" | "pain" | "unwell";
};
export type CoachProfile = {
  goal: (typeof trainingGoals)[number];
  days: number[];
  sessionMinutes: number;
  experience: "new" | "returning" | "experienced";
  challenge: "steady" | "challenging";
  diabetes: boolean;
  needsReview: boolean;
  restrictions: string;
  stage: Stage;
  stageStartedOn: string;
};
export const contexts = [
  "Fasting",
  "Before breakfast",
  "After breakfast",
  "Post gym",
  "Before lunch",
  "After lunch",
  "Before dinner",
  "After dinner",
  "Bedtime",
  "Other",
] as const;
export type HealthEntry = {
  id: string;
  date: string;
  time: string;
  kind: "weight" | "glucose";
  value: number;
  context: string;
  notes: string;
};
export type AppData = {
  version: 1;
  workouts: Workout[];
  health: HealthEntry[];
  coach?: CoachProfile;
};
export const storageKey = "form-journal-v1";
export function initialData(): AppData {
  return {
    version: 1,
    health: [],
    workouts: [
      {
        id: "first-session",
        date: "2026-12-07",
        title: "The first of many",
        start: "08:00",
        end: "09:05",
        notes: "My first day at the gym!",
        entries: [
          { exerciseId: "cycle", minutes: 10, sets: 0, reps: 0, weight: 0 },
          { exerciseId: "air-cycle", minutes: 10, sets: 0, reps: 0, weight: 0 },
          { exerciseId: "rowing", minutes: 3, sets: 0, reps: 0, weight: 0 },
          { exerciseId: "elliptical", minutes: 5, sets: 0, reps: 0, weight: 0 },
        ],
      },
    ],
  };
}
export function localDate(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export function parseDate(date: string): Date {
  return new Date(`${date}T12:00:00`);
}
export function validDate(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(parseDate(value).getTime()) &&
    localDate(parseDate(value)) === value
  );
}
export function elapsed(start: string, end: string): number {
  const toMinutes = (s: string) =>
    Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
  return toMinutes(end) - toMinutes(start);
}
export function activeMinutes(workout: Workout): number {
  return workout.entries.reduce((sum, entry) => sum + entry.minutes, 0);
}
export function weekDates(date: string): string[] {
  const day = parseDate(date);
  day.setDate(day.getDate() - ((day.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, index) => {
    const result = new Date(day);
    result.setDate(day.getDate() + index);
    return localDate(result);
  });
}
export function suggestedPlan(workouts: Workout[], date: string) {
  const alreadyTrained = workouts.some((w) => w.date === date);
  const suggestionDate = parseDate(date);
  if (alreadyTrained) suggestionDate.setDate(suggestionDate.getDate() + 1);
  return {
    completed: alreadyTrained,
    date: localDate(suggestionDate),
    title: alreadyTrained
      ? "Workout logged. Recovery comes first."
      : "Keep it light. Build the habit.",
    subtitle: alreadyTrained
      ? "No additional workout needed today. These optional ideas are for tomorrow."
      : "Optional beginner-friendly ideas, not a required workout.",
    items: [
      { exerciseId: "cycle", guidance: "Easy pace, light resistance" },
      {
        exerciseId: "walking",
        guidance: "Comfortable pace, indoors or outdoors",
      },
      {
        exerciseId: "hip-flexor",
        guidance: "Gentle mobility, without forcing a stretch",
      },
    ],
  };
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function text(value: unknown): value is string {
  return typeof value === "string" && value.length <= 10000;
}
function number(value: unknown, min: number, max: number): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= min &&
    value <= max
  );
}
function time(value: unknown): value is string {
  return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}
export function validateData(value: unknown): AppData {
  const invalid = () => {
    throw new Error(
      "This backup is not a valid Form journal. No data has been changed.",
    );
  };
  if (
    !record(value) ||
    value.version !== 1 ||
    !Array.isArray(value.workouts) ||
    !Array.isArray(value.health)
  )
    return invalid();
  if (value.coach !== undefined) {
    const c = value.coach;
    if (
      !record(c) ||
      !trainingGoals.some((goal) => goal === c.goal) ||
      !Array.isArray(c.days) ||
      !c.days.length ||
      c.days.length > 7 ||
      c.days.some((day) => !number(day, 0, 6) || !Number.isInteger(day)) ||
      new Set(c.days).size !== c.days.length ||
      !number(c.sessionMinutes, 30, 120) ||
      !Number.isInteger(c.sessionMinutes) ||
      !["new", "returning", "experienced"].some(
        (value) => value === c.experience,
      ) ||
      !["steady", "challenging"].some((value) => value === c.challenge) ||
      typeof c.diabetes !== "boolean" ||
      typeof c.needsReview !== "boolean" ||
      !text(c.restrictions) ||
      !stages.some((stage) => stage === c.stage) ||
      !validDate(c.stageStartedOn)
    )
      return invalid();
  }
  const ids = new Set<string>();
  for (const w of value.workouts) {
    if (
      !record(w) ||
      !text(w.id) ||
      !w.id ||
      ids.has(w.id) ||
      !validDate(w.date) ||
      !text(w.title) ||
      !w.title.trim() ||
      !text(w.notes) ||
      !time(w.start) ||
      !time(w.end) ||
      elapsed(w.start, w.end) <= 0 ||
      !Array.isArray(w.entries) ||
      !w.entries.length
    )
      return invalid();
    ids.add(w.id);
    if (
      w.coachingStage !== undefined &&
      !stages.some((stage) => stage === w.coachingStage)
    )
      return invalid();
    if (w.feedback !== undefined) {
      const feedback = w.feedback;
      if (
        !record(feedback) ||
        !number(feedback.effort, 1, 10) ||
        !Number.isInteger(feedback.effort) ||
        !["learning", "confident"].some(
          (value) => value === feedback.technique,
        ) ||
        !["ready", "sore", "pain", "unwell"].some(
          (value) => value === feedback.recovery,
        )
      )
        return invalid();
    }
    for (const e of w.entries) {
      if (
        !record(e) ||
        !exercises.some((x) => x.id === e.exerciseId) ||
        !number(e.minutes, 0, 1440) ||
        !number(e.sets, 0, 100) ||
        !Number.isInteger(e.sets) ||
        !number(e.reps, 0, 1000) ||
        !Number.isInteger(e.reps) ||
        !number(e.weight, 0, 1000) ||
        (e.steps !== undefined &&
          (!number(e.steps, 0, 1000000) || !Number.isInteger(e.steps))) ||
        !(
          e.minutes > 0 ||
          (e.sets > 0 && e.reps > 0) ||
          (typeof e.steps === "number" && e.steps > 0)
        ) ||
        e.sets > 0 !== e.reps > 0
      )
        return invalid();
    }
    if (
      w.entries.reduce((sum: number, e: WorkoutEntry) => sum + e.minutes, 0) >
      elapsed(w.start, w.end)
    )
      return invalid();
  }
  for (const h of value.health) {
    if (
      !record(h) ||
      !text(h.id) ||
      !h.id ||
      ids.has(h.id) ||
      !validDate(h.date) ||
      !time(h.time) ||
      !["weight", "glucose"].includes(String(h.kind)) ||
      !number(h.value, 0.1, h.kind === "weight" ? 1000 : 2000) ||
      !text(h.context) ||
      !text(h.notes)
    )
      return invalid();
    ids.add(h.id);
  }
  return value as AppData;
}
