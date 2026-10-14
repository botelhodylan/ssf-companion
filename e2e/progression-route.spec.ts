import { expect, test } from "@playwright/test";

const routePack = {
  schemaVersion: 1,
  game: "poe1",
  id: "playwright-ui-fixture",
  name: "Playwright UI fixture",
  contentVersion: "3.29.3b",
  sources: [
    {
      id: "route-source",
      title: "Synthetic route source",
      url: "https://example.org/route-fixture",
      checkedOn: "2026-10-05",
    },
    {
      id: "playbook-source",
      title: "Synthetic playbook source",
      url: "https://example.org/playbook-fixture",
      checkedOn: "2026-10-05",
    },
  ],
  acquisitionRoutes: [
    {
      id: "fixture-route",
      match: { baseTypes: ["Torturer's Mask"] },
      stage: "atlas",
      method: "league_mechanic",
      title: "Synthetic Betrayal route",
      steps: ["Fixture route step; not in-game advice."],
      mechanicPlanId: "fixture-playbook",
      yieldSamples: [{
        id: "synthetic-yield",
        outcome: "Synthetic fixture outcome; not game data.",
        aggregation: "total",
        value: 2,
        unit: "fixture drops",
        sampleSize: 40,
        sampleUnit: "fixture maps",
        league: "Synthetic league",
        mode: "unknown",
        patchVersion: "3.29.3b",
        strategy: "Synthetic route only; not farming advice.",
        collectionMethod: "Synthetic fixture tally.",
        conditions: ["Fixture only."],
        observedOn: "2026-10-13",
        sourceIds: ["route-source"],
      }],
      sourceIds: ["route-source"],
    },
  ],
  craftPlans: [{
    id: "fixture-craft",
    match: { baseTypes: ["Torturer's Mask"] },
    stage: "atlas",
    title: "Synthetic craft plan",
    baseType: "Torturer's Mask",
    prerequisites: ["Fixture only; no game advice."],
    materials: [],
    steps: ["Synthetic craft step; not in-game advice."],
    stopCondition: "Stop after the fixture assertion.",
    estimate: {
      method: "simulation",
      targetOutcome: "Synthetic result only; not a PoE outcome.",
      attemptDefinition: "One synthetic craft attempt.",
      successes: 7,
      trials: 100,
      engine: "Synthetic simulator",
      engineVersion: "fixture-1",
      assumptions: ["Synthetic assumptions; not Path of Exile rules."],
      sourceIds: ["playbook-source"],
    },
    sourceIds: ["route-source"],
  }],
  mechanicPlans: [
    {
      id: "fixture-playbook",
      mechanicId: "synthetic-mechanic",
      name: "Synthetic mechanic",
      match: { baseTypes: ["Torturer's Mask"] },
      stage: "atlas",
      objective: "Fixture only; no Path of Exile mechanic advice is represented.",
      prerequisites: ["Use this test fixture only."],
      setupSteps: ["Fixture setup step."],
      executionSteps: ["Fixture execution step."],
      decisionRules: [{ when: "Fixture condition.", do: "Fixture response." }],
      stopCondition: "Stop when the UI assertion is complete.",
      sourceIds: ["playbook-source"],
    },
  ],
  progressionPlans: [],
};

const routeVariantPack = {
  ...routePack,
  id: "playwright-route-variants",
  name: "Playwright route variants",
  progressionPlans: [
    {
      id: "standard-witch-route",
      name: "Standard Witch route",
      match: { className: "Witch" },
      checkpoints: [{
        id: "standard-campaign",
        level: 40,
        title: "Standard campaign checkpoint",
        objective: "Synthetic standard variant fixture.",
        steps: ["Review only the standard variant fixture."],
        sourceIds: ["route-source"],
      }],
      coverage: [{
        id: "standard-leveling",
        domain: "leveling",
        scope: { stages: ["campaign"] },
        support: "in_app_steps",
        summary: "Standard route fixture coverage.",
        sourceIds: ["route-source"],
      }],
      atlasStrategies: [{
        id: "standard-atlas",
        title: "Standard Atlas strategy",
        stage: "atlas",
        appliesWhen: "Use this synthetic standard fixture only.",
        objective: "Test route choice isolation.",
        farmFocus: ["Fixture maps"],
        prerequisites: ["Fixture prerequisite"],
        milestones: [{ atlasPoints: 20, steps: ["Review standard Atlas fixture."] }],
        cautions: ["This is not game advice."],
        stopCondition: "Stop after the UI assertion.",
        sourceIds: ["route-source"],
      }],
    },
    {
      id: "low-life-witch-route",
      name: "Low-life Witch route",
      match: { className: "Witch" },
      checkpoints: [{
        id: "low-life-campaign",
        level: 40,
        title: "Low-life campaign checkpoint",
        objective: "Synthetic low-life variant fixture.",
        steps: ["Review only the low-life variant fixture."],
        sourceIds: ["route-source"],
      }],
      coverage: [{
        id: "low-life-leveling",
        domain: "leveling",
        scope: { stages: ["campaign"] },
        support: "source_reference",
        summary: "Low-life route fixture coverage.",
        sourceIds: ["route-source"],
      }],
      atlasStrategies: [{
        id: "low-life-atlas",
        title: "Low-life Atlas strategy",
        stage: "atlas",
        appliesWhen: "Use this synthetic low-life fixture only.",
        objective: "Test route choice isolation.",
        farmFocus: ["Fixture maps"],
        prerequisites: ["Fixture prerequisite"],
        milestones: [{ atlasPoints: 20, steps: ["Review low-life Atlas fixture."] }],
        cautions: ["This is not game advice."],
        stopCondition: "Stop after the UI assertion.",
        sourceIds: ["route-source"],
      }],
    },
  ],
};

const syntheticBuild = `<?xml version="1.0"?>
<PathOfBuilding>
  <Build name="Route pack fixture" className="Witch" level="70"/>
  <Skills/><Items>
    <Item id="1">Rarity: RARE
Ashen Crown
Torturer's Mask</Item>
    <ItemSet id="1"><Slot name="Helmet" itemId="1"/></ItemSet>
  </Items><Tree/>
</PathOfBuilding>`;

test("imports a versioned route pack and explains its linked mechanic playbook", async ({ page }, testInfo) => {
  const browserErrors: string[] = [];
  page.on("pageerror", (error) => browserErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") browserErrors.push(message.text());
  });

  await page.goto("/");
  await expect(page).toHaveTitle(/SSF Companion/);
  await expect(page.getByRole("heading", { name: "Plan a Path of Exile 1 SSF route" })).toBeVisible();
  await page.locator("#build-import").fill(syntheticBuild);
  await page.getByRole("button", { name: "Review import" }).click();
  const review = page.getByRole("dialog", { name: "Review imported build" });
  await expect(review).toContainText("Route pack fixture");
  await review.getByRole("radio", { name: /ACTIVE/ }).check();
  await review.getByRole("button", { name: "Use ACTIVE this session" }).click();
  await expect(page.locator(".toast-message")).toContainText("Saved Route pack fixture as ACTIVE for this session");
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Progression route" }).click();
  await expect(page.getByRole("heading", { name: "Progression route" })).toBeVisible();

  await page.getByTestId("route-pack-input").setInputFiles({
    name: "playwright-ui-fixture.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(routePack)),
  });

  const diagnosis = page.locator(".route-diagnosis-summary");
  await expect(diagnosis.locator(".route-diagnosis-state")).toHaveText("Needs more data");
  await expect(diagnosis).toContainText("selected PoE 1 league stash");
  await expect(diagnosis.locator(".route-diagnosis-evidence")).toContainText("Evidence completeness:");
  await page.locator("#route-stage-select").selectOption("atlas");
  await expect(diagnosis.locator(".route-diagnosis-state")).toHaveText("Ready to review");
  await expect(diagnosis).toContainText("Synthetic Betrayal route");
  await expect(diagnosis.getByRole("heading", { name: "Open route gaps" })).toBeVisible();
  const rankedGoal = diagnosis.locator(".route-diagnosis-gap").first();
  await expect(rankedGoal.locator(".route-diagnosis-gap-rank")).toHaveText("Position 1");
  await expect(rankedGoal).toContainText("Needs input");
  await expect(rankedGoal).toContainText("Still needed");
  await expect(rankedGoal).toContainText("selected PoE 1 league stash");
  const missingInputs = rankedGoal.locator(".route-diagnosis-missing-details");
  await expect(missingInputs.locator("summary")).toHaveText("Show all 2 inputs");
  await missingInputs.locator("summary").click();
  await expect(missingInputs.locator("ul")).toContainText("complete, reviewed Build Manifest");
  await expect(rankedGoal).toContainText("remains available to review while you check the missing input");
  await expect(diagnosis.locator(".route-diagnosis-reason")).toContainText("build goal");
  await expect(diagnosis.locator(".route-diagnosis-evidence")).toContainText("Evidence completeness:");
  await expect(diagnosis.locator(".route-diagnosis-evidence")).toContainText("pack patch 3.29.3b");
  await expect(page.locator(".route-diagnosis-announcement")).toContainText("Ready to review");
  await expect(page.locator(".route-diagnosis-announcement")).toContainText("Synthetic Betrayal route");
  await expect(page.locator(".route-diagnosis-announcement")).toContainText("Evidence completeness:");
  await expect(page.locator(".route-diagnosis-announcement")).toContainText("Guide source: Synthetic route source");
  await expect(page.locator(".route-diagnosis-announcement")).toContainText("Declared PoE patch 3.29.3b");
  await page.setViewportSize({ width: 900, height: 800 });
  await page.locator(".route-page").evaluate((element) => element.scrollTo({ top: 0 }));
  await expect(diagnosis.locator(".route-diagnosis-reason")).toBeVisible();
  await expect(rankedGoal.getByRole("button", { name: /Open route step/ })).toBeVisible();
  await expect(diagnosis.locator(".route-diagnosis-evidence")).toBeVisible();
  await expect(diagnosis.getByRole("button", { name: /Open route step: / })).toHaveCSS("min-height", "42px");
  const openGapsHeading = diagnosis.getByRole("heading", { name: "Open route gaps" });
  await expect(openGapsHeading).toBeInViewport();
  const openGapsBounds = await openGapsHeading.boundingBox();
  expect(openGapsBounds?.y).toBeLessThan(740);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(900);
  await page.screenshot({ path: testInfo.outputPath("actionable-diagnosis-900x800.png") });
  await diagnosis.getByRole("button", { name: /Open route step: / }).click();
  const focusedRouteStep = page.locator(".route-step-card.is-selected");
  await expect(focusedRouteStep).toContainText("Synthetic Betrayal route");
  await expect(page.locator(".route-selection-announcement")).toHaveText("Route step details opened.");

  await expect(page.locator(".route-version-stack")).toContainText("Guide data · PoE 3.29.3b");
  await page.locator(".route-guidance summary").click();
  await expect(page.locator(".route-guidance-details")).toContainText("imported guide pack’s declared PoE patch");
  await page.locator(".route-guidance summary").click();

  await expect(page.getByRole("region", { name: "Path of Exile 1 route guide data" }).getByRole("status"))
    .toContainText("Playwright UI fixture · PoE 3.29.3b · 0 progression paths · 0 checkpoints · 0 activity profiles · 0 coverage claims · 0 Atlas strategies · 1 acquisition route · 1 craft plan · 1 mechanic playbook · 2 sources");
  const routeStep = page.locator(".route-step-list").getByRole("button", { name: /Target league mechanic: Synthetic Betrayal route/ });
  await expect(routeStep).toBeVisible();
  await routeStep.click();

  const inspector = page.getByRole("complementary", { name: "Selected route step details" });
  await expect(inspector).toContainText("Synthetic mechanic playbook");
  await expect(inspector).toContainText("Use this league mechanic route for Torturer's Mask.");
  await expect(inspector).toContainText("Fixture only; no Path of Exile mechanic advice is represented.");
  await expect(inspector).toContainText("Use this test fixture only.");
  await expect(inspector).toContainText("Fixture setup step.");
  await expect(inspector).toContainText("Fixture execution step.");
  await expect(inspector).toContainText("Fixture condition.");
  await expect(inspector).toContainText("Stop condition: Stop when the UI assertion is complete.");
  await expect(inspector).toContainText("Quantitative evidence");
  await expect(inspector).toContainText("Observed farm sample");
  await expect(inspector).toContainText("Synthetic fixture outcome; not game data.");
  await expect(inspector).toContainText("40 fixture maps");
  await expect(inspector).toContainText("Mode unknown");
  await expect(inspector).toContainText("Observed under the strategy and conditions listed above.");
  await expect(inspector.getByRole("button", { name: "Synthetic route source" })).toBeVisible();
  await expect(inspector.getByRole("button", { name: "Open source" })).toHaveCount(2);
  await inspector.locator(".route-quantitative-evidence").scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("farm-sample-quantitative-evidence.png") });

  const craftStep = page.locator(".route-step-list").getByRole("button", { name: /Plan crafting for.*Torturer's Mask/ });
  await expect(craftStep).toBeVisible();
  await craftStep.click();
  await expect(inspector).toContainText("Simulation result");
  await expect(inspector).toContainText("7 successes in 100 attempts");
  await expect(inspector).toContainText("approx. 95% range");
  await expect(inspector).toContainText("Synthetic simulator · fixture-1");
  await expect(inspector).toContainText("The multi-attempt estimate assumes each attempt starts from the same item state.");
  await expect(inspector.getByRole("button", { name: "Synthetic playbook source" })).toBeVisible();
  const attemptBudget = inspector.getByRole("spinbutton", { name: "Attempts in your scenario" });
  await attemptBudget.fill("3");
  await expect(inspector).toContainText("Estimated chance in 3 attempts: 19.56%");
  await expect(inspector).toContainText("approx. 95% range");
  await inspector.locator(".route-quantitative-evidence").scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("craft-simulation-quantitative-evidence.png") });
  await attemptBudget.fill("1.5");
  await expect(inspector.getByRole("alert")).toHaveText("Enter a non-negative whole number.");
  expect(browserErrors).toEqual([]);

  await page.getByRole("button", { name: "Dismiss notification" }).click();
  await expect(page.locator(".toast-message")).toBeHidden();
  await page.screenshot({ path: testInfo.outputPath("progression-route-playbook.png") });
});

test("announces guide provenance changes when the diagnosed route step stays the same", async ({ page }) => {
  await page.goto("/");
  await page.locator("#build-import").fill(syntheticBuild);
  await page.getByRole("button", { name: "Review import" }).click();
  const review = page.getByRole("dialog", { name: "Review imported build" });
  await review.getByRole("radio", { name: /ACTIVE/ }).check();
  await review.getByRole("button", { name: "Use ACTIVE this session" }).click();
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Progression route" }).click();

  const routePackInput = page.getByTestId("route-pack-input");
  await routePackInput.setInputFiles({
    name: "playwright-ui-fixture.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(routePack)),
  });
  await page.locator("#route-stage-select").selectOption("atlas");

  const diagnosis = page.locator(".route-diagnosis-summary");
  const announcement = page.locator(".route-diagnosis-announcement");
  await expect(diagnosis.locator(".route-diagnosis-state")).toHaveText("Ready to review");
  await expect(diagnosis.locator(".route-diagnosis-step-title")).toHaveText("Target league mechanic: Synthetic Betrayal route");
  await expect(announcement).toContainText("Guide source: Synthetic route source");
  await expect(announcement).toContainText("Declared PoE patch 3.29.3b");
  const confidence = (await diagnosis.locator(".route-diagnosis-evidence").innerText()).split(" · ")[0]!;

  const updatedRoutePack = {
    ...routePack,
    contentVersion: "3.29.3c",
    sources: routePack.sources.map((source) => source.id === "route-source"
      ? { ...source, title: "Updated synthetic route source" }
      : source),
  };
  await routePackInput.setInputFiles({
    name: "playwright-ui-fixture-provenance-updated.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(updatedRoutePack)),
  });

  await expect(diagnosis.locator(".route-diagnosis-state")).toHaveText("Ready to review");
  await expect(diagnosis.locator(".route-diagnosis-step-title")).toHaveText("Target league mechanic: Synthetic Betrayal route");
  await expect(diagnosis.locator(".route-diagnosis-evidence")).toContainText(confidence);
  await expect(announcement).toContainText("Guide source: Updated synthetic route source");
  await expect(announcement).toContainText("Declared PoE patch 3.29.3c");
});

test("announces the fallback step when a route update replaces the selected step", async ({ page }) => {
  await page.goto("/");
  await page.locator("#build-import").fill(syntheticBuild);
  await page.getByRole("button", { name: "Review import" }).click();
  const review = page.getByRole("dialog", { name: "Review imported build" });
  await review.getByRole("radio", { name: /ACTIVE/ }).check();
  await review.getByRole("button", { name: "Use ACTIVE this session" }).click();
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Progression route" }).click();
  const routePackInput = page.getByTestId("route-pack-input");
  await routePackInput.setInputFiles({
    name: "playwright-ui-fixture.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(routePack)),
  });

  const selectedStep = page.locator(".route-step-list").getByRole("button", { name: /Target league mechanic: Synthetic Betrayal route/ });
  await selectedStep.click();
  const announcement = page.locator(".route-selection-announcement");
  await expect(announcement).toContainText("Synthetic Betrayal route");

  const updatedRoutePack = {
    ...routePack,
    name: "Updated Playwright UI fixture",
    acquisitionRoutes: routePack.acquisitionRoutes.map((route) => ({
      ...route,
      id: "fixture-route-updated",
      title: "Updated Synthetic Betrayal route",
    })),
  };
  await routePackInput.setInputFiles({
    name: "playwright-ui-fixture-updated.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(updatedRoutePack)),
  });

  const fallbackStep = page.locator(".route-step-card").first();
  await expect(selectedStep).toHaveCount(0);
  await expect(fallbackStep).toHaveAttribute("aria-pressed", "true");
  await expect(announcement).toContainText("The route changed.");
  await expect(announcement).toContainText(await fallbackStep.locator("strong").innerText());
});

test("selected route step reveals its full action at the 900px minimum width", async ({ page }, testInfo) => {
  const packWithoutCraftPlan = { ...routePack, craftPlans: [] };
  await page.goto("/");
  await page.locator("#build-import").fill(syntheticBuild);
  await page.getByRole("button", { name: "Review import" }).click();
  const review = page.getByRole("dialog", { name: "Review imported build" });
  await review.getByRole("radio", { name: /ACTIVE/ }).check();
  await review.getByRole("button", { name: "Use ACTIVE this session" }).click();
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Progression route" }).click();
  await page.getByTestId("route-pack-input").setInputFiles({
    name: "playwright-ui-fixture.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(packWithoutCraftPlan)),
  });

  await page.setViewportSize({ width: 900, height: 700 });
  const clippedActionCount = await page.locator(".route-step-action").evaluateAll((actions) =>
    actions.filter((element) => element.scrollHeight > element.clientHeight + 1).length,
  );
  expect(clippedActionCount).toBe(0);
  const selectedStep = page.locator(".route-step-list").getByRole("button", { name: /Target league mechanic: Synthetic Betrayal route/ });
  await selectedStep.click();
  const selectionAnnouncement = page.locator(".route-selection-announcement");
  await expect(selectionAnnouncement).toContainText("Synthetic Betrayal route");
  await expect(selectionAnnouncement).toContainText(await selectedStep.locator(".route-status").innerText());
  const selectedEntry = selectedStep.locator("xpath=..");

  const action = selectedStep.locator(".route-step-action");
  await expect(action).toContainText("Follow the Synthetic mechanic playbook and its decision rules.");
  await expect(action).toHaveCSS("display", "block");
  expect(await action.evaluate((element) => element.scrollHeight)).toBe(await action.evaluate((element) => element.clientHeight));
  await expect(selectedEntry.locator(".route-step-evidence-summary")).toContainText("Reviewed guide");
  await expect(selectedEntry.locator(".route-step-evidence-summary")).toContainText("Synthetic route source");
  const dataGapStat = page.locator(".route-context-stat").filter({ hasText: "DATA GAPS" });
  await expect(dataGapStat).toContainText("unresolved requirements across route steps");
  await expect(dataGapStat.locator("strong")).not.toHaveText("0");

  const craftingStep = page.locator(".route-step-list").getByRole("button", { name: /Plan crafting for Torturer's Mask/ });
  await craftingStep.click();
  const craftingEntry = craftingStep.locator("xpath=..");
  await expect(craftingEntry.locator(".route-step-confidence-note"))
    .toContainText("Confidence describes evidence coverage, not a chance of success.");
  await expect(craftingEntry.locator(".route-step-confidence-note strong")).toHaveCount(0);
  await expect(craftingStep.locator(".route-step-status-explanation")).toBeHidden();
  await expect(page.locator(".route-inspector-confidence-note")).toBeHidden();
  const technicalReference = craftingEntry.locator(".route-evidence-reference");
  await expect(technicalReference.getByText("Technical reference")).toBeVisible();
  await expect(technicalReference.locator("code")).toBeHidden();
  await technicalReference.locator("summary").click();
  await expect(technicalReference.locator("code")).toBeVisible();
  await expect(craftingEntry.getByRole("button", { name: "Review character and stash" })).toBeVisible();
  await expect(craftingEntry.getByRole("button", { name: "Import reviewed guide" })).toBeVisible();
  await expect(craftingStep.locator(".route-status"))
    .toHaveText("Needs details + guide");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(900);

  await craftingEntry.getByRole("button", { name: "Review character and stash" }).click();
  await expect(page.getByRole("heading", { name: "Account & local data" })).toBeVisible();
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Progression route" }).click();
  const importDialogPromise = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Import reviewed guide" }).click();
  const importDialog = await importDialogPromise;
  await importDialog.setFiles({
    name: "playwright-ui-fixture.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(routePack)),
  });
  await expect(page.getByRole("status").filter({ hasText: "Route pack loaded. Review its sources before following a route." })).toBeVisible();
  await expect(craftingStep.locator(".route-status")).toHaveText("Needs your data");
  await expect(craftingEntry.getByRole("button", { name: "Import reviewed guide" })).toHaveCount(0);
  await page.getByRole("button", { name: "Dismiss notification" }).click();
  await craftingStep.evaluate((element) => element.scrollIntoView({ block: "start" }));
  await expect(craftingStep).toBeInViewport();
  await page.screenshot({ path: testInfo.outputPath("route-selected-900.png") });
});

test("route steps support arrow, Home, and End keyboard navigation", async ({ page }) => {
  await page.goto("/");
  await page.locator("#build-import").fill(syntheticBuild);
  await page.getByRole("button", { name: "Review import" }).click();
  const review = page.getByRole("dialog", { name: "Review imported build" });
  await review.getByRole("radio", { name: /ACTIVE/ }).check();
  await review.getByRole("button", { name: "Use ACTIVE this session" }).click();
  await page.getByTestId("route-pack-input").setInputFiles({
    name: "playwright-ui-fixture.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(routePack)),
  });

  const steps = page.locator(".route-step-card");
  await expect(steps.nth(1)).toBeVisible();
  await expect(page.locator("#route-step-keyboard-help")).toBeVisible();
  await steps.first().focus();
  await expect(steps.first()).toHaveAttribute("aria-pressed", "true");

  await page.keyboard.press("ArrowDown");
  await expect(steps.nth(1)).toBeFocused();
  await expect(steps.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".route-selection-announcement")).toContainText("Step 2 selected");

  await page.keyboard.press("End");
  await expect(steps.last()).toBeFocused();
  await expect(steps.last()).toHaveAttribute("aria-pressed", "true");

  await page.keyboard.press("Home");
  await expect(steps.first()).toBeFocused();
  await expect(steps.first()).toHaveAttribute("aria-pressed", "true");
});

test("route diagnosis opens a complete next step at the 900px minimum width", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 900, height: 800 });
  await page.goto("/");
  await page.locator("#build-import").fill(syntheticBuild);
  await page.getByRole("button", { name: "Review import" }).click();
  const review = page.getByRole("dialog", { name: "Review imported build" });
  await review.getByRole("radio", { name: /ACTIVE/ }).check();
  await review.getByRole("button", { name: "Use ACTIVE this session" }).click();
  await expect(page.getByRole("heading", { name: "Progression route" })).toBeFocused();
  const dismissNotice = page.getByRole("button", { name: "Dismiss notification" });
  const routePageBox = await page.locator(".route-page").boundingBox();
  const toastBox = await page.locator(".toast-dock").boundingBox();
  expect(routePageBox).not.toBeNull();
  expect(toastBox).not.toBeNull();
  expect(routePageBox!.y + routePageBox!.height).toBeLessThanOrEqual(toastBox!.y + 1);
  const diagnosis = page.locator(".route-diagnosis-summary");
  await expect(diagnosis).toBeInViewport();
  await expect(diagnosis.locator(".route-diagnosis-state")).toHaveText("Needs more data");
  await expect(diagnosis.locator(".route-diagnosis-reason")).toBeVisible();
  await expect(diagnosis.locator(".route-diagnosis-requirements")).toHaveCSS("font-size", "13px");
  await expect(diagnosis.getByRole("button", { name: /Open route step: / })).toHaveCSS("min-height", "42px");
  await page.screenshot({ path: testInfo.outputPath("route-toast-900x800.png") });
  if (await dismissNotice.isVisible()) await dismissNotice.click();
  await expect(page.getByRole("heading", { name: "Progression route" })).toBeFocused();

  await diagnosis.getByRole("button", { name: /Open route step: / }).click();
  const selectedStep = page.locator(".route-step-card.is-selected");
  await expect(selectedStep).toBeInViewport();
  await expect(selectedStep.locator(".route-step-action")).toHaveCSS("display", "block");

  const league = await page.locator("#league-select").boundingBox();
  const character = await page.locator("#character-select").boundingBox();
  const step = await selectedStep.boundingBox();
  expect(league?.width).toBeGreaterThanOrEqual(150);
  expect(character?.width).toBeGreaterThanOrEqual(150);
  expect((step?.y ?? Infinity) + (step?.height ?? Infinity)).toBeLessThanOrEqual(801);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(900);
  await page.screenshot({ path: testInfo.outputPath("populated-route-900x800.png") });
});

test("equally matched route variants require a local, pack-version-scoped choice", async ({ page }, testInfo) => {
  await page.goto("/");
  await page.locator("#build-import").fill(syntheticBuild);
  await page.getByRole("button", { name: "Review import" }).click();
  const review = page.getByRole("dialog", { name: "Review imported build" });
  await review.getByRole("radio", { name: /ACTIVE/ }).check();
  await review.getByRole("button", { name: "Use ACTIVE this session" }).click();
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Progression route" }).click();
  const routePackInput = page.getByTestId("route-pack-input");
  await routePackInput.setInputFiles({
    name: "route-variants.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(routeVariantPack)),
  });
  await page.locator("#route-current-level").fill("1");

  const chooser = page.locator(".route-plan-choice");
  const routeSteps = page.locator(".route-step-list");
  await expect(chooser).toBeVisible();
  await expect(chooser.getByRole("radio", { name: /Standard Witch route/ })).not.toBeChecked();
  await expect(chooser.getByRole("radio", { name: /Low-life Witch route/ })).not.toBeChecked();
  await expect(chooser).toContainText("No path is selected");
  await expect(routeSteps).toContainText("Synthetic Betrayal route");
  await expect(routeSteps).not.toContainText("Standard campaign checkpoint");
  await expect(routeSteps).not.toContainText("Low-life campaign checkpoint");
  await expect(routeSteps).not.toContainText("Standard Atlas strategy");
  await expect(routeSteps).not.toContainText("Low-life Atlas strategy");

  const coverage = page.locator(".route-coverage");
  await expect(coverage).toContainText("Choose a guide path");
  await coverage.locator("summary").click();
  await expect(coverage.locator(".route-coverage-plan")).toHaveCount(0);
  await coverage.locator("summary").click();

  await page.setViewportSize({ width: 900, height: 800 });
  await expect(chooser.getByRole("radio", { name: /Low-life Witch route/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(900);
  await chooser.scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("route-variant-choice-900.png") });

  await chooser.getByRole("radio", { name: /Low-life Witch route/ }).check();
  await expect(chooser.getByRole("radio", { name: /Low-life Witch route/ })).toBeFocused();
  await expect(page.locator(".route-plan-announcement")).toContainText("Low-life Witch route selected");
  await expect(routeSteps).toContainText("Low-life campaign checkpoint");
  await expect(routeSteps).toContainText("Synthetic Betrayal route");
  await expect(routeSteps).not.toContainText("Standard campaign checkpoint");
  await expect(routeSteps).toContainText("Low-life Atlas strategy");
  await expect(routeSteps).not.toContainText("Standard Atlas strategy");
  await expect(chooser).toContainText("Selected: Low-life Witch route");
  const diagnosis = page.locator(".route-diagnosis-summary");
  await expect(diagnosis.locator(".route-diagnosis-step-title")).toHaveText("Next checkpoint: Low-life campaign checkpoint");
  await expect(diagnosis).not.toContainText("Standard campaign checkpoint");
  await coverage.locator("summary").click();
  await expect(coverage.locator(".route-coverage-plan")).toHaveCount(1);
  await expect(coverage.locator(".route-coverage-plan")).toContainText("Low-life Witch route");
  await expect(coverage.locator(".route-coverage-plan")).toContainText("Low-life route fixture coverage.");
  await expect(coverage.locator(".route-coverage-plan")).not.toContainText("Standard route fixture coverage.");
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("ssf-companion:route-plan-choices:v1") ?? "[]")))
    .toEqual([expect.objectContaining({ packId: "playwright-route-variants", contentVersion: "3.29.3b", planId: "low-life-witch-route" })]);

  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Builds" }).click();
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Progression route" }).click();
  await expect(chooser.getByRole("radio", { name: /Low-life Witch route/ })).toBeChecked();
  await expect(routeSteps).toContainText("Low-life campaign checkpoint");
  await expect(routeSteps).toContainText("Synthetic Betrayal route");

  const updatedPack = { ...routeVariantPack, contentVersion: "3.29.3c" };
  await routePackInput.setInputFiles({
    name: "route-variants-updated.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(updatedPack)),
  });
  await expect(chooser.getByRole("radio", { name: /Standard Witch route/ })).not.toBeChecked();
  await expect(chooser.getByRole("radio", { name: /Low-life Witch route/ })).not.toBeChecked();
  await expect(routeSteps).not.toContainText("Standard campaign checkpoint");
  await expect(routeSteps).not.toContainText("Low-life campaign checkpoint");
  await expect(routeSteps).not.toContainText("Standard Atlas strategy");
  await expect(routeSteps).not.toContainText("Low-life Atlas strategy");
  await expect(coverage).toContainText("Choose a guide path");
});

test("lets a player reprioritize and set aside a goal without changing its imported build facts", async ({ page }, testInfo) => {
  await page.goto("/");
  await page.locator("#build-import").fill(syntheticBuild);
  await page.getByRole("button", { name: "Review import" }).click();
  const review = page.getByRole("dialog", { name: "Review imported build" });
  await review.getByRole("radio", { name: /ACTIVE/ }).check();
  await review.getByRole("button", { name: "Use ACTIVE this session" }).click();
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Progression route" }).click();

  await page.getByTestId("route-pack-input").setInputFiles({
    name: "goal-review-route-pack.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(routePack)),
  });

  const goals = page.locator(".route-goal-review");
  await expect(goals.locator("summary")).toContainText("1 in route");
  await goals.locator("summary").click();
  const priority = goals.getByRole("combobox", { name: "Torturer's Mask route and loot priority" });
  await priority.selectOption("5");
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.screenshot({ path: testInfo.outputPath("build-goal-review-wide.png") });
  await page.setViewportSize({ width: 900, height: 800 });
  await expect(priority).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(900);
  await page.screenshot({ path: testInfo.outputPath("build-goal-review-900px.png") });
  await page.locator("#route-stage-select").selectOption("atlas");
  const diagnosis = page.locator(".route-diagnosis-summary");
  await expect(diagnosis.locator(".route-diagnosis-reason")).toContainText("priority 5 build goal");
  await expect(page.locator(".route-step-list").getByRole("button", { name: /Target league mechanic: Synthetic Betrayal route/ })).toBeVisible();

  await goals.getByRole("checkbox", { name: "Include Torturer's Mask in route and loot priorities" }).uncheck();
  await expect(goals.locator("summary")).toContainText("0 in route · 1 set aside");
  await expect(page.locator(".route-step-list").getByRole("button", { name: /Target league mechanic: Synthetic Betrayal route/ })).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("ssf-companion:build-goal-preferences:v1") ?? "[]")))
    .toEqual([expect.objectContaining({ buildId: expect.any(String), goalId: expect.any(String), includeInRoute: false, priority: 5 })]);

  await goals.getByRole("checkbox", { name: "Include Torturer's Mask in route and loot priorities" }).check();
  await expect(page.locator(".route-step-list").getByRole("button", { name: /Target league mechanic: Synthetic Betrayal route/ })).toBeVisible();
  await priority.selectOption("default");
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("ssf-companion:build-goal-preferences:v1") ?? "[]"))).toEqual([]);
});
