import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

const dock = (p, name) =>
  p.getByRole("navigation", { name: "Mobile navigation" }).getByRole("button", { name, exact: true });

async function onboard(p) {
  await p.goto("/");
  await p.getByRole("button", { name: "Skip", exact: true }).click();
  await p.getByLabel("What should we call you?").fill("Sepehr");
  while (await p.getByRole("button", { name: "Continue", exact: true }).isVisible())
    await p.getByRole("button", { name: "Continue", exact: true }).click();
  await p.getByRole("checkbox").uncheck().catch(() => {});
  await p.getByRole("button", { name: "Let the good days begin", exact: true }).click();
}

test("tapping a task opens the sheet filled in, saves the same task, and can delete it", async ({ page }) => {
  await onboard(page);
  await dock(page, "Add a task").click();
  await page.getByLabel("Task title").fill("Write notes");
  await page.getByRole("dialog").getByRole("button", { name: "Add task", exact: true }).click();
  await page.waitForTimeout(1000);
  await dock(page, "Home").click();

  await page.locator(".m-task-open", { hasText: "Write notes" }).first().click();
  await expect(page.getByLabel("Task title")).toHaveValue("Write notes");
  await expect(page.locator('select[aria-label="Status"] option', { hasText: "Done" })).toHaveCount(0);

  await page.getByLabel("Task title").fill("Write notes v2");
  await page.getByRole("dialog").getByRole("button", { name: /^Save/ }).click();
  await page.waitForTimeout(1000);
  await expect(page.getByText("Write notes v2")).toHaveCount(1);
  await expect(page.getByText("Write notes", { exact: true })).toHaveCount(0);

  await page.locator(".m-task-open", { hasText: "Write notes v2" }).first().click();
  await page.getByRole("button", { name: "Delete task" }).click();
  await page.getByRole("button", { name: "Confirm delete task" }).click();
  await page.waitForTimeout(800);
  await expect(page.getByText("Write notes v2")).toHaveCount(0);
});
