import { expect, test } from "@playwright/test";

const srsGuardianBuild = `<?xml version="1.0"?>
<PathOfBuilding>
  <Build name="SRS Guardian readiness fixture" className="Templar" ascendClassName="Guardian" level="90" mainSkillIndex="1"/>
  <Skills activeSkillSet="1"><SkillSet id="1" title="Main"><Skill label="SRS" slot="Body Armour" enabled="true" mainActiveSkill="1">
    <Gem nameSpec="Summon Raging Spirit" level="20" quality="20" enabled="true"/>
    <Gem nameSpec="Minion Damage Support" level="20" quality="20" enabled="true"/>
    <Gem nameSpec="Unleash Support" level="20" quality="20" enabled="true"/>
    <Gem nameSpec="Melee Splash Support" level="20" quality="20" enabled="true"/>
    <Gem nameSpec="Elemental Damage with Attacks Support" level="20" quality="20" enabled="true"/>
    <Gem nameSpec="Multistrike Support" level="20" quality="15" enabled="true"/>
  </Skill></SkillSet></Skills>
  <Items activeItemSet="1"><ItemSet id="1" title="Gear"/></Items>
  <Tree activeSpec="1"><Spec id="1" title="Main" treeVersion="3_29" nodes="100,101"/></Tree>
</PathOfBuilding>`;

test("compares a reviewed guide's activity checks with the ACTIVE PoB snapshot", async ({ page }, testInfo) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.goto("/");
  await page.locator("#build-import").fill(srsGuardianBuild);
  await page.getByRole("button", { name: "Review import" }).click();
  const review = page.getByRole("dialog", { name: "Review imported build" });
  await expect(review).toContainText("SRS Guardian readiness fixture");
  await review.getByLabel("ACTIVE", { exact: false }).check();
  await review.getByRole("button", { name: "Use ACTIVE this session" }).click();

  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Progression route" }).click();
  const guideData = page.getByRole("region", { name: "Path of Exile 1 route guide data" });
  await guideData.getByRole("button", { name: "Load Thy SRS Guardian 3.29 guide data" }).click();
  await expect(guideData.getByRole("status")).toContainText("2 activity profiles");

  const panel = page.getByRole("region", { name: "Guide checkpoints and requirements" });
  await expect(panel).toContainText("Creator-reported checkpoint");
  await expect(panel).toContainText("2-Voidstone guide checkpoint");
  await expect(panel).toContainText("Guide-stated requirements");
  await expect(panel).toContainText("4-Voidstone boss setup");
  await expect(panel).toContainText("Matches guide check");
  await expect(panel).toContainText("Below guide check");
  await expect(panel).toContainText("Check in game");
  await expect(panel).toContainText("ACTIVE build: 5 main-skill supports");
  await expect(panel).toContainText("4/5 main-skill supports at 20% quality or higher");
  await expect(panel.getByRole("button", { name: /Thy's SRS Guardian SSF League Starter/ })).toHaveCount(2);
  await page.setViewportSize({ width: 900, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(900);
  await panel.screenshot({ path: testInfo.outputPath("readiness-profiles-900x800.png") });
  expect(pageErrors).toEqual([]);
});
