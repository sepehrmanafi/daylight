import { test, expect } from "@playwright/test";

const dock = (p) => p.getByRole("navigation", { name: "Mobile navigation" });
const keyOf = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

async function onboard(p) {
  await p.goto("/");
  await p.getByRole("button", { name: "Skip", exact: true }).click();
  await p.getByLabel("What should we call you?").fill("Sepehr");
  while (await p.getByRole("button", { name: "Continue", exact: true }).isVisible())
    await p.getByRole("button", { name: "Continue", exact: true }).click();
  await p.getByRole("checkbox").uncheck().catch(() => {});
  await p.getByRole("button", { name: "Let the good days begin", exact: true }).click();
}
const lastTask = (p) =>
  p.evaluate(() => JSON.parse(localStorage.getItem("daylight.workspace.v1")).tasks.at(-1));

test.describe("Add a task on phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("live chips and save with tomorrow + p1", async ({ page }) => {
    await onboard(page);
    await dock(page).getByRole("button", { name: "Add a task", exact: true }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.locator(".qa-root")).toBeVisible();
    await page.getByLabel("Task title").fill("Read a chapter tomorrow p1");
    await expect(dialog.locator(".qa-live-chip", { hasText: "Tomorrow" })).toBeVisible();
    await expect(dialog.locator(".qa-live-chip", { hasText: "P1" })).toBeVisible();
    await dialog.getByRole("button", { name: "Add task", exact: true }).click();
    await expect(page.locator(".qa-root")).toHaveCount(0);
    const t = await lastTask(page);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    expect(t.title).toBe("Read a chapter");
    expect(t.due).toBe(keyOf(tomorrow));
    expect(t.priority).toBe("high");
  });

  test("date chip and priority chip; reduced motion saves at once", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await onboard(page);
    await dock(page).getByRole("button", { name: "Add a task", exact: true }).click();
    const dialog = page.getByRole("dialog");
    await page.getByLabel("Task title").fill("Plan the trip");
    const anim = await page.evaluate(() => getComputedStyle(document.querySelector(".qa-root")).animationName);
    expect(anim).toBe("none");
    await dialog.getByRole("button", { name: "Next week", exact: true }).click();
    await dialog.getByRole("button", { name: /P3/ }).click();
    await dialog.getByRole("button", { name: "Add task", exact: true }).click();
    await expect(page.locator(".qa-root")).toHaveCount(0);
    const t = await lastTask(page);
    const d = new Date();
    const untilMonday = ((1 - d.getDay() + 7) % 7) || 7;
    d.setDate(d.getDate() + untilMonday);
    expect(t.due).toBe(keyOf(d));
    expect(d.getDay()).toBe(1);
    expect(t.priority).toBe("low");
  });
});

test.describe("Add a task on desktop", () => {
  test.use({ viewport: { width: 1440, height: 1000 } });

  test("desktop still uses the classic form", async ({ page }) => {
    await onboard(page);
    await page.getByRole("button", { name: "Add a task", exact: false }).first().click();
    await expect(page.getByLabel("Task title")).toBeVisible();
    await expect(page.locator(".qa-root")).toHaveCount(0);
    await expect(page.getByRole("combobox", { name: "Priority" })).toBeVisible();
  });
});
