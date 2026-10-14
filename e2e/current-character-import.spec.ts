import { expect, test } from "@playwright/test";

// Imported item lines are synthetic UI-test values, not PoE item claims.
const syntheticPobXml = `<?xml version="1.0"?>
<PathOfBuilding>
  <Build name="Synthetic Winter Orb Witch" className="Witch" ascendClassName="Elementalist" level="84" mainSkillIndex="1"/>
  <Skills activeSkillSet="1">
    <SkillSet id="1" title="Mapping">
      <Skill label="Winter Orb main" slot="Helmet" enabled="true" includeInFullDPS="true" mainActiveSkill="1">
        <Gem nameSpec="Winter Orb" level="20" quality="20" enabled="true"/>
        <Gem nameSpec="Hypothermia Support" level="20" enabled="true"/>
      </Skill>
    </SkillSet>
  </Skills>
  <Items activeItemSet="1">
    <Item id="1">Rarity: RARE
Foe Loop
Item Class: Rings
Two-Stone Ring
Item Level: 84
--------
+74 to maximum Life
+36% to Lightning Resistance</Item>
    <Item id="2">Rarity: UNIQUE
The Taming
Prismatic Ring</Item>
    <ItemSet id="1" title="Mapping gear"><Slot name="Ring 1" itemId="1"/><Slot name="Ring 2" itemId="2"/></ItemSet>
  </Items>
  <Tree activeSpec="1"><Spec id="1" title="Atlas" treeVersion="3_26" nodes="100,101,102"/><Spec id="2" title="Level 90 - Atlas" treeVersion="3_26" nodes="100,101"/></Tree>
</PathOfBuilding>`;

const syntheticProgressionPack = {
  schemaVersion: 1,
  game: "poe1",
  id: "synthetic-winter-orb-route",
  name: "Synthetic Winter Orb route",
  contentVersion: "3.29.3b",
  sources: [{
    id: "synthetic-guide",
    title: "Synthetic route source",
    url: "https://example.org/synthetic-winter-orb",
    checkedOn: "2026-10-05",
  }],
  acquisitionRoutes: [],
  craftPlans: [],
  mechanicPlans: [],
  progressionPlans: [{
    id: "winter-orb-elementalist",
    name: "Synthetic Winter Orb progression",
    match: { className: "Witch", ascendancy: "Elementalist", mainSkillName: "Winter Orb" },
    checkpoints: [
      {
        id: "campaign-milestone",
        level: 65,
        title: "Campaign milestone",
        objective: "Synthetic earlier checkpoint objective.",
        steps: ["Review this fixture milestone."],
        sourceIds: ["synthetic-guide"],
      },
      {
        id: "atlas-milestone",
        level: 90,
        title: "Atlas milestone",
        objective: "Synthetic next checkpoint objective.",
        steps: ["Review the imported Atlas PoB spec.", "Inspect the synthetic Atlas tree share."],
        passiveSpecName: "Level 90 - Atlas",
        atlasTreeName: "Synthetic Atlas setup",
        atlasNodeNames: ["Synthetic Atlas node"],
        atlasShareUrl: "https://www.pathofexile.com/atlas-skill-tree/AAAABgAAAfdPAAA=",
        sourceIds: ["synthetic-guide"],
      },
    ],
  }],
};

test("imports a PoB into a league character and opens its progression route", async ({ page }, testInfo) => {
  const browserErrors: string[] = [];
  const externalRequests: string[] = [];
  page.on("pageerror", (error) => browserErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") browserErrors.push(message.text());
  });
  page.on("request", (request) => {
    if (!request.url().startsWith("http://127.0.0.1:4173/")) externalRequests.push(request.url());
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Plan a Path of Exile 1 SSF route" })).toBeVisible();
  await expect(page.getByRole("main")).toBeVisible();
  await expect(page.getByRole("link", { name: "Skip to main content" })).toHaveAttribute("href", "#main-content");
  await page.getByRole("button", { name: "Set up local profile" }).click();
  await page.locator("#league-select").selectOption("__create");
  const leagueDialog = page.getByRole("dialog", { name: "Add a local league" });
  await leagueDialog.getByLabel("League name").fill("Synthetic SSF League");
  await leagueDialog.getByRole("button", { name: "Add league" }).click();
  await expect(page.locator("#league-select")).toHaveValue(/league-/);
  await expect(page.locator("#character-select")).toBeEnabled();

  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Progression route" }).click();

  await page.locator("#build-import").fill(syntheticPobXml);
  await page.getByRole("button", { name: "Review import" }).click();
  const review = page.getByRole("dialog", { name: "Review imported build" });
  await expect(review).toContainText("Synthetic Winter Orb Witch");
  await expect(review.getByRole("button", { name: "Choose a role to continue" })).toBeDisabled();
  await review.getByLabel("ACTIVE", { exact: false }).check();
  await expect(review).toContainText("No character is selected, so this build will stay in this session only.");
  await review.getByRole("button", { name: "Use ACTIVE this session" }).click();
  await expect(page.locator(".toast-message")).toContainText("Saved Synthetic Winter Orb Witch as ACTIVE for this session");
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Loot filter" }).click();
  await expect(page.getByRole("region", { name: "Imported build details" })).toContainText("Winter Orb");

  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Account" }).click();
  await page.getByRole("button", { name: "Create character from ACTIVE PoB" }).click();
  const characterDialog = page.getByRole("dialog", { name: "Create character from ACTIVE PoB" });
  await expect(characterDialog.getByLabel("Character name")).toHaveValue("Synthetic Winter Orb Witch");
  await expect(characterDialog.getByLabel("Class")).toHaveValue("Witch");
  await expect(characterDialog.getByLabel("Level")).toHaveValue("84");
  await expect(characterDialog.getByLabel("Current progression stage · confirm")).toHaveValue("atlas");
  await characterDialog.getByRole("button", { name: "Create local snapshot" }).click();

  await expect(page.getByRole("heading", { name: "Progression route" })).toBeVisible();
  const routeContext = page.getByRole("region", { name: "Route planning context" });
  await expect(routeContext).toContainText("Synthetic Winter Orb Witch");
  await expect(routeContext).toContainText("Atlas progression");
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Account" }).click();
  const stashRegion = page.getByRole("region", { name: "League stash snapshot" });
  await page.getByTestId("stash-snapshot-input").setInputFiles({
    name: "synthetic-league-stash.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({
      format: "ssf-companion-stash-snapshot",
      schemaVersion: 1,
      game: "poe1",
      leagueName: "Synthetic SSF League",
      coverage: "partial",
      items: [
        { name: "The Taming", baseType: "Prismatic Ring", quantity: 1 },
        { name: "Orb of Alteration", baseType: "Orb of Alteration", quantity: 15, tags: ["currency"] },
      ],
    })),
  });
  await expect(stashRegion).toContainText("Imported 2 item types into Synthetic SSF League as a player-provided partial snapshot.");
  await stashRegion.getByText("Review first 2 item counts").click();
  await expect(stashRegion).toContainText("The Taming");
  await page.screenshot({ path: testInfo.outputPath("league-stash-import.png") });
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Progression route" }).click();
  await expect(routeContext).toContainText("League stash: partial.");
  await expect(page.getByRole("button", { name: /Gear target covered: The Taming/ })).toBeVisible();
  const passiveStep = page.locator(".route-step-list").getByRole("button", { name: /Target PoB spec: Atlas/ });
  await expect(passiveStep).toBeVisible();
  await passiveStep.click();
  const inspector = page.getByRole("complementary", { name: "Selected route step details" });
  await expect(inspector).toContainText("Imported Path of Building tree");
  await expect(inspector).toContainText("3 target node IDs");
  await expect(inspector).toContainText("3_26");

  const buildRoleGroup = page.getByRole("group", { name: "Filter builds by role" });
  await buildRoleGroup.getByRole("button", { name: /NEXT/ }).click();
  const targetPobXml = syntheticPobXml
    .replace("Synthetic Winter Orb Witch", "Synthetic Winter Orb Transition")
    .replace("+74 to maximum Life\n+36% to Lightning Resistance", "+92 to maximum Life\n+41% to Fire Resistance")
    .replace("nodes=\"100,101,102\"", `nodes=\"${Array.from({ length: 14 }, (_, index) => 100 + index).join(",")}\"`)
    .replace("nodes=\"100,101\"", `nodes=\"${Array.from({ length: 14 }, (_, index) => 100 + index).join(",")}\"`);
  await page.locator("#build-import").fill(targetPobXml);
  await page.getByRole("button", { name: "Review import" }).click();
  const targetReview = page.getByRole("dialog", { name: "Review imported build" });
  await expect(targetReview).toContainText("Synthetic Winter Orb Transition");
  await targetReview.getByRole("radio", { name: /NEXT/ }).check();
  await targetReview.getByRole("button", { name: "Save as NEXT" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Saved Synthetic Winter Orb Transition as NEXT" })).toBeVisible();

  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Progression route" }).click();
  const diagnosis = page.locator(".route-diagnosis-summary");
  await expect(diagnosis).toContainText("This is the route action. The gap lists below use separate rankings.");
  const ringDiagnosisGap = diagnosis.locator(".route-diagnosis-gap").filter({ hasText: "Two-Stone Ring" }).first();
  const targetItemDifference = ringDiagnosisGap.locator(".route-diagnosis-item-difference-inline");
  await expect(targetItemDifference).toContainText("Saved PoB item difference");
  await expect(targetItemDifference).toContainText("Review only");
  await expect(targetItemDifference).toContainText("Target only: +41% to Fire Resistance");
  await expect(targetItemDifference).toContainText("ACTIVE: +74 to maximum Life → target: +92 to maximum Life");
  const passiveTreeGap = diagnosis.locator(".route-diagnosis-gap").filter({ hasText: "Passive tree review" }).first();
  await expect(passiveTreeGap).toContainText("Target PoB spec: Atlas");
  await expect(passiveTreeGap).toContainText("11 target-only node IDs; 0 ACTIVE-only node IDs");
  await expect(passiveTreeGap).toContainText("This target spec is marked active in PoB");
  await expect(passiveTreeGap).toContainText("not a node-value rating or optimized path");
  await diagnosis.getByRole("button", { name: /Open route step: / }).click();
  await expect(inspector).toContainText("Imported Path of Building tree");
  const exactTreeDifferences = inspector.locator("details.passive-node-id-list");
  await exactTreeDifferences.locator("summary").click();
  await expect(exactTreeDifferences).toContainText("Added in target");
  await expect(exactTreeDifferences).toContainText("103, 104, 105");
  await page.setViewportSize({ width: 900, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(900);
  await targetItemDifference.scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("diagnosis-target-item-difference-900px.png") });
  await page.setViewportSize({ width: 1440, height: 960 });
  await targetItemDifference.getByRole("button", { name: "Open item comparison for Ring 1" }).click();
  await expect(inspector.getByRole("region", { name: "Imported item detail line comparison" })).toBeVisible();
  const gearDifferenceStep = page.locator(".route-step-list").getByRole("button", { name: /Review gear difference: Ring 1/ });
  await expect(gearDifferenceStep).toBeVisible();
  await gearDifferenceStep.click();
  const modifierLineComparison = inspector.getByRole("region", { name: "Imported item detail line comparison" });
  await expect(modifierLineComparison).toContainText("Same wording, different values");
  await expect(modifierLineComparison).toContainText("ACTIVE PoB");
  await expect(modifierLineComparison).toContainText("Target PoB");
  await expect(modifierLineComparison).toContainText("+74 to maximum Life");
  await expect(modifierLineComparison).toContainText("+92 to maximum Life");
  await expect(modifierLineComparison).toContainText("not affix IDs or tiers");
  await page.getByTestId("modifier-reference-input").setInputFiles({
    name: "synthetic-modifier-reference.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({
      schemaVersion: 1,
      game: "poe1",
      id: "synthetic-reference-329",
      patchVersion: "3.29",
      baseItems: [{
        baseType: "Two-Stone Ring",
        itemClass: "Rings",
        tags: ["ring", "default"],
        sourceIds: ["synthetic-modifier-source"],
      }],
      sources: [{
        id: "synthetic-modifier-source",
        title: "Synthetic modifier source",
        url: "https://example.org/synthetic-modifier-source",
        checkedOn: "2026-10-13",
        reuseStatus: "approved_local_use",
      }],
      modifiers: [
        {
          id: "ring_life_t1",
          name: "Synthetic Local Life T1",
          tierLabel: "T1",
          itemClasses: ["Rings"],
          baseTypes: ["Two-Stone Ring"],
          generationType: "prefix",
          groups: ["LocalIncreasedLife"],
          spawnWeights: [{ tag: "ring", weight: 500 }, { tag: "default", weight: 0 }],
          translations: [{ template: "+{value} to maximum Life", valueRanges: [{ minimum: 80, maximum: 100 }] }],
          sourceIds: ["synthetic-modifier-source"],
          reviewStatus: "reviewed",
        },
        {
          id: "ring_life_t4",
          name: "Synthetic Local Life T4",
          tierLabel: "T4",
          itemClasses: ["Rings"],
          baseTypes: ["Two-Stone Ring"],
          generationType: "prefix",
          groups: ["LocalIncreasedLife"],
          spawnWeights: [{ tag: "ring", weight: 900 }, { tag: "default", weight: 0 }],
          translations: [{ template: "+{value} to maximum Life", valueRanges: [{ minimum: 65, maximum: 79 }] }],
          sourceIds: ["synthetic-modifier-source"],
          reviewStatus: "reviewed",
        },
        {
          id: "ring_mana",
          name: "Synthetic Mana",
          itemClasses: ["Rings"],
          baseTypes: ["Two-Stone Ring"],
          generationType: "prefix",
          groups: ["Mana"],
          spawnWeights: [{ tag: "ring", weight: 400 }, { tag: "default", weight: 0 }],
          translations: [{ template: "+{value} to maximum Mana" }],
          sourceIds: ["synthetic-modifier-source"],
          reviewStatus: "reviewed",
        },
        ...[
          { id: "ring_lightning", name: "Synthetic Lightning Resistance", group: "LightningResistance", weight: 500, element: "Lightning" },
          { id: "ring_fire", name: "Synthetic Fire Resistance", group: "FireResistance", weight: 300, element: "Fire" },
          { id: "ring_cold", name: "Synthetic Cold Resistance", group: "ColdResistance", weight: 400, element: "Cold" },
          { id: "ring_chaos", name: "Synthetic Chaos Resistance", group: "ChaosResistance", weight: 600, element: "Chaos" },
        ].map((modifier) => ({
          id: modifier.id,
          name: modifier.name,
          itemClasses: ["Rings"],
          baseTypes: ["Two-Stone Ring"],
          generationType: "suffix",
          groups: [modifier.group],
          spawnWeights: [{ tag: "ring", weight: modifier.weight }, { tag: "default", weight: 0 }],
          translations: [{ template: `+{value}% to ${modifier.element} Resistance` }],
          sourceIds: ["synthetic-modifier-source"],
          reviewStatus: "reviewed",
        })),
      ],
      normalAffixPools: [
        {
          baseType: "Two-Stone Ring",
          itemClass: "Rings",
          itemLevel: 84,
          generationType: "prefix",
          completeness: "complete",
          modifierIds: ["ring_life_t1", "ring_life_t4", "ring_mana"],
          sourceIds: ["synthetic-modifier-source"],
        },
        {
          baseType: "Two-Stone Ring",
          itemClass: "Rings",
          itemLevel: 84,
          generationType: "suffix",
          completeness: "complete",
          modifierIds: ["ring_lightning", "ring_fire", "ring_cold", "ring_chaos"],
          sourceIds: ["synthetic-modifier-source"],
        },
      ],
    })),
  });
  const modifierReferenceRegion = page.getByRole("region", { name: "Local modifier reference data" });
  await expect(modifierReferenceRegion.getByRole("status")).toContainText("not confirmed for this build pair");
  await expect(modifierLineComparison).toContainText("missing patchVersion");
  await expect(modifierLineComparison).toContainText("Estimate unavailable: Confirm the snapshot's PoE patch for both saved builds.");
  await modifierReferenceRegion.getByRole("button", { name: "Confirm patch for these PoBs" }).click();
  await expect(modifierReferenceRegion.getByRole("status")).toContainText("patch confirmed for Synthetic Winter Orb Witch → Synthetic Winter Orb Transition");
  await expect(modifierLineComparison).toContainText("Synthetic Local Life");
  await expect(modifierLineComparison).toContainText("Modifier reference results · PoE 3.29");
  await expect(modifierLineComparison).toContainText("Exact text match");
  await expect(modifierLineComparison).toContainText("Candidate reviewed");
  await expect(modifierLineComparison).toContainText("One Exalted Orb");
  await expect(modifierLineComparison).toContainText("17.6% chance to add one exact target-only modifier");
  await expect(modifierLineComparison).toContainText("Eligible target modifiers: Synthetic Fire Resistance.");
  await expect(modifierLineComparison).toContainText("Not in this add's eligible pool: Synthetic Local Life T1.");
  await expect(modifierLineComparison).toContainText("One add · Two-Stone Ring, item level 84");
  await expect(modifierLineComparison).toContainText("Open affix types: prefix, suffix");
  await expect(modifierLineComparison).toContainText("Relative weight: 30,000 of 170,000 across 4 eligible modifiers.");
  const candidateDetails = modifierLineComparison.locator("details.modifier-reference-candidate");
  await expect(candidateDetails).toHaveCount(4);
  for (const candidate of await candidateDetails.all()) await candidate.locator("summary").click();
  await expect(modifierLineComparison).toContainText("Local use allowed");
  await expect(modifierLineComparison).toContainText("Reference ID: ring_life_t4");
  await expect(modifierLineComparison).toContainText("source tier T4");
  await expect(modifierLineComparison).toContainText("Values: 74 (source range 65–79)");
  await expect(modifierLineComparison).toContainText("Values: 92 (source range 80–100)");
  await expect(modifierLineComparison).toContainText("Normal base pool: relative weight 500 on tag “ring”.");
  const modifierSourceLinks = modifierLineComparison.getByRole("list", { name: "Candidate sources and reuse status" }).getByRole("button", { name: "Synthetic modifier source" });
  const baseTagSourceLinks = modifierLineComparison.getByRole("list", { name: "Base-tag sources and reuse status" }).getByRole("button", { name: "Synthetic modifier source" });
  await expect(modifierSourceLinks).toHaveCount(4);
  await expect(baseTagSourceLinks).toHaveCount(4);
  const estimateStep = page.locator(".route-step-list").getByRole("button", { name: /Review Exalted estimate: Ring 1/ });
  await expect(estimateStep).toBeVisible();
  const ringGoalGap = page.locator(".route-diagnosis-gap").filter({ hasText: "Two-Stone Ring" });
  await expect(ringGoalGap).toContainText("Review Exalted estimate: Ring 1");
  await expect(ringGoalGap).toContainText("One supported option remains available to review");
  await expect(page.getByRole("region", { name: "Current route focus" })).toContainText("Local modifier snapshot synthetic-reference-329 · PoE 3.29");
  await page.setViewportSize({ width: 900, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(900);
  expect(await modifierLineComparison.evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(
    await modifierLineComparison.evaluate((element) => element.clientWidth),
  );
  await modifierLineComparison.scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("target-modifier-line-differences-900px.png") });
  await page.setViewportSize({ width: 1440, height: 960 });
  await modifierLineComparison.scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("target-modifier-line-differences-1440px.png") });
  const treeNodes: Record<string, { skill: number; name: string; stats: string[]; in?: string[]; out?: string[]; classStartIndex?: number }> = Object.fromEntries(Array.from({ length: 14 }, (_, index) => {
    const id = 100 + index;
    return [String(id), { skill: id, name: `Node ${id}`, stats: [], in: index > 0 ? [String(id - 1)] : ["99"], out: index < 13 ? [String(id + 1)] : [] }];
  }));
  treeNodes["99"] = { skill: 99, name: "WITCH", stats: [], classStartIndex: 0, out: ["100"] };
  await page.getByTestId("passive-tree-input").setInputFiles({
    name: "synthetic-tree-3_26.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ classes: [{ name: "Witch" }], nodes: treeNodes })),
  });
  await expect(page.getByRole("region", { name: "Local passive tree data" }).getByRole("status"))
    .toContainText("tree 3_26");
  const targetPassiveStep = page.locator(".route-step-list").getByRole("button", { name: /PoB tree spec: Level 90 - Atlas/ });
  await targetPassiveStep.click();
  const specLevelInput = inspector.getByLabel("Use this tree at level");
  await specLevelInput.fill("85");
  const assignedCheckpoint = page.locator(".route-step-list").getByRole("button", { name: /Next checkpoint: PoB tree · Level 90 - Atlas/ });
  await expect(assignedCheckpoint).toBeVisible();
  await assignedCheckpoint.click();
  await expect(inspector).toContainText("You assigned this level to an imported PoB tree");
  await targetPassiveStep.click();
  await inspector.getByLabel("Use this tree at level").fill("");
  await expect(assignedCheckpoint).toBeVisible();
  await assignedCheckpoint.click();
  await expect(inspector).toContainText("This checkpoint uses the level explicitly stated in the imported PoB spec title");
  await page.getByTestId("route-pack-input").setInputFiles({
    name: "synthetic-winter-orb-route.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(syntheticProgressionPack)),
  });
  await expect(page.getByRole("region", { name: "Path of Exile 1 route guide data" }).getByRole("status"))
    .toContainText("Synthetic Winter Orb route · PoE 3.29.3b · 1 progression path · 2 checkpoints · 0 activity profiles · 0 coverage claims · 0 Atlas strategies · 0 acquisition routes · 0 craft plans · 0 mechanic playbooks · 1 source");
  const nextCheckpoint = page.locator(".route-step-list").getByRole("button", { name: /Next checkpoint: Atlas milestone/ });
  await expect(nextCheckpoint).toBeVisible();
  await nextCheckpoint.click();
  await expect(inspector).toContainText("Level 90 · Synthetic Winter Orb progression");
  await expect(inspector).toContainText("Synthetic next checkpoint objective.");
  await expect(inspector).toContainText("Passive tree spec: Level 90 - Atlas");
  await expect(inspector).toContainText("Atlas setup: Synthetic Atlas setup");
  await expect(inspector).toContainText("Synthetic Atlas node");
  await expect(inspector).toContainText("Review the imported Atlas PoB spec.");
  await expect(inspector.getByRole("button", { name: "Open source" })).toHaveCount(1);
  await expect(inspector.getByRole("button", { name: "Open Atlas tree share" })).toHaveCount(1);
  await expect(assignedCheckpoint).toHaveCount(0);
  await targetPassiveStep.click();
  await expect(inspector).toContainText("up to ten nodes from this traversal");
  await inspector.getByText("View 2 traversal checkpoints · 11 nodes").click();
  await inspector.getByText("Checkpoint 1 · nodes 1–10").click();
  await expect(inspector).toContainText("Node 112");
  await inspector.getByText("Checkpoint 2 · nodes 11–11").click();
  await expect(inspector).toContainText("Node 113");
  expect(browserErrors).toEqual([]);
  expect(externalRequests).toEqual([]);

  await expect(page.locator(".toast-message")).toHaveText("Route pack loaded. Review its sources before following a route.");
  await page.getByRole("button", { name: "Dismiss notification" }).click();
  await expect(page.locator(".toast-message")).toBeHidden();
  await page.screenshot({ path: testInfo.outputPath("current-character-route.png") });
});
