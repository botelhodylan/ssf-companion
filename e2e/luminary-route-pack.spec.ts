import { expect, test } from "@playwright/test";

const luminaryBuild = `<?xml version="1.0"?>
<PathOfBuilding>
  <Build name="Luminary SSF fixture" className="Scion" ascendClassName="Luminary" level="40" mainSkillIndex="1"/>
  <Skills activeSkillSet="1">
    <SkillSet id="1" title="Campaign">
      <Skill label="Mercenary support" slot="Body Armour" enabled="true" mainActiveSkill="1">
        <Gem nameSpec="Animate Guardian of Smiting" level="20" enabled="true"/>
        <Gem nameSpec="Flame Link" level="20" enabled="true"/>
      </Skill>
    </SkillSet>
  </Skills>
  <Items activeItemSet="1"><ItemSet id="1" title="Campaign gear"/></Items>
  <Tree activeSpec="1"><Spec id="1" title="Campaign" treeVersion="3_29" nodes="100,101"/></Tree>
</PathOfBuilding>`;

test("loads the Luminary route only for its matching build and shows the level-41 checkpoint", async ({ page }) => {
  await page.goto("/");
  await page.locator("#build-import").fill(luminaryBuild);
  await page.getByRole("button", { name: "Review import" }).click();
  const review = page.getByRole("dialog", { name: "Review imported build" });
  await expect(review).toContainText("Luminary SSF fixture");
  await review.getByLabel("ACTIVE", { exact: false }).check();
  await review.getByRole("button", { name: "Use ACTIVE this session" }).click();

  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Progression route" }).click();
  const packRegion = page.getByRole("region", { name: "Path of Exile 1 route guide data" });
  const loadRoute = packRegion.getByRole("button", { name: "Load Path of Chores Luminary 3.29 guide data" });
  await expect(loadRoute).toBeEnabled();
  await loadRoute.click();
  await expect(packRegion.getByRole("status")).toContainText("Luminary 3.29 guide data (partial) · PoE 3.29 · 1 progression path · 1 checkpoint");

  await page.getByLabel("Current stage").selectOption("campaign");
  const currentLevel = page.getByRole("spinbutton", { name: "Current level" });
  await currentLevel.fill("40");
  const checkpoint = page.locator(".route-step-list").getByRole("button", { name: /Next checkpoint.*Level-41 Sceptre gamble/ });
  await expect(checkpoint).toBeVisible();
  await checkpoint.click();

  const inspector = page.getByRole("complementary", { name: "Selected route step details" });
  await expect(inspector).toContainText("Use gold earned from Charts and Voyages");
  await expect(inspector).toContainText("Light and Truth cards in Palace or Ivory Temple");
  await expect(inspector.getByRole("button", { name: "Open source" })).toHaveCount(1);
});
