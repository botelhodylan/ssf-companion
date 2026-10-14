import { expect, test } from "@playwright/test";

const toxicRainBuild = `<?xml version="1.0"?>
<PathOfBuilding>
  <Build name="Path of Evening Toxic Rain Pathfinder readiness fixture" className="Ranger" ascendClassName="Pathfinder" level="88" mainSkillIndex="1"/>
  <Skills activeSkillSet="1"><SkillSet id="1" title="Endgame"><Skill label="Toxic Rain" slot="Body Armour" enabled="true" mainActiveSkill="1">
    <Gem nameSpec="Toxic Rain" level="20" quality="20" enabled="true"/>
    <Gem nameSpec="Mirage Archer Support" level="20" quality="20" enabled="true"/>
    <Gem nameSpec="Void Manipulation Support" level="20" quality="20" enabled="true"/>
  </Skill><Skill label="Caustic Arrow" slot="Helmet" enabled="true">
    <Gem nameSpec="Caustic Arrow" level="20" quality="20" enabled="true"/>
    <Gem nameSpec="Manaforged Arrows Support" level="20" quality="20" enabled="true"/>
  </Skill></SkillSet></Skills>
  <Items activeItemSet="1"><ItemSet id="1" title="Endgame gear"/></Items>
  <Tree activeSpec="1"><Spec id="1" title="Level 88" treeVersion="3_29" nodes="100,101"/></Tree>
</PathOfBuilding>`;

test("loads the Toxic Rain mapping reference with inline build explanation and explicit missing evidence", async ({ page }, testInfo) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/");
  await page.locator("#build-import").fill(toxicRainBuild);
  await page.getByRole("button", { name: "Review import" }).click();
  const review = page.getByRole("dialog", { name: "Review imported build" });
  await expect(review).toContainText("Path of Evening Toxic Rain Pathfinder readiness fixture");
  await review.getByLabel("ACTIVE", { exact: false }).check();
  await review.getByRole("button", { name: "Use ACTIVE this session" }).click();

  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Progression route" }).click();
  const guideRegion = page.getByRole("region", { name: "Path of Exile 1 route guide data" });
  const loadGuide = guideRegion.getByRole("button", { name: "Load Path of Evening Toxic Rain 3.29 guide data" });
  await expect(loadGuide).toBeEnabled();
  await loadGuide.click();
  await expect(guideRegion.getByRole("status")).toContainText("2 activity profiles");

  await page.setViewportSize({ width: 900, height: 800 });
  const readiness = page.getByRole("region", { name: "Guide activity checks" });
  const activityTarget = page.getByLabel("Build this route toward");
  await activityTarget.selectOption("toxic-rain-t16-mapping-reference");

  const areaCheck = readiness.locator(".route-readiness-check").filter({ hasText: "within 37–43% increased Area of Effect" });
  await expect(areaCheck).toContainText("Check in game");
  await expect(areaCheck).toContainText("confirm this source-specific target in Path of Building or in game");
  await expect(areaCheck.locator(".route-readiness-mechanics")).toContainText("five Toxic Rain pods overlap single targets");
  await expect(areaCheck.locator(".route-readiness-mechanics")).toContainText("damage by 20–60%");
  await areaCheck.getByRole("button", { name: "View route details" }).click();
  const actionDetails = page.getByRole("complementary", { name: "Selected route step details" });
  await expect(actionDetails).toContainText("Bramble Valley (T13)");
  await expect(actionDetails).toContainText("optional local PoB calculation");
  await expect(actionDetails).toContainText("increased/reduced modifier sum separately from more/less multipliers");
  await expect(actionDetails.getByRole("button", { name: "Open source" })).toBeVisible();

  const mapCheck = readiness.locator(".route-readiness-check").filter({ hasText: "Review the rolled map for reduced flask charges" });
  await expect(mapCheck.locator(".route-readiness-mechanics")).toContainText("reduced Flask Charges");
  await expect(mapCheck.getByRole("button", { name: "View route details" })).toBeVisible();

  const lifeCheck = readiness.locator(".route-readiness-check").filter({ hasText: "5,000+ Life (guide's late-game reference)" });
  await expect(lifeCheck).toContainText("Not assessed");
  await expect(readiness).toContainText("not T16 gates");

  await areaCheck.scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("toxic-rain-inline-check-900x800.png") });
  await activityTarget.selectOption("toxic-rain-uber-investment-reference");
  await expect(readiness).toContainText("leaves Uber readiness unassessed");

  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(900);
  expect(pageErrors).toEqual([]);
});
