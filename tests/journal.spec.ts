import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { exercises, initialData, localDate, storageKey } from "../src/domain";
import type { CoachProfile } from "../src/domain";

const sampleCoachProfile = (): CoachProfile => ({
  goal: "Build strength and muscle",
  days: [0, 1, 2, 3, 4, 5],
  sessionMinutes: 45,
  experience: "new",
  challenge: "challenging",
  diabetes: false,
  needsReview: false,
  restrictions: "",
  stage: "foundation",
  stageStartedOn: "2026-12-07",
});

async function enterPastWorkout(page: Page) {
  const exerciseId = await page.getByLabel("Choose an exercise").inputValue();
  await page.getByRole("button", { name: "Close dialog" }).click();
  await page.getByRole("button", { name: /^Workout log/ }).click();
  await page
    .getByRole("button", { name: "Enter a past workout instead" })
    .click();
  if (exerciseId !== "cycle") {
    await page.getByLabel("Choose an exercise").selectOption(exerciseId);
    await page.getByRole("button", { name: "Add", exact: true }).click();
  }
}

test("workouts and contextual health check-ins persist, edit, export and restore", async ({
  page,
}) => {
  const runtimeErrors: string[] = [];
  page.on("pageerror", (error) => runtimeErrors.push(error.message));
  await page.goto("/");
  await page.getByRole("button", { name: /7 DEC The first of many/ }).click();
  await expect(page.locator(".detail-time-grid")).toContainText("65 min");
  await expect(page.locator(".detail-exercise-value").first()).toContainText(
    "10 min",
  );
  await page.getByRole("button", { name: "Close dialog" }).click();

  await page.getByRole("button", { name: "Log workout", exact: true }).click();
  await enterPastWorkout(page);
  await page.getByLabel("Session name").fill("Morning momentum");
  await page.getByRole("button", { name: "Save workout" }).click();
  await expect(page.getByRole("alert")).toContainText("at least one exercise");
  await page.getByLabel("Choose an exercise").selectOption("cycle");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await page.getByLabel("Minutes", { exact: true }).fill("12");
  await page.getByRole("button", { name: "Save workout" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.reload();
  await page
    .locator(".workout-row")
    .filter({ hasText: "Morning momentum" })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Edit session" })
    .click();
  await page.getByLabel("Minutes", { exact: true }).fill("15");
  await page.getByRole("button", { name: "Save workout" }).click();
  await page
    .locator(".workout-row")
    .filter({ hasText: "Morning momentum" })
    .click();
  await expect(
    page.getByRole("dialog").locator(".detail-exercise-value"),
  ).toContainText("15 min");
  await page.getByRole("button", { name: "Close dialog" }).click();

  await page.getByRole("button", { name: "Overview", exact: true }).click();
  await page.getByRole("button", { name: "Log body weight" }).click();
  await page
    .getByRole("spinbutton", { name: "Weight in kilograms" })
    .fill("72.4");
  await page.getByRole("button", { name: "Save reading" }).click();
  await page.getByRole("button", { name: "Post gym", exact: true }).click();
  await expect(page.getByLabel("When was this reading?")).toHaveValue(
    "Post gym",
  );
  await page
    .getByRole("spinbutton", { name: "Blood sugar in mg/dL" })
    .fill("112");
  await page.getByLabel("Notes").fill("Breakfast after training");
  await page.getByRole("button", { name: "Save reading" }).click();
  await page.reload();
  await page
    .getByRole("button", { name: "Health journal", exact: true })
    .click();
  await expect(page.locator("tbody tr")).toHaveCount(2);
  await expect(page.locator("tbody")).toContainText("72.4");
  await expect(page.locator("tbody")).toContainText("112");
  await expect(page.locator("tbody")).toContainText("Post gym");
  await expect(page.locator("tbody")).toContainText("Breakfast after training");

  await page.getByRole("button", { name: "Settings & backups" }).click();
  const downloadEvent = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Export journal", exact: true })
    .click();
  const download = await downloadEvent;
  const backup = JSON.parse(await readFile((await download.path())!, "utf8"));
  expect(backup.workouts).toHaveLength(2);
  expect(backup.health).toHaveLength(2);

  await page.getByLabel("Import journal JSON backup").setInputFiles({
    name: "original-journal.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(initialData())),
  });
  await expect(page.getByRole("dialog")).toContainText("1 workouts");
  await page.getByRole("button", { name: "Replace & restore" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Health journal", exact: true })
    .click();
  await expect(page.locator("tbody tr")).toHaveCount(0);
  await page.getByRole("button", { name: /^Workout log/ }).click();
  await expect(page.locator(".workout-row")).toHaveCount(1);
  await page.getByRole("button", { name: /7 DEC The first of many/ }).click();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Delete session" }).click();
  await expect(page.locator(".workout-row")).toHaveCount(0);
  await page.reload();
  await page.getByRole("button", { name: /^Workout log/ }).click();
  await expect(page.locator(".workout-row")).toHaveCount(0);
  expect(runtimeErrors).toEqual([]);
});

test("exercise library filters and serves its reference images", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Exercise library", exact: true })
    .click();
  await expect(page.locator(".exercise-card")).toHaveCount(exercises.length);
  await Promise.all(
    exercises.flatMap((exercise) =>
      (exercise.combinedImage
        ? [exercise.image]
        : [exercise.image, exercise.image.replace("-0.jpg", "-1.jpg")]
      ).map(async (src) => {
        const response = await request.get(src);
        expect(
          response.ok(),
          `${exercise.name} reference ${src} is available`,
        ).toBe(true);
        expect(response.headers()["content-type"]).toMatch(
          /^image\/(jpeg|webp|gif)/,
        );
      }),
    ),
  );
  await page.getByRole("button", { name: "Cardio", exact: true }).click();
  await expect(page.locator(".exercise-card")).toHaveCount(
    exercises.filter((exercise) => exercise.category === "Cardio").length,
  );
  await page.getByRole("textbox", { name: "Search exercises" }).fill("row");
  await expect(page.locator(".exercise-card")).toHaveCount(1);
  await page
    .getByRole("button", { name: "View Rowing Machine", exact: true })
    .click();
  await expect(page.locator(".movement-photos img")).toHaveCount(
    exercises.find((exercise) => exercise.id === "rowing")!.combinedImage
      ? 1
      : 2,
  );
  for (const src of await page
    .locator(".movement-photos img")
    .evaluateAll((images) =>
      images.map((image) => image.getAttribute("src")!),
    )) {
    const response = await request.get(src);
    expect(response.ok()).toBe(true);
    expect(response.headers()["content-type"]).toMatch(/^image\/(jpeg|webp)/);
  }
  await page.getByRole("button", { name: "Add to a workout" }).click();
  await enterPastWorkout(page);
  await expect(page.locator(".entry-name")).toContainText("Rowing Machine");
});

test("muscle groups combine with category and search and show movement photos", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page
    .getByRole("button", { name: "Exercise library", exact: true })
    .click();
  const groups = page.getByRole("group", { name: "Muscle group" });
  await groups.getByRole("button", { name: "Back", exact: true }).click();
  await expect(
    groups.getByRole("button", { name: "Back", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  for (const name of [
    "Lat Pulldown",
    "Seated Cable Row",
    "Shoulder Rolls",
    "Cat–Cow Stretch",
  ]) {
    await expect(
      page.getByRole("button", { name: `View ${name}`, exact: true }),
    ).toBeVisible();
  }
  await page.getByRole("button", { name: "Strength", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "View Seated Cable Row" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "View Shoulder Rolls" }),
  ).toHaveCount(0);
  await page.getByLabel("Search exercises").fill("lat");
  await expect(
    page.getByRole("button", {
      name: "View Cable Close-Grip Front Lat Pulldown",
    }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "View Lat Pulldown", exact: true })
    .click();
  await expect(page.locator(".movement-photos img")).toHaveCount(1);
  await expect(page.locator(".movement-photos img").first()).toHaveAttribute(
    "src",
    /cable-bar-lateral-pulldown\.webp$/,
  );
  await page.getByRole("button", { name: "Close dialog" }).click();
  await page.getByLabel("Search exercises").fill("");
  await groups.getByRole("button", { name: "Biceps", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "View Dumbbell Biceps Curl" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "View Chest Press Machine" }),
  ).toHaveCount(0);
  await groups.getByRole("button", { name: "Chest", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "View Chest Press Machine" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "View Dumbbell Biceps Curl" }),
  ).toHaveCount(0);
  await groups.getByRole("button", { name: "Triceps", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "View Triceps Pushdown" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "View Dumbbell Biceps Curl" }),
  ).toHaveCount(0);
  await page.getByLabel("Search exercises").fill("no matching exercise");
  await expect(page.locator(".exercise-card")).toHaveCount(0);
  await expect(page.getByText("Let’s try another search.")).toBeVisible();
  await page.getByLabel("Search exercises").fill("");
  await groups.getByRole("button", { name: "Legs", exact: true }).click();
  for (const name of [
    "Seated Leg Curl",
    "Leg Extension",
    "Goblet Squat",
    "Standing Calf Raise",
    "Dumbbell Romanian Deadlift",
  ]) {
    await expect(
      page.getByRole("button", { name: `View ${name}`, exact: true }),
    ).toBeVisible();
  }
  await groups.getByRole("button", { name: "All muscles" }).click();
  await page.getByRole("button", { name: /^All exercises/ }).click();
  await expect(page.locator(".exercise-card")).toHaveCount(exercises.length);
});

test("shared exercises appear once in every relevant muscle group", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Exercise library", exact: true })
    .click();
  const groups = page.getByRole("group", { name: "Muscle group" });
  for (const [group, names] of [
    [
      "Chest",
      [
        "Chest Press Machine",
        "Barbell Bench Press",
        "Barbell Close-Grip Bench Press",
        "Diamond Push-Up",
        "Triceps Dip",
        "Dumbbell Bench Press",
        "Dumbbell Pullover",
        "Push-Up",
      ],
    ],
    [
      "Triceps",
      [
        "Chest Press Machine",
        "Barbell Bench Press",
        "Barbell Close-Grip Bench Press",
        "Diamond Push-Up",
        "Triceps Dip",
        "Dumbbell Bench Press",
        "Push-Up",
      ],
    ],
    [
      "Shoulders",
      [
        "Chest Press Machine",
        "Barbell Bench Press",
        "Barbell Close-Grip Bench Press",
        "Diamond Push-Up",
        "Triceps Dip",
        "Floor Triceps Dip",
        "Dumbbell Bench Press",
        "Dumbbell Pullover",
        "Push-Up",
        "Lat Pulldown",
        "Seated Cable Row",
        "Chin-Up",
        "Forearm Plank",
      ],
    ],
    [
      "Back",
      [
        "Lat Pulldown",
        "Seated Cable Row",
        "Chin-Up",
        "Rowing Machine",
        "Dumbbell Pullover",
        "Barbell Deadlift",
        "Barbell Romanian Deadlift",
      ],
    ],
    [
      "Biceps",
      ["Lat Pulldown", "Seated Cable Row", "Chin-Up", "Rowing Machine"],
    ],
    [
      "Legs",
      [
        "Rowing Machine",
        "Cycle Cross Trainer",
        "Elliptical / Cross Trainer",
        "Barbell Deadlift",
        "Barbell Romanian Deadlift",
        "Barbell Front Squat",
      ],
    ],
    [
      "Full body",
      ["Rowing Machine", "Cycle Cross Trainer", "Elliptical / Cross Trainer"],
    ],
    ["Core", ["Forearm Plank", "Push-Up", "Barbell Front Squat"]],
  ] as const) {
    await groups.getByRole("button", { name: group, exact: true }).click();
    for (const name of names) {
      await expect(
        page.getByRole("button", { name: `View ${name}`, exact: true }),
      ).toHaveCount(1);
    }
  }
  await groups.getByRole("button", { name: "Biceps", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "View Chest Press Machine", exact: true }),
  ).toHaveCount(0);
});

test("leg illustrations reuse matching exercises and preserve distinct variations", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Exercise library", exact: true })
    .click();
  await page
    .getByRole("group", { name: "Muscle group" })
    .getByRole("button", { name: "Legs", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "View Seated Leg Curl", exact: true }),
  ).toHaveCount(1);
  for (const [name, image] of [
    ["Barbell Deadlift", "barbell-deadlift.webp"],
    ["Goblet Squat", "dumbbell-goblet-squat.webp"],
    ["Leg Extension", "lever-leg-extension.webp"],
    ["Standing Calf Raise", "standing-calf-raise.webp"],
    ["Lying Leg Curl", "lever-lying-leg-curl.webp"],
    [
      "45-Degree Wide-Stance Leg Press",
      "sled-45-degrees-wide-stance-leg-press.jpg",
    ],
  ]) {
    await page
      .getByRole("button", { name: `View ${name}`, exact: true })
      .click();
    const illustration = page.locator(".movement-photos img");
    await expect(illustration).toHaveCount(1);
    await expect(illustration).toHaveAttribute("src", `./exercises/${image}`);
    await expect
      .poll(() =>
        illustration.evaluate((img: HTMLImageElement) => img.naturalWidth),
      )
      .toBeGreaterThan(0);
    await page.getByRole("button", { name: "Close dialog" }).click();
  }
  await page
    .getByRole("button", { name: "View Lying Leg Curl", exact: true })
    .click();
  await page.getByRole("button", { name: "Add to a workout" }).click();
  await enterPastWorkout(page);
  await page.getByLabel("Session name").fill("Leg practice");
  await page.getByLabel("Sets", { exact: true }).fill("2");
  await page.getByLabel("Reps", { exact: true }).fill("10");
  await page.getByRole("button", { name: "Save workout" }).click();
  await page.reload();
  await page
    .locator(".workout-row")
    .filter({ hasText: "Leg practice" })
    .click();
  await expect(
    page.getByRole("dialog").locator(".detail-exercise"),
  ).toContainText("Lying Leg Curl");
});

test("chest illustrations reuse existing exercises and can be logged", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Exercise library", exact: true })
    .click();
  await page
    .getByRole("group", { name: "Muscle group" })
    .getByRole("button", { name: "Chest", exact: true })
    .click();
  for (const [name, image] of [
    ["Chest Press Machine", "lever-chest-press.webp"],
    ["Barbell Bench Press", "barbell-bench-press.webp"],
    ["Lever Pec Deck Fly", "lever-pec-deck-fly.webp"],
    [
      "Dumbbell One-Arm Decline Chest Press",
      "dumbbell-one-arm-decline-chest-press.jpg",
    ],
  ]) {
    await page
      .getByRole("button", { name: `View ${name}`, exact: true })
      .click();
    const illustration = page.locator(".movement-photos img");
    await expect(illustration).toHaveCount(1);
    await expect(illustration).toHaveAttribute("src", `./exercises/${image}`);
    await expect
      .poll(() =>
        illustration.evaluate((img: HTMLImageElement) => img.naturalWidth),
      )
      .toBeGreaterThan(0);
    await page.getByRole("button", { name: "Close dialog" }).click();
  }
  await page
    .getByRole("button", {
      name: "View Dumbbell One-Arm Decline Chest Press",
      exact: true,
    })
    .click();
  await page.getByRole("button", { name: "Add to a workout" }).click();
  await enterPastWorkout(page);
  await page.getByLabel("Session name").fill("Chest practice");
  await page.getByLabel("Sets", { exact: true }).fill("2");
  await page.getByLabel("Reps", { exact: true }).fill("10");
  await page.getByRole("button", { name: "Save workout" }).click();
  await page.reload();
  await page
    .locator(".workout-row")
    .filter({ hasText: "Chest practice" })
    .click();
  await expect(
    page.getByRole("dialog").locator(".detail-exercise"),
  ).toContainText("Dumbbell One-Arm Decline Chest Press");
});

test("triceps illustrations include existing exercises and can be logged", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Exercise library", exact: true })
    .click();
  await page
    .getByRole("group", { name: "Muscle group" })
    .getByRole("button", { name: "Triceps", exact: true })
    .click();
  for (const [name, image] of [
    ["Triceps Pushdown", "cable-pushdown.webp"],
    [
      "Dumbbell Overhead Triceps Extension",
      "dumbbell-standing-triceps-extension.webp",
    ],
    [
      "EZ-Bar Seated Triceps Extension",
      "ez-barbell-seated-triceps-extension.jpg",
    ],
  ]) {
    await page
      .getByRole("button", { name: `View ${name}`, exact: true })
      .click();
    const illustration = page.locator(".movement-photos img");
    await expect(illustration).toHaveCount(1);
    await expect(illustration).toHaveAttribute("src", `./exercises/${image}`);
    await expect
      .poll(() =>
        illustration.evaluate((img: HTMLImageElement) => img.naturalWidth),
      )
      .toBeGreaterThan(0);
    await page.getByRole("button", { name: "Close dialog" }).click();
  }
  await page
    .getByRole("button", { name: "View Barbell Bench Press", exact: true })
    .click();
  await page.getByRole("button", { name: "Add to a workout" }).click();
  await enterPastWorkout(page);
  await page.getByLabel("Session name").fill("Triceps practice");
  await page.getByLabel("Sets", { exact: true }).fill("2");
  await page.getByLabel("Reps", { exact: true }).fill("10");
  await page.getByRole("button", { name: "Save workout" }).click();
  await page.reload();
  await page
    .locator(".workout-row")
    .filter({ hasText: "Triceps practice" })
    .click();
  await expect(
    page.getByRole("dialog").locator(".detail-exercise"),
  ).toContainText("Barbell Bench Press");
});

test("back and biceps images appear in the right groups and can be logged", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Exercise library", exact: true })
    .click();
  const groups = page.getByRole("group", { name: "Muscle group" });
  await groups.getByRole("button", { name: "Back", exact: true }).click();
  await page
    .getByRole("button", {
      name: "View Barbell Bent-Arm Pullover",
      exact: true,
    })
    .click();
  await expect(page.locator(".movement-photos img")).toHaveAttribute(
    "src",
    /barbell-bent-arm-pullover\.jpg$/,
  );
  await page.getByRole("button", { name: "Close dialog" }).click();
  await groups.getByRole("button", { name: "Biceps", exact: true }).click();
  await page
    .getByRole("button", { name: "View Dumbbell Biceps Curl", exact: true })
    .click();
  await expect(page.locator(".movement-photos img")).toHaveCount(1);
  await expect(page.locator(".movement-photos img")).toHaveAttribute(
    "src",
    /dumbbell-biceps-curl\.webp$/,
  );
  await page.getByRole("button", { name: "Close dialog" }).click();
  await page
    .getByRole("button", {
      name: "View Cable Incline Biceps Curl",
      exact: true,
    })
    .click();
  await expect(page.locator(".movement-photos img")).toHaveAttribute(
    "src",
    /cable-incline-biceps-curl\.jpg$/,
  );
  await page.getByRole("button", { name: "Add to a workout" }).click();
  await enterPastWorkout(page);
  await page.getByLabel("Session name").fill("Biceps practice");
  await page.getByLabel("Sets", { exact: true }).fill("2");
  await page.getByLabel("Reps", { exact: true }).fill("10");
  await page.getByRole("button", { name: "Save workout" }).click();
  await page.reload();
  await page
    .locator(".workout-row")
    .filter({ hasText: "Biceps practice" })
    .click();
  await expect(
    page.getByRole("dialog").locator(".detail-exercise"),
  ).toContainText("Cable Incline Biceps Curl");
});

test("new shoulder exercises and updated references can be viewed and logged", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Exercise library", exact: true })
    .click();
  await page
    .getByRole("group", { name: "Muscle group" })
    .getByRole("button", { name: "Shoulders" })
    .click();
  await page
    .getByRole("button", { name: "View Cable Lateral Raise", exact: true })
    .click();
  await expect(page.locator(".movement-photos img")).toHaveAttribute(
    "src",
    /cable-lateral-raise\.webp$/,
  );
  await page.getByRole("button", { name: "Add to a workout" }).click();
  await enterPastWorkout(page);
  await page.getByLabel("Session name").fill("Cable practice");
  await page.getByLabel("Minutes", { exact: true }).fill("5");
  await page.getByRole("button", { name: "Save workout" }).click();
  await page.reload();
  await page
    .locator(".workout-row")
    .filter({ hasText: "Cable practice" })
    .click();
  await expect(
    page.getByRole("dialog").locator(".detail-exercise"),
  ).toContainText("Cable Lateral Raise");
  await page.getByRole("button", { name: "Close dialog" }).click();
  await page
    .getByRole("button", { name: "Exercise library", exact: true })
    .click();
  await page.getByLabel("Search exercises").fill("seated cable row");
  await page.getByRole("button", { name: "View Seated Cable Row" }).click();
  await expect(page.locator(".movement-photos img")).toHaveCount(1);
  await expect(page.locator(".movement-photos img")).toHaveAttribute(
    "src",
    /cable-seated-row\.webp$/,
  );
  await page.getByRole("button", { name: "Close dialog" }).click();
  await page.getByLabel("Search exercises").fill("forearm plank");
  await page.getByRole("button", { name: "View Forearm Plank" }).click();
  await expect(page.locator(".movement-photos img")).toHaveAttribute(
    "src",
    /front-plank\.webp$/,
  );
});

test("shoulder illustrations appear in the library and can be logged", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Exercise library", exact: true })
    .click();
  await page
    .getByRole("group", { name: "Muscle group" })
    .getByRole("button", { name: "Shoulders" })
    .click();
  for (const name of [
    "Dumbbell Front Raise",
    "Dumbbell Incline Y Raise",
    "Dumbbell Reverse Fly",
    "Dumbbell Rear Delt Raise",
    "Dumbbell Rear Delt Fly",
    "Dumbbell Shrug",
    "Dumbbell Upright Row",
    "Dumbbell Arnold Press",
  ]) {
    await expect(
      page.getByRole("button", { name: `View ${name}`, exact: true }),
    ).toBeVisible();
  }
  await page
    .getByRole("button", { name: "View Dumbbell Lateral Raise" })
    .click();
  await expect(page.locator(".movement-photos img")).toHaveCount(1);
  await expect(page.locator(".movement-photos img")).toHaveAttribute(
    "src",
    /dumbbell-lateral-raise\.webp$/,
  );
  await page.getByRole("button", { name: "Add to a workout" }).click();
  await enterPastWorkout(page);
  await expect(page.locator(".entry-name")).toContainText(
    "Dumbbell Lateral Raise",
  );
});

test("step-only walks can be saved, edited and backed up without fabricated minutes", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Log workout", exact: true }).click();
  await enterPastWorkout(page);
  await page.getByLabel("Session name").fill("Step-count session");
  await page.getByLabel("Choose an exercise").selectOption("walking");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await page.getByLabel("Steps", { exact: true }).fill("1000");
  await page.getByRole("button", { name: "Save workout" }).click();
  await page.reload();
  await page
    .locator(".workout-row")
    .filter({ hasText: "Step-count session" })
    .click();
  await expect(
    page.getByRole("dialog").locator(".detail-exercise-value"),
  ).toContainText("1,000 steps");
  await expect(page.locator(".detail-time-grid")).toContainText("60 min");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Edit session" })
    .click();
  await expect(page.getByLabel("Steps", { exact: true })).toHaveValue("1000");
  await page.getByLabel("Session name").fill("Updated step-count session");
  await page.getByRole("button", { name: "Save workout" }).click();
  await page.getByRole("button", { name: "Settings & backups" }).click();
  const downloadEvent = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Export journal", exact: true })
    .click();
  const download = await downloadEvent;
  const backup = JSON.parse(await readFile((await download.path())!, "utf8"));
  const walk = backup.workouts.find(
    (workout: { title: string }) =>
      workout.title === "Updated step-count session",
  );
  expect(walk.entries[0].steps).toBe(1000);
  expect(walk.entries[0].minutes).toBe(0);
});

test("all views fit desktop, tablet and phone, with daily guidance on mobile", async ({
  page,
}) => {
  await page.goto("/");
  for (const width of [1440, 768, 390, 360]) {
    await page.setViewportSize({ width, height: 900 });
    for (const name of [
      "Overview",
      "Suggestions",
      "Workout log",
      "Exercise library",
      "Health journal",
      "Your coach",
      "Progress",
    ]) {
      await page
        .getByRole("navigation")
        .getByRole("button", { name: new RegExp(`^${name}`) })
        .click();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${name} fits ${width}px`,
      ).toBe(true);
      if (name === "Suggestions")
        await expect(page.locator(".plan-card")).toBeVisible();
    }
    await page.getByRole("button", { name: "Open workspace settings" }).click();
    await expect(
      page.getByRole("heading", { name: "Your space. Your data." }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `Settings fits ${width}px`,
    ).toBe(true);
  }
});

test("private coaching setup, actual-workout feedback, edits and backups persist without fabricating records", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(2026, 11, 7, 10));
  await page.addInitScript((key) => {
    if (!localStorage.getItem(key))
      localStorage.setItem(
        key,
        JSON.stringify({ version: 1, workouts: [], health: [] }),
      );
  }, storageKey);
  await page.goto("/");
  await page.getByRole("button", { name: "Suggestions", exact: true }).click();
  await page.getByRole("button", { name: "Build my personal program" }).click();
  for (const day of ["Tuesday", "Thursday", "Saturday"])
    await page.getByLabel(day, { exact: true }).check();
  await page.getByLabel("Session budget (minutes)").fill("45");
  await page.getByLabel("Show diabetes-specific safety reminders").check();
  await page.getByRole("button", { name: "Save coaching profile" }).click();
  await expect(page.locator(".coach-assessment")).toContainText("Foundation");
  await expect(page.locator(".coach-assessment")).toContainText(
    "6 preferred days · 3 planned strength days",
  );
  await expect(page.locator(".coach-safety")).toContainText(
    "never adjusts food, medication, or workouts using glucose readings",
  );
  await expect(
    page.getByRole("button", { name: "Move to Beginner" }),
  ).toBeDisabled();
  await expect(page.locator(".coach-stages article")).toHaveCount(5);
  await expect(page.locator(".coach-session").first()).toContainText(
    "2 × 10–12 reps",
  );
  await expect(page.locator(".coach-session").first()).toContainText(
    "90–120 sec rest",
  );
  await page.getByRole("button", { name: "Overview", exact: true }).click();
  await page.getByRole("button", { name: "Previous week" }).click();
  await page.getByRole("button", { name: "Suggestions", exact: true }).click();
  const suggestions = page.getByRole("region", {
    name: /exercise suggestions/,
  });
  await expect(suggestions).toContainText("Full body A");
  await expect(suggestions).toContainText("45-Degree Wide-Stance Leg Press");
  await expect(suggestions.locator(".coach-movement")).toHaveCount(3);
  await expect(suggestions).toContainText("Full body A");
  await suggestions.locator(".coach-movement").first().click();
  await expect(page.getByRole("dialog")).toHaveAccessibleName(
    /45-Degree Wide-Stance Leg Press/,
  );
  await expect(page.locator(".movement-photos img")).toHaveCount(
    exercises.find(
      (exercise) => exercise.id === "sled-45-degrees-wide-stance-leg-press",
    )!.combinedImage
      ? 1
      : 2,
  );
  await page.getByRole("button", { name: "Close dialog" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Suggestions", exact: true }).click();
  await expect(suggestions).toContainText("45-minute session budget");
  await page.getByRole("button", { name: "Overview", exact: true }).click();
  await page.getByRole("button", { name: "Log workout", exact: true }).click();
  await enterPastWorkout(page);
  await page.getByLabel("Session name").fill("Coached practice");
  await page
    .getByLabel("Choose an exercise")
    .selectOption("sled-45-degrees-wide-stance-leg-press");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await page.getByLabel("Sets", { exact: true }).fill("2");
  await page.getByLabel("Reps", { exact: true }).fill("10");
  await page
    .getByLabel("Add coaching feedback (optional)", { exact: true })
    .check();
  await page.getByLabel("Session effort (1–10)").selectOption("6");
  await page.getByLabel("Technique confidence").selectOption("learning");
  await page.getByLabel("Recovery check").selectOption("ready");
  await page.getByRole("button", { name: "Save workout" }).click();
  await page.getByRole("button", { name: "Suggestions", exact: true }).click();
  await expect(suggestions).toContainText("No additional workout needed today");
  await expect(suggestions).toHaveAccessibleName(
    "Tomorrow’s exercise suggestions",
  );
  await expect(suggestions.locator(".plan-status")).toContainText(
    "Tomorrow · Tue, Dec 8",
  );
  await expect(suggestions.locator(".coach-next-strength")).toContainText(
    "NEXT STRENGTH",
  );
  await expect(suggestions.locator(".coach-next-strength")).toContainText(
    "Lat Pulldown",
  );
  await page.getByRole("button", { name: "Your coach", exact: true }).click();
  await expect(page.locator(".coach-readiness")).toContainText(
    "0 / 6 reviewed strength days",
  );
  await page.getByRole("button", { name: /^Workout log/ }).click();
  await page.getByRole("button", { name: /Coached practice/ }).click();
  await expect(page.getByRole("dialog")).toContainText(
    "Technique: still learning",
  );
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Edit session" })
    .click();
  await expect(page.getByLabel("Session effort (1–10)")).toHaveValue("6");
  await page.getByLabel("Technique confidence").selectOption("confident");
  await page.getByRole("button", { name: "Save workout" }).click();
  await page.getByRole("button", { name: "Your coach", exact: true }).click();
  await expect(page.locator(".coach-readiness")).toContainText(
    "1 / 6 reviewed strength days",
  );
  await page.getByRole("button", { name: "Edit profile", exact: true }).click();
  await page.getByLabel("Session budget (minutes)").fill("50");
  await page.getByRole("button", { name: "Save coaching profile" }).click();
  await page.getByRole("button", { name: "Settings & backups" }).click();
  const downloadEvent = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Export journal", exact: true })
    .click();
  const download = await downloadEvent;
  const backup = JSON.parse(await readFile((await download.path())!, "utf8"));
  expect(backup.coach.sessionMinutes).toBe(50);
  expect(backup.coach.diabetes).toBe(true);
  expect(backup.workouts).toHaveLength(1);
  expect(backup.workouts[0].coachingStage).toBe("foundation");
  expect(backup.workouts[0].feedback).toEqual({
    effort: 6,
    technique: "confident",
    recovery: "ready",
  });
  for (const data of [initialData(), backup]) {
    await page.getByLabel("Import journal JSON backup").setInputFiles({
      name: "backup.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(data)),
    });
    await page.getByRole("button", { name: "Replace & restore" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
  await page.reload();
  await page.getByRole("button", { name: "Your coach", exact: true }).click();
  await expect(page.locator(".coach-assessment")).toContainText("up to 50 min");
  await expect(page.locator(".coach-readiness")).toContainText(
    "1 / 6 reviewed strength days",
  );
});

test("stage advancement requires both readiness evidence and explicit trainer-review confirmation", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(2026, 11, 21, 10));
  const data = initialData();
  data.coach = sampleCoachProfile();
  data.workouts = ["07", "09", "11", "14", "16", "18"].map((day) => ({
    id: `reviewed-${day}`,
    date: `2026-12-${day}`,
    title: "Reviewed strength practice",
    start: "08:00",
    end: "09:00",
    notes: "",
    coachingStage: "foundation",
    feedback: { effort: 7, technique: "confident", recovery: "ready" },
    entries: [
      { exerciseId: "chest-press", minutes: 0, sets: 2, reps: 12, weight: 5 },
    ],
  }));
  await page.addInitScript(
    ({ key, data }) => {
      if (!localStorage.getItem(key))
        localStorage.setItem(key, JSON.stringify(data));
    },
    { key: storageKey, data },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Your coach", exact: true }).click();
  await expect(page.locator(".coach-readiness")).toContainText(
    "6 / 6 reviewed strength days · 2 / 2 weeks",
  );
  const advance = page.getByRole("button", {
    name: "Move to Beginner",
    exact: true,
  });
  await expect(advance).toBeDisabled();
  await page
    .getByLabel(/I have reviewed my technique and next-stage readiness/)
    .check();
  await expect(advance).toBeEnabled();
  await advance.click();
  await expect(page.locator(".coach-assessment h2")).toHaveText(
    "Beginner · Build the base",
  );
  await expect(page.locator(".coach-readiness")).toContainText(
    "0 / 12 reviewed strength days",
  );
  await expect(
    page.getByRole("button", { name: "Move to Intermediate" }),
  ).toBeDisabled();
  await page.reload();
  await page.getByRole("button", { name: "Your coach", exact: true }).click();
  await expect(page.locator(".coach-assessment h2")).toHaveText(
    "Beginner · Build the base",
  );
  await page.getByRole("button", { name: /^Workout log/ }).click();
  await expect(page.locator(".workout-row")).toHaveCount(6);
});

test("personalized plans, roadmap and profile editor fit desktop and narrow phones", async ({
  page,
}) => {
  const data = initialData();
  data.coach = sampleCoachProfile();
  await page.clock.setFixedTime(new Date(2026, 11, 8, 10));
  await page.addInitScript(
    ({ key, data }) => localStorage.setItem(key, JSON.stringify(data)),
    { key: storageKey, data },
  );
  await page.goto("/");
  for (const width of [1440, 768, 390, 360]) {
    await page.setViewportSize({ width, height: 900 });
    for (const view of ["Overview", "Your coach"]) {
      await page
        .getByRole("navigation")
        .getByRole("button", { name: view, exact: true })
        .click();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${view} fits ${width}px`,
      ).toBe(true);
    }
    await page
      .getByRole("button", { name: "Edit profile", exact: true })
      .click();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `Profile editor fits ${width}px`,
    ).toBe(true);
    await page.getByRole("button", { name: "Cancel", exact: true }).click();
  }
});

test("exercise suggestions switch from today to tomorrow after logging, independently of the selected week", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(2026, 11, 8, 10));
  await page.addInitScript(
    (key) =>
      localStorage.setItem(
        key,
        JSON.stringify({ version: 1, workouts: [], health: [] }),
      ),
    storageKey,
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Suggestions", exact: true }).click();
  const suggestions = page.getByRole("region", {
    name: /exercise suggestions/,
  });
  await expect(suggestions).toHaveAccessibleName(
    "Today’s exercise suggestions",
  );
  await expect(suggestions).toBeVisible();
  await expect(suggestions).toContainText("Optional beginner-friendly ideas");
  await expect(suggestions.locator(".plan-movement")).toHaveCount(3);
  await page.getByRole("button", { name: "Overview", exact: true }).click();
  await page.getByRole("button", { name: "Log workout", exact: true }).click();
  await enterPastWorkout(page);
  await page.getByLabel("Choose an exercise").selectOption("cycle");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await page.getByLabel("Minutes", { exact: true }).fill("5");
  await page.getByRole("button", { name: "Save workout" }).click();
  await page.getByRole("button", { name: "Suggestions", exact: true }).click();
  await expect(suggestions).toContainText("No additional workout needed today");
  await expect(suggestions).toHaveAccessibleName(
    "Tomorrow’s exercise suggestions",
  );
  await expect(suggestions.locator(".plan-list-label")).toContainText(
    "TOMORROW · Wed, Dec 9",
  );
  await expect(suggestions.locator(".plan-movement")).toHaveCount(3);
  await page.getByRole("button", { name: "Overview", exact: true }).click();
  await page.getByRole("button", { name: "Previous week" }).click();
  await page.getByRole("button", { name: "Suggestions", exact: true }).click();
  await expect(suggestions).toContainText("No additional workout needed today");
  await suggestions.getByRole("button", { name: /Stationary Cycle/ }).click();
  await expect(page.getByRole("dialog")).toHaveAccessibleName(
    "Stationary Cycle",
  );
  await expect(page.locator(".movement-photos img")).toHaveCount(
    exercises.find((exercise) => exercise.id === "cycle")!.combinedImage
      ? 1
      : 2,
  );
  await page.getByRole("button", { name: "Close dialog" }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(suggestions).toBeVisible();
  await expect(
    suggestions.getByRole("button", { name: /Outdoor Walking/ }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("workout views show logs rather than active-time estimates, including untimed strength sessions", async ({
  page,
}) => {
  const data = initialData();
  data.workouts = [
    {
      id: "strength-only",
      date: localDate(),
      title: "Strength-only session",
      start: "08:15",
      end: "09:30",
      notes: "",
      entries: [
        { exerciseId: "chest-press", minutes: 0, sets: 3, reps: 15, weight: 5 },
      ],
    },
  ];
  await page.addInitScript(
    ({ key, data }) => localStorage.setItem(key, JSON.stringify(data)),
    { key: storageKey, data },
  );
  await page.goto("/");
  await expect(page.locator(".stats-grid .stat-card")).toHaveCount(3);
  const day = page.getByRole("button", { name: /: 1 workout log · Chest$/ });
  await expect(day).toBeVisible();
  await day.click();
  await expect(day).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Close dialog" }).click();
  const removedMetrics =
    /active time|active minutes|active movement|logged exercise time/i;
  await expect(page.getByText(removedMetrics)).toHaveCount(0);
  await page.getByRole("button", { name: /^Workout log/ }).click();
  await expect(page.getByText(removedMetrics)).toHaveCount(0);
  await page.getByRole("button", { name: /Strength-only session/ }).click();
  await expect(page.locator(".detail-time-grid")).toContainText("75 min");
  await expect(
    page.getByRole("dialog").locator(".detail-exercise-value"),
  ).toHaveText("3 × 15 reps · 5 kg");
  await expect(page.getByText(removedMetrics)).toHaveCount(0);
  await page.getByRole("button", { name: "Close dialog" }).click();
  await page.getByRole("button", { name: "Progress", exact: true }).click();
  await expect(page.locator(".stats-grid .stat-card")).toHaveCount(3);
  await expect(page.getByText(removedMetrics)).toHaveCount(0);
});

test("invalid backups do not overwrite records and storage failures are explicit", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Settings & backups" }).click();
  await page.getByLabel("Import journal JSON backup").setInputFiles({
    name: "invalid.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"version":1,"workouts":[{}],"health":[]}'),
  });
  await expect(page.getByRole("alert")).toContainText(
    "not a valid Form journal",
  );
  expect(
    await page.evaluate((key) => localStorage.getItem(key), storageKey),
  ).toBeNull();
  await page.getByRole("button", { name: "Dismiss error" }).click();
  await page.getByRole("button", { name: "Overview", exact: true }).click();
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("Test storage limit", "QuotaExceededError");
    };
  });
  await page.getByRole("button", { name: "Log body weight" }).click();
  await page
    .getByRole("spinbutton", { name: "Weight in kilograms" })
    .fill("72.4");
  await page.getByRole("button", { name: "Save reading" }).click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "could not be saved",
  );
  await expect(
    page.getByRole("spinbutton", { name: "Weight in kilograms" }),
  ).toHaveValue("72.4");
});

test("unreadable saved data is protected until an explicit restore", async ({
  page,
}) => {
  await page.addInitScript(
    (key) => localStorage.setItem(key, "corrupt data"),
    storageKey,
  );
  await page.goto("/");
  await expect(page.getByRole("alert")).toContainText(
    "Saving is disabled to protect it",
  );
  await page.getByRole("button", { name: "Log body weight" }).click();
  await page
    .getByRole("spinbutton", { name: "Weight in kilograms" })
    .fill("72.4");
  await page.getByRole("button", { name: "Save reading" }).click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "could not be saved",
  );
  expect(
    await page.evaluate((key) => localStorage.getItem(key), storageKey),
  ).toBe("corrupt data");
});

test("google sheets sync pushes local logs, pulls updates, and auto-syncs new workouts", async ({
  page,
}) => {
  const sheetUrl = "https://script.google.com/macros/s/test-sheet-id/exec";
  let remoteData: Record<string, unknown> | null = null;
  let postCount = 0;

  await page.route(`${sheetUrl}*`, async (route) => {
    const req = route.request();
    if (req.method() === "GET") {
      if (new URL(req.url()).searchParams.get("key") !== "1234") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ ok: false, error: "Invalid sync key." }),
        });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          ok: true,
          empty: !remoteData,
          data: remoteData,
          fetchedAt: "2026-12-16T10:00:00.000Z",
        }),
      });
      return;
    }
    const body = JSON.parse(req.postData() || "{}") as {
      key?: string;
      data?: Record<string, unknown>;
    };
    if (body.key !== "1234") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ ok: false, error: "Invalid sync key." }),
      });
      return;
    }
    postCount += 1;
    remoteData = body.data ?? null;
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        ok: true,
        savedAt: "2026-12-16T10:01:00.000Z",
      }),
    });
  });

  await page.goto("/");
  await page.getByRole("button", { name: "Settings & backups" }).click();
  await page.getByLabel("Apps Script Web App URL").fill(sheetUrl);
  await page.getByLabel(/Sync key/).fill("1234");
  await page.getByRole("button", { name: "Push local → Sheet" }).click();
  await expect(page.getByText("Sheet synced")).toBeVisible();
  expect(postCount).toBe(1);

  await page.getByRole("button", { name: "Overview", exact: true }).click();
  await page.getByRole("button", { name: "Log workout", exact: true }).click();
  await enterPastWorkout(page);
  await page.getByLabel("Session name").fill("Synced session");
  await page.getByLabel("Choose an exercise").selectOption("cycle");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await page.getByLabel("Minutes", { exact: true }).fill("10");
  await page.getByRole("button", { name: "Save workout" }).click();
  await expect.poll(() => postCount).toBe(2);
  await expect
    .poll(() =>
      page.evaluate(() =>
        localStorage.getItem("form-journal-sheet-pending-v1"),
      ),
    )
    .toBeNull();

  // Simulate opening in a fresh browser with no localStorage workouts
  await page.evaluate((key) => localStorage.removeItem(key), storageKey);
  await page.reload();
  await page.getByRole("button", { name: /^Workout log/ }).click();
  await expect(
    page.getByRole("button", { name: /Synced session/ }),
  ).toBeVisible();
});

test("body weight chart compares previous and current check-ins with dates and change", async ({
  page,
}) => {
  const data = initialData();
  data.health = [
    {
      id: "w1",
      date: "2026-12-08",
      time: "08:00",
      kind: "weight",
      value: 72.4,
      context: "",
      notes: "",
    },
    {
      id: "w2",
      date: "2026-12-16",
      time: "08:00",
      kind: "weight",
      value: 71.6,
      context: "",
      notes: "",
    },
  ];
  await page.addInitScript(
    ({ key, data }) => localStorage.setItem(key, JSON.stringify(data)),
    { key: storageKey, data },
  );
  await page.goto("/");
  await page
    .getByRole("button", { name: "Health journal", exact: true })
    .click();
  const weightChart = page.locator(".health-trend").first();
  await expect(weightChart.locator(".trend-compare")).toContainText("72.4 kg");
  await expect(weightChart.locator(".trend-compare")).toContainText("Dec 8");
  await expect(weightChart.locator(".trend-compare")).toContainText("71.6 kg");
  await expect(weightChart.locator(".trend-compare")).toContainText("Dec 16");
  await expect(weightChart.locator(".trend-delta")).toHaveText("-0.8 kg");
  await expect(weightChart.locator(".trend-chart svg")).toContainText("72.4");
  await expect(weightChart.locator(".trend-chart svg")).toContainText("71.6");
});
