import { expect, test } from "@playwright/test";

const boneshatterBuild = "<?xml version=\"1.0\"?>\n<PathOfBuilding>\n  <Build name=\"Smokie Boneshatter Hydrosphere Berserker readiness fixture\" className=\"Marauder\" ascendClassName=\"Berserker\" level=\"90\" mainSkillIndex=\"1\"/>\n  <Skills activeSkillSet=\"1\"><SkillSet id=\"1\" title=\"Complex Trauma endgame\"><Skill label=\"Boneshatter of Complex Trauma\" slot=\"Body Armour\" enabled=\"true\" mainActiveSkill=\"1\">\n    <Gem nameSpec=\"Boneshatter of Complex Trauma\" level=\"20\" quality=\"20\" enabled=\"true\"/>\n    <Gem nameSpec=\"Brutality Support\" level=\"20\" quality=\"20\" enabled=\"true\"/>\n  </Skill><Skill label=\"Hydrosphere\" slot=\"Gloves\" enabled=\"true\">\n    <Gem nameSpec=\"Hydrosphere\" level=\"1\" quality=\"0\" enabled=\"true\"/>\n  </Skill></SkillSet></Skills>\n  <Items activeItemSet=\"1\"><ItemSet id=\"1\" title=\"Endgame gear\"/></Items>\n</PathOfBuilding>";

test("loads Smokie's exact Boneshatter route with inline explanations, manual gaps, and source-reported Heist odds", async ({ page }, testInfo) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/");
  await page.locator("#build-import").fill(boneshatterBuild);
  await page.getByRole("button", { name: "Review import" }).click();
  const review = page.getByRole("dialog", { name: "Review imported build" });
  await expect(review).toContainText("Smokie Boneshatter Hydrosphere Berserker readiness fixture");
  await review.getByLabel("ACTIVE", { exact: false }).check();
  await review.getByRole("button", { name: "Use ACTIVE this session" }).click();

  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Progression route" }).click();
  const guideRegion = page.getByRole("region", { name: "Path of Exile 1 route guide data" });
  const loadGuide = guideRegion.getByRole("button", { name: "Load Smokie Boneshatter Berserker 3.29 guide data" });
  await expect(loadGuide).toBeEnabled();
  await loadGuide.click();
  await expect(guideRegion.getByRole("status")).toContainText("5 activity profiles");

  await page.setViewportSize({ width: 900, height: 800 });
  const readiness = page.getByRole("region", { name: "Guide activity checks" });
  const activityTarget = page.getByLabel("Build this route toward");
  await activityTarget.selectOption("smokie-boneshatter-belt-transition");

  const beltCheck = readiness.locator(".route-readiness-check").filter({ hasText: "Confirm one supported belt before switching" });
  await expect(beltCheck).toContainText("Check in game");
  await expect(beltCheck.locator(".route-readiness-mechanics")).toContainText("Blood Magic with Petrified Blood early");
  await expect(beltCheck.locator(".route-readiness-mechanics")).toContainText("Burden of Truth");
  await expect(beltCheck.getByRole("button", { name: "View route details: Search Heist Blueprints for Replica Soul Tether" })).toBeVisible();

  await beltCheck.getByRole("button", { name: "View route details: Search Heist Blueprints for Replica Soul Tether" }).click();
  const actionDetails = page.getByRole("complementary", { name: "Selected route step details" });
  await expect(actionDetails).toContainText("Search Heist Blueprints for Replica Soul Tether");
  const quantitativeEvidence = actionDetails.getByRole("region", { name: "Quantitative route evidence" });
  const sourceEstimate = quantitativeEvidence.getByRole("article", { name: "Source-reported route estimate" });
  await expect(sourceEstimate).toContainText("Chance per attempt: 1%");
  await expect(sourceEstimate).toContainText("The source does not further define whether occurrence means a reward offer or an item drop.");
  await sourceEstimate.getByLabel("Attempts in your scenario").fill("10");
  await expect(sourceEstimate).toContainText("Estimated chance in 10 attempts: 9.56%");

  await activityTarget.selectOption("smokie-boneshatter-complex-trauma-reference");
  const armourCheck = readiness.locator(".route-readiness-check").filter({ hasText: "15,000+ Armour" });
  await expect(armourCheck).toContainText("Not assessed");
  const traumaCheck = readiness.locator(".route-readiness-check").filter({ hasText: "Review Sustainable Trauma near 8" });
  await expect(traumaCheck).toContainText("Check in game");
  await expect(traumaCheck.locator(".route-readiness-mechanics")).toContainText("test the setup in game");

  await traumaCheck.scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("boneshatter-inline-mechanics-900x800.png") });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(900);
  expect(pageErrors).toEqual([]);
});
