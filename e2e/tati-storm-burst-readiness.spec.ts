import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

const stormBurstBuild = `<?xml version="1.0"?>
<PathOfBuilding>
  <Build name="Storm Burst Totem Hierophant readiness fixture" className="Templar" ascendClassName="Hierophant" level="82" mainSkillIndex="1"/>
  <Skills activeSkillSet="1"><SkillSet id="1" title="Medium SSF"><Skill label="Storm Burst of Repulsion Totems" slot="Body Armour" enabled="true" mainActiveSkill="1">
    <Gem nameSpec="Storm Burst of Repulsion" level="20" quality="20" enabled="true"/>
    <Gem nameSpec="Spell Totem Support" level="20" quality="20" enabled="true"/>
    <Gem nameSpec="Lightning Penetration Support" level="20" quality="20" enabled="true"/>
  </Skill></SkillSet></Skills>
  <Items activeItemSet="1">
    <Item id="1">Rarity: RARE
Dread Bulwark
Kite Shield
Item Class: Shields
--------
Item Level: 70
+75 to maximum Life</Item>
    <ItemSet id="1" title="Medium SSF gear"><Slot name="Weapon 2" itemId="1"/></ItemSet>
  </Items>
  <Tree activeSpec="1"><Spec id="1" title="Level 82" treeVersion="3_29" nodes="100,101"/></Tree>
</PathOfBuilding>`;

test("uses the selected 3.29 Storm Burst Totem guide for activity-specific route checks", async ({ page }, testInfo) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/");
  await page.locator("#build-import").fill(stormBurstBuild);
  await page.getByRole("button", { name: "Review import" }).click();
  const review = page.getByRole("dialog", { name: "Review imported build" });
  await expect(review).toContainText("Storm Burst Totem Hierophant readiness fixture");
  await review.getByLabel("ACTIVE", { exact: false }).check();
  await review.getByRole("button", { name: "Use ACTIVE this session" }).click();

  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Progression route" }).click();
  const routePack = await readFile("data/packs/tati-storm-burst-hierophant-3.29.json");
  await page.getByTestId("route-pack-input").setInputFiles({
    name: "tati-storm-burst-hierophant-3.29.json",
    mimeType: "application/json",
    buffer: routePack,
  });

  const packRegion = page.getByRole("region", { name: "Path of Exile 1 route guide data" });
  await expect(packRegion.getByRole("status")).toContainText("3 checkpoints");
  await expect(packRegion.getByRole("status")).toContainText("3 activity profiles");

  await page.setViewportSize({ width: 900, height: 800 });
  await expect(page.locator(".toast-message")).toHaveText("Route pack loaded. Review its sources before following a route.");
  const toastBounds = await page.locator(".toast-dock").boundingBox();
  expect(toastBounds).not.toBeNull();
  expect(toastBounds!.height).toBeLessThanOrEqual(72);
  const currentLevel = page.getByRole("spinbutton", { name: "Current level" });
  await expect(currentLevel).toBeVisible();
  await page.getByLabel("Current stage").selectOption("campaign");
  await currentLevel.fill("31");
  const nextCheckpoint = page.locator(".route-step-list").getByRole("button", { name: /Next checkpoint.*Around level 32/ });
  await expect(nextCheckpoint).toBeVisible();
  await nextCheckpoint.click();
  const actionDetails = page.getByRole("complementary", { name: "Selected route step details" });
  await expect(actionDetails).toContainText("after the first Labyrinth");

  const readiness = page.getByRole("region", { name: "Guide activity checks" });
  const activityTarget = page.getByLabel("Build this route toward");
  await activityTarget.selectOption("tati-storm-burst-juiced-t16");
  const mapRollCheck = readiness.locator(".route-readiness-check").filter({ hasText: "Damage modifiers on a non-juiced blue T16" });
  await expect(mapRollCheck).toContainText("Check in game");
  await expect(mapRollCheck.locator(".route-readiness-mechanics")).toContainText("100% spell suppression before juiced T16s");
  await expect(mapRollCheck.locator(".route-readiness-mechanics")).toContainText("non-juiced blue-map exception");
  const mapReviewAction = mapRollCheck.getByRole("button", { name: /Review the Medium \/ SSF loadout before juiced T16s/ });
  await expect(mapReviewAction).toBeVisible();
  await mapReviewAction.click();
  await expect(actionDetails).toContainText("No exact suppression farm or craft route is encoded yet");
  await expect(actionDetails.getByRole("button", { name: "Open source" })).toBeVisible();

  await activityTarget.selectOption("tati-storm-burst-pinnacle-setup");
  const bossCheck = readiness.locator(".route-readiness-check").filter({ hasText: "Review the normal Storm Burst boss variant" });
  await expect(bossCheck).toContainText("Check in game");
  await expect(bossCheck.locator(".route-readiness-mechanics")).toContainText("normal Storm Burst is more consistent");
  await expect(bossCheck.locator(".route-readiness-mechanics")).toContainText("instead of repeatedly resummoning them");
  const bossAction = bossCheck.getByRole("button", { name: /Use normal Storm Burst for the toughest Pinnacle bosses/ });
  await expect(bossAction).toBeVisible();
  await bossAction.click();
  await expect(actionDetails).toContainText("let them keep damaging while you reposition and dodge");
  await bossCheck.scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("storm-burst-readiness-900x800.png") });

  await activityTarget.selectOption("tati-storm-burst-shaper-shield-target");
  const shieldCheck = readiness.locator(".route-readiness-check").filter({ hasText: "Offhand shield has +1 to maximum number of Summoned Totems" });
  await expect(shieldCheck).toContainText("Not listed in saved PoB");
  await expect(shieldCheck.locator(".route-readiness-mechanics")).toContainText("about 35% more damage");
  const shieldAction = shieldCheck.getByRole("button", { name: /Farm The Shaper and craft the \+1 totem shield/ });
  await expect(shieldAction).toBeVisible();
  await shieldAction.click();
  await expect(actionDetails).toContainText("Chance per attempt:");
  await expect(actionDetails).toContainText("100%");
  await expect(actionDetails).toContainText("excludes boss-drop odds");
  await expect(actionDetails).toContainText("Shaper's Exalted Orb is restricted to a Shaper drop");
  await shieldCheck.scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("storm-burst-totem-shield-900x800.png") });

  const mechanics = page.locator(".route-mechanics-panel");
  await mechanics.locator("summary").click();
  await expect(mechanics).toContainText("Skill effect duration adds Storm Burst damage events");
  await expect(mechanics).toContainText("The guide changes skill variant and totem rhythm by activity");
  await expect(mechanics).toContainText("A Shaper prefix adds another maximum totem");
  await expect(mechanics.getByRole("button", { name: /Open source:/ })).toHaveCount(6);

  const checkBounds = await shieldCheck.locator(".route-readiness-mechanics").boundingBox();
  expect(checkBounds).not.toBeNull();
  expect(checkBounds!.x + checkBounds!.width).toBeLessThanOrEqual(900);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(900);
  expect(pageErrors).toEqual([]);
});
