import { expect, test } from "@playwright/test";

const rfChiefBuild = `<?xml version="1.0"?>
<PathOfBuilding>
  <Build name="Pohx RF Chief league-start fixture" className="Marauder" ascendClassName="Chieftain" level="31" mainSkillIndex="1"/>
  <Skills activeSkillSet="1"><SkillSet id="1" title="RF start"><Skill label="RF" slot="Body Armour" enabled="true" mainActiveSkill="1"><Gem nameSpec="Righteous Fire" level="12" enabled="true"/></Skill></SkillSet></Skills>
  <Items activeItemSet="1"><ItemSet id="1" title="Starter gear"/></Items>
  <Tree activeSpec="1"><Spec id="1" title="RF start" treeVersion="3_29" nodes="100,101"/></Tree>
</PathOfBuilding>`;

test("loads the bundled, source-linked Pohx RF campaign route for a matching build", async ({ page }) => {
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
  const loadRoute = packRegion.getByRole("button", { name: "Load Pohx Righteous Fire 3.29 route" });
  await expect(loadRoute).toBeEnabled();
  await loadRoute.click();
  await expect(packRegion.getByRole("status")).toContainText("Pohx Righteous Fire Chieftain · campaign to Righteous Fire start · PoE 3.29 · 1 progression path · 0 acquisition routes · 0 craft plans · 0 mechanic playbooks · 2 sources");

  const meleeCheckpoint = page.getByRole("button", { name: /Melee campaign setup · levels 1–30/ });
  await expect(meleeCheckpoint).toBeVisible();
  await meleeCheckpoint.click();
  const inspector = page.getByRole("complementary", { name: "Selected route step details" });
  await expect(inspector).toContainText("Sunder with Chance to Bleed");
  await expect(inspector.getByRole("button", { name: "Open source" })).toHaveCount(1);

  const rfCheckpoint = page.getByRole("button", { name: /Righteous Fire start · verify sustain before switching/ });
  await expect(rfCheckpoint).toBeVisible();
  await rfCheckpoint.click();
  await expect(inspector).toContainText("120% fire resistance");
  await expect(inspector).toContainText("not the standard route");
  await expect(inspector.getByRole("button", { name: "Open source" })).toHaveCount(2);
  await expect(page).toHaveURL("http://127.0.0.1:4173/");
  await expect(page.locator("vite-error-overlay")).toHaveCount(0);
  await page.setViewportSize({ width: 900, height: 760 });
  const compactOverflow = await page.evaluate(() => [".route-context-card", ".route-tree-data", ".route-tree-data-controls"]
    .map((selector) => {
      const element = document.querySelector(selector);
      return element ? element.scrollWidth > element.clientWidth + 1 : true;
    }));
  expect(compactOverflow).toEqual([false, false, false]);
  expect(browserErrors).toEqual([]);
});
