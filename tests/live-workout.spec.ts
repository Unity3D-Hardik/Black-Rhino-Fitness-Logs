import { expect, test } from "@playwright/test";
import { initialData, storageKey } from "../src/domain";

test("daily exercises survive reload and only the completed session reaches the mock sheet", async ({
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
  expect(posts).toHaveLength(0);
  await page.clock.fastForward("05:00");
  await page.getByRole("button", { name: "End exercise" }).click();
  await expect(page.locator(".workout-entry")).toContainText("5 min");
  await page.getByRole("button", { name: "Close dialog" }).click();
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
  await page.getByRole("button", { name: "Save daily workout" }).click();
  await expect.poll(() => posts.length).toBe(1);
  const daily = posts[0]!.data.workouts.find(
    (workout) => workout.date === "2026-12-18",
  )!;
  expect(daily.entries).toHaveLength(2);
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
  ).toHaveCount(0);
  expect(
    await page.evaluate(() =>
      localStorage.getItem("form-journal-live-workout-v1"),
    ),
  ).toBeNull();
  await expect(page.getByText("Sheet synced")).toBeVisible();
  await page.getByRole("button", { name: "Log Rowing Machine" }).click();
  await page.getByRole("button", { name: "Start exercise" }).click();
  await page.clock.fastForward("03:00");
  await page.getByRole("button", { name: "End exercise" }).click();
  await page.getByRole("button", { name: "Save daily workout" }).click();
  await expect.poll(() => posts.length).toBe(2);
  const updated = posts[1]!.data.workouts.filter(
    (workout) => workout.date === "2026-12-18",
  );
  expect(updated).toHaveLength(1);
  expect(updated[0]!.entries.map((entry) => entry.exerciseId)).toEqual([
    "cycle",
    "biceps-curl",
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
  await page.getByRole("button", { name: "Save daily workout" }).click();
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
  await page.getByRole("button", { name: "Log workout", exact: true }).click();
  await expect(page.locator(".workout-entry")).toContainText("In progress");
  await page.getByRole("button", { name: "Save daily workout" }).click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "End or remove",
  );
  await page.clock.fastForward("02:00");
  await page.getByRole("button", { name: "End exercise" }).click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "crossed midnight",
  );
  const fits = await page
    .getByRole("dialog")
    .evaluate((dialog) => dialog.scrollWidth <= dialog.clientWidth);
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
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "at least one minute",
  );
  await page.clock.fastForward("00:58");
  await page.getByRole("button", { name: "End exercise" }).click();
  await expect(page.locator(".workout-entry")).toContainText("1 min");
  await page.getByRole("button", { name: "Save daily workout" }).click();
  const journal = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    storageKey,
  );
  expect(journal.workouts.at(-1).entries[0].minutes).toBe(1);
});
