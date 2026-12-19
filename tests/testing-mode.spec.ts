import { expect, test } from "@playwright/test";
import { initialData, storageKey } from "../src/domain";

test("testing mode isolates all writes and blocks sheet APIs, even with a saved connection and URL override", async ({
  page,
}) => {
  const realData = initialData();
  const sheetUrl = "https://sheet.invalid/exec";
  const liveKeys = {
    [storageKey]: JSON.stringify(realData),
    "form-journal-sheets-v1": JSON.stringify({
      url: sheetUrl,
      key: "test-passcode",
      autoSync: true,
    }),
    "form-journal-sheet-pending-v1": "pending-live-sentinel",
    "form-journal-live-workout-v1": JSON.stringify({
      id: "real-draft",
      date: "2026-12-18",
      entries: [
        {
          id: "real-entry",
          exerciseId: "cycle",
          start: new Date("2026-12-18T09:00:00").toISOString(),
          end: new Date("2026-12-18T09:05:00").toISOString(),
          sets: 0,
          reps: 0,
          weight: 0,
        },
      ],
    }),
  };
  await page.addInitScript((keys) => {
    for (const [key, value] of Object.entries(keys))
      if (!localStorage.getItem(key)) localStorage.setItem(key, value);
  }, liveKeys);
  const sheetRequests: string[] = [];
  await page.route("**/*", async (route) => {
    if (route.request().url().startsWith(sheetUrl)) {
      sheetRequests.push(route.request().method());
      await route.fulfill({ json: { ok: true, data: realData } });
    } else if (route.request().url().startsWith("http://127.0.0.1:5180/"))
      await route.continue();
    else await route.abort();
  });
  await page.clock.install({ time: new Date("2026-12-19T08:00:00") });
  await page.goto(`/?mode=test&sheet=${encodeURIComponent(sheetUrl)}`);
  await expect(
    page.getByRole("region", { name: "Testing mode", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("No workouts logged this week")).toBeVisible();
  await expect(page.locator(".workout-entry")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Log Chest Press Machine", exact: true })
    .click();
  await page.getByLabel("Sets", { exact: true }).fill("3");
  await page.getByLabel("Reps", { exact: true }).fill("10");
  await page.getByRole("button", { name: "Start exercise" }).click();
  await page.clock.fastForward("02:00");
  await page.getByRole("button", { name: "End exercise" }).click();
  await page.getByRole("button", { name: "Finish session" }).click();
  await page.getByRole("button", { name: "Log body weight" }).click();
  await page.getByLabel("Weight in kilograms").fill("70");
  await page.getByRole("button", { name: "Save reading" }).click();
  await page.reload();
  await expect(
    page.getByRole("button", { name: /19 DEC Chest 1 exercises/ }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Settings & backups", exact: true })
    .click();
  await expect(page.getByLabel("Apps Script Web App URL")).toHaveCount(0);
  const downloadEvent = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Export journal", exact: true })
    .click();
  expect((await downloadEvent).suggestedFilename()).toContain("testing");
  const guardMessages = await page.evaluate(async () => {
    const { pullFromSheet, pushToSheet } = await import("/src/sheetsSync.ts");
    const config = {
      url: "https://sheet.invalid/exec",
      key: "",
      autoSync: true,
    };
    const messages: string[] = [];
    for (const action of [
      () => pullFromSheet(config),
      () => pushToSheet(config, { version: 1, workouts: [], health: [] }),
    ]) {
      try {
        await action();
      } catch (error) {
        messages.push((error as Error).message);
      }
    }
    return messages;
  });
  expect(guardMessages).toEqual([
    "Google Sheets sync is disabled in testing mode.",
    "Google Sheets sync is disabled in testing mode.",
  ]);
  expect(sheetRequests).toEqual([]);
  const untouched = await page.evaluate(
    (keys) =>
      Object.fromEntries(
        Object.keys(keys).map((key) => [key, localStorage.getItem(key)]),
      ),
    liveKeys,
  );
  expect(untouched).toEqual(liveKeys);
  await page.getByRole("button", { name: "Exit testing mode" }).first().click();
  await expect(page).not.toHaveURL(/mode=test/);
  await expect(
    page.getByRole("region", { name: "Testing mode", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: /7 DEC The first of many/ }),
  ).toBeVisible();
});

test("testing mode resets only its journal and active draft and remains available from Settings", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Settings & backups", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Enter testing mode", exact: true })
    .click();
  await expect(page).toHaveURL(/mode=test/);
  await page.getByRole("button", { name: "Log workout", exact: true }).click();
  await page.getByRole("button", { name: "Start exercise" }).click();
  await page
    .getByRole("button", { name: "Settings & backups", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Reset journal", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Reset journal", exact: true })
    .click();
  await page.getByRole("button", { name: "Overview", exact: true }).click();
  await expect(page.getByText("No workouts logged this week")).toBeVisible();
  await expect(page.locator(".workout-entry")).toHaveCount(0);
  const draft = await page.evaluate(() =>
    localStorage.getItem("form-journal-test-live-workout-v1"),
  );
  expect(draft).toBeNull();
});
