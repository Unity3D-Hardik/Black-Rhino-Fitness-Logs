import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { initialData, storageKey } from "../src/domain";

function contrast(first: string, second: string): number {
  const luminance = (color: string) => {
    const channels = color
      .match(/[\d.]+/g)
      ?.slice(0, 3)
      .map(Number);
    if (!channels || channels.length !== 3)
      throw new Error(`Unsupported color: ${color}`);
    return channels.reduce((sum, channel, index) => {
      const value = channel / 255;
      return (
        sum +
        (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4) *
          [0.2126, 0.7152, 0.0722][index]!
      );
    }, 0);
  };
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (values[0]! + 0.05) / (values[1]! + 0.05);
}

async function audit(page: Page) {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  return result.violations.map((violation) => ({
    id: violation.id,
    count: violation.nodes.length,
    nodes: violation.nodes
      .slice(0, 8)
      .map((node) => ({ target: node.target, summary: node.failureSummary })),
  }));
}

for (const width of [1440, 390]) {
  test(`main views meet automated WCAG checks at ${width}px`, async ({
    page,
  }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: 900 });
    await page.clock.setFixedTime(new Date("2026-12-19T12:00:00"));
    const data = initialData();
    data.workouts[0]!.date = "2026-12-19";
    await page.addInitScript(
      ({ key, data }) => localStorage.setItem(key, JSON.stringify(data)),
      { key: storageKey, data },
    );
    await page.goto("/");
    const failures: unknown[] = [];
    for (const name of [
      "Overview",
      "Suggestions",
      "Workout log",
      "Exercise library",
      "Health journal",
      "Your coach",
      "Progress",
      "Settings",
    ]) {
      await page
        .getByRole("button", {
          name:
            name === "Settings"
              ? "Open workspace settings"
              : name === "Workout log"
                ? /^Workout log/
                : name,
          exact: name !== "Workout log",
        })
        .click();
      failures.push(
        ...(await audit(page)).map((violation) => ({
          page: name,
          ...violation,
        })),
      );
    }
    expect(failures).toEqual([]);
  });
}

test("empty calendar stays readable, keyboard accessible, and touch friendly down to 320px", async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.goto("/?mode=test");
  for (const width of [1440, 768, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.getByText("No workouts logged this week")).toBeVisible();
    const tiles = page.locator(".training-day");
    await expect(tiles).toHaveCount(7);
    const sizes = await tiles.evaluateAll((buttons) =>
      buttons.map((button) => {
        const rect = button.getBoundingClientRect();
        return { width: rect.width, height: rect.height };
      }),
    );
    expect(
      sizes.every((size) => size.width >= 44 && size.height >= 44),
      `${width}px day targets`,
    ).toBe(true);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `${width}px reflow`,
    ).toBe(true);
    expect(await audit(page)).toEqual([]);
  }
  const calendarColors = await page
    .locator(".training-day")
    .evaluateAll((buttons) =>
      buttons.map((button) => {
        const style = getComputedStyle(button);
        const label = getComputedStyle(
          button.querySelector(".training-count")!,
        );
        return {
          background: style.backgroundColor,
          border: style.borderTopColor,
          text: label.color,
        };
      }),
    );
  for (const colors of calendarColors) {
    expect(contrast(colors.border, colors.background)).toBeGreaterThanOrEqual(
      3,
    );
    expect(contrast(colors.text, colors.background)).toBeGreaterThanOrEqual(
      4.5,
    );
  }
  await page.goto("/?mode=test");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
  await page.locator(".training-day").first().focus();
  const focusColors = await page
    .locator(".training-day")
    .first()
    .evaluate((button) => {
      const style = getComputedStyle(button);
      return {
        outline: style.outlineColor,
        background: style.backgroundColor,
        width: style.outlineWidth,
      };
    });
  expect(focusColors.width).toBe("3px");
  expect(
    contrast(focusColors.outline, focusColors.background),
  ).toBeGreaterThanOrEqual(3);
});

test("mobile workout dialogs, live rows, and logged calendar states pass accessibility checks", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.install({ time: new Date("2026-12-19T08:00:00") });
  await page.goto("/?mode=test");
  await page
    .getByRole("button", { name: "Exercise library", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Log Chest Press Machine", exact: true })
    .click();
  expect(await audit(page)).toEqual([]);
  await page.getByLabel("Sets", { exact: true }).fill("3");
  await page.getByLabel("Reps", { exact: true }).fill("10");
  await page.getByRole("button", { name: "Start exercise" }).click();
  expect(await audit(page)).toEqual([]);
  await page.clock.fastForward("02:00");
  await page.getByRole("button", { name: "End exercise" }).click();
  await page.getByRole("button", { name: "Finish session" }).click();
  expect(await audit(page)).toEqual([]);
  await page
    .getByRole("button", { name: /Dec 19, 2026: 1 workout log/ })
    .click();
  expect(await audit(page)).toEqual([]);
});

test("configured coaching and populated health charts are accessible on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.setFixedTime(new Date("2026-12-19T12:00:00"));
  const data = initialData();
  for (const day of [17, 18, 19]) {
    for (const kind of ["weight", "glucose"] as const) {
      data.health.push({
        id: `${kind}-${day}`,
        date: `2026-12-${day}`,
        time: "09:00",
        kind,
        value: kind === "weight" ? 70 : 100,
        context: "Fasting",
        notes: "",
      });
    }
  }
  await page.addInitScript(
    (data) =>
      localStorage.setItem("form-journal-test-v1", JSON.stringify(data)),
    data,
  );
  await page.goto("/?mode=test");
  await page.getByRole("button", { name: "Your coach", exact: true }).click();
  await page
    .getByRole("button", { name: "Save coaching profile", exact: true })
    .click();
  expect(await audit(page)).toEqual([]);
  await page.getByRole("button", { name: "Suggestions", exact: true }).click();
  expect(await audit(page)).toEqual([]);
  await page
    .getByRole("button", { name: "Health journal", exact: true })
    .click();
  await expect(page.locator(".trend-chart")).toHaveCount(2);
  expect(await audit(page)).toEqual([]);
  const reflow = await page.evaluate(() => ({
    width: innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    outliers: Array.from(document.querySelectorAll("main *"))
      .filter((element) => element.getBoundingClientRect().right > innerWidth)
      .slice(0, 12)
      .map((element) => ({
        tag: element.tagName,
        class: element.getAttribute("class"),
        right: element.getBoundingClientRect().right,
      })),
  }));
  expect(reflow.scrollWidth <= reflow.width, JSON.stringify(reflow)).toBe(true);
});
