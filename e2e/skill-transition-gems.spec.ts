import { expect, test } from "@playwright/test";

function skillBuildXml(name: string, level: number, quality: number, otherSkill: string, mainSkillName = "Spark") {
  return `<?xml version="1.0"?>
<PathOfBuilding>
  <Build name="${name}" className="Witch" level="83"/>
  <Skills activeSkillSet="1"><SkillSet id="1" title="Mapping"><Skill label="Main link" enabled="true" mainActiveSkill="1"><Gem nameSpec="${mainSkillName}" level="${level}" quality="${quality}" enabled="true"/><Gem nameSpec="Added Lightning Damage Support" level="${level}" quality="${quality}" enabled="true"/></Skill><Skill label="Movement" slot="Boots" enabled="true"><Gem nameSpec="${otherSkill}" level="1" quality="0" enabled="true"/></Skill></SkillSet></Skills>
  <Items><ItemSet id="1" title="Mapping gear"/></Items>
  <Tree><Spec id="1" title="Mapping" treeVersion="3_29" nodes=""/></Tree>
</PathOfBuilding>`;
}

test("compares main-skill and support-gem stats between saved ACTIVE and target PoBs", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await page.locator("#build-import").fill(skillBuildXml("Current Spark", 19, 0, "Frostblink"));
  await page.getByRole("button", { name: "Review import" }).click();
  const activeReview = page.getByRole("dialog", { name: "Review imported build" });
  await activeReview.getByRole("radio", { name: /ACTIVE/ }).check();
  await activeReview.getByRole("button", { name: "Use ACTIVE this session" }).click();
  const dismissNotice = page.getByRole("button", { name: "Dismiss notification" });
  if (await dismissNotice.isVisible()) await dismissNotice.click();

  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Builds" }).click();
  await page.getByRole("button", { name: "Import build" }).click();
  await page.locator("#build-import").fill(skillBuildXml("Target Spark", 20, 20, "Flame Dash"));
  await page.getByRole("button", { name: "Review import" }).click();
  const targetReview = page.getByRole("dialog", { name: "Review imported build" });
  await targetReview.getByRole("radio", { name: /NEXT/ }).check();
  await targetReview.getByRole("button", { name: "Use NEXT this session" }).click();
  if (await dismissNotice.isVisible()) await dismissNotice.click();

  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Progression route" }).click();
  const diagnosis = page.locator(".route-diagnosis-summary");
  const gemGaps = diagnosis.locator(".route-diagnosis-gap-list").last().locator("li");
  await expect(gemGaps).toHaveCount(3);
  await expect(gemGaps.nth(0)).toContainText("Spark");
  await expect(gemGaps.nth(0)).toContainText("Main skill");
  await expect(gemGaps.nth(0)).toContainText("Gem progression data");
  await expect(gemGaps.nth(1)).toContainText("Added Lightning Damage Support");
  await expect(gemGaps.nth(1)).toContainText("Main-skill support");
  await expect(gemGaps.nth(1)).not.toContainText("Flame Dash");
  await expect(gemGaps.nth(2)).toContainText("Flame Dash");
  await expect(gemGaps.nth(2)).toContainText("Other configured gem");
  const inspector = page.getByRole("complementary", { name: "Selected route step details" });
  await expect(inspector).toContainText("Saved PoB main skill groups");
  await expect(inspector).toContainText("Saved gem level and quality differences");
  await expect(inspector).toContainText("Spark");
  await expect(inspector).toContainText("Level: ACTIVE 19, target 20");
  await expect(inspector).toContainText("Quality: ACTIVE 0%, target 20%");
  await expect(inspector).toContainText("Other groups in the selected saved skill sets");
  await expect(inspector).toContainText("Frostblink");
  await expect(inspector).toContainText("Flame Dash");
  await expect(inspector).toContainText("Socketed in Boots");
  await expect(inspector).toContainText("Other gem names in target only");
  await expect(inspector).toContainText("does not rate which setup is better");
  await inspector.screenshot({ path: testInfo.outputPath("gem-transition-inspector-desktop.png") });
  await page.screenshot({ path: testInfo.outputPath("gem-transition-desktop.png"), fullPage: true });

  await page.setViewportSize({ width: 900, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(900);
  await expect(inspector.getByText("Level: ACTIVE 19, target 20")).toHaveCount(2);
  await expect(inspector.getByText("Level: ACTIVE 19, target 20").first()).toBeVisible();
  await expect(inspector.getByText("Quality: ACTIVE 0%, target 20%")).toHaveCount(2);
  await expect(inspector.getByText("Quality: ACTIVE 0%, target 20%").first()).toBeVisible();
  await inspector.screenshot({ path: testInfo.outputPath("gem-transition-inspector-900px.png") });
  await page.screenshot({ path: testInfo.outputPath("gem-transition-900px.png"), fullPage: true });
});

test("shows a conditional source-linked acquisition route for a target-only gem", async ({ page }, testInfo) => {
  await page.goto("/");
  await page.locator("#build-import").fill(skillBuildXml("Current Winter Orb", 19, 0, "Frostblink", "Winter Orb"));
  await page.getByRole("button", { name: "Review import" }).click();
  const activeReview = page.getByRole("dialog", { name: "Review imported build" });
  await activeReview.getByRole("radio", { name: /ACTIVE/ }).check();
  await activeReview.getByRole("button", { name: "Use ACTIVE this session" }).click();
  const dismissNotice = page.getByRole("button", { name: "Dismiss notification" });
  if (await dismissNotice.isVisible()) await dismissNotice.click();

  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Builds" }).click();
  await page.getByRole("button", { name: "Import build" }).click();
  await page.locator("#build-import").fill(skillBuildXml("Target Spark", 20, 20, "Flame Dash"));
  await page.getByRole("button", { name: "Review import" }).click();
  const targetReview = page.getByRole("dialog", { name: "Review imported build" });
  await targetReview.getByRole("radio", { name: /NEXT/ }).check();
  await targetReview.getByRole("button", { name: "Use NEXT this session" }).click();
  if (await dismissNotice.isVisible()) await dismissNotice.click();

  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Progression route" }).click();
  await page.getByRole("button", { name: "Load gem acquisition reference" }).click();
  const diagnosis = page.locator(".route-diagnosis-summary");
  await expect(diagnosis.getByRole("heading", { name: "Open route gaps" })).toBeVisible();
  const sparkGap = diagnosis.locator(".route-diagnosis-gap-list").last().locator("li").filter({ hasText: "Spark" });
  await expect(sparkGap).toContainText("Main skill");
  await expect(sparkGap).toContainText("Target gem route");
  await expect(diagnosis).toContainText("Spark");
  await expect(diagnosis).toContainText("does not confirm current gem ownership");
  await diagnosis.screenshot({ path: testInfo.outputPath("ranked-skill-gap-desktop.png") });
  const routeCard = page.locator(".route-step-list").getByRole("button", { name: /Review Spark route: Buy Spark from Siosa/ });
  await expect(routeCard).toBeVisible();
  await routeCard.click();

  const inspector = page.getByRole("complementary", { name: "Selected route step details" });
  await expect(inspector).toContainText("Conditional SSF route for Spark");
  await expect(inspector).toContainText("Non-Ruthless PoE 1");
  await expect(inspector).toContainText("A Fixture of Fate");
  await expect(inspector).toContainText("Siosa");
  await expect(inspector).toContainText("does not show current gem ownership");
  await expect(inspector).toContainText("Spark vendor rewards — PoE Wiki");
  await inspector.screenshot({ path: testInfo.outputPath("spark-gem-route-inspector-desktop.png") });

  await page.setViewportSize({ width: 900, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(900);
  await diagnosis.screenshot({ path: testInfo.outputPath("ranked-skill-gap-900px.png") });
  await expect(inspector.getByText("Conditional SSF route for Spark")).toBeVisible();
  await inspector.screenshot({ path: testInfo.outputPath("spark-gem-route-inspector-900px.png") });

  const flameDashGap = diagnosis.locator(".route-diagnosis-gap-list").last().locator("li").filter({ hasText: "Flame Dash" });
  await expect(flameDashGap).toContainText("Other configured gem");
  await expect(flameDashGap).toContainText("Target gem route");
  await flameDashGap.getByRole("button", { name: "Open route step for Flame Dash" }).click();
  await expect(inspector).toContainText("Conditional SSF route for Flame Dash");
  await expect(inspector).toContainText("Check Lilly Roth's Act 6 gem stock");
  await expect(inspector).toContainText("shop-stock check, not a claim that this exact gem is sold");
  await expect(inspector).toContainText("Lilly Roth");
});
