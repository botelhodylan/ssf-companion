import { expect, test } from "@playwright/test";

const syntheticBuild = `<?xml version="1.0"?>
<PathOfBuilding>
  <Build name="History Fixture Ranger" className="Ranger" level="72"/>
  <Skills/><Items/><Tree/>
</PathOfBuilding>`;

test("records, preserves, and reopens local route progress without changing evidence status", async ({ page }, testInfo) => {
  const externalRequests: string[] = [];
  page.on("request", (request) => {
    if (!request.url().startsWith("http://127.0.0.1:4173/")) externalRequests.push(request.url());
  });

  await page.goto("/");
  await page.getByRole("button", { name: "Set up local profile" }).click();
  await page.locator("#league-select").selectOption("__create");
  const leagueDialog = page.getByRole("dialog", { name: "Add a local league" });
  await leagueDialog.getByLabel("League name").fill("History Fixture SSF");
  await leagueDialog.getByRole("button", { name: "Add league" }).click();

  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Progression route" }).click();
  await page.locator("#build-import").fill(syntheticBuild);
  await page.getByRole("button", { name: "Review import" }).click();
  const review = page.getByRole("dialog", { name: "Review imported build" });
  await review.getByRole("radio", { name: /ACTIVE/ }).check();
  await review.getByRole("button", { name: "Use ACTIVE this session" }).click();
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Account" }).click();
  await page.getByRole("button", { name: "Create character from ACTIVE PoB" }).click();
  const characterDialog = page.getByRole("dialog", { name: "Create character from ACTIVE PoB" });
  await characterDialog.getByRole("button", { name: "Create local snapshot" }).click();
  await expect(page.getByRole("heading", { name: "Progression route" })).toBeVisible();

  const firstStep = page.locator(".route-step-card").first();
  await firstStep.click();
  const initialEvidenceStatus = await firstStep.locator(".route-status").textContent();
  const progressHistory = page.getByTestId("route-progress-history");
  await expect(progressHistory).toContainText("Mark a route step done to save a dated snapshot here.");
  await expect(page.getByRole("button", { name: "Mark step done" })).toBeEnabled();
  await page.getByRole("button", { name: "Mark step done" }).click();

  await expect(page.getByRole("button", { name: "Reopen step" })).toBeVisible();
  await expect(firstStep).toContainText("You marked this done");
  await expect(firstStep.locator(".route-status")).toHaveText(initialEvidenceStatus ?? "");
  await expect(progressHistory).toContainText("Marked done");
  await expect(progressHistory).toContainText("not game-verified progress");
  await page.setViewportSize({ width: 900, height: 760 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(900);
  await page.getByRole("link", { name: "View progress history (1 entry)" }).click();
  await expect(progressHistory).toBeInViewport();
  await expect(progressHistory.getByRole("heading", { name: "Progress history" })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("route-progress-history-900.png"), fullPage: true });

  await page.reload();
  const restoredFirstStep = page.locator(".route-step-card").first();
  await restoredFirstStep.click();
  await expect(page.getByRole("button", { name: "Reopen step" })).toBeVisible();
  await expect(restoredFirstStep).toContainText("You marked this done");
  await expect(restoredFirstStep.locator(".route-status")).toHaveText(initialEvidenceStatus ?? "");
  await page.getByRole("button", { name: "Reopen step" }).click();

  await expect(page.getByRole("button", { name: "Mark step done" })).toBeVisible();
  await expect(progressHistory).toContainText("Reopened");
  await expect(progressHistory).toContainText("Marked done");
  expect(externalRequests).toEqual([]);
});
