import { expect, test } from "@playwright/test";

const pobXml = `<?xml version="1.0"?>
<PathOfBuilding>
  <Build name="Synthetic Calculation Witch" className="Witch" ascendClassName="Elementalist" level="90"/>
  <Skills activeSkillSet="1"><SkillSet id="1" title="Mapping"><Skill label="Main skill" enabled="true" mainActiveSkill="1"><Gem nameSpec="Winter Orb" level="20" quality="20" enabled="true"/></Skill></SkillSet></Skills>
  <Items><ItemSet id="1" title="Mapping gear"/></Items>
  <Tree><Spec id="1" title="Atlas" treeVersion="3_29" nodes="100,101,102"/></Tree>
</PathOfBuilding>`;

test("keeps a local PoB calculation snapshot with the imported build and labels it as saved setup data", async ({ page }, testInfo) => {
  await page.addInitScript(() => {
    let calculationCount = 0;
    Object.defineProperty(window, "ssfDesktop", {
      configurable: true,
      value: {
        getAppVersion: async () => "0.2.9",
        calculatePobBuild: async () => {
          calculationCount += 1;
          return {
            status: "ready",
            snapshot: {
              schemaVersion: 2,
              engine: "Path of Building Community",
              engineVersion: "2.67.2",
              treeDataVersion: "3_29",
              calculatedAt: "2026-10-13T12:00:00.000Z",
              scope: "imported_pob_configuration",
              metrics: calculationCount === 1
                ? {
                    hitDps: 1_350_000,
                    life: 4_200,
                    fireResistance: 75,
                    mainSkillHitChance: 92,
                    mainSkillCritChance: 70,
                    mainSkillActionRate: 4.5,
                    netLifeRegen: 300,
                    lifeLeechRate: 120,
                    energyShieldRecharge: 450,
                  }
                : {
                    hitDps: 2_100_000,
                    life: 4_500,
                    fireResistance: 75,
                    mainSkillHitChance: 98.5,
                    mainSkillCritChance: 75,
                    mainSkillActionRate: 5.25,
                    netLifeRegen: 500,
                    lifeLeechRate: 150,
                    energyShieldRecharge: 600,
                  },
              damageBreakdown: {
                entries: [{
                  name: "Winter Orb",
                  dps: calculationCount === 1 ? 1_350_000 : 2_100_000,
                  count: 1,
                  skillPart: "Hit",
                  source: "Main skill",
                }],
                truncated: false,
              },
            },
          };
        },
        openBuildFile: async () => null,
        openPassiveTreeDataFile: async () => null,
        openAtlasTreeFile: async () => null,
        openFilterFile: async () => null,
        openFilterBladeOptionsFile: async () => null,
        fetchBuildUrl: async () => ({ kind: "pobb.in", raw: "" }),
        saveExport: async () => ({ saved: false }),
        openTrustedLink: async () => false,
      },
    });
  });

  await page.goto("/");
  await page.locator("#build-import").fill(pobXml);
  await page.getByRole("button", { name: "Review import" }).click();

  const review = page.getByRole("dialog", { name: "Review imported build" });
  await expect(review).toContainText("Path of Building Community 2.67.2 · tree 3.29");
  await review.getByRole("radio", { name: /ACTIVE/ }).check();
  await review.getByRole("button", { name: "Use ACTIVE this session" }).click();

  const calculations = page.getByRole("region", { name: "Path of Building calculations" });
  await expect(calculations).toBeVisible();
  await expect(calculations).toContainText("1,350,000");
  await expect(calculations).toContainText("4,200");
  await expect(calculations).toContainText("75%");
  await expect(calculations).toContainText("Main-skill hit chance");
  await expect(calculations).toContainText("92%");
  await expect(calculations).toContainText("Recovery");
  await expect(calculations).toContainText("Net life regeneration");
  await expect(calculations).toContainText("300/s");
  await expect(calculations).toContainText("Execution");
  await expect(calculations).toContainText("Main-skill action rate");
  await expect(calculations).toContainText("4.5/s");
  await expect(calculations).toContainText("Skill set · Mapping");
  await expect(calculations).toContainText("Main skill · Winter Orb");
  await expect(calculations).toContainText("PoB 2.67.2 · tree 3.29 · Calculated Oct 13, 2026");
  await expect(calculations).toContainText("They are not live character readings, upgrade judgments, or an activity-readiness verdict.");
  const damageBreakdown = calculations.locator("details.pob-damage-breakdown");
  await damageBreakdown.locator("summary").click();
  await expect(damageBreakdown.getByRole("table", { name: "PoB damage entries for ACTIVE setup" })).toContainText("Winter Orb");
  await expect(damageBreakdown).toContainText("PoB count");
  await page.getByRole("button", { name: "Dismiss notification" }).click();

  await page.getByRole("button", { name: "Builds" }).click();
  await page.getByRole("button", { name: "Import build" }).click();
  await expect(page.locator("#build-import")).toBeFocused();
  await page.locator("#build-import").fill(pobXml.replace("Synthetic Calculation Witch", "Synthetic Planned Witch"));
  await page.getByRole("button", { name: "Review import" }).click();
  const targetReview = page.getByRole("dialog", { name: "Review imported build" });
  await targetReview.getByRole("radio", { name: /NEXT/ }).check();
  await targetReview.getByRole("button", { name: "Use NEXT this session" }).click();
  await expect(calculations).toContainText("2,100,000");
  await expect(calculations).toContainText("Change vs ACTIVE: +750,000 DPS");
  await expect(calculations).toContainText("Change vs ACTIVE: +300");
  await expect(calculations).toContainText("Change vs ACTIVE: +6.5 pp");
  await expect(calculations).toContainText("Change vs ACTIVE: +200/s");
  await expect(calculations).toContainText("Change vs ACTIVE: +0.8/s");
  if (!await damageBreakdown.evaluate((element) => element.open)) {
    await damageBreakdown.locator("summary").click();
  }
  await expect(damageBreakdown.getByRole("table", { name: "PoB damage entries for NEXT setup" })).toContainText("2,100,000");
  await page.getByRole("button", { name: "Dismiss notification" }).click();

  await page.screenshot({ path: testInfo.outputPath("pob-calculation-panel-desktop.png"), fullPage: true });
  await page.setViewportSize({ width: 900, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(900);
  await expect(calculations.getByRole("note")).toContainText("Scroll horizontally as needed to compare metrics");
  const calculationTable = calculations.getByRole("region", { name: "Build calculation metrics" });
  expect(await calculationTable.evaluate((node) => node.scrollWidth > node.clientWidth)).toBeTruthy();
  await calculationTable.focus();
  await expect(calculationTable).toBeFocused();
  await page.screenshot({ path: testInfo.outputPath("pob-calculation-panel-900px.png"), fullPage: true });
  await calculations.scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("pob-calculation-panel-900px-focused.png"), fullPage: false });
});

test("keeps build import and route planning usable when local PoB calculations are unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "ssfDesktop", {
      configurable: true,
      value: {
        getAppVersion: async () => "0.2.9",
        calculatePobBuild: async () => ({ status: "unavailable", reason: "engine_not_configured" }),
        openBuildFile: async () => null,
        openPassiveTreeDataFile: async () => null,
        openAtlasTreeFile: async () => null,
        openFilterFile: async () => null,
        openFilterBladeOptionsFile: async () => null,
        fetchBuildUrl: async () => ({ kind: "pobb.in", raw: "" }),
        saveExport: async () => ({ saved: false }),
        openTrustedLink: async () => false,
      },
    });
  });

  await page.goto("/");
  await page.locator("#build-import").fill(pobXml);
  await page.getByRole("button", { name: "Review import" }).click();

  const review = page.getByRole("dialog", { name: "Review imported build" });
  await expect(review).toContainText("The current preview does not include the local Path of Building runtime");
  await review.getByRole("radio", { name: /ACTIVE/ }).check();
  await review.getByRole("button", { name: "Use ACTIVE this session" }).click();

  const calculations = page.getByRole("region", { name: "Path of Building calculations" });
  await expect(calculations).toBeVisible();
  await expect(calculations).toContainText("The current preview does not include the local Path of Building runtime");
  await expect(calculations).toContainText("Imported build facts and route planning remain available.");
  await expect(page.getByRole("heading", { name: "Progression route" })).toBeVisible();
});
