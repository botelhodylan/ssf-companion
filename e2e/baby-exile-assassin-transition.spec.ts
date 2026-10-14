import { expect, test, type Page } from "@playwright/test";

const activePconcBuild = `<?xml version="1.0"?>
<PathOfBuilding>
  <Build name="PConC Assassin current setup" className="Shadow" ascendClassName="Assassin" level="88" mainSkillIndex="1"/>
  <Skills activeSkillSet="1"><SkillSet id="1" title="PConC"><Skill label="Main" slot="Body Armour" enabled="true" mainActiveSkill="1">
    <Gem nameSpec="Poisonous Concoction of Bouncing" level="20" quality="20" enabled="true"/>
    <Gem nameSpec="Deadly Ailments Support" level="20" quality="20" enabled="true"/>
  </Skill></SkillSet></Skills>
  <Items activeItemSet="1"><ItemSet id="1" title="Gear"/></Items>
  <Tree activeSpec="1"><Spec id="1" title="Main" treeVersion="3_29" nodes="100,101"/></Tree>
</PathOfBuilding>`;

const lightningStrikeTarget = `<?xml version="1.0"?>
<PathOfBuilding>
  <Build name="Lightning Strike target" className="Shadow" ascendClassName="Assassin" level="95" mainSkillIndex="1"/>
  <Skills activeSkillSet="1"><SkillSet id="1" title="Lightning Strike"><Skill label="Main" slot="Body Armour" enabled="true" mainActiveSkill="1">
    <Gem nameSpec="Vaal Lightning Strike" level="20" quality="20" enabled="true"/>
    <Gem nameSpec="Multistrike Support" level="20" quality="20" enabled="true"/>
  </Skill></SkillSet></Skills>
  <Items activeItemSet="1"><ItemSet id="1" title="Gear"/></Items>
  <Tree activeSpec="1"><Spec id="1" title="Main" treeVersion="3_29" nodes="100,101"/></Tree>
</PathOfBuilding>`;

const activeClawBuild = `<?xml version="1.0"?>
<PathOfBuilding>
  <Build name="PConC Assassin claw check" className="Shadow" ascendClassName="Assassin" level="88" mainSkillIndex="1"/>
  <Skills activeSkillSet="1"><SkillSet id="1" title="PConC"><Skill label="Main" slot="Body Armour" enabled="true" mainActiveSkill="1">
    <Gem nameSpec="Poisonous Concoction of Bouncing" level="20" quality="20" enabled="true"/>
    <Gem nameSpec="Deadly Ailments Support" level="20" quality="20" enabled="true"/>
  </Skill></SkillSet></Skills>
  <Items activeItemSet="1"><ItemSet id="1" title="Gear"><Slot name="Weapon 1" itemId="1"/></ItemSet>
    <Item id="1">Rarity: RARE
Spark Bite
Gemini Claw
Item Class: Claws
--------
Elemental Damage: 50-150, 80-160
Attacks per Second: 1.60
--------
Adds 50 to 150 Cold Damage
Adds 80 to 160 Lightning Damage</Item>
  </Items>
  <Tree activeSpec="1"><Spec id="1" title="Main" treeVersion="3_29" nodes="100,101"/></Tree>
</PathOfBuilding>`;

const targetClawBuild = `<?xml version="1.0"?>
<PathOfBuilding>
  <Build name="Lightning Strike claw target" className="Shadow" ascendClassName="Assassin" level="95" mainSkillIndex="1"/>
  <Skills activeSkillSet="1"><SkillSet id="1" title="Lightning Strike"><Skill label="Main" slot="Body Armour" enabled="true" mainActiveSkill="1">
    <Gem nameSpec="Vaal Lightning Strike" level="20" quality="20" enabled="true"/>
    <Gem nameSpec="Multistrike Support" level="20" quality="20" enabled="true"/>
  </Skill></SkillSet></Skills>
  <Items activeItemSet="1"><ItemSet id="1" title="Gear"><Slot name="Weapon 1" itemId="1"/></ItemSet>
    <Item id="1">Rarity: RARE
Thunder Bite
Gemini Claw
Item Class: Claws
--------
Elemental Damage: 100-300 (augmented), 100-200
Attacks per Second: 1.30 (augmented)
--------
Adds 100 to 300 Lightning Damage
Adds 100 to 200 Cold Damage</Item>
  </Items>
  <Tree activeSpec="1"><Spec id="1" title="Main" treeVersion="3_29" nodes="100,101"/></Tree>
</PathOfBuilding>`;

async function importBuildForRole(page: Page, xml: string, role: "ACTIVE" | "NEXT") {
  await page.locator("#build-import").fill(xml);
  await page.getByRole("button", { name: "Review import" }).click();
  const review = page.getByRole("dialog", { name: "Review imported build" });
  await review.getByLabel(role, { exact: false }).check();
  await review.getByRole("button", { name: `Use ${role} this session` }).click();
}

async function openAssassinTransition(page: Page) {
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Progression route" }).click();
  const guideData = page.getByRole("region", { name: "Path of Exile 1 route guide data" });
  await guideData.getByRole("button", { name: "Load Baby Exile PConC Assassin 3.29 guide data" }).click();
  await page.getByLabel("Build this route toward").selectOption("pconc-to-lightning-strike-transition");
}

test("loads the exact-match 3.29 Assassin route and compares transition-gem facts", async ({ page }, testInfo) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.goto("/");
  await page.locator("#build-import").fill(activePconcBuild);
  await page.getByRole("button", { name: "Review import" }).click();
  const activeReview = page.getByRole("dialog", { name: "Review imported build" });
  await activeReview.getByLabel("ACTIVE", { exact: false }).check();
  await activeReview.getByRole("button", { name: "Use ACTIVE this session" }).click();

  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Builds" }).click();
  await page.getByRole("button", { name: "Import build" }).click();
  await page.locator("#build-import").fill(lightningStrikeTarget);
  await page.getByRole("button", { name: "Review import" }).click();
  const targetReview = page.getByRole("dialog", { name: "Review imported build" });
  await targetReview.getByLabel("NEXT", { exact: false }).check();
  await targetReview.getByRole("button", { name: "Use NEXT this session" }).click();

  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Progression route" }).click();
  const guideData = page.getByRole("region", { name: "Path of Exile 1 route guide data" });
  await guideData.getByRole("button", { name: "Load Baby Exile PConC Assassin 3.29 guide data" }).click();
  await expect(guideData.getByRole("status")).toContainText("Baby Exile's PConC Assassin · 3.29 transition and Atlas data (partial) · PoE 3.29 · 1 progression path · 0 checkpoints · 1 activity profile · 6 coverage claims · 3 Atlas strategies · 0 acquisition routes · 0 craft plans · 0 mechanic playbooks · 7 sources");

  const panel = page.getByRole("region", { name: "Guide activity checks" });
  await expect(panel).toContainText("PConC to Lightning Strike transition checklist");
  await page.getByLabel("Build this route toward").selectOption("pconc-to-lightning-strike-transition");
  await expect(panel).toContainText("ACTIVE build: the selected active skill groups do not list “Vaal Lightning Strike”; its level was not assessed.");
  await expect(panel).toContainText("Target NEXT · Lightning Strike target");
  await expect(panel).toContainText("NEXT target build: “Vaal Lightning Strike” level 20 · guide lists 20");
  await expect(panel).toContainText("NEXT target build: “Vaal Lightning Strike” quality 20 · guide lists 20");
  await expect(panel).toContainText("Prepare a claw around 400–500+ elemental DPS");
  await expect(panel).toContainText("Confirm at least 2 total Pierce");

  const checkWithLabel = (label: string) => panel.locator(".route-readiness-check").filter({ hasText: label });
  const vaalLevelCheck = checkWithLabel("Vaal Lightning Strike at level 20");
  await expect(vaalLevelCheck.locator(".route-readiness-mechanics")).toContainText("single-target burst");
  await expect(vaalLevelCheck.locator(".route-readiness-mechanics")).toContainText("does not calculate a level or quality breakpoint");
  await expect(vaalLevelCheck.locator(".route-readiness-mechanics-sources")).toContainText("Baby Exile's 3.29 PConC and Lightning Strike Assassin");

  const clawCheck = checkWithLabel("Prepare a claw around 400–500+ elemental DPS");
  await expect(clawCheck.locator(".route-readiness-mechanics")).toContainText("not a universal DPS threshold");
  await expect(clawCheck.locator(".route-readiness-check-status").first()).toContainText("Check in game");
  await expect(clawCheck.locator(".route-readiness-check-status").nth(1)).toContainText("Not assessed");
  await expect(clawCheck.locator(".route-readiness-calculation").first()).toContainText("no item details are recorded");
  const clawRouteButton = clawCheck.getByRole("button", { name: "View route details: Farm Essences and roll a Lightning Strike claw" });
  await expect(clawRouteButton).toBeVisible();
  await clawRouteButton.click();
  const clawRoute = page.getByRole("complementary", { name: "Selected route step details" });
  await expect(clawRoute).toContainText("Farm Essences and roll a Lightning Strike claw");
  await expect(clawRoute).toContainText("43-point Essence and sustain Atlas option");
  await expect(clawRoute).toContainText("guaranteed added-Lightning-Damage weapon prefix");
  await expect(clawRoute).toContainText("Review the saved PoB property calculation when complete");
  await expect(clawRoute).toContainText("No Essence drop rate, craft success chance, expected attempt count");
  await expect(clawCheck.locator(".route-readiness-check-status").first()).toContainText("Check in game");
  await expect(checkWithLabel("Confirm at least 2 total Pierce").locator(".route-readiness-mechanics")).toHaveCount(0);
  await expect(checkWithLabel("Confirm +1 additional non-Vaal strike target").locator(".route-readiness-mechanics")).toHaveCount(0);

  const mechanics = page.locator(".route-mechanics-panel");
  await expect(mechanics).toContainText("How this build works");
  await mechanics.locator("summary").click();
  await expect(mechanics).toContainText("Lightning Strike is a gear-gated transition");
  await expect(mechanics).toContainText("The creator separates mapping defense from boss defense");

  const dismissNotice = page.getByRole("button", { name: "Dismiss notification" });
  if (await dismissNotice.isVisible()) await dismissNotice.click();
  await page.setViewportSize({ width: 900, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(900);
  await page.screenshot({ path: testInfo.outputPath("assassin-transition-900px.png") });
  await page.setViewportSize({ width: 1440, height: 960 });
  await expect(page.locator(".route-diagnosis-summary")).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("assassin-transition-1440px.png") });
  expect(pageErrors).toEqual([]);
});

test("calculates and compares saved ACTIVE and target claw properties inline", async ({ page }, testInfo) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.goto("/");
  await importBuildForRole(page, activeClawBuild, "ACTIVE");
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Builds" }).click();
  await page.getByRole("button", { name: "Import build" }).click();
  await importBuildForRole(page, targetClawBuild, "NEXT");
  await openAssassinTransition(page);

  const panel = page.getByRole("region", { name: "Guide activity checks" });
  const clawCheck = panel.locator(".route-readiness-check").filter({ hasText: "Prepare a claw around 400–500+ elemental DPS" });
  await expect(clawCheck.locator(".route-readiness-check-status-row").first()).toContainText("Below guide check");
  await expect(clawCheck.locator(".route-readiness-calculation").first()).toContainText("50–150, 80–160");
  await expect(clawCheck.locator(".route-readiness-calculation").first()).toContainText("(100 + 120) average damage per attack × 1.6 attacks/s = 352 weapon elemental DPS");
  await expect(clawCheck.locator(".route-readiness-check-status-row").nth(1)).toContainText("Target NEXT · Lightning Strike claw target");
  await expect(clawCheck.locator(".route-readiness-check-status-row").nth(1)).toContainText("Matches guide check");
  await expect(clawCheck.locator(".route-readiness-calculation").nth(1)).toContainText("200 + 150");
  await expect(clawCheck.locator(".route-readiness-calculation").nth(1)).toContainText("455 weapon elemental DPS");

  await clawCheck.scrollIntoViewIfNeeded();
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.screenshot({ path: testInfo.outputPath("assassin-claw-calculation-1440px.png") });
  await page.setViewportSize({ width: 900, height: 800 });
  await clawCheck.scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(900);
  await page.screenshot({ path: testInfo.outputPath("assassin-claw-calculation-900px.png") });

  const clawRouteButton = clawCheck.getByRole("button", { name: "View route details: Farm Essences and roll a Lightning Strike claw" });
  await expect(clawRouteButton).toBeVisible();
  await clawRouteButton.click();
  const clawRoute = page.getByRole("complementary", { name: "Selected route step details" });
  await expect(clawRoute).toContainText("Review the saved PoB property calculation when complete");
  await expect(clawRoute).toContainText("does not decide when to switch skills");
  expect(pageErrors).toEqual([]);
});
