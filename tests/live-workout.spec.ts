import { expect, test } from "@playwright/test";
import { initialData, storageKey } from "../src/domain";

test("exercises appear on the homepage, survive reload, and sync as separate sessions", async ({
  page,
}) => {
  const sheetUrl = "https://sheet.invalid/exec";
  const posts: Array<{ data: ReturnType<typeof initialData> }> = [];
  await page.route("**/*", async (route) => {
    const url = route.request().url();
    if (url.startsWith(sheetUrl)) {
      if (route.request().method() === "POST") {
        posts.push(route.request().postDataJSON());
        await route.fulfill({ json: { ok: true } });
      } else {
        await route.fulfill({ json: { ok: true, data: initialData() } });
      }
    } else if (url.startsWith("http://127.0.0.1:5180/")) {
      await route.continue();
    } else {
      await route.abort();
    }
  });
  await page.addInitScript(
    ({ sheetUrl, storageKey, data }) => {
      localStorage.setItem(
        "form-journal-sheets-v1",
        JSON.stringify({ url: sheetUrl, key: "", autoSync: true }),
      );
      if (!localStorage.getItem(storageKey))
        localStorage.setItem(storageKey, JSON.stringify(data));
    },
    { sheetUrl, storageKey, data: initialData() },
  );
  await page.clock.install({ time: new Date("2026-12-18T08:00:00") });
  await page.goto("/");
  await expect(page.getByText("Sheet synced")).toBeVisible();
  await page
    .getByRole("button", { name: "Exercise library", exact: true })
    .click();
  await page.getByRole("button", { name: "Log Stationary Cycle" }).click();
  await expect(page.getByLabel("Minutes", { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Start exercise" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(posts).toHaveLength(0);
  await page.clock.fastForward("05:00");
  await page.getByRole("button", { name: "End exercise" }).click();
  await expect(page.locator(".workout-entry")).toContainText("5 min");
  await page
    .getByRole("button", { name: "Exercise library", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Log Stationary Cycle" }),
  ).toHaveCount(0);
  await page.reload();
  await page
    .getByRole("button", { name: "Exercise library", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Log Stationary Cycle" }),
  ).toHaveCount(0);
  await page
    .getByRole("button", { name: "Log Dumbbell Biceps Curl", exact: true })
    .click();
  await expect(page.getByLabel("Minutes", { exact: true })).toHaveCount(0);
  await page.getByLabel("Sets", { exact: true }).fill("3");
  await page.getByLabel("Reps", { exact: true }).fill("12");
  await page.getByLabel("Weight (kg)").fill("7.5");
  await page.getByRole("button", { name: "Start exercise" }).click();
  await page.clock.fastForward("02:00");
  await page.getByRole("button", { name: "End exercise" }).click();
  expect(posts).toHaveLength(0);
  await page.clock.fastForward("03:00");
  await page.getByRole("button", { name: "Finish session" }).click();
  await expect.poll(() => posts.length).toBe(1);
  const daily = posts[0]!.data.workouts.find(
    (workout) => workout.date === "2026-12-18",
  )!;
  expect(daily.entries).toHaveLength(2);
  expect(daily).toMatchObject({ start: "08:00", end: "08:10" });
  expect(daily.entries[0]).toMatchObject({
    exerciseId: "cycle",
    minutes: 5,
    start: "08:00",
    end: "08:05",
  });
  expect(daily.entries[1]).toMatchObject({
    exerciseId: "biceps-curl",
    minutes: 0,
    sets: 3,
    reps: 12,
    weight: 7.5,
    start: "08:05",
    end: "08:07",
  });
  await expect(
    page.getByRole("button", { name: "Log Dumbbell Biceps Curl" }),
  ).toHaveCount(1);
  expect(
    await page.evaluate(() =>
      localStorage.getItem("form-journal-live-workout-v1"),
    ),
  ).toBeNull();
  await expect(page.getByText("Sheet synced")).toBeVisible();
  await page
    .getByRole("button", { name: "Exercise library", exact: true })
    .click();
  await page.getByRole("button", { name: "Log Rowing Machine" }).click();
  await page.getByRole("button", { name: "Start exercise" }).click();
  await page.clock.fastForward("03:00");
  await page.getByRole("button", { name: "End exercise" }).click();
  await page.getByRole("button", { name: "Finish session" }).click();
  await expect.poll(() => posts.length).toBe(2);
  const updated = posts[1]!.data.workouts.filter(
    (workout) => workout.date === "2026-12-18",
  );
  expect(updated).toHaveLength(2);
  expect(updated[0]!.entries.map((entry) => entry.exerciseId)).toEqual([
    "cycle",
    "biceps-curl",
  ]);
  expect(updated[0]).toMatchObject({
    id: daily.id,
    title: "Biceps",
    start: "08:00",
    end: "08:10",
  });
  expect(updated[1]).toMatchObject({
    title: "Cardio",
    start: "08:10",
    end: "08:13",
  });
  expect(updated[1]!.entries.map((entry) => entry.exerciseId)).toEqual([
    "rowing",
  ]);
});

test("a failed sheet save remains local and is retried rather than overwritten on reload", async ({
  page,
}) => {
  const sheetUrl = "https://sheet.invalid/exec";
  let fail = true;
  let posts = 0;
  let gets = 0;
  await page.route("**/*", async (route) => {
    if (route.request().url().startsWith(sheetUrl)) {
      if (route.request().method() === "POST") {
        posts++;
        if (fail) await route.fulfill({ status: 500, body: "error" });
        else await route.fulfill({ json: { ok: true } });
      } else {
        gets++;
        await route.fulfill({ json: { ok: true, data: initialData() } });
      }
    } else if (route.request().url().startsWith("http://127.0.0.1:5180/"))
      await route.continue();
    else await route.abort();
  });
  await page.addInitScript(
    ({ sheetUrl }) => {
      localStorage.setItem(
        "form-journal-sheets-v1",
        JSON.stringify({ url: sheetUrl, key: "", autoSync: true }),
      );
    },
    { sheetUrl },
  );
  await page.clock.install({ time: new Date("2026-12-18T08:00:00") });
  await page.goto("/");
  await expect(page.getByText("Sheet synced")).toBeVisible();
  await page.getByRole("button", { name: "Log workout", exact: true }).click();
  await page.getByRole("button", { name: "Start exercise" }).click();
  await page.clock.fastForward("02:00");
  await page.getByRole("button", { name: "End exercise" }).click();
  await page.getByRole("button", { name: "Finish session" }).click();
  await expect(page.getByRole("alert")).toContainText("sync failed");
  fail = false;
  await page.reload();
  await expect.poll(() => posts).toBe(2);
  expect(gets).toBe(1);
  const journal = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    storageKey,
  );
  expect(journal.workouts).toHaveLength(2);
  await expect
    .poll(() =>
      page.evaluate(() =>
        localStorage.getItem("form-journal-sheet-pending-v1"),
      ),
    )
    .toBeNull();
});

test("an unfinished exercise survives reload and cannot silently cross midnight", async ({
  page,
}) => {
  await page.route("**/*", async (route) => {
    if (route.request().url().startsWith("http://127.0.0.1:5180/"))
      await route.continue();
    else await route.abort();
  });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.clock.install({ time: new Date("2026-12-18T23:59:00") });
  await page.goto("/");
  await page.getByRole("button", { name: "Log workout", exact: true }).click();
  await page.getByRole("button", { name: "Start exercise" }).click();
  await page.reload();
  await expect(page.locator(".workout-entry")).toContainText("In progress");
  await page.getByRole("button", { name: "Finish session" }).click();
  await expect(
    page.locator(".current-session").getByRole("alert"),
  ).toContainText("End or remove");
  await page.clock.fastForward("02:00");
  await page.getByRole("button", { name: "End exercise" }).click();
  await expect(
    page.locator(".current-session").getByRole("alert"),
  ).toContainText("crossed midnight");
  const fits = await page
    .locator(".current-session")
    .evaluate((panel) => panel.scrollWidth <= panel.clientWidth);
  expect(fits).toBe(true);
});

test("timed exercises use elapsed time rather than clock-minute boundaries", async ({
  page,
}) => {
  await page.route("**/*", async (route) => {
    if (route.request().url().startsWith("http://127.0.0.1:5180/"))
      await route.continue();
    else await route.abort();
  });
  await page.clock.install({ time: new Date("2026-12-18T08:00:59") });
  await page.goto("/");
  await page.getByRole("button", { name: "Log workout", exact: true }).click();
  await page.getByRole("button", { name: "Start exercise" }).click();
  await page.clock.fastForward("00:02");
  await page.getByRole("button", { name: "End exercise" }).click();
  await expect(
    page.locator(".current-session").getByRole("alert"),
  ).toContainText("at least one minute");
  await page.clock.fastForward("00:58");
  await page.getByRole("button", { name: "End exercise" }).click();
  await expect(page.locator(".workout-entry")).toContainText("1 min");
  await page.getByRole("button", { name: "Finish session" }).click();
  const journal = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    storageKey,
  );
  expect(journal.workouts.at(-1).entries[0].minutes).toBe(1);
});

test("start popup has one action; homepage supports edits, deletion, naming, and day logs", async ({
  page,
}) => {
  await page.route("**/*", async (route) => {
    if (route.request().url().startsWith("http://127.0.0.1:5180/"))
      await route.continue();
    else await route.abort();
  });
  await page.clock.install({ time: new Date("2026-12-19T08:00:00") });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Let’s make progress." }),
  ).toHaveCount(0);
  await page
    .getByRole("button", { name: "Log Chest Press Machine", exact: true })
    .click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("button")).toHaveCount(2);
  await dialog.getByRole("button", { name: "Start exercise" }).click();
  await expect(dialog.getByRole("alert")).toContainText("Enter sets and reps");
  await page.getByLabel("Sets", { exact: true }).fill("3");
  await page.getByLabel("Reps", { exact: true }).fill("10");
  await page.getByLabel("Weight (kg)").fill("15");
  await page.getByRole("button", { name: "Start exercise" }).click();
  await expect(dialog).toHaveCount(0);
  await page
    .getByRole("button", { name: "Edit Chest Press Machine", exact: true })
    .click();
  await expect(
    dialog.locator('input[type="time"], input[type="datetime-local"]'),
  ).toHaveCount(0);
  await page.getByLabel("Weight (kg)").fill("20");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.locator(".current-session")).toContainText("20 kg");
  await page.clock.fastForward("02:00");
  await page.getByRole("button", { name: "End exercise" }).click();
  await page
    .getByRole("button", { name: "Edit Chest Press Machine", exact: true })
    .click();
  await expect(
    dialog.locator('input[type="time"], input[type="datetime-local"]'),
  ).toHaveCount(0);
  await expect(dialog).toContainText("Ended at 08:02");
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.getByRole("button", { name: "Add exercise", exact: true }).click();
  await page.getByLabel("Choose an exercise").selectOption("cycle");
  await page.getByRole("button", { name: "Start exercise" }).click();
  await page
    .getByRole("button", { name: "Delete Stationary Cycle", exact: true })
    .click();
  await expect(page.locator(".workout-entry")).toHaveCount(1);
  await page.getByRole("button", { name: "Add exercise", exact: true }).click();
  await page.getByLabel("Choose an exercise").selectOption("triceps-pushdown");
  await page.getByLabel("Sets", { exact: true }).fill("2");
  await page.getByLabel("Reps", { exact: true }).fill("12");
  await page.getByRole("button", { name: "Start exercise" }).click();
  await page.clock.fastForward("02:00");
  await page.getByRole("button", { name: "End exercise" }).click();
  await page.reload();
  await expect(page.locator(".workout-entry")).toHaveCount(2);
  await page.getByRole("button", { name: "Finish session" }).click();
  await expect(
    page.getByRole("button", { name: /19 DEC Chest \/ Triceps/ }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: /Dec 19, 2026: 1 workout log/ })
    .click();
  await expect(dialog).toContainText("Chest / Triceps");
  await dialog.getByRole("button", { name: /Chest \/ Triceps/ }).click();
  await expect(dialog).toContainText("Chest Press Machine");
  await expect(dialog).toContainText("20 kg");
});

test("same-day sessions loaded from the sheet stay separate and visible on the homepage", async ({
  page,
}) => {
  const data = initialData();
  data.workouts = [
    {
      ...data.workouts[0]!,
      id: "first-chunk",
      date: "2026-12-19",
      title: "Cardio",
      start: "09:37",
      end: "09:42",
      entries: [
        { exerciseId: "cycle", minutes: 5, sets: 0, reps: 0, weight: 0 },
      ],
    },
    {
      ...data.workouts[0]!,
      id: "second-chunk",
      date: "2026-12-19",
      title: "Legs",
      start: "10:32",
      end: "10:45",
      entries: [
        {
          exerciseId: "barbell-squat",
          minutes: 0,
          sets: 3,
          reps: 12,
          weight: 20,
        },
      ],
    },
  ];
  const sheetUrl = "https://sheet.invalid/exec";
  const posts: Array<{ data: ReturnType<typeof initialData> }> = [];
  await page.route("**/*", async (route) => {
    if (route.request().url().startsWith(sheetUrl)) {
      if (route.request().method() === "POST") {
        posts.push(route.request().postDataJSON());
        await route.fulfill({ json: { ok: true } });
      } else await route.fulfill({ json: { ok: true, data } });
    } else if (route.request().url().startsWith("http://127.0.0.1:5180/"))
      await route.continue();
    else await route.abort();
  });
  await page.addInitScript(
    ({ sheetUrl }) => {
      localStorage.setItem(
        "form-journal-sheets-v1",
        JSON.stringify({ url: sheetUrl, key: "", autoSync: true }),
      );
    },
    { sheetUrl },
  );
  await page.clock.install({ time: new Date("2026-12-19T11:00:00") });
  await page.goto("/");
  await expect(page.locator(".completed-session")).toHaveCount(2);
  await expect(page.locator(".completed-session").first()).toContainText(
    "Stationary Cycle",
  );
  await expect(page.locator(".completed-session").last()).toContainText(
    "Barbell Back Squat",
  );
  expect(posts).toHaveLength(0);
  const saved = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    storageKey,
  );
  expect(saved.workouts).toEqual(data.workouts);
  await page.getByRole("button", { name: /^Workout log/ }).click();
  await expect(page.locator(".workout-row")).toHaveCount(2);
});

test("generic historical names migrate without changing custom titles or entries", async ({
  page,
}) => {
  const data = initialData();
  data.workouts.push({
    ...data.workouts[0]!,
    id: "generic",
    date: "2026-12-08",
    title: "My daily workout",
  });
  data.workouts.push({
    ...data.workouts[0]!,
    id: "dated-generic",
    date: "2026-12-11",
    title: "Workout - 11 December",
    entries: ["chest-press", "seated-row", "biceps-curl"].map((exerciseId) => ({
      exerciseId,
      minutes: 0,
      sets: 2,
      reps: 12,
      weight: 5,
    })),
  });
  await page.addInitScript(
    ({ data, storageKey }) => {
      if (!localStorage.getItem(storageKey))
        localStorage.setItem(storageKey, JSON.stringify(data));
    },
    { data, storageKey },
  );
  await page.goto("/");
  await expect
    .poll(() =>
      page.evaluate(
        (key) => JSON.parse(localStorage.getItem(key)!).workouts[1].title,
        storageKey,
      ),
    )
    .toBe("Cardio");
  await expect
    .poll(() =>
      page.evaluate(
        (key) => JSON.parse(localStorage.getItem(key)!).workouts[2].title,
        storageKey,
      ),
    )
    .toBe("Chest / Back / Biceps");
  await page.reload();
  const saved = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    storageKey,
  );
  expect(saved.workouts[0]).toEqual(data.workouts[0]);
  expect(saved.workouts[1].entries).toEqual(data.workouts[1]!.entries);
  expect(saved.workouts[2]).toEqual({
    ...data.workouts[2],
    title: "Chest / Back / Biceps",
  });
});

test("today's completed sessions can be edited and a second session repeats exercises independently", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 659 });
  await page.clock.install({ time: new Date("2026-12-21T08:00:00") });
  await page.goto("/?mode=test");
  await page.getByRole("button", { name: "Log workout", exact: true }).click();
  await page.getByRole("button", { name: "Start exercise" }).click();
  await page.clock.fastForward("02:00");
  await page.getByRole("button", { name: "End exercise" }).click();
  await page.getByRole("button", { name: "Finish session" }).click();
  const completed = page.locator(".completed-session");
  await expect(completed).toHaveCount(1);
  await expect(completed.first()).toContainText("Stationary Cycle");
  await completed
    .first()
    .getByRole("button", { name: /^Edit session/ })
    .click();
  await page.getByLabel("Session name").fill("Morning cardio");
  await page.getByRole("button", { name: "Save workout", exact: true }).click();
  await expect(completed.first()).toContainText("Morning cardio");
  await page.clock.fastForward("04:00:00");
  await page.getByRole("button", { name: "Start another session" }).click();
  await page.getByRole("button", { name: "Start exercise" }).click();
  await expect(completed).toHaveCount(1);
  await expect(page.locator(".workout-entry")).toHaveCount(1);
  await page.clock.fastForward("03:00");
  await page.getByRole("button", { name: "End exercise" }).click();
  await page.getByRole("button", { name: "Finish session" }).click();
  await expect(completed).toHaveCount(2);
  await page.reload();
  await expect(completed).toHaveCount(2);
  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("form-journal-test-v1")!),
  );
  expect(saved.workouts).toHaveLength(2);
  expect(
    new Set(saved.workouts.map((workout: { id: string }) => workout.id)).size,
  ).toBe(2);
  expect(saved.workouts[0]).toMatchObject({
    title: "Morning cardio",
    start: "08:00",
    end: "08:02",
    entries: [{ exerciseId: "cycle", minutes: 2 }],
  });
  expect(saved.workouts[1]).toMatchObject({
    start: "12:02",
    end: "12:05",
    entries: [{ exerciseId: "cycle", minutes: 3 }],
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Open workspace settings" }).click();
  await page.getByLabel("Import journal JSON backup").setInputFiles({
    name: "two-sessions.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(saved)),
  });
  await page.getByRole("button", { name: "Replace & restore" }).click();
  await page.getByRole("button", { name: "Overview", exact: true }).click();
  await expect(completed).toHaveCount(2);
  expect(
    await page.evaluate(() =>
      JSON.parse(localStorage.getItem("form-journal-test-v1")!),
    ),
  ).toEqual(saved);
});

test("deleting the first exercise preserves the session start across reload", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-12-19T08:00:15") });
  await page.goto("/");
  await page.getByRole("button", { name: "Log workout", exact: true }).click();
  await page.getByRole("button", { name: "Start exercise" }).click();
  await page.clock.fastForward("05:00");
  await page.getByRole("button", { name: "End exercise" }).click();
  await page.clock.fastForward("02:00");
  await page.getByRole("button", { name: "Add exercise", exact: true }).click();
  await page.getByLabel("Choose an exercise").selectOption("biceps-curl");
  await page.getByLabel("Sets", { exact: true }).fill("3");
  await page.getByLabel("Reps", { exact: true }).fill("12");
  await page.getByRole("button", { name: "Start exercise" }).click();
  await page
    .getByRole("button", { name: "Delete Stationary Cycle", exact: true })
    .click();
  await page.clock.fastForward("03:00");
  await page.getByRole("button", { name: "End exercise" }).click();
  await page.reload();
  await expect(page.locator(".current-session")).toContainText(
    "Session started at 08:00",
  );
  await page.clock.fastForward("02:00");
  await page.getByRole("button", { name: "Finish session" }).click();
  const journal = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    storageKey,
  );
  const workout = journal.workouts.find(
    (workout: { date: string }) => workout.date === "2026-12-19",
  );
  expect(workout).toMatchObject({ start: "08:00", end: "08:12" });
  expect(workout.entries).toHaveLength(1);
  expect(workout.entries[0]).toMatchObject({ start: "08:07", end: "08:10" });
});

test("older drafts without a session timestamp still finish using their first exercise start", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-12-19T08:10:00") });
  await page.addInitScript(() => {
    localStorage.setItem(
      "form-journal-live-workout-v1",
      JSON.stringify({
        id: "legacy-session",
        date: "2026-12-19",
        entries: [
          {
            id: "legacy-entry",
            exerciseId: "cycle",
            start: new Date("2026-12-19T08:00:00").toISOString(),
            end: new Date("2026-12-19T08:05:00").toISOString(),
            sets: 0,
            reps: 0,
            weight: 0,
          },
        ],
      }),
    );
  });
  await page.goto("/");
  await expect(page.locator(".current-session")).toContainText(
    "Session started at 08:00",
  );
  await page.getByRole("button", { name: "Finish session" }).click();
  const workout = await page.evaluate(
    (key) =>
      JSON.parse(localStorage.getItem(key)!).workouts.find(
        (workout: { id: string }) => workout.id === "legacy-session",
      ),
    storageKey,
  );
  expect(workout).toMatchObject({ start: "08:00", end: "08:10" });
});

test("a draft storage failure keeps the setup open and does not pretend an exercise started", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === "form-journal-live-workout-v1")
        throw new Error("Storage blocked");
      original.call(this, key, value);
    };
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Log workout", exact: true }).click();
  await page.getByRole("button", { name: "Start exercise" }).click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "Storage blocked",
  );
  await page.getByRole("button", { name: "Close dialog" }).click();
  await expect(page.locator(".workout-entry")).toHaveCount(0);
  expect(
    await page.evaluate(() =>
      localStorage.getItem("form-journal-live-workout-v1"),
    ),
  ).toBeNull();
});
