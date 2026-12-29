import { test, expect } from "@playwright/test";

const dock = (p) => p.getByRole("navigation", { name: "Mobile navigation" });

async function onboard(p) {
  await p.goto("/");
  await p.getByRole("button", { name: "Skip", exact: true }).click();
  await p.getByLabel("What should we call you?").fill("Sepehr");
  while (await p.getByRole("button", { name: "Continue", exact: true }).isVisible())
    await p.getByRole("button", { name: "Continue", exact: true }).click();
  await p.getByRole("checkbox").uncheck().catch(() => {});
  await p.getByRole("button", { name: "Let the good days begin", exact: true }).click();
}

test.describe("Focus page on phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("shows the plant, garden, week and a note after a finished session", async ({ page }) => {
    await onboard(page);
    await dock(page).getByRole("button", { name: "Focus", exact: true }).click();
    await expect(page.getByRole("img", { name: /Focus plant/ })).toBeVisible();
    await expect(page.getByRole("region", { name: "Your garden today" })).toBeAttached();
    await expect(page.getByRole("region", { name: "Your last seven days" })).toBeAttached();

    await page.evaluate(() => {
      localStorage.setItem(
        "daylight.timer",
        JSON.stringify({ remaining: 0, running: true, mode: "focus", taskId: "", duration: 25, until: Date.now() + 2500 }),
      );
    });
    await page.reload();
    await dock(page).getByRole("button", { name: "Focus", exact: true }).click();
    await expect(page.getByText("Session complete. Nicely done!")).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole("heading", { name: "What did you do?" })).toBeVisible();
    // Auto-start is on by default, so the short break begins by itself
    await expect(page.locator(".zen-focus-container.is-running")).toBeVisible();

    await page.getByPlaceholder("A few words are enough.").fill("Read two chapters");
    await page.getByRole("button", { name: "Save note", exact: true }).click();
    await expect(page.getByRole("heading", { name: "What did you do?" })).toHaveCount(0);
    const last = await page.evaluate(() => JSON.parse(localStorage.getItem("daylight.workspace.v1")).sessions.at(-1));
    expect(last.note).toBe("Read two chapters");
  });

  test("reduced motion turns off companion and petal animation", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await onboard(page);
    await dock(page).getByRole("button", { name: "Focus", exact: true }).click();
    const names = await page.evaluate(() => ({
      plant: getComputedStyle(document.querySelector(".fg-sway")).animationName,
      week: getComputedStyle(document.querySelector(".fr-bar")).animationName,
    }));
    expect(names.plant).toBe("none");
    expect(names.week).toBe("none");
  });

  test("leaving the page while a session runs wilts the plant", async ({ page }) => {
    await onboard(page);
    await dock(page).getByRole("button", { name: "Focus", exact: true }).click();
    await page.getByRole("button", { name: "Start session", exact: true }).click();
    await expect(page.getByRole("img", { name: /Focus plant/ })).toHaveAttribute("aria-label", /Stay|grow|Planted|sprout|Growing|Leafy|Almost|bloom/);

    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await page.reload();
    await dock(page).getByRole("button", { name: "Focus", exact: true }).click();
    await expect(page.getByRole("img", { name: /Focus plant. Wilted/ })).toBeVisible();
    await expect(page.locator(".fg-plant.is-wilted")).toBeVisible();
  });

  test("quick session lengths change the timer while it is stopped", async ({ page }) => {
    await onboard(page);
    await dock(page).getByRole("button", { name: "Focus", exact: true }).click();
    await page.getByRole("button", { name: "10 min", exact: true }).click();
    await expect(page.locator(".big-clock")).toHaveText("10:00");
    await expect(page.getByRole("button", { name: "10 min", exact: true })).toHaveAttribute("aria-pressed", "true");
  });
});

test.describe("Focus page on desktop", () => {
  test.use({ viewport: { width: 1440, height: 1000 } });

  test("desktop focus has no phone-only companion", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Skip", exact: true }).click();
    await page.getByLabel("What should we call you?").fill("Sepehr");
    while (await page.getByRole("button", { name: "Continue", exact: true }).isVisible())
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByRole("checkbox").uncheck().catch(() => {});
    await page.getByRole("button", { name: "Let the good days begin", exact: true }).click();
    await page.getByRole("button", { name: "Focus", exact: true }).first().click();
    await expect(page.locator(".big-clock")).toBeVisible();
    await expect(page.locator(".fr-companion")).toHaveCount(0);
    await expect(page.locator(".fr-week")).toHaveCount(0);
  });
});
