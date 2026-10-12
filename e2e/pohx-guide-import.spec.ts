import { expect, test } from "@playwright/test";

const syntheticPobXml = `<?xml version="1.0"?>
<PathOfBuilding>
  <Build name="Pohx RF reference fixture" className="Marauder" ascendClassName="Chieftain" level="31" mainSkillIndex="1"/>
  <Skills activeSkillSet="1"><SkillSet id="1" title="RF starter"><Skill label="RF" slot="Body Armour" enabled="true" mainActiveSkill="1"><Gem nameSpec="Righteous Fire" level="12" enabled="true"/></Skill></SkillSet></Skills>
  <Items activeItemSet="1"><ItemSet id="1" title="Starter gear"/></Items>
  <Tree activeSpec="1"><Spec id="1" title="RF start" treeVersion="3_29" nodes="100,101"/></Tree>
</PathOfBuilding>`;

test("attaches a Pohx guide reference to a separately imported PoB build", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Plan a Path of Exile 1 SSF route" })).toBeVisible();

  const importRegion = page.getByRole("region", { name: "Build and guide import" });
  await page.locator("#build-import").fill("https://pohx.net/");
  await importRegion.getByRole("button", { name: "Review import" }).click();
  await expect(importRegion.getByText(/Pohx guide selected/)).toBeVisible();
  await expect(importRegion.getByRole("link", { name: "https://pohx.net/" })).toHaveAttribute("href", "https://pohx.net/");

  await page.locator("#build-import").fill(syntheticPobXml);
  await importRegion.getByRole("button", { name: "Review import" }).click();
  const review = page.getByRole("dialog", { name: "Review imported build" });
  await expect(review).toContainText("Pohx RF reference fixture");
  await review.getByLabel("ACTIVE", { exact: false }).check();
  await review.getByRole("button", { name: "Use ACTIVE this session" }).click();
  await expect(page.locator(".toast-message")).toContainText("Saved Pohx RF reference fixture as ACTIVE for this session");
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Loot filter" }).click();
  await expect(page.getByRole("region", { name: "Imported build details" }).getByRole("link", { name: "https://pohx.net/" }))
    .toHaveAttribute("href", "https://pohx.net/");
  await expect(importRegion.getByText("Pohx source:")).toHaveCount(0);
});
