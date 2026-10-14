import { expect, test } from "@playwright/test";

const rfChiefBuild = `<?xml version="1.0"?>
<PathOfBuilding>
  <Build name="Pohx RF Chief league-start fixture" className="Marauder" ascendClassName="Chieftain" level="31" mainSkillIndex="1"/>
  <Skills activeSkillSet="1"><SkillSet id="1" title="RF start"><Skill label="RF" slot="Body Armour" enabled="true" mainActiveSkill="1"><Gem nameSpec="Righteous Fire" level="12" enabled="true"/></Skill></SkillSet></Skills>
  <Items activeItemSet="1"><ItemSet id="1" title="Starter gear"/></Items>
  <Tree activeSpec="1"><Spec id="1" title="RF start" treeVersion="3_29" nodes="100,101"/></Tree>
</PathOfBuilding>`;

test("uses a session-only level to identify a fresh-character route checkpoint", async ({ page }, testInfo) => {
  await page.goto("/");
  await page.locator("#build-import").fill(rfChiefBuild);
  await page.getByRole("button", { name: "Review import" }).click();
  const review = page.getByRole("dialog", { name: "Review imported build" });
  await review.getByLabel("ACTIVE", { exact: false }).check();
  await review.getByRole("button", { name: "Use ACTIVE this session" }).click();
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Progression route" }).click();

  const packRegion = page.getByRole("region", { name: "Path of Exile 1 route guide data" });
  await packRegion.getByRole("button", { name: "Load Pohx Righteous Fire 3.29 guide data" }).click();
  const currentLevel = page.getByRole("spinbutton", { name: "Current level" });
  await expect(currentLevel).toBeVisible();
  await expect(page.locator(".route-context-note")).toContainText("session-only");
  await expect(page.locator(".route-step-list").getByRole("button", { name: /Next checkpoint/ })).toHaveCount(0);

  await page.getByLabel("Current stage").selectOption("campaign");
  await currentLevel.fill("1");
  const nextCampaignCheckpoint = page.locator(".route-step-list").getByRole("button", { name: /Next checkpoint.*Act 1–3 campaign progression/ });
  await expect(nextCampaignCheckpoint).toBeVisible();
  await expect(page.locator(".route-context-note")).toContainText("Start: Campaign · level 1.");
  await page.setViewportSize({ width: 900, height: 800 });
  const fieldRects = await page.locator(".route-context-field").evaluateAll((fields) => fields.map((field) => {
    const rect = field.getBoundingClientRect();
    return { left: rect.left, right: rect.right };
  }));
  expect(fieldRects[0].right).toBeLessThanOrEqual(fieldRects[1].left);
  await expect(page.locator(".route-context-card")).toHaveJSProperty("scrollWidth", await page.locator(".route-context-card").evaluate((element) => element.clientWidth));
  await page.locator(".route-page").evaluate((element) => { element.scrollTop = 0; });
  await page.screenshot({ path: testInfo.outputPath("fresh-level-route-900x800.png") });
  await nextCampaignCheckpoint.click();
  await expect(page.getByRole("complementary", { name: "Selected route step details" }))
    .toContainText("Player-provided current stage is Campaign and player-provided level 1.");

  await currentLevel.fill("0");
  await expect(currentLevel).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#route-current-level-error")).toContainText("whole-number level from 1 to 100");
  await expect(nextCampaignCheckpoint).toHaveCount(0);
  await currentLevel.fill("1.5");
  await expect(currentLevel).toHaveAttribute("aria-invalid", "true");
  await expect(nextCampaignCheckpoint).toHaveCount(0);
  await currentLevel.fill("1");
  await expect(nextCampaignCheckpoint).toBeVisible();

  await page.locator("#league-select").selectOption("__create");
  const leagueDialog = page.getByRole("dialog", { name: "Add a local league" });
  await leagueDialog.getByLabel("League name").fill("Session level reset league");
  await leagueDialog.getByRole("button", { name: "Add league" }).click();
  await expect(currentLevel).toHaveValue("");
  await expect(page.getByLabel("Current stage")).toHaveValue("");
  await expect(page.locator(".route-step-list").getByRole("button", { name: /Next checkpoint/ })).toHaveCount(0);

  await page.reload();
  await expect(page.locator("#route-current-level")).toHaveCount(0);
});

test("loads the bundled, source-linked Pohx RF campaign route for a matching build", async ({ page }, testInfo) => {
  const browserErrors: string[] = [];
  page.on("pageerror", (error) => browserErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") browserErrors.push(message.text());
  });

  await page.goto("/");
  await expect(page).toHaveURL("http://127.0.0.1:4173/");
  await expect(page).toHaveTitle(/SSF Companion/);
  await expect(page.locator("vite-error-overlay")).toHaveCount(0);
  await page.locator("#build-import").fill(rfChiefBuild);
  await page.getByRole("button", { name: "Review import" }).click();
  const review = page.getByRole("dialog", { name: "Review imported build" });
  await expect(review).toContainText("Pohx RF Chief league-start fixture");
  await review.getByLabel("ACTIVE", { exact: false }).check();
  await review.getByRole("button", { name: "Use ACTIVE this session" }).click();

  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Progression route" }).click();
  const packRegion = page.getByRole("region", { name: "Path of Exile 1 route guide data" });
  const loadRoute = packRegion.getByRole("button", { name: "Load Pohx Righteous Fire 3.29 guide data" });
  await expect(loadRoute).toBeEnabled();
  await loadRoute.click();
  await expect(packRegion.getByRole("status")).toContainText("PoE 3.29 · 1 progression path · 8 checkpoints · 3 activity profiles · 11 coverage claims · 2 Atlas strategies · 5 acquisition routes · 0 craft plans · 0 mechanic playbooks · 10 sources");

  const activityTarget = page.getByLabel("Build this route toward");
  await activityTarget.selectOption("optional-level-17-rf-start");
  const readiness = page.getByRole("region", { name: "Guide activity checks" });
  await expect(readiness).toContainText("Optional level-17 Righteous Fire start");
  await expect(readiness).toContainText("Not assessed");
  await expect(readiness).toContainText("No saved ACTIVE PoB calculation snapshot is available");
  await expect(readiness).toContainText("Confirm the uncapped Fire Resistance regeneration mastery");
  await expect(readiness).toContainText("The main guide route starts RF around level 30");
  const resistanceCheck = readiness.locator(".route-readiness-check").filter({ hasText: "120% uncapped Fire Resistance" });
  await expect(resistanceCheck.locator(".route-readiness-mechanics")).toContainText("Check recovery before turning on Righteous Fire");
  await expect(resistanceCheck.locator(".route-readiness-mechanics")).toContainText("character level alone does not prove RF is sustainable");

  await activityTarget.selectOption("chieftain-t16-defense-reference");
  await expect(readiness).toContainText("RF Chieftain · defense and T16 map-mod reference");
  await expect(readiness).toContainText("Guide reference · Tier 16 farming");
  await expect(readiness).toContainText("These references do not establish T16 comfort or overall readiness.");
  await expect(readiness).toContainText("7,000+ Life guide reference");
  await expect(readiness).toContainText("No saved ACTIVE PoB calculation snapshot is available; this metric was not assessed.");
  await expect(readiness).toContainText("1,000+ Life Regeneration guide reference");
  await expect(readiness).toContainText("No saved ACTIVE PoB calculation snapshot is available; this block-cap comparison was not assessed.");
  await expect(readiness).toContainText("Review block recovery and the remaining Chieftain defense layers");
  await expect(readiness).toContainText("No Regeneration");
  const mapModifierCheck = readiness.locator(".route-readiness-check").filter({ hasText: "Review rolled map modifiers against the RF cautions" });
  await expect(mapModifierCheck.locator(".route-readiness-mechanics")).toContainText("Recovery-reducing map modifiers change the risk");
  await expect(mapModifierCheck.locator(".route-readiness-mechanics")).toContainText("not an automatic map-safety check in the app");

  await activityTarget.selectOption("chieftain-beyond-block-farm");
  await expect(readiness).toContainText("RF Chieftain · Beyond farming gate");
  await expect(readiness).toContainText("recommends it only when block-based");
  await page.setViewportSize({ width: 900, height: 800 });
  await readiness.scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(900);
  await page.screenshot({ path: testInfo.outputPath("pohx-beyond-readiness-900x800.png") });
  const beyondVariantCheck = readiness.locator(".route-readiness-check").filter({ hasText: "Confirm the selected setup uses the guide's block-based variant" });
  await expect(beyondVariantCheck).toContainText("Check in game");
  await expect(beyondVariantCheck.locator(".route-readiness-mechanics")).toContainText("Pohx reserves Beyond for the block-based setup");
  const openBlockVariant = beyondVariantCheck.getByRole("button", { name: "View route details: Level 90: Review the level-90 block variant" });
  await expect(openBlockVariant).toBeVisible();
  await openBlockVariant.click();
  const blockVariantInspector = page.getByRole("complementary", { name: "Selected route step details" });
  await expect(blockVariantInspector).toContainText("at least 4% of Life when you block");
  await expect(blockVariantInspector).toContainText("does not state an item-level requirement or roll odds");
  await expect(blockVariantInspector.getByRole("button", { name: "Open source" })).toHaveCount(4);

  const mechanics = page.locator(".route-mechanics-panel");
  await expect(mechanics).toContainText("How this build works");
  await expect(mechanics.locator("details")).not.toHaveAttribute("open", "");
  await mechanics.locator("summary").click();
  await expect(mechanics).toContainText("Righteous Fire clears while Chieftain explosions reward density");
  await expect(mechanics).toContainText("The guide warns that boss damage is a limitation");
  await expect(mechanics).toContainText("Check recovery before turning on Righteous Fire");
  await expect(mechanics).toContainText("Recovery-reducing map modifiers change the risk");
  await expect(mechanics).toContainText("Move through packs and add skills for tougher targets");
  await expect(mechanics.getByRole("button", { name: /Open source:/ })).toHaveCount(10);

  const coverage = page.getByRole("region", { name: "Guide coverage" });
  await expect(coverage).toBeVisible();
  await expect(coverage).toContainText("Partial guide coverage · 11 supported scopes · 9 uncovered scopes");
  await coverage.locator("summary").click();
  await expect(coverage).toContainText("Levels 41–100 · Not covered");
  await expect(coverage).toContainText("Levels 91–94 · Not covered");
  await expect(coverage).toContainText("Campaign and Endgame · Not covered");
  await expect(coverage).toContainText("Levels 1–100 · Not covered");

  const meleeCheckpoint = page.locator(".route-step-list").getByRole("button", { name: /Act 1–3 campaign progression · levels 1–30/ });
  await expect(meleeCheckpoint).toBeVisible();
  await expect(meleeCheckpoint.locator(".route-step-action"))
    .toHaveText("Enter your current level above to identify whether this checkpoint is next.");
  await expect(meleeCheckpoint.locator(".route-step-source-meta"))
    .toHaveText("Source · Pohx's 3.29 RF Chieftain guide");
  await meleeCheckpoint.click();
  const inspector = page.getByRole("complementary", { name: "Selected route step details" });
  await expect(inspector).toContainText("Sunder with Chance to Bleed");
  await expect(inspector.getByRole("button", { name: "Open source" })).toHaveCount(1);

  const rfCheckpoint = page.locator(".route-step-list").getByRole("button", { name: /Righteous Fire start · verify sustain before switching/ });
  await expect(rfCheckpoint).toBeVisible();
  await rfCheckpoint.click();
  await expect(inspector).toContainText("120% uncapped Fire Resistance condition");
  await expect(inspector).toContainText("+20–30% Fire Resistance implicit");
  await expect(inspector).toContainText("starting +16–20% Fire Resistance craft");
  await expect(inspector).toContainText("neither source gives a deterministic SSF farm or drop estimate");
  await expect(inspector).toContainText("continue the standard guide route");
  await expect(inspector.getByRole("button", { name: "Open source" })).toHaveCount(4);

  const level100Checkpoint = page.locator(".route-step-list").getByRole("button", { name: /Compare the level-100 RF variants/ });
  await expect(level100Checkpoint).toBeVisible();
  await level100Checkpoint.click();
  await expect(inspector).toContainText("25% effect cluster setup");
  await expect(inspector).toContainText("Cogwork Ring setup");

  await page.locator("#route-stage-select").selectOption("early_mapping");
  const atlasStrategy = page.locator(".route-step-list").getByRole("button", { name: /Atlas strategy: Early SSF map sustain into density/ });
  await expect(atlasStrategy).toBeVisible();
  await atlasStrategy.click();
  await expect(inspector).toContainText("map sustain");
  await expect(inspector).toContainText("At 40 allocated Atlas points");
  await expect(inspector).toContainText("Breach rares and the Vruun encounter can be dangerous");
  await expect(inspector.getByRole("button", { name: "Open source" })).toHaveCount(1);

  const harvestPlan = page.locator(".route-step-list").getByRole("button", { name: /Atlas strategy: Alternative: early Harvest for an Elder helmet or Shaper shield/ });
  await expect(harvestPlan).toBeVisible();
  await harvestPlan.click();
  await expect(inspector).toContainText("Harvest Lifeforce");
  await expect(inspector).toContainText("Elder/Shaper influenced bases for the selected build goal");
  await expect(inspector).toContainText("At 80 allocated Atlas points");
  await expect(inspector).toContainText("Destructive Play");
  await expect(inspector).toContainText("1,000 blue Lifeforce");
  await expect(inspector).toContainText("not the standard RF plus Fire Trap setup");
  await expect(inspector.getByRole("button", { name: "Open source" })).toHaveCount(3);
  await page.screenshot({ path: testInfo.outputPath("pohx-harvest-strategy-inspector.png") });
  await expect(page).toHaveURL("http://127.0.0.1:4173/");
  await expect(page.locator("vite-error-overlay")).toHaveCount(0);
  await page.setViewportSize({ width: 900, height: 800 });
  await page.evaluate(() => window.scrollTo(0, 0));
  const compactOverflow = await page.evaluate(() => [".route-context-card", ".route-coverage", ".route-coverage-list", ".route-tree-data", ".route-tree-data-controls"]
    .map((selector) => {
      const element = document.querySelector(selector);
      return element ? element.scrollWidth > element.clientWidth + 1 : true;
    }));
  expect(compactOverflow).toEqual([false, false, false, false, false]);
  await coverage.locator("summary").click();
  await page.locator(".route-page").evaluate((element) => { element.scrollTop = 0; });
  await page.screenshot({ path: testInfo.outputPath("pohx-route-900x800.png") });
  expect(browserErrors).toEqual([]);
});
