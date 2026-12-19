import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("profile name and centered initial update, persist, and respect cancellation", async ({
  page,
}) => {
  await page.goto("/?mode=test");
  await page.getByRole("button", { name: /^Edit profile/ }).click();
  const dialog = page.getByRole("dialog", { name: "Your profile" });
  await expect(
    new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze()
      .then((result) => result.violations),
  ).resolves.toEqual([]);
  await dialog.getByLabel("Your name", { exact: true }).fill("  alex morgan  ");
  await dialog
    .getByRole("button", { name: "Save profile", exact: true })
    .click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator(".brand-name")).toHaveText("alex morgan");
  await expect(page.locator(".sidebar-profile strong")).toHaveText(
    "alex morgan",
  );
  const avatar = page.getByRole("button", {
    name: "Edit profile for alex morgan",
  });
  await expect(avatar).toHaveText("A");
  const offset = await avatar.evaluate((button) => {
    const bounds = button.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(button);
    const text = range.getBoundingClientRect();
    return {
      x: Math.abs(text.x + text.width / 2 - bounds.x - bounds.width / 2),
      y: Math.abs(text.y + text.height / 2 - bounds.y - bounds.height / 2),
    };
  });
  expect(offset.x).toBeLessThanOrEqual(3);
  expect(offset.y).toBeLessThanOrEqual(3);
  await page.reload();
  await expect(page.locator(".brand-name")).toHaveText("alex morgan");
  await page.getByRole("button", { name: /^Edit profile/ }).click();
  await dialog.getByLabel("Your name", { exact: true }).fill("Unsaved name");
  await dialog.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(page.locator(".brand-name")).toHaveText("alex morgan");
});

test("mobile profile editing stays isolated from the normal profile and keeps Settings accessible", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("form-journal-profile-v1", "Cora Stone"),
  );
  await page.goto("/?mode=test");
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.getByRole("button", { name: /^Edit profile/ }).click();
    await page.getByLabel("Your name", { exact: true }).fill("Test User");
    await page
      .getByRole("button", { name: "Save profile", exact: true })
      .click();
    await expect(
      page.getByRole("button", { name: "Edit profile for Test User" }),
    ).toHaveText("T");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.getByRole("button", { name: "Open workspace settings" }).click();
    await expect(
      page.getByRole("heading", { name: "Isolated testing workspace" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Overview", exact: true }).click();
  }
  expect(
    await page.evaluate(() => localStorage.getItem("form-journal-profile-v1")),
  ).toBe("Cora Stone");
  await page
    .getByRole("button", { name: "Exit testing mode", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Edit profile for Cora Stone" }),
  ).toHaveText("C");
});

test("invalid names and storage failures never pretend the profile was saved", async ({
  page,
}) => {
  await page.goto("/?mode=test");
  await page.getByRole("button", { name: /^Edit profile/ }).click();
  await page.getByLabel("Your name", { exact: true }).fill("   ");
  await page.getByRole("button", { name: "Save profile", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Enter a name between 1 and 80 characters.",
  );
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === "form-journal-test-profile-v1")
        throw new Error("Profile storage unavailable");
      original.call(this, key, value);
    };
  });
  await page.getByLabel("Your name", { exact: true }).fill("New name");
  await page.getByRole("button", { name: "Save profile", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Profile storage unavailable",
  );
  await expect(
    page.getByRole("dialog", { name: "Your profile" }),
  ).toBeVisible();
  await expect(page.locator(".brand-name")).toHaveText("Your name");
});
