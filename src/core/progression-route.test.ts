import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { BuildManifest, BuildSkillGroup, ItemGoal } from "./types";
import { parsePoe1RouteKnowledgePack } from "./poe1-route-pack";
import { parsePoe1ModifierReferenceDataset } from "./poe1-modifier-reference";
import { diagnoseProgressionRoute } from "./route-diagnosis";
import {
  buildProgressionRoute,
  explicitLevelFromPassiveSpecTitle,
  POE1_ROUTE_RULES_VERSION,
  type RouteProgressionSnapshot,
  type RouteStashSnapshot,
} from "./progression-route";

const BUILD: BuildManifest = {
  schemaVersion: 1,
  game: "poe1",
  id: "build-winter-orb",
  name: "Winter Orb Elementalist",
  className: "Witch",
  ascendancy: "Elementalist",
  level: 86,
  role: "ACTIVE",
  progressionStage: "atlas",
  source: { kind: "manual", importState: "complete" },
  confidence: "high",
  passiveAllocationCount: 112,
  itemGoals: [
    {
      id: "goal-ring",
      kind: "equip",
      priority: 5,
      match: { itemNames: ["The Taming"] },
      why: "Planned unique ring.",
    },
    {
      id: "goal-helmet-base",
      kind: "crafting",
      priority: 4,
      match: { baseTypes: ["Torturer's Mask"] },
      why: "Hybrid evasion and energy shield helmet base.",
    },
    {
      id: "goal-alteration",
      kind: "crafting",
      priority: 3,
      match: { itemNames: ["Orb of Alteration"] },
      why: "Crafting currency goal.",
    },
  ],
};

const PROGRESSION: RouteProgressionSnapshot = {
  stage: "early_mapping",
  version: "character-sync-12",
  source: "official_character",
  characterLevel: 78,
  passiveAllocationCount: 94,
};

const STASH: RouteStashSnapshot = {
  version: "league-stash-31",
  source: "official_import",
  items: [
    { id: "base-1", name: "Torturer's Mask", baseType: "Torturer's Mask", quantity: 1 },
    { id: "currency-1", name: "Orb of Alteration", quantity: 15 },
  ],
};

const PROGRESSION_PACK = {
  schemaVersion: 1,
  game: "poe1",
  id: "winter-orb-route",
  name: "Winter Orb progression",
  contentVersion: "3.29.3b",
  sources: [{ id: "guide", title: "Synthetic guide", url: "https://example.org/winter-orb", checkedOn: "2026-10-05" }],
  acquisitionRoutes: [],
  craftPlans: [],
  mechanicPlans: [],
  progressionPlans: [{
    id: "winter-orb-elementalist",
    name: "Winter Orb Elementalist route",
    match: { className: "Witch", ascendancy: "Elementalist", mainSkillName: "Winter Orb" },
    checkpoints: [
      {
        id: "campaign-transition",
        level: 65,
        title: "Campaign transition",
        objective: "Fixture objective for a previous checkpoint.",
        steps: ["Review this earlier fixture checkpoint."],
        sourceIds: ["guide"],
      },
      {
        id: "atlas-entry",
        level: 90,
        title: "Atlas entry milestone",
        objective: "Fixture objective for the next checkpoint.",
        steps: ["Review the target PoB spec.", "Use the fixture Atlas tree."],
        passiveSpecName: "Atlas",
        atlasTreeName: "Synthetic Atlas setup",
        atlasNodeNames: ["Synthetic Atlas node"],
        atlasShareUrl: "https://www.pathofexile.com/atlas-skill-tree/AAAABgAAAfdPAAA=",
        sourceIds: ["guide"],
      },
    ],
  }],
} as const;

describe("buildProgressionRoute", () => {
  it("orders gear gaps, crafting, farming, passive tree, then loot-filter work", () => {
    const route = buildProgressionRoute({ build: BUILD, progression: PROGRESSION, stash: STASH });
    const kinds = route.steps.map((step) => step.kind);

    expect(route).toMatchObject({
      game: "poe1",
      rulesVersion: POE1_ROUTE_RULES_VERSION,
      currentStage: "early_mapping",
      targetStage: "atlas",
    });
    expect(kinds.slice(0, 2)).toEqual(["gear_gap", "gear_gap"]);
    expect(kinds.slice(2, 4)).toEqual(["crafting_plan", "crafting_plan"]);
    expect(kinds[4]).toBe("farming_atlas");
    expect(kinds[5]).toBe("passive_tree");
    expect(kinds.slice(6).every((kind) => kind === "loot_filter_priority")).toBe(true);
    expect(route.steps.map((step) => step.order)).toEqual(route.steps.map((_step, index) => index + 1));
  });

  it("uses exact stash facts for gaps and includes snapshot versions as evidence", () => {
    const route = buildProgressionRoute({ build: BUILD, progression: PROGRESSION, stash: STASH });
    const ring = route.steps.find((step) => step.goalId === "goal-ring" && step.kind === "gear_gap");
    const helmet = route.steps.find((step) => step.goalId === "goal-helmet-base" && step.kind === "gear_gap");

    expect(ring).toMatchObject({ status: "ready", target: "The Taming", targetQuantity: 1, ownedQuantity: 0 });
    expect(helmet).toMatchObject({ status: "complete", target: "Torturer's Mask", ownedQuantity: 1 });
    expect(ring?.dataVersion).toEqual({
      routeRules: POE1_ROUTE_RULES_VERSION,
      buildManifestSchema: 1,
      progressionSnapshot: "character-sync-12",
      stashSnapshot: "league-stash-31",
      atlasProgressSnapshot: null,
      curatedData: "not-loaded",
    });
    expect(ring?.evidence).toEqual(expect.arrayContaining([
      expect.objectContaining({ source: "build_manifest", reference: "build-winter-orb/goal-ring" }),
      expect.objectContaining({ source: "progression_snapshot", version: "character-sync-12" }),
      expect.objectContaining({ source: "stash_snapshot", version: "league-stash-31" }),
    ]));
    expect(ring?.confidence).toBe("high");
  });

  it("counts repeated target uniques across the saved ACTIVE setup and stash snapshots", () => {
    const targetGoal: ItemGoal = {
      ...BUILD.itemGoals[0]!,
      targetQuantity: 2,
      why: "The target uses this unique in both ring slots.",
    };
    const currentBuild: BuildManifest = {
      ...BUILD,
      id: "active-one-taming",
      name: "Current setup with one Taming",
      role: "ACTIVE",
      confidence: "high",
      equippedItems: [{ slotName: "Ring 1", itemId: "active-taming", uniqueName: "The Taming", baseType: "Prismatic Ring" }],
    };
    const targetBuild: BuildManifest = {
      ...BUILD,
      id: "target-two-tamings",
      name: "Target setup with two Tamings",
      role: "NEXT",
      itemGoals: [targetGoal],
    };
    const stash: RouteStashSnapshot = {
      version: "complete-stash-one-taming",
      source: "manual",
      coverage: "complete",
      items: [{ name: "The Taming", quantity: 1 }],
    };

    const route = buildProgressionRoute({ build: targetBuild, currentBuild, progression: PROGRESSION, stash });
    const ring = route.steps.find((step) => step.goalId === targetGoal.id && step.kind === "gear_gap");

    expect(ring).toMatchObject({
      status: "complete",
      target: "The Taming",
      targetQuantity: 2,
      ownedQuantity: 1,
    });
    expect(ring?.action).toContain("saved ACTIVE PoB records 1 matching equipped copy");
    expect(ring?.action).toContain("league stash records 1; together they cover the 2-copy target");
    expect(ring?.action).toContain("not a live gear check");
    expect(ring?.title).toBe("Gear target covered: The Taming");
  });

  it("asks for stash data when only one saved ACTIVE copy exists for a two-copy target", () => {
    const targetGoal: ItemGoal = { ...BUILD.itemGoals[0]!, targetQuantity: 2 };
    const currentBuild: BuildManifest = {
      ...BUILD,
      id: "active-one-taming",
      role: "ACTIVE",
      confidence: "high",
      equippedItems: [{ slotName: "Ring 1", itemId: "active-taming", uniqueName: "The Taming", baseType: "Prismatic Ring" }],
    };
    const targetBuild: BuildManifest = { ...BUILD, id: "target-two-tamings", role: "NEXT", itemGoals: [targetGoal] };

    const route = buildProgressionRoute({ build: targetBuild, currentBuild, progression: PROGRESSION });
    const ring = route.steps.find((step) => step.goalId === targetGoal.id && step.kind === "gear_gap");

    expect(ring).toMatchObject({ status: "needs_personal_data", targetQuantity: 2 });
    expect(ring?.requiredData).toContainEqual(expect.objectContaining({ key: "league_stash_snapshot" }));
    expect(ring?.action).toContain("Check the selected league stash for 1 The Taming copy");
    expect(ring?.action).toContain("not a live gear check");
  });

  it("marks an exact target item already present in the saved ACTIVE build as aligned", () => {
    const currentBuild: BuildManifest = {
      ...BUILD,
      id: "active-with-taming",
      name: "Current Winter Orb setup",
      role: "ACTIVE",
      equippedItems: [{
        slotName: "Ring 1",
        itemId: "active-taming",
        uniqueName: "The Taming",
        baseType: "Prismatic Ring",
      }],
    };
    const targetBuild: BuildManifest = {
      ...BUILD,
      id: "next-with-taming",
      name: "Target Winter Orb setup",
      role: "NEXT",
      itemGoals: [BUILD.itemGoals[0]!],
    };
    const route = buildProgressionRoute({ build: targetBuild, currentBuild, progression: PROGRESSION, stash: STASH });
    const ring = route.steps.find((step) => step.goalId === "goal-ring" && step.kind === "gear_gap");

    expect(ring).toMatchObject({
      status: "already_aligned",
      title: "Already present in ACTIVE PoB: The Taming",
      target: "The Taming",
      targetQuantity: 1,
      ownedQuantity: 0,
    });
    expect(ring?.requiredData).toEqual([]);
    expect(ring?.action).toContain("ACTIVE PoB already includes this target item in Ring 1");
    expect(ring?.action).toContain("no duplicate acquisition step is needed");
    expect(ring?.action).not.toContain("Acquire 1 more");
    expect(ring?.evidence).toContainEqual(expect.objectContaining({
      source: "build_manifest",
      reference: "active-with-taming",
      detail: expect.stringContaining("ACTIVE PoB records"),
    }));
  });

  it("aligns a target base found in ACTIVE build without claiming its modifiers match", () => {
    const currentBuild: BuildManifest = {
      ...BUILD,
      id: "active-with-helmet-base",
      role: "ACTIVE",
      equippedItems: [{
        slotName: "Helmet",
        itemId: "active-helmet",
        baseType: "Torturer's Mask",
        modifierLines: ["8% increased maximum Life"],
        detailTextComplete: true,
      }],
    };
    const targetBuild: BuildManifest = {
      ...BUILD,
      id: "next-with-helmet-base",
      role: "NEXT",
      equippedItems: [{
        slotName: "Helmet",
        itemId: "target-helmet",
        baseType: "Torturer's Mask",
        modifierLines: ["20% increased maximum Life"],
        detailTextComplete: true,
      }],
      itemGoals: [BUILD.itemGoals[1]!],
    };
    const route = buildProgressionRoute({ build: targetBuild, currentBuild, progression: PROGRESSION });
    const helmet = route.steps.find((step) => step.goalId === "goal-helmet-base" && step.kind === "gear_gap");

    expect(helmet).toMatchObject({
      status: "already_aligned",
      title: "Already present in ACTIVE PoB: Torturer's Mask",
      target: "Torturer's Mask",
    });
    expect(helmet?.action).toContain("ACTIVE PoB uses this target base");
    expect(helmet?.action).toContain("Compare its modifiers with the target before crafting");
    expect(route.steps.find((step) => step.kind === "equipment_comparison"))
      .toMatchObject({ status: "needs_personal_and_curated_data" });
  });

  it("carries league Atlas progress provenance into route evidence", () => {
    const route = buildProgressionRoute({
      build: BUILD,
      progression: {
        ...PROGRESSION,
        atlasProgress: { version: "atlas-report-1", totalPoints: 132, allocatedPoints: 120 },
      },
    });
    const progressionEvidence = route.steps[0].evidence.find((item) => item.source === "progression_snapshot");

    expect(route.steps[0].dataVersion.atlasProgressSnapshot).toBe("atlas-report-1");
    expect(progressionEvidence?.detail).toContain("132 Atlas points earned and 120 allocated");
    expect(progressionEvidence?.detail).toContain("not mapped to recommendations");
  });

  it("labels manually entered progression stage and level as player-provided evidence", () => {
    const route = buildProgressionRoute({
      build: BUILD,
      progression: { ...PROGRESSION, stage: "campaign", source: "manual", characterLevel: 1, version: "local-session-campaign-level-1" },
    });
    const progressionEvidence = route.steps[0].evidence.find((item) => item.source === "progression_snapshot");

    expect(progressionEvidence?.detail).toContain("Player-provided current stage is Campaign and player-provided level 1.");
  });

  it("does not claim a gear gap when no stash snapshot was supplied", () => {
    const route = buildProgressionRoute({ build: BUILD, progression: PROGRESSION });
    const ring = route.steps.find((step) => step.goalId === "goal-ring" && step.kind === "gear_gap");

    expect(ring).toMatchObject({ status: "needs_personal_data", confidence: "low" });
    expect(ring?.ownedQuantity).toBeUndefined();
    expect(ring?.requiredData).toContainEqual(expect.objectContaining({
      category: "personal",
      key: "league_stash_snapshot",
    }));
    expect(ring?.title).toBe("Check availability: The Taming");
    expect(ring?.title).not.toContain("gap");
    expect(ring?.action).toContain("availability is unknown");
  });

  it("does not treat unlisted items in a partial stash snapshot as confirmed gaps", () => {
    const route = buildProgressionRoute({
      build: BUILD,
      progression: PROGRESSION,
      stash: {
        version: "local-stash-partial",
        source: "manual",
        coverage: "partial",
        items: [{ name: "Orb of Alteration", quantity: 8 }],
      },
    });
    const ring = route.steps.find((step) => step.goalId === "goal-ring" && step.kind === "gear_gap");

    expect(ring).toMatchObject({ status: "needs_personal_data", confidence: "medium" });
    expect(ring?.ownedQuantity).toBeUndefined();
    expect(ring?.action).toContain("partial stash snapshot does not list The Taming");
    expect(ring?.action).not.toContain("Acquire 1 more");
    expect(ring?.title).toBe("Check remaining stash: The Taming");
    expect(ring?.requiredData).toContainEqual(expect.objectContaining({
      key: "complete_league_stash_snapshot",
    }));
  });

  it("marks the current stage unknown until a local or official snapshot is supplied", () => {
    const route = buildProgressionRoute({
      build: BUILD,
      progression: { stage: "unknown", version: "unset", source: "unknown" },
    });
    const farming = route.steps.find((step) => step.kind === "farming_atlas");

    expect(route.currentStage).toBe("unknown");
    expect(farming).toMatchObject({ status: "needs_personal_and_curated_data" });
    expect(farming?.action).toContain("Current stage: Unknown stage");
    expect(farming?.requiredData).toContainEqual(expect.objectContaining({ key: "current_progression_stage" }));
  });

  it("keeps missing craft-material counts unknown in a partial stash snapshot", () => {
    const pack = parsePoe1RouteKnowledgePack(JSON.stringify({
      schemaVersion: 1,
      game: "poe1",
      id: "partial-stash-craft",
      name: "Partial stash craft fixture",
      contentVersion: "3.29.3b",
      sources: [{ id: "guide", title: "Fixture source", url: "https://example.org/guide" }],
      acquisitionRoutes: [],
      craftPlans: [{
        id: "mask-craft-plan",
        match: { baseTypes: ["Torturer's Mask"] },
        stage: "early_mapping",
        title: "Helmet craft fixture",
        baseType: "Torturer's Mask",
        prerequisites: [],
        materials: [{ name: "Orb of Alteration", quantity: 4 }],
        steps: ["Inspect the imported input."],
        stopCondition: "Stop at the fixture target.",
        sourceIds: ["guide"],
      }],
      mechanicPlans: [],
    }));
    const route = buildProgressionRoute({
      build: BUILD,
      progression: PROGRESSION,
      routeKnowledgePack: pack,
      stash: {
        version: "partial-craft-stash",
        source: "manual",
        coverage: "partial",
        items: [{ name: "Torturer's Mask", quantity: 1 }],
      },
    });
    const craft = route.steps.find((step) => step.goalId === "goal-helmet-base" && step.kind === "crafting_plan");

    expect(craft).toMatchObject({ status: "needs_personal_data" });
    expect(craft?.knowledgePlan?.materials?.[0]).toEqual({
      name: "Orb of Alteration",
      quantity: 4,
    });
    expect(craft?.requiredData).toContainEqual(expect.objectContaining({
      key: "complete_league_stash_snapshot",
    }));
  });

  it("scales per-copy craft materials to repeated target bases without changing the per-attempt recipe", () => {
    const pack = parsePoe1RouteKnowledgePack(JSON.stringify({
      schemaVersion: 1,
      game: "poe1",
      id: "repeat-craft-target",
      name: "Repeated craft target fixture",
      contentVersion: "3.29.3b",
      sources: [{ id: "guide", title: "Fixture source", url: "https://example.org/guide" }],
      acquisitionRoutes: [],
      craftPlans: [{
        id: "mask-craft-plan",
        match: { baseTypes: ["Torturer's Mask"] },
        stage: "early_mapping",
        title: "Helmet craft fixture",
        baseType: "Torturer's Mask",
        prerequisites: [],
        materials: [{ name: "Orb of Alteration", quantity: 4 }],
        steps: ["Inspect the imported input."],
        stopCondition: "Stop at the fixture target.",
        sourceIds: ["guide"],
      }],
      mechanicPlans: [],
    }));
    const targetGoal: ItemGoal = {
      ...BUILD.itemGoals[1]!,
      targetQuantity: 2,
      why: "The target uses this base in both ring slots.",
    };
    const targetBuild: BuildManifest = { ...BUILD, id: "two-base-target", role: "NEXT", itemGoals: [targetGoal] };
    const route = buildProgressionRoute({
      build: targetBuild,
      progression: PROGRESSION,
      routeKnowledgePack: pack,
      stash: {
        version: "seven-alterations",
        source: "manual",
        coverage: "complete",
        items: [
          { name: "Torturer's Mask", baseType: "Torturer's Mask", quantity: 2 },
          { name: "Orb of Alteration", quantity: 7 },
        ],
      },
    });
    const craft = route.steps.find((step) => step.goalId === targetGoal.id && step.kind === "crafting_plan");

    expect(craft).toMatchObject({ targetQuantity: 2 });
    expect(craft?.knowledgePlan?.materials?.[0]).toEqual({
      name: "Orb of Alteration",
      quantity: 4,
      ownedQuantity: 7,
    });
    expect(craft?.action).toContain("Repeat this one-copy plan for each of the 2 target items");
    expect(craft?.action).toContain("total counts needed for 2 target items");
  });

  it("does not turn an abstract tag goal into a fabricated exact gear gap", () => {
    const tagOnlyBuild: BuildManifest = {
      ...BUILD,
      itemGoals: [{
        id: "goal-hybrid-defense-tag",
        kind: "equip",
        priority: 4,
        match: { anyTags: ["hybrid-defense"] },
      }],
    };
    const route = buildProgressionRoute({ build: tagOnlyBuild, progression: PROGRESSION, stash: STASH });
    const gap = route.steps.find((step) => step.goalId === "goal-hybrid-defense-tag");

    expect(gap).toMatchObject({ status: "needs_curated_data", confidence: "low" });
    expect(gap?.ownedQuantity).toBeUndefined();
    expect(gap?.requiredData).toContainEqual(expect.objectContaining({ key: "poe1_item_tag_taxonomy" }));
    expect(gap?.action).toContain("does not prove an exact gear gap");
  });

  it("uses an exact-match local pack for cited farm routes, Atlas nodes, and step-by-step crafts", () => {
    const pack = parsePoe1RouteKnowledgePack(JSON.stringify({
      schemaVersion: 1,
      game: "poe1",
      id: "route-pack-test",
      name: "Test route pack",
      contentVersion: "3.28.0",
      sources: [{ id: "wiki", title: "Example source", url: "https://example.org/route", checkedOn: "2026-10-05" }],
      acquisitionRoutes: [{
        id: "taming-card-route",
        match: { itemNames: ["The Taming"] },
        stage: "atlas",
        method: "divination_card",
        title: "Collect the card set",
        steps: ["Run the named map."],
        atlasTreeName: "Card Atlas",
        atlasNodeNames: ["Card Chance"],
        atlasShareUrl: "https://www.pathofexile.com/atlas-skill-tree/AAAABgAAAfdPAAA=",
        yieldSamples: [{
          id: "fixture-yield",
          outcome: "Synthetic card sample; not game data.",
          aggregation: "total",
          value: 3,
          unit: "fixture cards",
          sampleSize: 80,
          sampleUnit: "fixture maps",
          league: "Synthetic league",
          mode: "unknown",
          patchVersion: "3.28.0",
          strategy: "Synthetic route; not farming advice.",
          collectionMethod: "Synthetic fixture counter.",
          conditions: ["Fixture only."],
          sourceIds: ["wiki"],
        }],
        estimate: {
          method: "source_reported",
          targetOutcome: "Synthetic unique; not game data.",
          attemptDefinition: "One synthetic encounter.",
          probability: 0.08,
          assumptions: ["Synthetic source claim.", "Independent equivalent attempts."],
          sourceIds: ["wiki"],
        },
        sourceIds: ["wiki"],
      }],
      craftPlans: [{
        id: "mask-craft-plan",
        match: { baseTypes: ["Torturer's Mask"] },
        stage: "early_mapping",
        title: "Life and resistance helmet",
        baseType: "Torturer's Mask",
        requiredItemLevel: 75,
        prerequisites: ["Unlock the crafting bench."],
        materials: [{ name: "Orb of Alteration", quantity: 4 }],
        steps: ["Apply the named currency.", "Inspect the result."],
        stopCondition: "Stop after the target modifiers roll.",
        estimate: {
          method: "simulation",
          targetOutcome: "Synthetic target result; not game data.",
          attemptDefinition: "One synthetic craft attempt.",
          successes: 4,
          trials: 200,
          engine: "Synthetic fixture simulator",
          engineVersion: "fixture-1",
          assumptions: ["Synthetic values only; not a Path of Exile crafting rule."],
          sourceIds: ["wiki"],
        },
        sourceIds: ["wiki"],
      }],
    }));
    const route = buildProgressionRoute({ build: BUILD, progression: PROGRESSION, stash: STASH, routeKnowledgePack: pack });
    const craft = route.steps.find((step) => step.goalId === "goal-helmet-base" && step.kind === "crafting_plan");
    const farm = route.steps.find((step) => step.goalId === "goal-ring" && step.kind === "farming_atlas");

    expect(route.dataVersion.curatedData).toBe("route-pack-test@3.28.0");
    expect(craft).toMatchObject({
      status: "ready",
      routeKnowledgeRef: { type: "craft_plan", id: "mask-craft-plan" },
      knowledgePlan: {
        heading: "Life and resistance helmet",
        stage: "early_mapping",
        baseType: "Torturer's Mask",
        requiredItemLevel: 75,
        packContentVersion: "3.28.0",
        craftEstimate: { method: "simulation", successes: 4, trials: 200 },
        materials: [{ name: "Orb of Alteration", quantity: 4, ownedQuantity: 15 }],
        steps: ["Apply the named currency.", "Inspect the result."],
        stopCondition: "Stop after the target modifiers roll.",
      },
    });
    expect(craft?.evidence).toContainEqual(expect.objectContaining({
      source: "route_knowledge_pack",
      url: "https://example.org/route",
    }));
    expect(farm).toMatchObject({
      status: "ready",
      title: "Target divination card: Collect the card set",
      routeKnowledgeRef: { type: "acquisition_route", id: "taming-card-route" },
      knowledgePlan: {
        heading: "Collect the card set",
        packContentVersion: "3.28.0",
        farmYieldSamples: [{ outcome: "Synthetic card sample; not game data.", sampleSize: 80, mode: "unknown" }],
        routeEstimate: { method: "source_reported", probability: 0.08, targetOutcome: "Synthetic unique; not game data." },
        atlasTreeName: "Card Atlas",
        atlasNodeNames: ["Card Chance"],
        atlasShareUrl: "https://www.pathofexile.com/atlas-skill-tree/AAAABgAAAfdPAAA=",
        steps: ["Run the named map."],
      },
    });
    expect(route.steps.filter((step) => step.kind === "farming_atlas")).toHaveLength(2);
    expect(route.steps.find((step) => step.kind === "farming_atlas" && !step.goalId)?.action).toContain("Torturer's Mask");

    const repeatedTarget: BuildManifest = {
      ...BUILD,
      id: "two-taming-target",
      role: "NEXT",
      itemGoals: [{ ...BUILD.itemGoals[0]!, targetQuantity: 2 }],
    };
    const repeatedRoute = buildProgressionRoute({ build: repeatedTarget, progression: PROGRESSION, routeKnowledgePack: pack });
    const repeatedFarm = repeatedRoute.steps.find((step) => step.goalId === repeatedTarget.itemGoals[0]?.id && step.kind === "farming_atlas");
    expect(repeatedFarm).toMatchObject({ targetQuantity: 2 });
    expect(repeatedFarm?.action).toContain("2 target copies");
  });

  it("adds sourced, build-matched level checkpoints and marks the next level from the current character", () => {
    const build: BuildManifest = {
      ...BUILD,
      role: "NEXT",
      skills: {
        mainSkillName: "Winter Orb",
        gemRoleMethod: "name_suffix_heuristic",
        supportGemNames: [],
        groups: [],
      },
      passiveSpecs: [{ id: 1, name: "Atlas", treeVersion: "3_26", allocatedNodeIds: [] }],
    };
    const pack = parsePoe1RouteKnowledgePack(JSON.stringify(PROGRESSION_PACK));
    const route = buildProgressionRoute({ build, progression: PROGRESSION, routeKnowledgePack: pack });
    const checkpoints = route.steps.filter((step) => step.kind === "progression_checkpoint");

    expect(checkpoints).toHaveLength(2);
    expect(checkpoints[0]).toMatchObject({ title: "Level 65: Campaign transition", status: "ready" });
    expect(checkpoints[1]).toMatchObject({
      title: "Next checkpoint: Atlas entry milestone",
      status: "ready",
      progressionCheckpoint: {
        level: 90,
        planName: "Winter Orb Elementalist route",
        isNextCheckpoint: true,
        passiveSpecName: "Atlas",
        atlasTreeName: "Synthetic Atlas setup",
        atlasNodeNames: ["Synthetic Atlas node"],
      },
    });
    expect(checkpoints[1].evidence).toContainEqual(expect.objectContaining({
      source: "route_knowledge_pack",
      url: "https://example.org/winter-orb",
      reference: "winter-orb-elementalist/atlas-entry/guide",
    }));
  });

  it("requires current level and imported target tree data before claiming checkpoint readiness", () => {
    const build: BuildManifest = {
      ...BUILD,
      role: "NEXT",
      skills: { mainSkillName: "Winter Orb", gemRoleMethod: "name_suffix_heuristic", supportGemNames: [], groups: [] },
    };
    const pack = parsePoe1RouteKnowledgePack(JSON.stringify(PROGRESSION_PACK));
    const route = buildProgressionRoute({
      build,
      progression: { stage: "unknown", version: "unset", source: "unknown" },
      routeKnowledgePack: pack,
    });
    const checkpoints = route.steps.filter((step) => step.kind === "progression_checkpoint");

    expect(checkpoints.every((step) => step.status === "needs_personal_data")).toBe(true);
    expect(checkpoints.every((step) => !step.progressionCheckpoint?.isNextCheckpoint)).toBe(true);
    expect(checkpoints[0].requiredData).toContainEqual(expect.objectContaining({ key: "current_character_level" }));
    expect(checkpoints[1].requiredData).toContainEqual(expect.objectContaining({ key: "target_passive_spec:atlas-entry" }));
  });

  it("does not attach build checkpoints when an exact class, ascendancy, or main-skill selector fails", () => {
    const build: BuildManifest = {
      ...BUILD,
      role: "NEXT",
      ascendancy: "Occultist",
      skills: { mainSkillName: "Winter Orb", gemRoleMethod: "name_suffix_heuristic", supportGemNames: [], groups: [] },
    };
    const pack = parsePoe1RouteKnowledgePack(JSON.stringify(PROGRESSION_PACK));
    const route = buildProgressionRoute({ build, progression: PROGRESSION, routeKnowledgePack: pack });

    expect(route.steps.filter((step) => step.kind === "progression_checkpoint")).toEqual([]);
  });

  it("turns player-assigned PoB spec levels into ordered tree checkpoints without guessing their levels", () => {
    const build: BuildManifest = {
      ...BUILD,
      role: "NEXT",
      passiveSpecs: [
        { id: 1, name: "Campaign tree", treeVersion: "3_26", allocatedNodeIds: [100, 101] },
        { id: 2, name: "Mapping tree", treeVersion: "3_26", allocatedNodeIds: [100, 110] },
      ],
    };
    const route = buildProgressionRoute({
      build,
      progression: PROGRESSION,
      passiveSpecLevels: [{ specId: 2, level: 90 }, { specId: 1, level: 35 }, { specId: 2, level: 91 }],
    });
    const checkpoints = route.steps.filter((step) => step.kind === "progression_checkpoint");

    expect(checkpoints).toHaveLength(2);
    expect(checkpoints[0]).toMatchObject({
      title: "Level 35: PoB tree · Campaign tree",
      confidence: "medium",
      progressionCheckpoint: { level: 35, passiveSpecName: "Campaign tree", origin: "pob_spec_annotation", isNextCheckpoint: false },
    });
    expect(checkpoints[1]).toMatchObject({
      title: "Next checkpoint: PoB tree · Mapping tree",
      confidence: "medium",
      progressionCheckpoint: { level: 91, passiveSpecName: "Mapping tree", origin: "pob_spec_annotation", isNextCheckpoint: true },
    });
    expect(checkpoints[1].evidence).toContainEqual(expect.objectContaining({
      source: "player_annotation",
      detail: expect.stringContaining("You assigned “Mapping tree” to level 91"),
    }));
  });

  it.each([
    ["Level 4 - after Mud Flats", 4],
    ["lvl. 99 character in 3.29", 99],
    ["Level: 100 — Uber setup", 100],
    ["Katarina Swap to Umbral Army", undefined],
    ["Gear/spectres needed for 4 voidstones", undefined],
    ["Setup level 70 after boss", undefined],
    ["Level 0", undefined],
    ["Level 101", undefined],
    ["Level 4.5", undefined],
    [undefined, undefined],
  ])("reads only explicit leading PoB spec level labels from %s", (title, expected) => {
    expect(explicitLevelFromPassiveSpecTitle(title)).toBe(expected);
  });

  it("turns explicit PoB spec-title levels into review checkpoints and lets local assignments override them", () => {
    const build: BuildManifest = {
      ...BUILD,
      role: "NEXT",
      passiveSpecs: [
        { id: 1, name: "Level 90 - Mapping tree", treeVersion: "3_29", allocatedNodeIds: [100, 101] },
        { id: 2, name: "Level 100 - Uber setup", treeVersion: "3_29", allocatedNodeIds: [100, 110] },
        { id: 3, name: "Katarina Swap to Umbral Army", treeVersion: "3_29", allocatedNodeIds: [] },
      ],
    };
    const route = buildProgressionRoute({
      build,
      progression: PROGRESSION,
      passiveSpecLevels: [{ specId: 1, level: 88 }],
    });
    const checkpoints = route.steps.filter((step) => step.kind === "progression_checkpoint");

    expect(checkpoints).toHaveLength(2);
    expect(checkpoints[0]).toMatchObject({
      title: "Next checkpoint: PoB tree · Level 90 - Mapping tree",
      confidence: "medium",
      progressionCheckpoint: { level: 88, origin: "pob_spec_annotation", isNextCheckpoint: true },
    });
    expect(checkpoints[1]).toMatchObject({
      title: "Level 100: PoB tree · Level 100 - Uber setup",
      progressionCheckpoint: { level: 100, origin: "pob_spec_title", isNextCheckpoint: false },
    });
    expect(checkpoints[1].evidence).toContainEqual(expect.objectContaining({
      source: "build_manifest",
      detail: expect.stringContaining("explicit level 100 at the start of imported PoB passive spec title"),
    }));
    expect(checkpoints[1].evidence.some((item) => item.source === "player_annotation")).toBe(false);
  });

  it("uses a source-reviewed SRS checkpoint link instead of duplicating its labeled PoB spec", () => {
    const routeKnowledgePack = parsePoe1RouteKnowledgePack(readFileSync(
      new URL("../../data/packs/thy-srs-guardian-3.29.json", import.meta.url),
      "utf8",
    ));
    const build: BuildManifest = {
      ...BUILD,
      id: "target-srs-level-100",
      name: "NEXT SRS Guardian",
      role: "NEXT",
      className: "Templar",
      ascendancy: "Guardian",
      skills: { mainSkillName: "Summon Raging Spirit", gemRoleMethod: "name_suffix_heuristic", supportGemNames: [], groups: [] },
      passiveSpecs: [{ id: 1, name: "Level 100 - MoM / Uber Pinnacle Setup", treeVersion: "3_29", allocatedNodeIds: [100, 101] }],
    };
    const route = buildProgressionRoute({ build, progression: PROGRESSION, routeKnowledgePack });
    const level100 = route.steps.filter((step) => step.kind === "progression_checkpoint"
      && step.progressionCheckpoint?.level === 100);

    expect(level100).toHaveLength(1);
    expect(level100[0]).toMatchObject({
      status: "ready",
      progressionCheckpoint: {
        passiveSpecName: "Level 100 - MoM / Uber Pinnacle Setup",
        origin: "route_pack",
      },
      routeKnowledgeRef: {
        type: "progression_checkpoint",
        progressionPlanId: "thy-srs-guardian-3.29",
        id: "level-100-uber-pinnacle-setup",
      },
    });
  });

  it("ignores invalid or stale PoB spec level assignments", () => {
    const build: BuildManifest = { ...BUILD, role: "NEXT", passiveSpecs: [{ id: 1, name: "Campaign tree", allocatedNodeIds: [] }] };
    const route = buildProgressionRoute({
      build,
      progression: PROGRESSION,
      passiveSpecLevels: [
        { specId: 1, level: 0 },
        { specId: 1, level: 101 },
        { specId: 2, level: 40 },
      ],
    });

    expect(route.steps.filter((step) => step.kind === "progression_checkpoint")).toEqual([]);
  });

  it("does not mark an assigned tree as next when current character level is unknown", () => {
    const build: BuildManifest = {
      ...BUILD,
      role: "NEXT",
      passiveSpecs: [{ id: 1, name: "Level 90 tree", allocatedNodeIds: [] }],
    };
    const route = buildProgressionRoute({
      build,
      progression: { stage: "unknown", version: "unset", source: "unknown" },
      passiveSpecLevels: [{ specId: 1, level: 90 }],
    });
    const checkpoint = route.steps.find((step) => step.kind === "progression_checkpoint");

    expect(checkpoint).toMatchObject({ status: "needs_personal_data", progressionCheckpoint: { isNextCheckpoint: false } });
    expect(checkpoint?.requiredData).toContainEqual(expect.objectContaining({ key: "current_character_level" }));
  });

  it("avoids duplicating a PoB tree checkpoint already linked by a route pack", () => {
    const build: BuildManifest = {
      ...BUILD,
      role: "NEXT",
      skills: { mainSkillName: "Winter Orb", gemRoleMethod: "name_suffix_heuristic", supportGemNames: [], groups: [] },
      passiveSpecs: [{ id: 1, name: "Atlas", treeVersion: "3_26", allocatedNodeIds: [] }],
    };
    const pack = parsePoe1RouteKnowledgePack(JSON.stringify(PROGRESSION_PACK));
    const route = buildProgressionRoute({
      build,
      progression: PROGRESSION,
      routeKnowledgePack: pack,
      passiveSpecLevels: [{ specId: 1, level: 90 }],
    });
    const checkpoints = route.steps.filter((step) => step.kind === "progression_checkpoint");

    expect(checkpoints.map((step) => step.progressionCheckpoint?.origin)).toEqual(["route_pack", "route_pack"]);
    expect(checkpoints.map((step) => step.routeKnowledgeRef)).toEqual([
      { type: "progression_checkpoint", progressionPlanId: "winter-orb-elementalist", id: "campaign-transition" },
      { type: "progression_checkpoint", progressionPlanId: "winter-orb-elementalist", id: "atlas-entry" },
    ]);
  });

  it("withholds equally matched route variants until one path is selected", () => {
    const targetBuild: BuildManifest = {
      ...BUILD,
      role: "NEXT",
      skills: { mainSkillName: "Winter Orb", gemRoleMethod: "name_suffix_heuristic", supportGemNames: [], groups: [] },
    };
    const makePlan = (id: string, name: string, title: string) => ({
      id,
      name,
      match: { className: "Witch", ascendancy: "Elementalist", mainSkillName: "Winter Orb" },
      checkpoints: [{
        id: "level-90",
        level: 90,
        title,
        objective: "Keep this fixture path separate from alternatives.",
        steps: [`Use ${name} instructions only.`],
        sourceIds: ["guide"],
      }],
      mechanicsProfile: {
        id: `${id}-mechanics`,
        title: `${name} mechanics`,
        summary: `Mechanics explanation for ${name}.`,
        sourceIds: ["guide"],
        offense: [{ id: `${id}-offense`, title: `${name} damage`, explanation: `Use ${name} model only.`, sourceIds: ["guide"] }],
        defense: [],
        execution: [],
      },
    });
    const pack = parsePoe1RouteKnowledgePack(JSON.stringify({
      ...PROGRESSION_PACK,
      progressionPlans: [
        makePlan("winter-orb-standard", "Standard path", "Standard checkpoint"),
        makePlan("winter-orb-low-life", "Low-life path", "Low-life checkpoint"),
      ],
    }));
    const input = { build: targetBuild, progression: PROGRESSION, routeKnowledgePack: pack };
    const unresolvedRoute = buildProgressionRoute(input);
    const selectedRoute = buildProgressionRoute({ ...input, selectedProgressionPlanId: "winter-orb-low-life" });
    const unresolvedCheckpoints = unresolvedRoute.steps.filter((step) => step.kind === "progression_checkpoint");
    const selectedCheckpoints = selectedRoute.steps.filter((step) => step.kind === "progression_checkpoint");

    expect(unresolvedCheckpoints).toEqual([]);
    expect(unresolvedRoute.progressionPlan).toBeUndefined();
    expect(unresolvedRoute.mechanicsProfiles).toEqual([]);
    expect(selectedRoute.progressionPlan).toEqual({ id: "winter-orb-low-life", name: "Low-life path" });
    expect(selectedRoute.mechanicsProfiles).toMatchObject([{ title: "Low-life path mechanics" }]);
    expect(selectedCheckpoints).toHaveLength(1);
    expect(selectedCheckpoints[0]).toMatchObject({
      title: "Next checkpoint: Low-life checkpoint",
      progressionCheckpoint: expect.objectContaining({
        steps: ["Use Low-life path instructions only."],
      }),
    });
    expect(selectedCheckpoints[0]?.progressionCheckpoint?.steps).not.toContain("Use Standard path instructions only.");
  });

  it("materializes one direct RF correction route for linked gaps in the saved ACTIVE setup", () => {
    const packSource = readFileSync(new URL("../../data/packs/pohx-rf-chief-3.29.json", import.meta.url), "utf8");
    const routeKnowledgePack = parsePoe1RouteKnowledgePack(packSource);
    const activeSnapshot = {
      schemaVersion: 1 as const,
      engine: "Path of Building Community" as const,
      engineVersion: "2.67.2",
      treeDataVersion: "3.29.0",
      calculatedAt: "2026-10-13T12:00:00.000Z",
      scope: "imported_pob_configuration" as const,
      metrics: {
        life: 6200,
        lifeRegen: 800,
        blockChance: 75,
        blockChanceMax: 75,
        spellBlockChance: 75,
        spellBlockChanceMax: 75,
      },
    };
    const activeBuild: BuildManifest = {
      ...BUILD,
      id: "active-rf-chieftain",
      name: "ACTIVE RF Chieftain",
      className: "Marauder",
      ascendancy: "Chieftain",
      role: "ACTIVE",
      calculationSnapshot: activeSnapshot,
      skills: { mainSkillName: "Righteous Fire", gemRoleMethod: "name_suffix_heuristic", supportGemNames: [], groups: [] },
      itemGoals: [],
    };
    const targetBuild: BuildManifest = {
      ...activeBuild,
      id: "target-rf-chieftain",
      name: "RF Chieftain target",
      role: "NEXT",
    };
    const planId = "pohx-rf-chief-campaign-transition";
    const route = buildProgressionRoute({
      build: targetBuild,
      currentBuild: activeBuild,
      progression: PROGRESSION,
      routeKnowledgePack,
      selectedProgressionPlanId: planId,
    });
    const profile = route.readinessProfiles.find((candidate) => candidate.id === "chieftain-t16-defense-reference");
    const actions = route.steps.filter((step) => step.routeKnowledgeRef?.type === "readiness_action");
    const diagnosis = diagnoseProgressionRoute(route, targetBuild.itemGoals, profile?.id);

    expect(profile?.checks).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: "chieftain-life-reference", status: "below" }),
      expect.objectContaining({ id: "chieftain-life-regen-reference", status: "below" }),
    ]));
    expect(actions).toHaveLength(1);
    expect(actions[0]).toMatchObject({
      kind: "readiness_action",
      status: "ready",
      title: "Farm Essence of Greed and improve RF boots",
      action: expect.stringContaining("does not prove boots caused the gap"),
      routeKnowledgeRef: { type: "readiness_action", progressionPlanId: planId, id: "t16-life-regen-boots-upgrade" },
      knowledgePlan: {
        packContentVersion: "3.29",
        farmFocus: expect.arrayContaining(["Essence of Greed from map Essence encounters"]),
        prerequisites: expect.arrayContaining([expect.stringContaining("boot base")]),
        steps: expect.arrayContaining([expect.stringContaining("guarantee a maximum-Life modifier")]),
      },
    });
    expect(diagnosis.rankedActivityGaps.find((gap) => gap.check.id === "chieftain-life-reference")).toMatchObject({
      status: "actionable",
      routeOptions: [expect.objectContaining({ id: actions[0]?.id })],
    });
    expect(diagnosis.focusStep?.routeKnowledgeRef).toEqual(actions[0]?.routeKnowledgeRef);
  });

  it("routes an exact saved-PoB SRS helmet gap to the source-reported craft attempt and stash budget", () => {
    const routeKnowledgePack = parsePoe1RouteKnowledgePack(readFileSync(
      new URL("../../data/packs/thy-srs-guardian-3.29.json", import.meta.url),
      "utf8",
    ));
    const activeBuild: BuildManifest = {
      ...BUILD,
      id: "active-srs-guardian",
      name: "ACTIVE SRS Guardian",
      className: "Templar",
      ascendancy: "Guardian",
      role: "ACTIVE",
      skills: { mainSkillName: "Summon Raging Spirit", gemRoleMethod: "name_suffix_heuristic", supportGemNames: [], groups: [] },
      equippedItems: [{
        slotName: "Helmet",
        itemId: "active-helmet",
        detailTextComplete: true,
        modifierLines: ["+1 to Level of all Minion Skill Gems"],
      }],
      itemGoals: [],
    };
    const targetBuild: BuildManifest = {
      ...activeBuild,
      id: "target-srs-guardian",
      name: "NEXT SRS Guardian",
      role: "NEXT",
      equippedItems: [{
        slotName: "Helmet",
        itemId: "target-helmet",
        detailTextComplete: true,
        modifierLines: ["+2 to Level of all Minion Skill Gems"],
      }],
    };
    const profileId = "optional-plus-two-minion-helmet";
    const route = buildProgressionRoute({
      build: targetBuild,
      currentBuild: activeBuild,
      progression: PROGRESSION,
      stash: {
        version: "srs-stash-1",
        source: "manual",
        coverage: "complete",
        items: [{ name: "Crystallized Rancour", quantity: 6 }],
      },
      routeKnowledgePack,
    });
    const profile = route.readinessProfiles.find((candidate) => candidate.id === profileId);
    const check = profile?.checks.find((candidate) => candidate.id === "active-helmet-plus-two-minion-levels");
    const action = route.steps.find((step) => step.routeKnowledgeRef?.type === "readiness_action"
      && step.routeKnowledgeRef.id === "optional-plus-two-minion-helmet-route");
    const diagnosis = diagnoseProgressionRoute(route, targetBuild.itemGoals, profileId);

    expect(check).toMatchObject({
      status: "below",
      targetComparison: { role: "NEXT", status: "matches" },
      mechanicsStatement: { id: "minion-levels-and-flat-damage" },
    });
    expect(action).toMatchObject({
      kind: "readiness_action",
      status: "ready",
      title: "Pursue the optional +2 Minion helmet",
      routeKnowledgeRef: {
        type: "readiness_action",
        progressionPlanId: "thy-srs-guardian-3.29",
        id: "optional-plus-two-minion-helmet-route",
      },
      knowledgePlan: {
        packContentVersion: "3.29",
        materials: [{ name: "Crystallized Rancour", quantity: 3, ownedQuantity: 6 }],
        routeEstimate: { method: "source_reported", probability: 1 / 11 },
      },
    });
    expect(diagnosis.rankedActivityGaps.find((gap) => gap.check.id === check?.id)).toMatchObject({
      status: "actionable",
      routeOptions: [expect.objectContaining({ id: action?.id })],
    });
    expect(diagnosis.focusStep?.id).toBe(action?.id);
  });

  it("does not materialize a correction route for target-only or unassessed guide references", () => {
    const routeKnowledgePack = parsePoe1RouteKnowledgePack(readFileSync(
      new URL("../../data/packs/pohx-rf-chief-3.29.json", import.meta.url),
      "utf8",
    ));
    const snapshot = {
      schemaVersion: 1 as const,
      engine: "Path of Building Community" as const,
      engineVersion: "2.67.2",
      calculatedAt: "2026-10-13T12:00:00.000Z",
      scope: "imported_pob_configuration" as const,
      metrics: { life: 7100, lifeRegen: 1100, blockChance: 75, blockChanceMax: 75, spellBlockChance: 75, spellBlockChanceMax: 75 },
    };
    const activeBuild: BuildManifest = {
      ...BUILD,
      id: "active-rf-chieftain-matching",
      className: "Marauder",
      ascendancy: "Chieftain",
      role: "ACTIVE",
      calculationSnapshot: snapshot,
      skills: { mainSkillName: "Righteous Fire", gemRoleMethod: "name_suffix_heuristic", supportGemNames: [], groups: [] },
      itemGoals: [],
    };
    const targetBuild: BuildManifest = {
      ...activeBuild,
      id: "target-rf-chieftain-below",
      role: "NEXT",
      calculationSnapshot: { ...snapshot, metrics: { ...snapshot.metrics, life: 6200, lifeRegen: 800 } },
    };
    const input = {
      build: targetBuild,
      currentBuild: activeBuild,
      progression: PROGRESSION,
      routeKnowledgePack,
      selectedProgressionPlanId: "pohx-rf-chief-campaign-transition",
    };
    const targetOnlyRoute = buildProgressionRoute(input);
    const targetOnlyProfile = targetOnlyRoute.readinessProfiles.find((candidate) => candidate.id === "chieftain-t16-defense-reference");

    expect(targetOnlyProfile?.checks).toEqual(expect.arrayContaining([
      expect.objectContaining({
        id: "chieftain-life-reference",
        status: "matches",
        targetComparison: expect.objectContaining({ status: "below" }),
      }),
    ]));
    expect(targetOnlyRoute.steps.some((step) => step.routeKnowledgeRef?.type === "readiness_action")).toBe(false);

    const unassessedRoute = buildProgressionRoute({ ...input, currentBuild: { ...activeBuild, calculationSnapshot: undefined } });
    const unassessedProfile = unassessedRoute.readinessProfiles.find((candidate) => candidate.id === "chieftain-t16-defense-reference");
    expect(unassessedProfile?.checks).toEqual(expect.arrayContaining([
      expect.objectContaining({
        id: "chieftain-life-reference",
        status: "not_assessed",
        targetComparison: expect.objectContaining({ status: "below" }),
      }),
    ]));
    expect(unassessedRoute.steps.some((step) => step.routeKnowledgeRef?.type === "readiness_action")).toBe(false);
  });

  it("attaches the cited mechanic playbook to its exact farm route and explains the mechanic loop", () => {
    const pack = parsePoe1RouteKnowledgePack(JSON.stringify({
      schemaVersion: 1,
      game: "poe1",
      id: "mechanic-pack-test",
      name: "Test mechanic pack",
      contentVersion: "3.29.3",
      sources: [{ id: "wiki", title: "Mechanic reference", url: "https://example.org/mechanic", checkedOn: "2026-10-05" }],
      acquisitionRoutes: [{
        id: "taming-betrayal-route",
        match: { itemNames: ["The Taming"] },
        stage: "atlas",
        method: "league_mechanic",
        title: "Pursue the target through Betrayal",
        steps: ["Use the cited SSF acquisition route."],
        mechanicPlanId: "betrayal-taming-playbook",
        sourceIds: ["wiki"],
      }],
      craftPlans: [],
      mechanicPlans: [{
        id: "betrayal-taming-playbook",
        mechanicId: "betrayal",
        name: "Betrayal target plan",
        match: { itemNames: ["the-taming"] },
        stage: "atlas",
        objective: "Pursue the exact gear goal with the cited reward strategy.",
        prerequisites: ["Reach Atlas progression."],
        setupSteps: ["Review the current reward state."],
        executionSteps: ["Complete the selected encounter loop."],
        decisionRules: [{ when: "The target output is not available.", do: "Use the cited fallback mechanic." }],
        stopCondition: "Stop when the target is acquired or the source conditions no longer apply.",
        sourceIds: ["wiki"],
      }],
    }));
    const route = buildProgressionRoute({ build: BUILD, progression: PROGRESSION, stash: STASH, routeKnowledgePack: pack });
    const farm = route.steps.find((step) => step.goalId === "goal-ring" && step.kind === "farming_atlas");

    expect(farm).toMatchObject({
      kind: "farming_atlas",
      action: expect.stringContaining("Betrayal target plan playbook"),
      knowledgePlan: {
        mechanicPlaybook: {
          mechanicId: "betrayal",
          objective: "Pursue the exact gear goal with the cited reward strategy.",
          setupSteps: ["Review the current reward state."],
          executionSteps: ["Complete the selected encounter loop."],
          decisionRules: [{ when: "The target output is not available.", do: "Use the cited fallback mechanic." }],
          stopCondition: "Stop when the target is acquired or the source conditions no longer apply.",
        },
      },
    });
    expect(farm?.evidence).toContainEqual(expect.objectContaining({
      source: "route_knowledge_pack",
      reference: "betrayal-taming-playbook/wiki",
    }));
  });

  it("marks the selected target PoB spec while preserving alternate specs for milestones", () => {
    const currentBuild: BuildManifest = {
      ...BUILD,
      id: "active-winter-orb",
      name: "Current Winter Orb",
      role: "ACTIVE",
      passiveSpecs: [{
        id: 1,
        name: "Current mapping",
        treeVersion: "3_26",
        isActive: true,
        allocatedNodeIds: [1, 2, 4],
      }],
    };
    const targetBuild: BuildManifest = {
      ...BUILD,
      id: "next-winter-orb",
      name: "Next Winter Orb",
      role: "NEXT",
      passiveSpecs: [
        { id: 1, name: "Early", treeVersion: "3_26", isActive: false, allocatedNodeIds: [1, 2, 3] },
        { id: 2, name: "Mapping", treeVersion: "3_26", isActive: true, allocatedNodeIds: [1, 2, 3, 4, 5] },
      ],
    };
    const route = buildProgressionRoute({ build: targetBuild, currentBuild, progression: PROGRESSION });
    const passiveSteps = route.steps.filter((step) => step.kind === "passive_tree");

    expect(passiveSteps).toHaveLength(2);
    expect(passiveSteps[0]).toMatchObject({
      status: "ready",
      title: "PoB tree spec: Early",
      passiveTree: {
        specId: 1,
        isSelectedTargetSpec: false,
        treeVersion: "3_26",
        comparison: "compared",
        baselineSpecName: "Current mapping",
        addedNodeIds: [3],
        removedNodeIds: [4],
      },
    });
    expect(passiveSteps[1]?.passiveTree).toMatchObject({
      specId: 2,
      specName: "Mapping",
      isSelectedTargetSpec: true,
      selectionBasis: "marked_active",
      comparison: "compared",
      addedNodeIds: [3, 5],
      removedNodeIds: [],
    });
    expect(passiveSteps[0]?.action).toContain("excluded from ranked target diagnosis");
    expect(passiveSteps[1]?.action).toContain("does not estimate respec cost");
    const diagnosis = diagnoseProgressionRoute(route);
    expect(diagnosis.rankedGaps).toContainEqual(expect.objectContaining({ id: "passive-tree:spec-2", kind: "passive_tree" }));
    expect(diagnosis.rankedGaps).not.toContainEqual(expect.objectContaining({ id: "passive-tree:spec-1", kind: "passive_tree" }));
  });

  it("identifies when the sole target spec is selected without an active flag", () => {
    const targetBuild: BuildManifest = {
      ...BUILD,
      role: "NEXT",
      passiveSpecs: [{ id: 4, name: "Level 80", treeVersion: "3_26", allocatedNodeIds: [1, 2, 3] }],
    };

    const passiveTree = buildProgressionRoute({ build: targetBuild, progression: PROGRESSION })
      .steps.find((step) => step.kind === "passive_tree");

    expect(passiveTree).toMatchObject({
      title: "Target PoB spec: Level 80",
      passiveTree: {
        specName: "Level 80",
        isSelectedTargetSpec: true,
        selectionBasis: "only_spec",
      },
    });
  });

  it.each([
    ["no active target spec", [false, false]],
    ["multiple active target specs", [true, true]],
  ] as const)("does not choose a target tree when the PoB has %s", (_label, activeFlags) => {
    const targetBuild: BuildManifest = {
      ...BUILD,
      role: "NEXT",
      passiveSpecs: activeFlags.map((isActive, index) => ({
        id: index + 1,
        name: `Target ${index + 1}`,
        treeVersion: "3_26",
        isActive,
        allocatedNodeIds: [100 + index],
      })),
    };

    const passiveSteps = buildProgressionRoute({ build: targetBuild, progression: PROGRESSION })
      .steps.filter((step) => step.kind === "passive_tree");

    expect(passiveSteps).toHaveLength(1);
    expect(passiveSteps[0]).toMatchObject({
      id: "passive-tree:target-spec-selection",
      status: "needs_personal_data",
      title: "Select the target passive-tree spec",
      requiredData: [{ key: "target_passive_spec_selection" }],
    });
    expect(passiveSteps[0]?.action).toContain("No target variant is selected automatically");
    expect(passiveSteps[0]?.passiveTree).toBeUndefined();
  });

  it("does not compare passive node IDs across different or missing tree versions", () => {
    const currentBuild: BuildManifest = {
      ...BUILD,
      role: "ACTIVE",
      passiveSpecs: [{ id: 1, name: "Current", treeVersion: "3_26", isActive: true, allocatedNodeIds: [1, 2] }],
    };
    const targetBuild: BuildManifest = {
      ...BUILD,
      role: "NEXT",
      passiveSpecs: [{ id: 3, name: "Target", treeVersion: "3_27", isActive: true, allocatedNodeIds: [1, 2, 3] }],
    };
    const mismatch = buildProgressionRoute({ build: targetBuild, currentBuild, progression: PROGRESSION })
      .steps.find((step) => step.kind === "passive_tree");
    const missingCurrent = buildProgressionRoute({ build: targetBuild, progression: PROGRESSION })
      .steps.find((step) => step.kind === "passive_tree");

    expect(mismatch).toMatchObject({
      status: "needs_personal_and_curated_data",
      passiveTree: { comparison: "version_mismatch" },
    });
    expect(mismatch?.passiveTree).not.toHaveProperty("addedNodeIds");
    expect(missingCurrent).toMatchObject({
      status: "needs_personal_data",
      passiveTree: { comparison: "missing_current" },
    });
    expect(missingCurrent?.action).toContain("no current-tree gap is claimed");
  });

  it("adds node names only when the imported tree data matches both spec versions", () => {
    const currentBuild: BuildManifest = {
      ...BUILD,
      id: "active-named-tree",
      role: "ACTIVE",
      passiveSpecs: [{ id: 1, name: "Current", treeVersion: "3_26", isActive: true, allocatedNodeIds: [1, 2] }],
    };
    const targetBuild: BuildManifest = {
      ...BUILD,
      id: "next-named-tree",
      role: "NEXT",
      passiveSpecs: [{ id: 2, name: "Target", treeVersion: "3_26", isActive: true, allocatedNodeIds: [1, 2, 3] }],
    };
    const data = {
      treeVersion: "3_26",
      sourceFile: "data.json",
      importedAt: "2026-10-05T00:00:00.000Z",
      classStartNodeIds: { Witch: 1 },
      nodes: {
        "1": { id: 1, name: "WITCH", stats: [], neighbors: [2] },
        "2": { id: 2, name: "Path", stats: [], neighbors: [1, 3] },
        "3": { id: 3, name: "Heart of Flame", kind: "notable" as const, stats: ["10% increased Fire Damage"], neighbors: [2] },
      },
    };
    const matched = buildProgressionRoute({ build: targetBuild, currentBuild, progression: PROGRESSION, passiveTreeData: data })
      .steps.find((step) => step.kind === "passive_tree");
    const wrongVersion = buildProgressionRoute({
      build: targetBuild,
      currentBuild,
      progression: PROGRESSION,
      passiveTreeData: { ...data, treeVersion: "3_27" },
    }).steps.find((step) => step.kind === "passive_tree");

    expect(matched?.passiveTree).toMatchObject({
      addedNodeIds: [3],
      addedNodes: [{ id: 3, name: "Heart of Flame", kind: "notable" }],
      allocationOrderStatus: "complete",
      allocationOrder: [{ id: 3, name: "Heart of Flame" }],
    });
    expect(matched?.action).toContain("Heart of Flame");
    expect(matched?.passiveTree?.allocationOrderNote).toContain("not a PoB-authored or performance-optimized leveling order");
    expect(matched?.evidence).toContainEqual(expect.objectContaining({
      source: "local_tree_export",
      version: "3_26",
      reference: "data.json",
    }));
    expect(wrongVersion?.passiveTree).not.toHaveProperty("addedNodes");
    expect(wrongVersion?.passiveTree?.allocationOrderStatus).toBe("unavailable");
    expect(wrongVersion?.evidence).not.toContainEqual(expect.objectContaining({ source: "local_tree_export" }));
  });

  it("orders a target tree from its class start when no current allocation is available", () => {
    const targetBuild: BuildManifest = {
      ...BUILD,
      className: "Witch",
      role: "NEXT",
      passiveSpecs: [{ id: 4, name: "Target", treeVersion: "3_26", isActive: true, allocatedNodeIds: [1, 2, 3, 4, 5] }],
    };
    const passiveTreeData = {
      treeVersion: "3_26",
      sourceFile: "data.json",
      importedAt: "2026-10-05T00:00:00.000Z",
      classStartNodeIds: { Witch: 1 },
      nodes: {
        "1": { id: 1, name: "WITCH", stats: [], neighbors: [2] },
        "2": { id: 2, name: "Path", stats: [], neighbors: [1, 3, 4] },
        "3": { id: 3, name: "Branch A", stats: [], neighbors: [2] },
        "4": { id: 4, name: "Branch B", stats: [], neighbors: [2, 5] },
        "5": { id: 5, name: "Notable", stats: [], neighbors: [4] },
      },
    };
    const route = buildProgressionRoute({ build: targetBuild, progression: PROGRESSION, passiveTreeData });
    const step = route.steps.find((item) => item.kind === "passive_tree");

    expect(step?.passiveTree).toMatchObject({
      comparison: "missing_current",
      allocationOrderStatus: "complete",
      allocationOrder: [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }, { id: 5 }],
    });
    expect(step?.passiveTree?.allocationOrderNote).toContain("from the class start node");
    expect(step?.passiveTree?.allocationOrderNote).toContain("not a PoB-authored or performance-optimized leveling order");
  });

  it("seeds same-version allocation order from retained current nodes and reports disconnected gaps", () => {
    const currentBuild: BuildManifest = {
      ...BUILD,
      role: "ACTIVE",
      passiveSpecs: [{ id: 1, treeVersion: "3_26", isActive: true, allocatedNodeIds: [1, 2] }],
    };
    const targetBuild: BuildManifest = {
      ...BUILD,
      role: "NEXT",
      passiveSpecs: [{ id: 2, treeVersion: "3_26", isActive: true, allocatedNodeIds: [1, 2, 3, 4, 9] }],
    };
    const passiveTreeData = {
      treeVersion: "3_26",
      sourceFile: "data.json",
      importedAt: "2026-10-05T00:00:00.000Z",
      nodes: {
        "1": { id: 1, stats: [], neighbors: [2] },
        "2": { id: 2, stats: [], neighbors: [1, 3, 4] },
        "3": { id: 3, stats: [], neighbors: [2] },
        "4": { id: 4, stats: [], neighbors: [2] },
        "9": { id: 9, stats: [] },
      },
    };
    const step = buildProgressionRoute({ build: targetBuild, currentBuild, progression: PROGRESSION, passiveTreeData })
      .steps.find((item) => item.kind === "passive_tree");

    expect(step?.passiveTree).toMatchObject({
      allocationOrderStatus: "partial",
      allocationOrder: [{ id: 3 }, { id: 4 }],
      allocationOrderMissingNodeIds: [9],
    });
    expect(step?.passiveTree?.allocationOrderNote).toContain("list is incomplete");
  });

  it("groups long passive traversals into ten-node review checkpoints", () => {
    const currentBuild: BuildManifest = {
      ...BUILD,
      role: "ACTIVE",
      passiveSpecs: [{ id: 1, treeVersion: "3_26", isActive: true, allocatedNodeIds: [1, 2] }],
    };
    const targetBuild: BuildManifest = {
      ...BUILD,
      role: "NEXT",
      passiveSpecs: [{ id: 2, treeVersion: "3_26", isActive: true, allocatedNodeIds: Array.from({ length: 14 }, (_, index) => index + 1) }],
    };
    const nodes = Object.fromEntries(Array.from({ length: 14 }, (_, index) => {
      const id = index + 1;
      return [String(id), {
        id,
        name: `Node ${id}`,
        stats: [],
        neighbors: [id - 1, id + 1].filter((neighbor) => neighbor > 0 && neighbor <= 14),
      }];
    }));
    const passiveTreeData = {
      treeVersion: "3_26",
      sourceFile: "data.json",
      importedAt: "2026-10-05T00:00:00.000Z",
      nodes,
    };
    const step = buildProgressionRoute({ build: targetBuild, currentBuild, progression: PROGRESSION, passiveTreeData })
      .steps.find((item) => item.kind === "passive_tree");

    expect(step?.passiveTree?.allocationOrder?.map((node) => node.id)).toEqual(Array.from({ length: 12 }, (_, index) => index + 3));
    expect(step?.passiveTree?.allocationCheckpoints?.map((checkpoint) => ({
      number: checkpoint.number,
      range: [checkpoint.firstNodeIndex, checkpoint.lastNodeIndex],
      ids: checkpoint.nodes.map((node) => node.id),
    }))).toEqual([
      { number: 1, range: [1, 10], ids: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12] },
      { number: 2, range: [11, 12], ids: [13, 14] },
    ]);
  });

  it("withholds target order when class-start or imported tree topology is unavailable", () => {
    const targetBuild: BuildManifest = {
      ...BUILD,
      className: undefined,
      role: "NEXT",
      passiveSpecs: [{ id: 2, treeVersion: "3_26", isActive: true, allocatedNodeIds: [1, 2] }],
    };
    const passiveTreeData = {
      treeVersion: "3_26",
      sourceFile: "legacy-data.json",
      importedAt: "2026-10-05T00:00:00.000Z",
      nodes: { "1": { id: 1, stats: [] }, "2": { id: 2, stats: [] } },
    };
    const step = buildProgressionRoute({ build: targetBuild, progression: PROGRESSION, passiveTreeData })
      .steps.find((item) => item.kind === "passive_tree");

    expect(step?.passiveTree?.allocationOrderStatus).toBe("unavailable");
    expect(step?.passiveTree?.allocationOrder).toBeUndefined();
    expect(step?.passiveTree?.allocationOrderNote).toContain("PoB class is missing");
  });

  it("marks recipes, atlas routes, passive nodes, and filter rules as needing curated data", () => {
    const route = buildProgressionRoute({ build: BUILD, progression: PROGRESSION, stash: STASH });
    const crafting = route.steps.find((step) => step.kind === "crafting_plan");
    const farming = route.steps.find((step) => step.kind === "farming_atlas");
    const passive = route.steps.find((step) => step.kind === "passive_tree");
    const filter = route.steps.find((step) => step.kind === "loot_filter_priority");

    expect(crafting).toMatchObject({ status: "needs_curated_data", confidence: "low" });
    expect(crafting?.requiredData).toContainEqual(expect.objectContaining({ key: "poe1_crafting_recipes_and_mod_pool" }));
    expect(crafting?.action).toContain("Do not assume an affix recipe");
    expect(farming).toMatchObject({ status: "needs_curated_data", confidence: "low" });
    expect(farming?.requiredData).toContainEqual(expect.objectContaining({ key: "poe1_atlas_routes_and_drop_sources" }));
    expect(farming?.action).not.toMatch(/T16|Delirium|Breach|boss name/i);
    expect(passive).toMatchObject({ status: "needs_personal_and_curated_data", confidence: "low" });
    expect(passive?.action).toContain("Counts alone cannot identify missing nodes");
    expect(filter).toMatchObject({ status: "needs_curated_data", confidence: "low" });
    expect(filter?.action).toContain("preserving the existing FilterBlade/NeverSink presentation");
    expect(filter?.requiredData).toContainEqual(expect.objectContaining({ key: "poe1_filter_item_classes" }));
  });

  it("surfaces ACTIVE-to-target PoB equipment label differences without calling them upgrades", () => {
    const currentBuild: BuildManifest = {
      ...BUILD,
      id: "active-setup",
      name: "Active setup",
      role: "ACTIVE",
      equippedItems: [
        { slotName: "Ring 1", itemId: "1", rarity: "UNIQUE", uniqueName: "The Taming", baseType: "Prismatic Ring" },
        { slotName: "Helmet", itemId: "2", rarity: "RARE", itemName: "Doom Visor", baseType: "Bone Helmet" },
        { slotName: "Boots", itemId: "3", rarity: "RARE", itemName: "Storm March", baseType: "Fugitive Boots" },
        { slotName: "Belt", itemId: "4", rarity: "RARE" },
      ],
    };
    const targetBuild: BuildManifest = {
      ...BUILD,
      id: "next-setup",
      name: "Next setup",
      role: "NEXT",
      equippedItems: [
        { slotName: "Ring 1", itemId: "10", rarity: "UNIQUE", uniqueName: "The Taming", baseType: "Prismatic Ring" },
        { slotName: "Helmet", itemId: "20", rarity: "RARE", itemName: "Dread Brow", baseType: "Bone Helmet" },
        { slotName: "Amulet", itemId: "30", rarity: "UNIQUE", uniqueName: "Presence of Chayula", baseType: "Onyx Amulet" },
        { slotName: "Belt", itemId: "40", rarity: "RARE" },
      ],
    };

    const route = buildProgressionRoute({ build: targetBuild, currentBuild, progression: PROGRESSION });
    const comparisons = route.steps.filter((step) => step.kind === "equipment_comparison");

    expect(comparisons).toHaveLength(4);
    expect(comparisons.find((step) => step.target === "Helmet")).toMatchObject({
      status: "needs_personal_and_curated_data",
      confidence: "low",
      equipmentComparison: {
        relation: "changed",
        activeItem: { label: "Doom Visor (Bone Helmet)" },
        targetItem: { label: "Dread Brow (Bone Helmet)" },
      },
    });
    const amuletComparison = comparisons.find((step) => step.target === "Amulet")?.equipmentComparison;
    expect(amuletComparison).toMatchObject({
      relation: "target_only",
      targetItem: { label: "Presence of Chayula (Onyx Amulet)" },
    });
    expect(amuletComparison).not.toHaveProperty("activeItem");
    const bootsComparison = comparisons.find((step) => step.target === "Boots")?.equipmentComparison;
    expect(bootsComparison).toMatchObject({
      relation: "active_only",
      activeItem: { label: "Storm March (Fugitive Boots)" },
    });
    expect(bootsComparison).not.toHaveProperty("targetItem");
    expect(comparisons.find((step) => step.target === "Belt")?.equipmentComparison).toMatchObject({
      relation: "unresolved",
      activeItem: { label: "Item details unavailable" },
      targetItem: { label: "Item details unavailable" },
    });
    expect(comparisons.find((step) => step.target === "Belt")?.action).toContain("do not contain enough complete item facts to compare");
    expect(comparisons.some((step) => step.target === "Ring 1")).toBe(false);
    expect(comparisons.find((step) => step.target === "Helmet")?.action).toContain("The estimate does not prove the target is better");
    expect(comparisons.find((step) => step.target === "Helmet")?.requiredData).toEqual(expect.arrayContaining([
      expect.objectContaining({ key: "confirmed_current_character_equipment", category: "personal" }),
      expect.objectContaining({ key: "poe1_item_modifier_and_build_value_rules", category: "curated" }),
    ]));
  });

  it("surfaces imported item-text changes for matching gear without ranking either item", () => {
    const activeItem = {
      slotName: "Ring 1",
      itemId: "active-ring",
      rarity: "RARE",
      itemName: "Foe Loop",
      baseType: "Two-Stone Ring",
      itemLevel: 76,
      quality: 20,
      socketLayout: "R-G",
      itemProperties: [{ name: "Fire Resistance", value: "+12%" }],
      modifierLines: ["+74 to maximum Life", "+36% to Lightning Resistance"],
      itemFlags: [],
      detailTextComplete: true,
    };
    const targetItem = {
      ...activeItem,
      itemId: "target-ring",
      itemLevel: 82,
      modifierLines: ["+92 to maximum Life", "+41% to Lightning Resistance"],
    };
    const currentBuild: BuildManifest = {
      ...BUILD,
      id: "active-ring-facts",
      role: "ACTIVE",
      equippedItems: [activeItem],
    };
    const targetBuild: BuildManifest = {
      ...BUILD,
      id: "next-ring-facts",
      role: "NEXT",
      equippedItems: [targetItem],
    };

    const route = buildProgressionRoute({ build: targetBuild, currentBuild, progression: PROGRESSION });
    const comparison = route.steps.find((step) => step.kind === "equipment_comparison");

    expect(comparison).toMatchObject({
      status: "needs_personal_and_curated_data",
      equipmentComparison: {
        relation: "changed",
        activeItem: { itemLevel: 76, modifierLines: ["+74 to maximum Life", "+36% to Lightning Resistance"] },
        targetItem: { itemLevel: 82, modifierLines: ["+92 to maximum Life", "+41% to Lightning Resistance"] },
        modifierLineComparison: {
          status: "compared",
          targetOnly: [],
          activeOnly: [],
          sameWordingValueChanges: [
            { activeLine: "+74 to maximum Life", targetLine: "+92 to maximum Life" },
            { activeLine: "+36% to Lightning Resistance", targetLine: "+41% to Lightning Resistance" },
          ],
        },
      },
    });
    expect(comparison?.action).toContain("This does not establish which item is better");
    expect(comparison?.requiredData).toContainEqual(expect.objectContaining({
      category: "curated",
      key: "poe1_item_modifier_and_build_value_rules",
    }));

    const sameDetails = buildProgressionRoute({
      build: { ...targetBuild, equippedItems: [activeItem] },
      currentBuild,
      progression: PROGRESSION,
    });
    const rollOnlyDifference = buildProgressionRoute({
      build: {
        ...targetBuild,
        equippedItems: [{ ...activeItem, itemId: "target-ring", modifierLines: ["+92 to maximum Life", "+41% to Lightning Resistance"] }],
      },
      currentBuild,
      progression: PROGRESSION,
    });
    const incompleteDetails = buildProgressionRoute({
      build: { ...targetBuild, equippedItems: [{ ...activeItem, detailTextComplete: false }] },
      currentBuild,
      progression: PROGRESSION,
    });
    expect(sameDetails.steps.some((step) => step.kind === "equipment_comparison")).toBe(false);
    expect(rollOnlyDifference.steps.find((step) => step.kind === "equipment_comparison")?.equipmentComparison?.modifierLineComparison?.sameWordingValueChanges).toEqual([
      { activeLine: "+74 to maximum Life", targetLine: "+92 to maximum Life" },
      { activeLine: "+36% to Lightning Resistance", targetLine: "+41% to Lightning Resistance" },
    ]);
    expect(incompleteDetails.steps.find((step) => step.kind === "equipment_comparison")?.equipmentComparison?.relation).toBe("unresolved");
  });

  it("resolves exact modifier candidates only after the local reference patch is confirmed", () => {
    const modifierReferenceDataset = parsePoe1ModifierReferenceDataset({
      schemaVersion: 1,
      game: "poe1",
      id: "fixture-modifiers-329",
      patchVersion: "3.29",
      sources: [{
        id: "fixture-source",
        title: "Fixture modifier source",
        url: "https://example.org/poe1-modifiers",
        checkedOn: "2026-10-13",
        reuseStatus: "approved_local_use",
      }],
      modifiers: [{
        id: "ring_life_local1",
        name: "Local Life",
        itemClasses: ["Ring"],
        translations: [{ template: "+{value} to maximum Life", valueRanges: [{ minimum: 1, maximum: 100 }] }],
        sourceIds: ["fixture-source"],
        reviewStatus: "reviewed",
      }],
    });
    const activeItem = {
      slotName: "Ring 1",
      itemId: "active-ring-reference",
      rarity: "RARE",
      itemName: "Foe Loop",
      baseType: "Two-Stone Ring",
      itemClass: "Ring",
      modifierLines: ["+74 to maximum Life"],
      detailTextComplete: true,
    };
    const targetItem = { ...activeItem, itemId: "target-ring-reference", modifierLines: ["+92 to maximum Life"] };
    const currentBuild: BuildManifest = { ...BUILD, id: "active-modifier-reference", role: "ACTIVE", equippedItems: [activeItem] };
    const targetBuild: BuildManifest = { ...BUILD, id: "target-modifier-reference", role: "NEXT", equippedItems: [targetItem] };
    const baseInput = { build: targetBuild, currentBuild, progression: PROGRESSION, modifierReferenceDataset };

    const unconfirmed = buildProgressionRoute(baseInput).steps.find((step) => step.kind === "equipment_comparison");
    expect(unconfirmed?.equipmentComparison?.modifierReferenceResolution?.active[0]).toMatchObject({
      status: "needs_context",
      reason: "missing_patch_version",
      missingContext: ["patchVersion"],
      candidates: [],
    });

    const confirmed = buildProgressionRoute({ ...baseInput, modifierReferencePatchVersion: "3.29" })
      .steps.find((step) => step.kind === "equipment_comparison");
    expect(confirmed).toMatchObject({
      status: "needs_personal_and_curated_data",
      equipmentComparison: {
        relation: "changed",
        modifierReferenceResolution: {
          datasetId: "fixture-modifiers-329",
          patchVersion: "3.29",
          active: [{ status: "matched", candidates: [{ modifierId: "ring_life_local1", values: [74], baseSpawnPool: { status: "unknown", reason: "spawn_weights_unavailable" }, sourceIds: ["fixture-source"] }] }],
          target: [{ status: "matched", candidates: [{ modifierId: "ring_life_local1", values: [92], baseSpawnPool: { status: "unknown", reason: "spawn_weights_unavailable" }, sourceIds: ["fixture-source"] }] }],
        },
      },
    });
    expect(confirmed?.action).toContain("This does not establish which item is better");
    expect(confirmed?.evidence).toContainEqual(expect.objectContaining({ source: "modifier_reference", version: "fixture-modifiers-329@3.29" }));
  });

  it("links a supported one-orb estimate into the matching ranked target-item gap", () => {
    const source = {
      id: "reviewed-local-pool",
      title: "Synthetic reviewed modifier pool",
      url: "https://example.org/poe1/modifiers",
      checkedOn: "2026-10-13",
      reuseStatus: "approved_local_use",
    } as const;
    const modifier = (id: string, name: string, generationType: "prefix" | "suffix", group: string, template: string, weight: number) => ({
      id,
      name,
      itemClasses: ["Rings"],
      baseTypes: ["Two-Stone Ring"],
      generationType,
      groups: [group],
      spawnWeights: [{ tag: "ring", weight }],
      translations: [{ template }],
      sourceIds: [source.id],
      reviewStatus: "reviewed",
    });
    const modifierReferenceDataset = parsePoe1ModifierReferenceDataset({
      schemaVersion: 1,
      game: "poe1",
      id: "fixture-ring-pool-329",
      patchVersion: "3.29",
      sources: [source],
      baseItems: [{ baseType: "Two-Stone Ring", itemClass: "Rings", tags: ["ring"], sourceIds: [source.id] }],
      modifiers: [
        modifier("life", "Synthetic Life", "prefix", "life_group", "+{value} to maximum Life", 500),
        modifier("mana", "Synthetic Mana", "prefix", "mana_group", "+{value} to maximum Mana", 300),
        modifier("lightning", "Synthetic Lightning Resistance", "suffix", "lightning_group", "+{value}% to Lightning Resistance", 400),
        modifier("fire", "Synthetic Fire Resistance", "suffix", "fire_group", "+{value}% to Fire Resistance", 200),
        modifier("cold", "Synthetic Cold Resistance", "suffix", "cold_group", "+{value}% to Cold Resistance", 300),
      ],
      normalAffixPools: [
        { baseType: "Two-Stone Ring", itemClass: "Rings", itemLevel: 84, generationType: "prefix", completeness: "complete", modifierIds: ["life", "mana"], sourceIds: [source.id] },
        { baseType: "Two-Stone Ring", itemClass: "Rings", itemLevel: 84, generationType: "suffix", completeness: "complete", modifierIds: ["lightning", "fire", "cold"], sourceIds: [source.id] },
      ],
    });
    const activeItem = {
      slotName: "Ring 1",
      itemId: "active-crafted-ring",
      rarity: "RARE",
      itemName: "Foe Loop",
      baseType: "Two-Stone Ring",
      itemClass: "Rings",
      itemLevel: 84,
      modifierLines: ["+74 to maximum Life", "+36% to Lightning Resistance"],
      detailTextComplete: true,
    };
    const targetItem = {
      ...activeItem,
      itemId: "target-crafted-ring",
      modifierLines: ["+74 to maximum Life", "+41% to Fire Resistance"],
    };
    const currentBuild: BuildManifest = {
      ...BUILD,
      id: "active-crafted-ring",
      role: "ACTIVE",
      equippedItems: [activeItem],
    };
    const targetBuild: BuildManifest = {
      ...BUILD,
      id: "target-crafted-ring",
      role: "NEXT",
      equippedItems: [targetItem],
      itemGoals: [{
        id: "goal-crafted-ring",
        kind: "crafting",
        priority: 4,
        match: { baseTypes: ["Two-Stone Ring"] },
        why: "Target rare ring setup.",
      }],
    };
    const route = buildProgressionRoute({
      build: targetBuild,
      currentBuild,
      progression: PROGRESSION,
      modifierReferenceDataset,
      modifierReferencePatchVersion: "3.29",
    });
    const comparison = route.steps.find((step) => step.kind === "equipment_comparison");
    expect(comparison).toMatchObject({
      status: "ready",
      goalId: "goal-crafted-ring",
      title: "Review Exalted estimate: Ring 1",
      equipmentComparison: {
        modifierReferenceResolution: {
          exaltedTargetModifierEstimate: {
            status: "estimated",
            eligibleTargetModifierNames: ["Synthetic Fire Resistance"],
          },
        },
      },
    });

    const diagnosis = diagnoseProgressionRoute(route, targetBuild.itemGoals);
    expect(diagnosis.focusStep?.id).toBe(comparison?.id);
    expect(diagnosis.reason).toContain("one-Exalted estimate");
    expect(diagnosis.reason).toContain("does not rank build value");
    expect(diagnosis.rankedGaps).toContainEqual(expect.objectContaining({
      id: "goal-crafted-ring",
      kind: "item_goal",
      title: "Two-Stone Ring",
      status: "needs_data",
      step: expect.objectContaining({ id: comparison?.id }),
      routeOptions: [expect.objectContaining({ id: comparison?.id, kind: "equipment_comparison" })],
    }));

    const ambiguousTargetBuild: BuildManifest = {
      ...targetBuild,
      itemGoals: [
        ...targetBuild.itemGoals,
        {
          id: "goal-second-crafted-ring",
          kind: "crafting",
          priority: 3,
          match: { baseTypes: ["Two-Stone Ring"] },
          why: "Second target for the same base; association is ambiguous.",
        },
      ],
    };
    const ambiguousRoute = buildProgressionRoute({
      build: ambiguousTargetBuild,
      currentBuild,
      progression: PROGRESSION,
      modifierReferenceDataset,
      modifierReferencePatchVersion: "3.29",
    });
    const ambiguousComparison = ambiguousRoute.steps.find((step) => step.kind === "equipment_comparison");
    const ambiguousDiagnosis = diagnoseProgressionRoute(ambiguousRoute, ambiguousTargetBuild.itemGoals);
    expect(ambiguousComparison).toMatchObject({ status: "ready" });
    expect(ambiguousComparison?.goalId).toBeUndefined();
    expect(ambiguousDiagnosis.focusStep?.id).not.toBe(ambiguousComparison?.id);
    expect(ambiguousDiagnosis.rankedGaps.every((gap) =>
      gap.routeOptions.every((option) => option.id !== ambiguousComparison?.id),
    )).toBe(true);
  });

  it("compares ACTIVE and target main-skill support gems while requiring current and reviewed gem data", () => {
    const currentBuild: BuildManifest = {
      ...BUILD,
      id: "active-skill-setup",
      role: "ACTIVE",
      skills: {
        activeSkillSetId: 1,
        gemRoleMethod: "name_suffix_heuristic",
        mainSkillName: "Winter Orb",
        supportGemNames: ["Controlled Destruction Support", "Inspiration Support"],
        groups: [{
          index: 1,
          isMainSkillGroup: true,
          mainSkillName: "Winter Orb",
          supportGemNames: ["Controlled Destruction Support", "Inspiration Support"],
          gems: [],
        }],
      },
    };
    const targetBuild: BuildManifest = {
      ...BUILD,
      id: "target-skill-setup",
      role: "NEXT",
      skills: {
        activeSkillSetId: 1,
        gemRoleMethod: "name_suffix_heuristic",
        mainSkillName: "Spark",
        supportGemNames: ["Controlled Destruction Support", "Added Lightning Damage Support"],
        groups: [{
          index: 1,
          isMainSkillGroup: true,
          mainSkillName: "Spark",
          supportGemNames: ["Controlled Destruction Support", "Added Lightning Damage Support"],
          gems: [],
        }],
      },
    };

    const step = buildProgressionRoute({ build: targetBuild, currentBuild, progression: PROGRESSION })
      .steps.find((candidate) => candidate.kind === "skill_transition");

    expect(step).toMatchObject({
      status: "needs_personal_and_curated_data",
      confidence: "low",
      skillTransition: {
        mainSkillChanged: true,
        activeMainSkill: "Winter Orb",
        targetMainSkill: "Spark",
        activeSupportGems: ["Controlled Destruction Support", "Inspiration Support"],
        targetSupportGems: ["Controlled Destruction Support", "Added Lightning Damage Support"],
        addedSupportGems: ["Added Lightning Damage Support"],
        removedSupportGems: ["Inspiration Support"],
      },
    });
    expect(step?.requiredData).toEqual(expect.arrayContaining([
      expect.objectContaining({ key: "confirmed_current_skill_setup", category: "personal" }),
      expect.objectContaining({ key: "poe1_gem_unlock_and_progression", category: "curated" }),
    ]));
    expect(step?.action).toContain("not the character's live sockets");
  });

  it("turns exact target-only gem data into conditional, source-linked SSF route steps", () => {
    const currentBuild: BuildManifest = {
      ...BUILD,
      id: "active-winter-orb-gem-route",
      role: "ACTIVE",
      skills: {
        gemRoleMethod: "name_suffix_heuristic",
        mainSkillName: "Winter Orb",
        supportGemNames: [],
        groups: [{ index: 1, isMainSkillGroup: true, mainSkillName: "Winter Orb", supportGemNames: [], gems: [] }],
      },
    };
    const targetBuild: BuildManifest = {
      ...BUILD,
      id: "target-spark-gem-route",
      role: "NEXT",
      skills: {
        gemRoleMethod: "name_suffix_heuristic",
        mainSkillName: "Spark",
        supportGemNames: [],
        groups: [{ index: 1, isMainSkillGroup: true, mainSkillName: "Spark", supportGemNames: [], gems: [] }],
      },
    };
    const routePack = parsePoe1RouteKnowledgePack(JSON.stringify({
      ...PROGRESSION_PACK,
      id: "spark-route-pack",
      name: "Spark gem route reference",
      sources: [
        ...PROGRESSION_PACK.sources,
        { id: "spark-wiki", title: "Spark vendor rewards", url: "https://www.poewiki.net/wiki/Spark" },
      ],
      acquisitionRoutes: [{
        id: "spark-siosa",
        match: { gemNames: ["Spark"] },
        stage: "campaign",
        method: "vendor",
        title: "Buy Spark from Siosa",
        appliesWhen: "Non-Ruthless PoE 1; confirm the quest unlock.",
        steps: ["Complete A Fixture of Fate.", "Buy Spark from Siosa in the Library."],
        sourceIds: ["spark-wiki"],
      }],
    }));

    const route = buildProgressionRoute({
      build: targetBuild,
      currentBuild,
      progression: PROGRESSION,
      routeKnowledgePack: routePack,
    });
    const transition = route.steps.find((step) => step.kind === "skill_transition");
    const gemRoute = route.steps.find((step) => step.kind === "skill_gem_acquisition");

    expect(transition).toMatchObject({ status: "needs_personal_data", skillTransition: { targetMainSkill: "Spark" } });
    expect(transition?.requiredData).not.toEqual(expect.arrayContaining([
      expect.objectContaining({ key: "poe1_gem_unlock_and_progression", category: "curated" }),
    ]));
    expect(gemRoute).toMatchObject({
      kind: "skill_gem_acquisition",
      status: "ready",
      target: "Spark",
      routeKnowledgeRef: { type: "acquisition_route", id: "spark-siosa" },
      skillGemAcquisition: {
        gemName: "Spark",
        matchScope: "exact_gem",
        stage: "campaign",
        method: "vendor",
        title: "Buy Spark from Siosa",
        appliesWhen: "Non-Ruthless PoE 1; confirm the quest unlock.",
        steps: ["Complete A Fixture of Fate.", "Buy Spark from Siosa in the Library."],
      },
    });
    expect(gemRoute?.action).toContain("does not show current gem ownership");
    expect(gemRoute?.evidence).toEqual(expect.arrayContaining([
      expect.objectContaining({ source: "route_knowledge_pack", url: "https://www.poewiki.net/wiki/Spark", reference: "spark-siosa/spark-wiki" }),
    ]));

    const targetWithUnmatchedSupport: BuildManifest = {
      ...targetBuild,
      id: "target-spark-with-unmatched-support",
      skills: {
        ...targetBuild.skills!,
        supportGemNames: ["Unmapped Support"],
        groups: [{
          index: 1,
          isMainSkillGroup: true,
          mainSkillName: "Spark",
          supportGemNames: ["Unmapped Support"],
          gems: [],
        }],
      },
    };
    const partiallyCoveredRoute = buildProgressionRoute({
      build: targetWithUnmatchedSupport,
      currentBuild,
      progression: PROGRESSION,
      routeKnowledgePack: routePack,
    });
    const partialTransition = partiallyCoveredRoute.steps.find((step) => step.kind === "skill_transition");

    expect(partialTransition?.status).toBe("needs_personal_and_curated_data");
    expect(partialTransition?.requiredData).toEqual(expect.arrayContaining([
      expect.objectContaining({
        key: "poe1_gem_unlock_and_progression",
        description: expect.stringContaining("Unmapped Support"),
      }),
    ]));
    expect(partiallyCoveredRoute.steps.filter((step) => step.kind === "skill_gem_acquisition")).toHaveLength(1);
  });

  it("surfaces exact non-main skill-group differences and requests reviewed data for new target gems", () => {
    const currentBuild: BuildManifest = {
      ...BUILD,
      id: "active-secondary-skills",
      role: "ACTIVE",
      skills: {
        gemRoleMethod: "name_suffix_heuristic",
        mainSkillName: "Spark",
        supportGemNames: ["Added Lightning Damage Support"],
        groups: [
          {
            index: 1,
            enabled: true,
            isMainSkillGroup: true,
            mainSkillName: "Spark",
            supportGemNames: ["Added Lightning Damage Support"],
            gems: [
              { name: "Spark", role: "other", enabled: true },
              { name: "Added Lightning Damage Support", role: "support", enabled: true },
            ],
          },
          {
            index: 2,
            label: "Movement setup",
            socketedIn: "Boots",
            enabled: false,
            isMainSkillGroup: false,
            supportGemNames: [],
            gems: [{ name: "Frostblink", role: "other", enabled: false }],
          },
        ],
      },
    };
    const targetBuild: BuildManifest = {
      ...BUILD,
      id: "target-secondary-skills",
      role: "NEXT",
      skills: {
        gemRoleMethod: "name_suffix_heuristic",
        mainSkillName: "Spark",
        supportGemNames: ["Added Lightning Damage Support"],
        groups: [
          {
            index: 1,
            enabled: true,
            isMainSkillGroup: true,
            mainSkillName: "Spark",
            supportGemNames: ["Added Lightning Damage Support"],
            gems: [
              { name: "Spark", role: "other", enabled: true },
              { name: "Added Lightning Damage Support", role: "support", enabled: true },
            ],
          },
          {
            index: 2,
            label: "Movement",
            socketedIn: "Boots",
            enabled: true,
            isMainSkillGroup: false,
            supportGemNames: [],
            gems: [
              { name: "Flame Dash", role: "other", enabled: true },
              { name: "Mystery Gem", role: "unknown", enabled: true },
            ],
          },
        ],
      },
    };

    const step = buildProgressionRoute({ build: targetBuild, currentBuild, progression: PROGRESSION })
      .steps.find((candidate) => candidate.kind === "skill_transition");

    expect(step).toMatchObject({
      status: "needs_personal_and_curated_data",
      title: "Review saved skill setup changes",
      skillTransition: {
        mainSkillChanged: false,
        otherSkillGroupsChanged: true,
        activeOtherSkillGroups: [{
          label: "Movement setup",
          socketedIn: "Boots",
          enabled: false,
          skillGems: [{ name: "Frostblink", enabled: false }],
        }],
        targetOtherSkillGroups: [{
          label: "Movement",
          socketedIn: "Boots",
          enabled: true,
          skillGems: [{ name: "Flame Dash", enabled: true }],
          unclassifiedGems: [{ name: "Mystery Gem", enabled: true }],
        }],
        addedOtherGemNames: ["Flame Dash", "Mystery Gem"],
        removedOtherGemNames: ["Frostblink"],
      },
    });
    expect(step?.requiredData).toEqual(expect.arrayContaining([
      expect.objectContaining({ key: "confirmed_current_skill_setup", category: "personal" }),
      expect.objectContaining({ key: "poe1_gem_unlock_and_progression", category: "curated" }),
    ]));
    expect(step?.action).toContain("Their gameplay roles are not inferred");
  });

  it("does not treat reordered or relabeled identical non-main groups as a build transition", () => {
    const mainGroup: BuildSkillGroup = {
      index: 1,
      isMainSkillGroup: true,
      mainSkillName: "Spark",
      supportGemNames: [],
      gems: [{ name: "Spark", role: "other", enabled: true }],
    };
    const movementGroup: BuildSkillGroup = {
      index: 2,
      label: "Movement",
      socketedIn: "Boots",
      enabled: true,
      isMainSkillGroup: false,
      supportGemNames: ["Faster Attacks Support"],
      gems: [
        { name: "Frostblink", role: "other", enabled: true },
        { name: "Faster Attacks Support", role: "support", enabled: true },
      ],
    };
    const currentBuild: BuildManifest = {
      ...BUILD,
      id: "active-reordered-groups",
      role: "ACTIVE",
      skills: { gemRoleMethod: "name_suffix_heuristic", mainSkillName: "Spark", supportGemNames: [], groups: [mainGroup, movementGroup] },
    };
    const targetBuild: BuildManifest = {
      ...BUILD,
      id: "target-reordered-groups",
      role: "NEXT",
      skills: {
        gemRoleMethod: "name_suffix_heuristic",
        mainSkillName: "Spark",
        supportGemNames: [],
        groups: [mainGroup, { ...movementGroup, index: 4, label: "Travel" }],
      },
    };

    const route = buildProgressionRoute({ build: targetBuild, currentBuild, progression: PROGRESSION });

    expect(route.steps.some((step) => step.kind === "skill_transition")).toBe(false);
  });

  it("compares parsed main-skill and support-gem level and quality differences without treating them as upgrades", () => {
    const activeBuild: BuildManifest = {
      ...BUILD,
      id: "active-gem-stats",
      role: "ACTIVE",
      skills: {
        gemRoleMethod: "name_suffix_heuristic",
        mainSkillName: "Spark",
        supportGemNames: ["Added Lightning Damage Support"],
        groups: [{
          index: 1,
          isMainSkillGroup: true,
          mainSkillName: "Spark",
          supportGemNames: ["Added Lightning Damage Support"],
          gems: [
            { name: "Spark", role: "other", level: 19, quality: 0 },
            { name: "Added Lightning Damage Support", role: "support", level: 19, quality: 0 },
          ],
        }],
      },
    };
    const targetBuild: BuildManifest = {
      ...BUILD,
      id: "target-gem-stats",
      role: "NEXT",
      skills: {
        gemRoleMethod: "name_suffix_heuristic",
        mainSkillName: "Spark",
        supportGemNames: ["Added Lightning Damage Support"],
        groups: [{
          index: 1,
          isMainSkillGroup: true,
          mainSkillName: "Spark",
          supportGemNames: ["Added Lightning Damage Support"],
          gems: [
            { name: "Spark", role: "other", level: 20, quality: 20 },
            { name: "Added Lightning Damage Support", role: "support", level: 20, quality: 20 },
          ],
        }],
      },
    };

    const step = buildProgressionRoute({ build: targetBuild, currentBuild: activeBuild, progression: PROGRESSION })
      .steps.find((candidate) => candidate.kind === "skill_transition");

    expect(step).toMatchObject({
      status: "needs_personal_and_curated_data",
      skillTransition: {
        mainSkillChanged: false,
        gemStatDifferences: [
          { name: "Spark", level: { active: 19, target: 20 }, quality: { active: 0, target: 20 } },
          { name: "Added Lightning Damage Support", level: { active: 19, target: 20 }, quality: { active: 0, target: 20 } },
        ],
      },
    });
    expect(step?.requiredData).toEqual(expect.arrayContaining([
      expect.objectContaining({ key: "confirmed_current_skill_setup", category: "personal" }),
      expect.objectContaining({ key: "poe1_gem_unlock_and_progression", category: "curated" }),
    ]));
    expect(step?.action).toContain("2 matching main/support gems have a saved level or quality difference");
    expect(step?.action).toContain("does not rate which setup is better");
  });

  it("uses the active named PoB skill set when a compact skill summary is unavailable", () => {
    const activeBuild: BuildManifest = {
      ...BUILD,
      id: "active-named-skill-set",
      role: "ACTIVE",
      skillSets: [{
        id: 1,
        name: "Mapping",
        isActive: true,
        groups: [{
          index: 1,
          isMainSkillGroup: true,
          mainSkillName: "Spark",
          supportGemNames: [],
          gems: [{ name: "Spark", role: "other", level: 19, quality: 0 }],
        }],
      }],
    };
    const targetBuild: BuildManifest = {
      ...BUILD,
      id: "target-named-skill-set",
      role: "NEXT",
      skillSets: [{
        id: 1,
        name: "Mapping",
        isActive: true,
        groups: [{
          index: 1,
          isMainSkillGroup: true,
          mainSkillName: "Spark",
          supportGemNames: [],
          gems: [{ name: "Spark", role: "other", level: 20, quality: 20 }],
        }],
      }],
    };

    const step = buildProgressionRoute({ build: targetBuild, currentBuild: activeBuild, progression: PROGRESSION })
      .steps.find((candidate) => candidate.kind === "skill_transition");

    expect(step?.skillTransition?.gemStatDifferences).toEqual([
      { name: "Spark", level: { active: 19, target: 20 }, quality: { active: 0, target: 20 } },
    ]);
  });

  it("does not infer matching gem stats when a saved PoB omits one side's values", () => {
    const activeBuild: BuildManifest = {
      ...BUILD,
      id: "active-incomplete-gem-stats",
      role: "ACTIVE",
      skills: {
        gemRoleMethod: "name_suffix_heuristic",
        mainSkillName: "Spark",
        supportGemNames: [],
        groups: [{
          index: 1,
          isMainSkillGroup: true,
          mainSkillName: "Spark",
          supportGemNames: [],
          gems: [{ name: "Spark", role: "other" }],
        }],
      },
    };
    const targetBuild: BuildManifest = {
      ...BUILD,
      id: "target-incomplete-gem-stats",
      role: "NEXT",
      skills: {
        gemRoleMethod: "name_suffix_heuristic",
        mainSkillName: "Spark",
        supportGemNames: [],
        groups: [{
          index: 1,
          isMainSkillGroup: true,
          mainSkillName: "Spark",
          supportGemNames: [],
          gems: [{ name: "Spark", role: "other", level: 20, quality: 20 }],
        }],
      },
    };

    const route = buildProgressionRoute({ build: targetBuild, currentBuild: activeBuild, progression: PROGRESSION });

    expect(route.steps.some((step) => step.kind === "skill_transition")).toBe(false);
  });

  it("does not pair duplicate same-name gem facts when comparing levels or quality", () => {
    const activeBuild: BuildManifest = {
      ...BUILD,
      id: "active-duplicate-gem-facts",
      role: "ACTIVE",
      skills: {
        gemRoleMethod: "name_suffix_heuristic",
        mainSkillName: "Spark",
        supportGemNames: ["Added Lightning Damage Support"],
        groups: [{
          index: 1,
          isMainSkillGroup: true,
          mainSkillName: "Spark",
          supportGemNames: ["Added Lightning Damage Support"],
          gems: [
            { name: "Spark", role: "other", level: 20, quality: 20 },
            { name: "Added Lightning Damage Support", role: "support", level: 18, quality: 0 },
            { name: "Added Lightning Damage Support", role: "support", level: 19, quality: 0 },
          ],
        }],
      },
    };
    const targetBuild: BuildManifest = {
      ...BUILD,
      id: "target-duplicate-gem-facts",
      role: "NEXT",
      skills: {
        gemRoleMethod: "name_suffix_heuristic",
        mainSkillName: "Spark",
        supportGemNames: ["Added Lightning Damage Support"],
        groups: [{
          index: 1,
          isMainSkillGroup: true,
          mainSkillName: "Spark",
          supportGemNames: ["Added Lightning Damage Support"],
          gems: [
            { name: "Spark", role: "other", level: 20, quality: 20 },
            { name: "Added Lightning Damage Support", role: "support", level: 20, quality: 20 },
          ],
        }],
      },
    };

    const route = buildProgressionRoute({ build: targetBuild, currentBuild: activeBuild, progression: PROGRESSION });

    expect(route.steps.some((step) => step.kind === "skill_transition")).toBe(false);
  });

  it("ignores casing and ordering when ACTIVE and target main skill groups contain the same gems", () => {
    const currentBuild: BuildManifest = {
      ...BUILD,
      id: "active-skill-setup",
      role: "ACTIVE",
      skills: {
        gemRoleMethod: "name_suffix_heuristic",
        supportGemNames: [],
        groups: [{
          index: 1,
          isMainSkillGroup: true,
          mainSkillName: "Winter Orb",
          supportGemNames: ["Inspiration Support", "Controlled Destruction Support"],
          gems: [],
        }],
      },
    };
    const targetBuild: BuildManifest = {
      ...BUILD,
      id: "target-skill-setup",
      role: "NEXT",
      skills: {
        gemRoleMethod: "name_suffix_heuristic",
        supportGemNames: [],
        groups: [{
          index: 1,
          isMainSkillGroup: true,
          mainSkillName: "winter orb",
          supportGemNames: ["controlled destruction support", "inspiration support"],
          gems: [],
        }],
      },
    };

    const route = buildProgressionRoute({ build: targetBuild, currentBuild, progression: PROGRESSION });

    expect(route.steps.some((step) => step.kind === "skill_transition")).toBe(false);
  });

  it("is deterministic for identical snapshots", () => {
    const input = { build: BUILD, progression: PROGRESSION, stash: STASH } as const;
    expect(buildProgressionRoute(input)).toEqual(buildProgressionRoute(input));
  });
});
