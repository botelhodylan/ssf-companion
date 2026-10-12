import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

const importedBuild = `<?xml version="1.0"?>
<PathOfBuilding>
  <Build name="Synthetic Filter Handoff Witch" className="Witch" level="84"/>
  <Skills><SkillSet id="1" title="Mapping"><Skill label="Winter Orb" enabled="true" mainActiveSkill="1"><Gem nameSpec="Winter Orb" level="20" enabled="true"/></Skill></SkillSet></Skills>
  <Items activeItemSet="1"><Item id="1">Rarity: RARE
Doom Veil
Torturer's Mask
Item Level: 84
+90 to maximum Life</Item><ItemSet id="1" title="Mapping gear"><Slot name="Helmet" itemId="1"/></ItemSet></Items>
  <Tree/>
</PathOfBuilding>`;

const sourceFilter = [
  "# FilterBlade local handoff fixture",
  "Show # $type->uniques $tier->example",
  'BaseType == "Torturer\'s Mask"',
  "SetFontSize 45",
  "SetTextColor 255 180 80",
  "PlayAlertSound 6 300",
].join("\r\n");

test("audits a local FilterBlade file and downloads a styled copy without changing the source", async ({ page }, testInfo) => {
  await page.goto("/");
  await page.locator("#build-import").fill(importedBuild);
  await page.getByRole("button", { name: "Review import" }).click();
  const review = page.getByRole("dialog", { name: "Review imported build" });
  await review.getByLabel("ACTIVE", { exact: false }).check();
  await review.getByRole("button", { name: "Use ACTIVE this session" }).click();
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Loot filter" }).click();
  await expect(page.locator(".priority-table")).toContainText("Torturer's Mask");

  const fileChooserReady = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Audit existing filter" }).click();
  const fileChooser = await fileChooserReady;
  await fileChooser.setFiles({
    name: "NeverSink-custom.filter",
    mimeType: "text/plain",
    buffer: Buffer.from(sourceFilter),
  });

  const audit = page.getByRole("dialog", { name: "FilterBlade rule audit" });
  await expect(audit).toContainText("NeverSink-custom.filter");
  await expect(audit).toContainText("Torturer's Mask");
  await expect(audit).toContainText("SetTextColor 255 180 80");
  await audit.getByRole("button", { name: "Preview prioritized copy" }).click();

  const preview = page.getByRole("dialog", { name: "Prioritized filter copy" });
  await expect(preview).toContainText("Torturer's Mask");
  await expect(preview.locator(".filter-copy-summary")).toContainText("NEW PRIORITY RULES");
  await expect(preview.locator(".filter-copy-summary")).toContainText("1");
  await preview.getByText("Copied rule from source rule 1").click();
  await expect(preview.locator("pre code")).toContainText("SetTextColor 255 180 80");

  const downloadReady = page.waitForEvent("download");
  await preview.getByRole("button", { name: "Save new .filter copy" }).click();
  const download = await downloadReady;
  expect(download.suggestedFilename()).toBe("ssf-companion-prioritized.filter");
  const artifactPath = testInfo.outputPath("prioritized-copy.filter");
  await download.saveAs(artifactPath);
  const downloadedContent = await readFile(artifactPath, "utf8");
  expect(downloadedContent).toMatch(/# SSF Companion (?:KEEP|CONSIDER) priority/);
  expect(downloadedContent.endsWith(sourceFilter)).toBe(true);
  await expect(page.getByRole("status").filter({ hasText: "Downloaded a new prioritized filter copy. The selected source filter is unchanged." })).toBeVisible();
});
