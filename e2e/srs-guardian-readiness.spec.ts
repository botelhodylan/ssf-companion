import { expect, test } from "@playwright/test";

const srsGuardianBuild = `<?xml version="1.0"?>
<PathOfBuilding>
  <Build name="SRS Guardian readiness fixture" className="Templar" ascendClassName="Guardian" level="1" mainSkillIndex="1"/>
  <Skills activeSkillSet="1"><SkillSet id="1" title="Main"><Skill label="SRS" slot="Body Armour" enabled="true" mainActiveSkill="1">
    <Gem nameSpec="Summon Raging Spirit" level="20" quality="20" enabled="true"/>
    <Gem nameSpec="Minion Damage Support" level="20" quality="20" enabled="true"/>
    <Gem nameSpec="Unleash Support" level="20" quality="20" enabled="true"/>
    <Gem nameSpec="Elemental Damage with Attacks Support" level="20" quality="20" enabled="true"/>
    <Gem nameSpec="Multistrike Support" level="20" quality="15" enabled="true"/>
  </Skill></SkillSet></Skills>
  <Items activeItemSet="1">
    <Item id="1">Rarity: RARE
Dread Cowl
Bone Helmet
Item Class: Helmets
--------
Item Level: 84
+1 to Level of all Minion Skill Gems
+68 to maximum Life</Item>
    <ItemSet id="1" title="Gear"><Slot name="Helmet" itemId="1"/></ItemSet>
  </Items>
  <Tree activeSpec="1"><Spec id="1" title="Main" treeVersion="3_29" nodes="100,101"/></Tree>
</PathOfBuilding>`;

const srsGuardianTargetBuild = srsGuardianBuild
  .replace("SRS Guardian readiness fixture", "SRS Guardian target fixture")
  .replace(
    '<Gem nameSpec="Multistrike Support" level="20" quality="15" enabled="true"/>',
    '<Gem nameSpec="Multistrike Support" level="20" quality="15" enabled="true"/><Gem nameSpec="Melee Splash Support" level="20" quality="20" enabled="true"/>',
  )
  .replace("+1 to Level of all Minion Skill Gems", "+2 to Level of all Minion Skill Gems");

test("compares a reviewed guide's activity checks with the ACTIVE PoB snapshot", async ({ page }, testInfo) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.addInitScript(() => {
    const clipboardState = { text: "", fail: false };
    Object.defineProperty(window, "__testReadinessClipboard", { configurable: true, value: clipboardState });
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (text: string) => {
        if (clipboardState.fail) throw new Error("Clipboard unavailable");
        clipboardState.text = text;
      } },
    });
  });
  await page.goto("/");
  await page.locator("#build-import").fill(srsGuardianBuild);
  await page.getByRole("button", { name: "Review import" }).click();
  const review = page.getByRole("dialog", { name: "Review imported build" });
  await expect(review).toContainText("SRS Guardian readiness fixture");
  await review.getByLabel("ACTIVE", { exact: false }).check();
  await review.getByRole("button", { name: "Use ACTIVE this session" }).click();

  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Builds" }).click();
  await page.getByRole("button", { name: "Import build" }).click();
  await page.locator("#build-import").fill(srsGuardianTargetBuild);
  await page.getByRole("button", { name: "Review import" }).click();
  const targetReview = page.getByRole("dialog", { name: "Review imported build" });
  await targetReview.getByLabel("NEXT", { exact: false }).check();
  await targetReview.getByRole("button", { name: "Use NEXT this session" }).click();

  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Progression route" }).click();
  const guideData = page.getByRole("region", { name: "Path of Exile 1 route guide data" });
  await page.setViewportSize({ width: 900, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(900);
  await guideData.getByRole("button", { name: "Load Thy SRS Guardian 3.29 guide data" }).click();
  await expect(guideData.getByRole("status")).toContainText("4 activity profiles");
  await page.getByRole("spinbutton", { name: "Current level" }).fill("1");
  const levelFourCheckpoint = page.locator(".route-step-card").filter({ hasText: "After Mud Flats and Hailrake" });
  await expect(levelFourCheckpoint).toContainText("Next checkpoint");
  await expect(levelFourCheckpoint).toContainText("NEXT CHECKPOINT · level 4");
  const guideButtonRects = await guideData.locator(".route-tree-data-controls > .button").evaluateAll((elements) =>
    elements.map((element) => {
      const { left, right, top, bottom } = element.getBoundingClientRect();
      return { left, right, top, bottom };
    }),
  );
  for (let index = 0; index < guideButtonRects.length; index += 1) {
    for (const next of guideButtonRects.slice(index + 1)) {
      const current = guideButtonRects[index];
      if (!current) continue;
      expect(current.right <= next.left || next.right <= current.left || current.bottom <= next.top || next.bottom <= current.top).toBe(true);
    }
  }
  await page.setViewportSize({ width: 1440, height: 1000 });

  const panel = page.getByRole("region", { name: "Guide activity checks" });
  const activityTarget = page.getByLabel("Build this route toward");
  const mechanics = page.locator(".route-mechanics-panel");
  await expect(mechanics).toContainText("How this build works");
  await expect(mechanics.locator("details")).not.toHaveAttribute("open", "");
  await mechanics.locator("summary").click();
  await expect(mechanics).toContainText("selected guide author’s explanations of the matched build");
  await expect(mechanics).toContainText("Minion levels establish the damage base");
  await expect(mechanics).toContainText("Defense comes from layers with upkeep");
  await expect(mechanics).toContainText("A trigger wand automates support actions");
  await expect(mechanics.getByRole("button", { name: /Open source: Thy's SRS Guardian SSF League Starter/ })).toHaveCount(7);
  await expect(panel).toContainText("Creator-reported checkpoint");
  await expect(panel).toContainText("2-Voidstone guide checkpoint");
  await expect(panel).toContainText("Guide-stated requirements");
  await expect(panel).toContainText("4-Voidstone boss setup");
  const sixLinkCheck = panel.locator(".route-readiness-check").filter({ hasText: "Six-link main skill" });
  const qualityCheck = panel.locator(".route-readiness-check").filter({ hasText: "Main-skill supports at 20% quality" });
  await expect(sixLinkCheck.locator(".route-readiness-mechanics")).toContainText("Why this matters to this build");
  await expect(sixLinkCheck.locator(".route-readiness-mechanics")).toContainText("Several scaling layers multiply together");
  await expect(sixLinkCheck.locator(".route-readiness-mechanics")).toContainText("support and enemy damage modifiers");
  await expect(sixLinkCheck.locator(".route-readiness-mechanics-sources").getByRole("button", { name: /Thy's SRS Guardian SSF League Starter/ })).toHaveCount(1);
  const fiveLinkCheck = panel.locator(".route-readiness-check").filter({ hasText: "Five-link main skill" });
  await expect(fiveLinkCheck.locator(".route-readiness-mechanics")).toContainText("Why this matters to this build");
  await expect(fiveLinkCheck.locator(".route-readiness-mechanics")).toContainText("support and enemy damage modifiers");
  const spectreCheck = panel.locator(".route-readiness-check").filter({ hasText: "Review the guide's core spectres in game" });
  await expect(spectreCheck).toContainText("Check in game");
  await expect(spectreCheck.locator(".route-readiness-mechanics")).toContainText("Core spectres add charge and speed support");
  await expect(spectreCheck.locator(".route-readiness-mechanics")).toContainText("Carnage Chieftain");
  await expect(spectreCheck.locator(".route-readiness-mechanics")).toContainText("Forest Warrior");
  await expect(spectreCheck.locator(".route-readiness-mechanics-sources").getByRole("button", { name: /Thy's SRS Guardian SSF League Starter/ })).toHaveCount(1);
  const spectreRouteButton = spectreCheck.getByRole("button", { name: "View route details: Set up the guide's core spectres" });
  await expect(spectreRouteButton).toBeVisible();
  const level90Check = panel.locator(".route-readiness-check").filter({ hasText: "Level 90 build snapshot" });
  const level90RouteButton = level90Check.getByRole("button", { name: "View route details: Level 90: Five-link · 2-Voidstone guide checkpoint" });
  await expect(level90RouteButton).toBeVisible();
  await expect(panel).toContainText("Matches guide check");
  await expect(panel).toContainText("Below guide check");
  await expect(panel).toContainText("Check in game");
  await expect(panel).toContainText("Comparing ACTIVE and NEXT target");
  await expect(panel).toContainText("Target NEXT · SRS Guardian target fixture");
  await expect(panel).toContainText("ACTIVE build: 4 main-skill supports");
  await expect(panel).toContainText("NEXT target build: 5 main-skill supports · guide lists 5");
  await expect(panel).toContainText("3/4 meet 20%");
  await expect(panel).toContainText("4/5 meet 20%");
  const sixLinkRouteButton = panel.getByRole("button", { name: "View route details: Atlas strategy: Post-2-Voidstone strongboxes for the 4-Voidstone six-link" });
  await expect(sixLinkRouteButton).toBeVisible();
  await expect(spectreRouteButton).toBeVisible();
  const mavenProgressCheck = panel.locator(".route-readiness-check").filter({ hasText: "Review Maven invitation progress toward four Voidstones" });
  const mavenRouteButton = mavenProgressCheck.getByRole("button", { name: "View route details: Atlas strategy: Maven invitations toward four Voidstones" });
  await expect(mavenRouteButton).toBeVisible();
  await expect(panel).toContainText("T16.5 / Nightmare map search");
  await expect(panel).toContainText("Copy this source-supplied string into the in-game map search.");
  const copyButton = panel.getByRole("button", { name: "Copy T16.5 / Nightmare map search string" });
  await copyButton.click();
  await expect(panel.getByRole("status")).toContainText("Copied to clipboard");
  expect(await page.evaluate(() => (window as unknown as { __testReadinessClipboard: { text: string } }).__testReadinessClipboard.text))
    .toBe('!tanc|ce c|efl|fe a|r at|ur$|efe|vola|r li|tiles$|acl|non|gen|get" "y: r" !tified');
  await page.evaluate(() => { (window as unknown as { __testReadinessClipboard: { fail: boolean } }).__testReadinessClipboard.fail = true; });
  await copyButton.click();
  await expect(panel.getByRole("status")).toContainText("Clipboard unavailable. Select and copy the text.");
  const searchableText = panel.getByRole("textbox", { name: "T16.5 / Nightmare map search string" });
  await expect(searchableText).toHaveAttribute("readonly", "");
  await expect(searchableText).toHaveValue('!tanc|ce c|efl|fe a|r at|ur$|efe|vola|r li|tiles$|acl|non|gen|get" "y: r" !tified');
  await page.evaluate(() => { (window as unknown as { __testReadinessClipboard: { fail: boolean } }).__testReadinessClipboard.fail = false; });
  await copyButton.click();
  await expect(panel.getByRole("status")).toContainText("Copied to clipboard");
  await expect(panel.getByRole("button", { name: /Thy's SRS Guardian SSF League Starter/ })).toHaveCount(6);
  await page.getByRole("button", { name: "Dismiss notification" }).click();
  await searchableText.scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("readiness-1440x1000-viewport.png") });

  const targetBounds = await activityTarget.boundingBox();
  const diagnosisBounds = await page.locator(".route-diagnosis-summary").boundingBox();
  expect(targetBounds && diagnosisBounds && targetBounds.y < diagnosisBounds.y).toBe(true);
  await activityTarget.selectOption("optional-plus-two-minion-helmet");
  await expect(panel.locator(".route-readiness-profile")).toHaveCount(1);
  await expect(panel.locator(".route-readiness-profile").first()).toContainText("Optional gear target");
  const helmetCheck = panel.locator(".route-readiness-check").filter({ hasText: "Saved helmet has +2 to Level of all Minion Skill Gems" });
  await expect(helmetCheck).toContainText("Not listed");
  await expect(helmetCheck).toContainText("Not listed in saved PoB");
  await expect(helmetCheck).toContainText("Target NEXT · SRS Guardian target fixture");
  await expect(helmetCheck).toContainText("Listed");
  await expect(helmetCheck.locator(".route-readiness-mechanics")).toContainText("Minion levels establish the damage base");
  const helmetRouteButton = helmetCheck.getByRole("button", { name: "View route details: Pursue the optional +2 Minion helmet" });
  await expect(helmetRouteButton).toBeVisible();
  await helmetRouteButton.click();
  const helmetRouteDetails = page.getByRole("complementary", { name: "Selected route step details" });
  await expect(helmetRouteDetails).toContainText("3 Crystallized Rancours");
  await expect(helmetRouteDetails).toContainText("Source-reported rate");
  await expect(helmetRouteDetails).toContainText("Chance per attempt: 9.09%");
  await expect(helmetRouteDetails).toContainText("no sample size or calculation method");
  const attemptBudget = helmetRouteDetails.getByLabel("Attempts in your scenario");
  await attemptBudget.fill("3");
  await expect(helmetRouteDetails).toContainText("Estimated chance in 3 attempts: 24.87%");
  await expect(helmetRouteDetails).toContainText("no Anomaly map count or Crystallized Rancour rate");

  await activityTarget.selectOption("four-voidstone-setup");
  await expect(panel.locator(".route-readiness-profile")).toHaveCount(1);
  await expect(panel.locator(".route-readiness-profile").first()).toContainText("4-Voidstone boss setup");
  await expect(qualityCheck).toContainText("3/4 meet 20% · Saved ACTIVE PoB estimate: 5 Gemcutter's Prisms (Multistrike Support 15% → 20%); stash unknown.");
  await expect(qualityCheck).toContainText("4/5 meet 20% · Saved NEXT target PoB estimate: 5 Gemcutter's Prisms (Multistrike Support 15% → 20%); stash unknown.");
  await expect(qualityCheck.locator(".route-readiness-mechanics")).toContainText("Why this matters to this build");
  await expect(qualityCheck.locator(".route-readiness-mechanics")).toContainText("support and enemy damage modifiers");
  await expect(qualityCheck.locator(".route-readiness-check-copy")).toContainText("Uses saved PoB quality only; in-game gem quality is not checked.");
  await expect(qualityCheck.locator(".route-readiness-gap-routes > strong")).toHaveText("Route for ACTIVE build");
  await expect(qualityCheck.locator(".route-readiness-mechanics-sources").getByRole("button", { name: /Thy's SRS Guardian SSF League Starter/ })).toHaveCount(1);
  const qualityRouteButton = qualityCheck.getByRole("button", { name: "View route details: Raise main-skill supports to 20% quality" });
  await expect(qualityRouteButton).toBeVisible();
  await qualityRouteButton.click();
  const qualityRouteDetails = page.getByRole("complementary", { name: "Selected route step details" });
  await expect(qualityRouteDetails).toContainText("Raise main-skill supports to 20% quality");
  await expect(qualityRouteDetails).toContainText("one Gemcutter's Prism raises gem quality by 1%");
  await expect(qualityRouteDetails).toContainText("combined quality is at least 40%");
  await expect(qualityRouteDetails).toContainText("no Gemcutter's Prism farm rate, map count, or time estimate");
  await expect(qualityRouteDetails.locator(".route-evidence-link")).toHaveCount(2);
  const diagnosis = page.locator(".route-diagnosis-summary");
  const activityOrdering = diagnosis.locator(".route-diagnosis-order-details");
  await expect(activityOrdering.locator("summary")).toHaveText("How guide checks are ordered");
  await expect(activityOrdering).not.toHaveAttribute("open", "");
  await expect(diagnosis).toContainText("Guide role and cited-route availability shape the order");
  await activityOrdering.locator("summary").click();
  await expect(activityOrdering).toContainText("target gate, build requirement, comfort support, then reference");
  await expect(diagnosis.locator(".route-diagnosis-activity-gap").first()).toContainText("Build requirement");
  await expect(diagnosis).toContainText("Selected activity “4-Voidstone boss setup”: Main-skill supports at 20% quality is below its guide check and ranks first among confirmed gaps with a ready route.");
  await mavenRouteButton.click();
  const selectedRouteDetails = page.getByRole("complementary", { name: "Selected route step details" });
  await expect(selectedRouteDetails).toContainText("Maven invitations toward four Voidstones");
  await expect(selectedRouteDetails).toContainText("Maven Boss Rushing (103 points)");
  await expect(selectedRouteDetails).toContainText("no invitation drop rate, map count, or time estimate");
  await expect(selectedRouteDetails.locator(".route-evidence-link")).toHaveCount(2);
  await spectreRouteButton.click();
  await expect(selectedRouteDetails).toContainText("Set up the guide's core spectres");
  await expect(selectedRouteDetails).toContainText("Carnage Chieftain");
  await expect(selectedRouteDetails).toContainText("Frenzy charges");
  await expect(selectedRouteDetails).toContainText("Host Chieftain");
  await expect(selectedRouteDetails).toContainText("Forest Warrior");
  await expect(selectedRouteDetails).toContainText("Ritual yield rate");
  await expect(selectedRouteDetails).toContainText("Thy's SRS Guardian SSF League Starter [3.29]");
  await page.locator(".route-page").evaluate((element) => element.scrollTo(0, 0));
  await page.screenshot({ path: testInfo.outputPath("activity-target-diagnosis-1440x1000.png") });
  const savedActivityTargets = await page.evaluate(() => JSON.parse(localStorage.getItem("ssf-companion:route-activity-targets:v1") ?? "[]") as { profileId: string }[]);
  expect(savedActivityTargets.some((target) => target.profileId === "four-voidstone-setup")).toBe(true);
  await activityTarget.selectOption("");
  await expect(page.locator("#route-activity-target-help")).toContainText("saved on this device");
  await expect(panel.locator(".route-readiness-profile")).toHaveCount(4);
  await expect(panel.locator(".route-readiness-profile").nth(0)).toContainText("2-Voidstone guide checkpoint");
  await expect(panel.locator(".route-readiness-profile").nth(1)).toContainText("4-Voidstone boss setup");
  await activityTarget.selectOption("four-voidstone-setup");

  await page.setViewportSize({ width: 900, height: 800 });
  await diagnosis.locator('[aria-labelledby="route-diagnosis-activity-heading"]').scrollIntoViewIfNeeded();
  await sixLinkCheck.scrollIntoViewIfNeeded();
  const inlineMechanicsBounds = await sixLinkCheck.locator(".route-readiness-mechanics").boundingBox();
  expect(inlineMechanicsBounds).not.toBeNull();
  expect(inlineMechanicsBounds!.x + inlineMechanicsBounds!.width).toBeLessThanOrEqual(900);
  await spectreCheck.scrollIntoViewIfNeeded();
  const spectreMechanicsBounds = await spectreCheck.locator(".route-readiness-mechanics").boundingBox();
  expect(spectreMechanicsBounds).not.toBeNull();
  expect(spectreMechanicsBounds!.x + spectreMechanicsBounds!.width).toBeLessThanOrEqual(900);
  const spectreRouteButtonBounds = await spectreRouteButton.boundingBox();
  expect(spectreRouteButtonBounds).not.toBeNull();
  expect(spectreRouteButtonBounds!.x + spectreRouteButtonBounds!.width).toBeLessThanOrEqual(900);
  await page.screenshot({ path: testInfo.outputPath("spectre-check-900x800.png") });
  await qualityCheck.scrollIntoViewIfNeeded();
  const qualityMechanicsBounds = await qualityCheck.locator(".route-readiness-mechanics").boundingBox();
  expect(qualityMechanicsBounds).not.toBeNull();
  expect(qualityMechanicsBounds!.x + qualityMechanicsBounds!.width).toBeLessThanOrEqual(900);
  const qualityRouteButtonBounds = await qualityRouteButton.boundingBox();
  expect(qualityRouteButtonBounds).not.toBeNull();
  expect(qualityRouteButtonBounds!.x + qualityRouteButtonBounds!.width).toBeLessThanOrEqual(900);
  await page.screenshot({ path: testInfo.outputPath("support-quality-check-900x800.png") });
  await activityTarget.selectOption("optional-plus-two-minion-helmet");
  await helmetCheck.scrollIntoViewIfNeeded();
  const helmetMechanicsBounds = await helmetCheck.locator(".route-readiness-mechanics").boundingBox();
  expect(helmetMechanicsBounds).not.toBeNull();
  expect(helmetMechanicsBounds!.x + helmetMechanicsBounds!.width).toBeLessThanOrEqual(900);
  await page.screenshot({ path: testInfo.outputPath("activity-target-diagnosis-900x800.png") });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(900);
  await activityTarget.selectOption("four-voidstone-setup");
  await expect(mechanics).toContainText("The late energy-shield package has gear conditions");
  await sixLinkRouteButton.click();
  const selectedRouteStep = page.locator(".route-step-card.is-selected");
  await expect(selectedRouteStep).toContainText("Post-2-Voidstone strongboxes for the 4-Voidstone six-link");
  await expect(selectedRouteDetails).toContainText("Buffs & Blasting Strongboxes (117 points)");
  await expect(selectedRouteDetails).toContainText("Confirm in game that the character has earned 2 Voidstones");
  await expect(selectedRouteDetails.locator(".route-evidence-link")).toHaveCount(2);
  await expect(page.locator(".route-selection-announcement")).toHaveText("Linked route step opened from an activity check.");
  await activityTarget.selectOption("");
  await searchableText.scrollIntoViewIfNeeded();
  await mechanics.screenshot({ path: testInfo.outputPath("build-mechanics-900x800.png") });
  await page.screenshot({ path: testInfo.outputPath("readiness-900x800-viewport.png") });
  await panel.screenshot({ path: testInfo.outputPath("readiness-profiles-900x800.png") });
  expect(pageErrors).toEqual([]);
});
