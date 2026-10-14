import { expect, test } from "@playwright/test";

const activeBuild = `<?xml version="1.0"?>
<PathOfBuilding>
  <Build name="Readiness route-link fixture" className="Witch" level="70"/>
  <Skills/><Items/><Tree/>
</PathOfBuilding>`;

const routePack = {
  schemaVersion: 1,
  game: "poe1",
  id: "readiness-route-link-fixture",
  name: "Readiness route-link fixture",
  contentVersion: "3.29",
  sources: [{ id: "guide", title: "Synthetic readiness guide", url: "https://example.org/readiness", checkedOn: "2026-10-13" }],
  acquisitionRoutes: [],
  craftPlans: [],
  mechanicPlans: [],
  progressionPlans: [{
    id: "witch-route",
    name: "Synthetic Witch progression route",
    match: { className: "Witch" },
    checkpoints: [{
      id: "level-80",
      level: 80,
      title: "Synthetic level 80 checkpoint",
      objective: "Fixture only; not game advice.",
      steps: ["Review this synthetic checkpoint."],
      sourceIds: ["guide"],
    }],
    readinessActions: [{
      id: "direct-activity-correction",
      type: "farm_and_craft",
      title: "Synthetic direct activity correction",
      stage: "early_mapping",
      objective: "Review the cited direct activity action.",
      appliesWhen: "Fixture only; not game advice.",
      farmFocus: ["Synthetic farm focus."],
      prerequisites: ["Confirm the fixture condition."],
      steps: ["Use the fixture material on the selected base.", "Review the result."],
      stopCondition: "Stop after reviewing the synthetic result.",
      cautions: ["Synthetic route; not game advice."],
      sourceIds: ["guide"],
    }],
    readinessProfiles: [{
      id: "yellow-map-readiness",
      title: "Yellow-map readiness",
      activity: "yellow_maps",
      claimType: "guide_requirements",
      summary: "Synthetic route-link fixture; not PoE advice.",
      sourceIds: ["guide"],
      checks: [
        {
          id: "level-80-check",
          type: "character_level_at_least",
          minimum: 80,
          label: "Level 80 build snapshot",
          sourceIds: ["guide"],
          routeReferences: [{ type: "progression_checkpoint", progressionPlanId: "witch-route", id: "level-80" }],
        },
        {
          id: "manual-review",
          type: "player_check",
          label: "Confirm the manual setup",
          sourceIds: ["guide"],
          routeReferences: [
            { type: "progression_checkpoint", progressionPlanId: "witch-route", id: "level-80" },
            { type: "readiness_action", progressionPlanId: "witch-route", id: "direct-activity-correction" },
          ],
        },
      ],
    }],
  }],
};

test("opens an exact linked progression step from a below activity check", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/");
  await page.locator("#build-import").fill(activeBuild);
  await page.getByRole("button", { name: "Review import" }).click();
  const review = page.getByRole("dialog", { name: "Review imported build" });
  await review.getByRole("radio", { name: /ACTIVE/ }).check();
  await review.getByRole("button", { name: "Use ACTIVE this session" }).click();
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Progression route" }).click();

  await page.getByTestId("route-pack-input").setInputFiles({
    name: "readiness-route-link-fixture.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(routePack)),
  });

  const readiness = page.getByRole("region", { name: "Guide activity checks" });
  await page.getByLabel("Build this route toward").selectOption("yellow-map-readiness");
  await expect(readiness).toContainText("Below guide check");
  await expect(readiness).toContainText("ACTIVE build level 70 · guide checkpoint 80");
  const diagnosis = page.locator(".route-diagnosis-summary");
  await expect(diagnosis).toContainText("Selected activity “Yellow-map readiness”: Level 80 build snapshot is below its guide check, but the linked route needs input");
  await expect(diagnosis.getByRole("heading", { name: "Ranked activity gaps" })).toBeVisible();
  await expect(diagnosis).toContainText("Saved ACTIVE result: Below guide check");
  await expect(diagnosis).toContainText("Route needs input");
  const belowCheck = readiness.locator(".route-readiness-check").filter({ hasText: "Level 80 build snapshot" });
  const checkpointButtonName = "View route details: Level 80: Synthetic level 80 checkpoint";
  await expect(belowCheck.getByRole("button", { name: checkpointButtonName })).toBeVisible();
  const manualCheck = readiness.locator(".route-readiness-check").filter({ hasText: "Confirm the manual setup" });
  await expect(manualCheck).toContainText("Check in game");
  await expect(manualCheck.getByRole("button", { name: checkpointButtonName })).toBeVisible();
  const actionButtonName = "View route details: Synthetic direct activity correction";
  await expect(manualCheck.getByRole("button", { name: actionButtonName })).toBeVisible();

  await page.setViewportSize({ width: 900, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(900);
  await manualCheck.getByRole("button", { name: actionButtonName }).click();
  const actionInspector = page.getByRole("complementary", { name: "Selected route step details" });
  await expect(actionInspector).toContainText("Synthetic direct activity correction");
  await expect(actionInspector).toContainText("Use the fixture material on the selected base.");
  await expect(actionInspector).toContainText("Stop after reviewing the synthetic result.");
  await manualCheck.getByRole("button", { name: checkpointButtonName }).click();
  await expect(page.locator(".route-step-card.is-selected")).toContainText("Synthetic level 80 checkpoint");
  await expect(page.locator(".route-selection-announcement")).toHaveText("Linked route step opened from an activity check.");
  expect(pageErrors).toEqual([]);
});
