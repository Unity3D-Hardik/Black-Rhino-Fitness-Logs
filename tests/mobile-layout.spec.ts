import { expect, test } from "@playwright/test";

test.use({ isMobile: true, hasTouch: true, deviceScaleFactor: 3 });

for (const { width, height } of [
  { width: 320, height: 659 },
  { width: 393, height: 659 },
  { width: 393, height: 852 },
]) {
  test(`mobile screens keep header, actions, and exercise names within bounds at ${width}x${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    const sheetUrl = "https://sheet.invalid/exec";
    let failSync = false;
    await page.addInitScript((url) => {
      localStorage.setItem(
        "form-journal-sheets-v1",
        JSON.stringify({ url, key: "", autoSync: true }),
      );
    }, sheetUrl);
    await page.route("**/*", async (route) => {
      const url = route.request().url();
      if (url.startsWith(sheetUrl)) {
        await route.fulfill(
          failSync
            ? { status: 500, body: "Sync failed" }
            : {
                json: {
                  ok: true,
                  data: { version: 1, workouts: [], health: [] },
                },
              },
        );
      } else if (url.startsWith("http://127.0.0.1:5180/")) {
        await route.continue();
      } else {
        await route.abort();
      }
    });
    await page.goto("/");
    await expect(
      page.getByRole("button", { name: "Sheet synced" }),
    ).toBeVisible();

    for (const screen of [
      "Overview",
      "Suggestions",
      "Workout log",
      "Exercise library",
      "Health journal",
      "Your coach",
      "Progress",
      "Settings",
    ]) {
      if (screen !== "Overview") {
        await page
          .getByRole("button", {
            name:
              screen === "Settings"
                ? "Open workspace settings"
                : screen === "Workout log"
                  ? /^Workout log/
                  : screen,
            exact: screen !== "Workout log",
          })
          .click();
      }
      const layout = await page.evaluate(() => {
        const within = (inner: DOMRect, outer: DOMRect) =>
          inner.left >= outer.left - 1 &&
          inner.right <= outer.right + 1 &&
          inner.top >= outer.top - 1 &&
          inner.bottom <= outer.bottom + 1;
        const textBounds = (element: Element) => {
          const range = document.createRange();
          range.selectNodeContents(element);
          return range.getBoundingClientRect();
        };
        const header = document.querySelector(".topbar")!;
        const headerItems = [
          header.querySelector(".breadcrumb")!,
          ...header.querySelectorAll<HTMLButtonElement>(".topbar-right button"),
        ];
        const buttons = [
          ...document.querySelectorAll<HTMLButtonElement>(
            ".page-heading .button, .sidebar nav button",
          ),
        ];
        const exerciseNames = [
          ...document.querySelectorAll<HTMLButtonElement>(
            ".exercise-card h3 button",
          ),
        ];
        const avatar = header.querySelector<HTMLButtonElement>(".avatar")!;
        const avatarRect = avatar.getBoundingClientRect();
        return {
          reflows: document.documentElement.scrollWidth <= innerWidth,
          headerFits: headerItems.every((item, index) => {
            const rect = item.getBoundingClientRect();
            return (
              within(rect, header.getBoundingClientRect()) &&
              (index === 0 ||
                headerItems[index - 1]!.getBoundingClientRect().right <=
                  rect.left + 1)
            );
          }),
          avatarIsCircular:
            avatarRect.width === avatarRect.height && avatarRect.width >= 44,
          labelsFit: buttons.every((button) => {
            const rect = button.getBoundingClientRect();
            return (
              rect.width >= 44 &&
              rect.height >= 44 &&
              within(textBounds(button), rect)
            );
          }),
          exerciseNamesFit: exerciseNames.every((button) =>
            within(
              textBounds(button),
              button.closest(".exercise-card")!.getBoundingClientRect(),
            ),
          ),
        };
      });
      expect(layout, `${screen} at ${width}px`).toEqual({
        reflows: true,
        headerFits: true,
        avatarIsCircular: true,
        labelsFit: true,
        exerciseNamesFit: true,
      });
    }

    failSync = true;
    await page.getByRole("button", { name: "Sheet synced" }).click();
    const retry = page.getByRole("button", { name: "Sync error · Retry" });
    await expect(retry).toBeVisible();
    const retryLayout = await retry.evaluate((button) => {
      const bounds = button.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(button);
      const text = range.getBoundingClientRect();
      return {
        inViewport: bounds.left >= 0 && bounds.right <= innerWidth,
        labelFits:
          text.left >= bounds.left - 1 && text.right <= bounds.right + 1,
      };
    });
    expect(retryLayout).toEqual({ inViewport: true, labelFits: true });
  });
}

test("workout, profile, and health dialogs fit the iPhone browser viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 659 });
  await page.goto("/?mode=test");

  for (const [open, action] of [
    ["Log workout", "Start exercise"],
    ["Edit profile for Your name", "Save profile"],
    ["Add a reading", "Save reading"],
  ]) {
    if (open === "Add a reading")
      await page
        .getByRole("button", { name: "Health journal", exact: true })
        .click();
    await page.getByRole("button", { name: open, exact: true }).click();
    const dialog = page.getByRole("dialog");
    const button = dialog.getByRole("button", { name: action, exact: true });
    await button.scrollIntoViewIfNeeded();
    const fits = await dialog.evaluate((element) => {
      const bounds = element.getBoundingClientRect();
      return (
        bounds.left >= 0 &&
        bounds.right <= innerWidth &&
        bounds.top >= 0 &&
        bounds.bottom <= innerHeight &&
        element.scrollWidth <= element.clientWidth
      );
    });
    expect(fits, open).toBe(true);
    await expect(button).toBeVisible();
    await dialog.getByRole("button", { name: "Close dialog" }).click();
  }
});
