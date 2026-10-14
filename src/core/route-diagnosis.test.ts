import { describe, expect, it } from "vitest";
import { diagnoseProgressionRoute } from "./route-diagnosis";
import { POE1_ROUTE_RULES_VERSION, type ProgressionRoute, type ProgressionRouteStep, type SkillTransitionComparison } from "./progression-route";
import type { ReadinessProfileAssessment } from "./readiness-profile";
import type { ItemGoal } from "./types";

const DATA_VERSION: ProgressionRoute["dataVersion"] = {
  routeRules: POE1_ROUTE_RULES_VERSION,
  buildManifestSchema: 1,
  progressionSnapshot: "manual-v1",
  stashSnapshot: null,
  atlasProgressSnapshot: null,
  curatedData: "guide@3.29.0",
};

function makeStep(overrides: Partial<ProgressionRouteStep> = {}): ProgressionRouteStep {
  return {
    id: "step-1",
    order: 1,
    kind: "gear_gap",
    status: "ready",
    title: "Review a gear target",
    action: "Review the target.",
    confidence: "low",
    dataVersion: DATA_VERSION,
    evidence: [],
    requiredData: [],
    ...overrides,
  };
}

function makeRoute(steps: readonly ProgressionRouteStep[], readinessProfiles: readonly ReadinessProfileAssessment[] = []): ProgressionRoute {
  return {
    schemaVersion: 1,
    game: "poe1",
    rulesVersion: POE1_ROUTE_RULES_VERSION,
    build: { id: "target", name: "Target build", role: "NEXT" },
    currentStage: "atlas",
    targetStage: "endgame",
    dataVersion: DATA_VERSION,
    readinessProfiles,
    mechanicsProfiles: [],
    steps,
  };
}

function citedStep(overrides: Partial<ProgressionRouteStep> = {}): ProgressionRouteStep {
  return makeStep({
    kind: "farming_atlas",
    knowledgePlan: { heading: "Farm the target", stage: "atlas", steps: ["Run the cited route."] },
    evidence: [{ source: "route_knowledge_pack", version: "guide@3.29.0", title: "Build guide", detail: "Cited route steps." }],
    ...overrides,
  });
}

function equipmentDifferenceStep(
  id: string,
  order: number,
  overrides: Partial<ProgressionRouteStep> = {},
): ProgressionRouteStep {
  return makeStep({
    id,
    order,
    kind: "equipment_comparison",
    title: "Compare Ring 1",
    target: "Ring 1",
    equipmentComparison: {
      slotName: "Ring 1",
      relation: "changed",
      activeItem: { label: "Ruby Ring", baseType: "Ruby Ring", modifierLines: ["+62 to maximum Life"] },
      targetItem: { label: "The Taming", baseType: "Prismatic Ring", modifierLines: [
        "+30% to all Elemental Resistances",
        "+20% to Fire Resistance",
        "+20% to Cold Resistance",
      ] },
      modifierLineComparison: {
        status: "compared",
        targetOnly: ["+30% to all Elemental Resistances", "+20% to Fire Resistance"],
        activeOnly: ["+62 to maximum Life"],
        sameWordingValueChanges: [{ activeLine: "+25% to Lightning Resistance", targetLine: "+30% to Lightning Resistance" }],
      },
    },
    ...overrides,
  });
}

function passiveTreeStep(input: {
  id: string;
  order: number;
  comparison: NonNullable<ProgressionRouteStep["passiveTree"]>["comparison"];
  addedNodeIds?: readonly number[];
  removedNodeIds?: readonly number[];
  isSelectedTargetSpec?: boolean;
  requiredData?: ProgressionRouteStep["requiredData"];
  status?: ProgressionRouteStep["status"];
}): ProgressionRouteStep {
  const addedNodeIds = input.addedNodeIds ?? [];
  const removedNodeIds = input.removedNodeIds ?? [];
  const passiveTree = {
    specId: 2,
    specName: "Level 90 Mapping",
    isSelectedTargetSpec: input.isSelectedTargetSpec ?? true,
    selectionBasis: "marked_active" as const,
    treeVersion: "3_29",
    targetNodeCount: 4,
    comparison: input.comparison,
    baselineSpecName: "Current Mapping",
    baselineTreeVersion: "3_29",
    ...(input.comparison === "compared" ? { addedNodeIds, removedNodeIds } : {}),
    allocationOrderStatus: "unavailable" as const,
    allocationOrderNote: "Import matching tree links for a topology-based order.",
  } satisfies NonNullable<ProgressionRouteStep["passiveTree"]>;
  return makeStep({
    id: input.id,
    order: input.order,
    kind: "passive_tree",
    title: "PoB tree spec: Level 90 Mapping",
    action: "Review the imported target tree.",
    status: input.status ?? (input.comparison === "compared" ? addedNodeIds.length || removedNodeIds.length ? "ready" : "already_aligned" : "needs_personal_data"),
    requiredData: input.requiredData ?? [],
    passiveTree,
  });
}

function gemRouteStep(
  gemName: string,
  id: string,
  order: number,
  matchScope?: "generic_vendor_stock_check",
): ProgressionRouteStep {
  return makeStep({
    id,
    order,
    kind: "skill_gem_acquisition",
    title: `Review ${gemName} route (if needed)`,
    action: `If ${gemName} is not already owned, review its cited route.`,
    target: gemName,
    routeKnowledgeRef: { type: "acquisition_route", id },
    skillGemAcquisition: {
      gemName,
      routeId: id,
      ...(matchScope ? { matchScope } : {}),
      stage: "campaign",
      method: "vendor",
      title: `Review the ${gemName} vendor route.`,
      steps: [`Check whether ${gemName} is already available.`],
    },
    evidence: [{ source: "route_knowledge_pack", version: "gem-routes@3.29", title: `${gemName} route`, detail: "Cited gem route option." }],
  });
}

function skillTransition(overrides: Partial<SkillTransitionComparison> = {}): SkillTransitionComparison {
  return {
    mainSkillChanged: false,
    activeMainSkill: "Spark",
    targetMainSkill: "Spark",
    activeSupportGems: ["Added Lightning Damage Support"],
    targetSupportGems: ["Added Lightning Damage Support"],
    addedSupportGems: [],
    removedSupportGems: [],
    gemStatDifferences: [],
    otherSkillGroupsChanged: false,
    activeOtherSkillGroups: [],
    targetOtherSkillGroups: [],
    addedOtherGemNames: [],
    removedOtherGemNames: [],
    ...overrides,
  };
}

function activityCheckpoint(
  id: string,
  order: number,
  status: ProgressionRouteStep["status"] = "ready",
  requiredData: ProgressionRouteStep["requiredData"] = [],
): ProgressionRouteStep {
  return makeStep({
    id,
    order,
    kind: "progression_checkpoint",
    status,
    requiredData,
    evidence: [{ source: "route_knowledge_pack", version: "guide@3.29.0", title: "Build guide", detail: "Guide checkpoint." }],
    routeKnowledgeRef: { type: "progression_checkpoint", progressionPlanId: "guide-plan", id },
    progressionCheckpoint: {
      id,
      level: 80,
      title: id,
      objective: "Follow the guide checkpoint.",
      steps: ["Review the exact guide steps."],
      sourceIds: ["guide"],
      planName: "Target build guide",
      isNextCheckpoint: false,
      origin: "route_pack",
    },
  });
}

const goal = (id: string, priority: ItemGoal["priority"]): ItemGoal => ({
  id,
  kind: "equip",
  priority,
  match: { itemNames: [id] },
});

describe("build-aware route diagnosis", () => {
  it("ranks exact selected-target tree differences even when optional path labels are unavailable", () => {
    const tree = passiveTreeStep({
      id: "passive-tree:spec-2",
      order: 4,
      comparison: "compared",
      addedNodeIds: [103, 105],
      removedNodeIds: [102],
      requiredData: [{ category: "personal", key: "poe1_passive_tree_order_data", description: "Import matching tree links for a topology-based order." }],
    });

    const result = diagnoseProgressionRoute(makeRoute([tree]));

    expect(result).toMatchObject({ status: "actionable", focusStep: { id: tree.id } });
    expect(result.rankedGaps).toMatchObject([{
      id: tree.id,
      kind: "passive_tree",
      title: "Target PoB spec: Level 90 Mapping",
      status: "actionable",
      routeOptions: [{ id: tree.id }],
      missingRequirements: [],
      reason: expect.stringContaining("2 target-only node IDs; 1 ACTIVE-only node ID"),
    }]);
    expect(result.rankedGaps[0]?.reason).toContain("This target spec is marked active in PoB.");
    expect(result.rankedGaps[0]?.reason).toContain("not a node-value rating or optimized path");
  });

  it("omits aligned trees and alternate target specs from ranked gaps", () => {
    const aligned = passiveTreeStep({ id: "tree-aligned", order: 1, comparison: "compared" });
    const alternate = passiveTreeStep({
      id: "tree-alternate",
      order: 2,
      comparison: "compared",
      addedNodeIds: [104],
      isSelectedTargetSpec: false,
    });

    const result = diagnoseProgressionRoute(makeRoute([aligned, alternate]));

    expect(result.rankedGaps).toEqual([]);
    expect(result.status).toBe("caught_up");
  });

  it.each([
    ["missing ACTIVE spec", "missing_current", [{ category: "personal", key: "current_character_passive_nodes", description: "Import an ACTIVE tree." }], "needs_personal_data"],
    ["tree-version mismatch", "version_mismatch", [{ category: "curated", key: "poe1_passive_tree_version_compatibility", description: "Matching tree versions are required." }], "needs_curated_data"],
  ] as const)("keeps a %s passive-tree comparison in needs-data", (_label, comparison, requiredData, status) => {
    const tree = passiveTreeStep({
      id: `tree-${comparison}`,
      order: 3,
      comparison,
      requiredData,
      status,
    });

    const result = diagnoseProgressionRoute(makeRoute([tree]));

    expect(result.rankedGaps).toMatchObject([{
      id: tree.id,
      kind: "passive_tree",
      status: "needs_data",
      missingRequirements: requiredData,
    }]);
  });

  it("asks for one target spec selection instead of comparing an ambiguous set", () => {
    const selection = makeStep({
      id: "passive-tree:target-spec-selection",
      kind: "passive_tree",
      status: "needs_personal_data",
      title: "Select the target passive-tree spec",
      requiredData: [{
        category: "personal",
        key: "target_passive_spec_selection",
        description: "Mark the intended target passive spec active in Path of Building, then reimport the target build.",
      }],
    });

    const result = diagnoseProgressionRoute(makeRoute([selection]));

    expect(result).toMatchObject({ status: "needs_data", focusStep: { id: selection.id } });
    expect(result.rankedGaps).toMatchObject([{
      kind: "passive_tree",
      status: "needs_data",
      missingRequirements: [{ key: "target_passive_spec_selection" }],
      reason: expect.stringContaining("Mark the intended target passive spec active"),
    }]);
  });

  it("surfaces saved target PoB item differences as ordered review observations without ranking them", () => {
    const later = equipmentDifferenceStep("comparison-later", 4);
    const targetOnly = equipmentDifferenceStep("comparison-target-only", 3, {
      equipmentComparison: {
        ...equipmentDifferenceStep("fixture", 0).equipmentComparison!,
        relation: "target_only",
        activeItem: undefined,
      },
    });
    const earlier = equipmentDifferenceStep("comparison-earlier", 2);
    const action = citedStep({ id: "cited-action", order: 1 });
    const route = makeRoute([later, targetOnly, earlier, action]);

    const result = diagnoseProgressionRoute(route);

    expect(result.targetItemDifferences).toMatchObject([
      {
        id: "comparison-earlier",
        slotName: "Ring 1",
        targetLabel: "The Taming",
        summary: "4 imported modifier-line differences are available to review.",
        details: [
          "Target only: +30% to all Elemental Resistances",
          "Target only: +20% to Fire Resistance",
        ],
        additionalDetailCount: 2,
      },
      { id: "comparison-target-only" },
      { id: "comparison-later" },
    ]);
    expect(result.rankedGaps).toEqual([]);
    expect(result.focusStep?.id).toBe("cited-action");
  });

  it("links item differences to matching goal rows and omits ACTIVE-only slots", () => {
    const byStepGoal = equipmentDifferenceStep("goal-linked", 1, { goalId: "planned-taming" });
    const byItemName = equipmentDifferenceStep("name-linked", 2, {
      equipmentComparison: {
        ...equipmentDifferenceStep("fixture", 0).equipmentComparison!,
        targetItem: { label: "The Taming", baseType: "Prismatic Ring" },
      },
    });
    const byBase = equipmentDifferenceStep("base-linked", 3, {
      equipmentComparison: {
        ...equipmentDifferenceStep("fixture", 0).equipmentComparison!,
        targetItem: { label: "Rare Ring", baseType: "Prismatic Ring" },
      },
    });
    const activeOnly = equipmentDifferenceStep("active-only", 4, {
      equipmentComparison: {
        ...equipmentDifferenceStep("fixture", 0).equipmentComparison!,
        relation: "active_only",
      },
    });

    const result = diagnoseProgressionRoute(
      makeRoute([byStepGoal, byItemName, byBase, activeOnly]),
      [
        goal("planned-taming", 5),
        { id: "named-taming", kind: "equip", priority: 3, match: { itemNames: ["The Taming"] } },
        { id: "base-ring", kind: "equip", priority: 2, match: { baseTypes: ["Prismatic Ring"] } },
      ],
    );

    expect(result.targetItemDifferences.map(({ id, goalId }) => [id, goalId])).toEqual([
      ["goal-linked", "planned-taming"],
      ["name-linked", "named-taming"],
      ["base-linked", "base-ring"],
    ]);
  });

  it("labels partial and unavailable modifier text without implying missing modifiers", () => {
    const partial = equipmentDifferenceStep("partial", 1, {
      equipmentComparison: {
        ...equipmentDifferenceStep("fixture", 0).equipmentComparison!,
        modifierLineComparison: {
          status: "partial",
          targetOnly: [],
          activeOnly: [],
          sameWordingValueChanges: [],
        },
      },
    });
    const unavailable = equipmentDifferenceStep("unavailable", 2, {
      equipmentComparison: {
        ...equipmentDifferenceStep("fixture", 0).equipmentComparison!,
        modifierLineComparison: {
          status: "unavailable",
          targetOnly: [],
          activeOnly: [],
          sameWordingValueChanges: [],
        },
      },
    });

    const result = diagnoseProgressionRoute(makeRoute([partial, unavailable]));

    expect(result.targetItemDifferences.map(({ summary, details }) => [summary, details])).toEqual([
      ["The saved item records differ, but one or both modifier-line lists are incomplete.", []],
      ["The saved target item differs; imported modifier lines are unavailable for comparison.", []],
    ]);
  });

  it("keeps a direct activity correction out of generic route focus without a selected activity", () => {
    const directAction = makeStep({
      id: "direct-activity-action",
      kind: "crafting_plan",
      title: "Review the cited activity route",
      action: "Review the source-backed correction route.",
      knowledgePlan: { heading: "Activity correction", stage: "atlas", steps: ["Review the sourced action."] },
      routeKnowledgeRef: { type: "readiness_action", progressionPlanId: "rf-plan", id: "life-boots" },
      evidence: [{ source: "route_knowledge_pack", version: "guide@3.29", title: "Guide", detail: "Activity correction." }],
    });

    expect(diagnoseProgressionRoute(makeRoute([directAction]))).toMatchObject({
      status: "empty",
      reason: expect.stringContaining("No progression route steps are available"),
    });
  });

  it("focuses a selected activity's exact cited action when its guide check is below", () => {
    const unrelatedAction = citedStep({ id: "general-action", order: 1 });
    const linkedAction = citedStep({
      id: "activity-action",
      order: 2,
      routeKnowledgeRef: { type: "atlas_strategy", progressionPlanId: "guide-plan", id: "target-strategy" },
    });
    const profile: ReadinessProfileAssessment = {
      id: "target-profile",
      title: "T16 target",
      activity: "t16_farming",
      claimType: "guide_requirements",
      summary: "Guide-backed target.",
      sourceIds: ["guide"],
      comparedWith: "active_build_snapshot",
      checks: [{
        id: "six-link",
        type: "main_skill_support_count_at_least",
        minimum: 5,
        label: "Five-link main skill",
        sourceIds: ["guide"],
        routeReferences: [{ type: "atlas_strategy", progressionPlanId: "guide-plan", id: "target-strategy" }],
        status: "below",
      }],
    };

    const result = diagnoseProgressionRoute(makeRoute([unrelatedAction, linkedAction], [profile]), [], profile.id);

    expect(result).toMatchObject({
      status: "actionable",
      focusStep: { id: "activity-action" },
      reason: expect.stringContaining("Five-link main skill is below its guide check"),
      rankedActivityGaps: [{ id: "six-link", status: "actionable", routeOptions: [{ id: "activity-action" }] }],
    });
  });

  it("ranks confirmed ACTIVE activity gaps by reviewed role, route status, and guide order", () => {
    const profile: ReadinessProfileAssessment = {
      id: "ranked-profile",
      title: "Red maps",
      activity: "red_maps",
      claimType: "guide_requirements",
      summary: "Guide-backed target.",
      sourceIds: ["guide"],
      comparedWith: "active_build_snapshot",
      checks: [
        {
          id: "blocked-check",
          type: "pob_metric_at_least",
          metric: "life",
          minimum: 5000,
          label: "Life input check",
          sourceIds: ["guide"],
          routeReferences: [{ type: "progression_checkpoint", progressionPlanId: "guide-plan", id: "blocked-route" }],
          status: "below",
        },
        {
          id: "uncovered-check",
          type: "pob_metric_at_least",
          metric: "armour",
          minimum: 10000,
          label: "Uncovered armor check",
          sourceIds: ["guide"],
          status: "below",
        },
        {
          id: "first-ready-check",
          type: "pob_metric_at_least",
          metric: "life",
          minimum: 6000,
          label: "First ready check",
          sourceIds: ["guide"],
          routeReferences: [{ type: "progression_checkpoint", progressionPlanId: "guide-plan", id: "first-ready-route" }],
          status: "below",
          targetComparison: { role: "NEXT", buildName: "Target", status: "matches" },
        },
        {
          id: "second-ready-check",
          type: "pob_metric_at_least",
          metric: "armour",
          minimum: 12000,
          label: "Second ready check",
          sourceIds: ["guide"],
          routeReferences: [{ type: "progression_checkpoint", progressionPlanId: "guide-plan", id: "second-ready-route" }],
          status: "below",
          targetComparison: { role: "NEXT", buildName: "Target", status: "not_assessed" },
        },
        {
          id: "unknown-check",
          type: "pob_metric_at_least",
          metric: "evasion",
          minimum: 10000,
          label: "Unknown check",
          sourceIds: ["guide"],
          status: "not_assessed",
        },
        {
          id: "manual-check",
          type: "player_check",
          label: "Manual map check",
          sourceIds: ["guide"],
          status: "player_check",
        },
      ],
    };
    const steps = [
      activityCheckpoint("blocked-route", 1, "needs_personal_data", [
        { category: "personal", key: "character", description: "Import current character data." },
      ]),
      activityCheckpoint("second-ready-route", 2),
      activityCheckpoint("first-ready-route", 3),
    ];

    const result = diagnoseProgressionRoute(makeRoute(steps, [profile]), [], profile.id);

    expect(result.rankedActivityGaps.map(({ id, status }) => [id, status])).toEqual([
      ["first-ready-check", "actionable"],
      ["second-ready-check", "actionable"],
      ["blocked-check", "needs_data"],
      ["uncovered-check", "uncovered"],
    ]);
    expect(result.focusStep?.id).toBe("first-ready-route");
    expect(result.rankedActivityGaps[0]?.check.targetComparison?.status).toBe("matches");
    expect(result.rankedActivityGaps[1]?.check.targetComparison?.status).toBe("not_assessed");
    expect(result.rankedActivityGaps[2]).toMatchObject({
      routeOptions: [{ id: "blocked-route" }],
      missingRequirements: [{ key: "character" }],
    });
    expect(result.rankedActivityGaps.map(({ id }) => id)).not.toContain("unknown-check");
    expect(result.rankedActivityGaps.map(({ id }) => id)).not.toContain("manual-check");
  });

  it("ranks guide-reviewed roles before route availability and still opens the highest actionable gap", () => {
    const profile: ReadinessProfileAssessment = {
      id: "role-ranked-profile",
      title: "Boss setup",
      activity: "pinnacle_boss",
      claimType: "guide_requirements",
      summary: "Source-reviewed role fixture.",
      sourceIds: ["guide"],
      comparedWith: "active_build_snapshot",
      checks: [
        { id: "comfort", type: "player_check", label: "Comfort check", sourceIds: ["guide"], guidanceRole: "comfort_support", status: "below" },
        { id: "gate", type: "player_check", label: "Target gate", sourceIds: ["guide"], guidanceRole: "target_gate", status: "below" },
        {
          id: "build-needs-data",
          type: "player_check",
          label: "Build requirement needing input",
          sourceIds: ["guide"],
          guidanceRole: "build_requirement",
          routeReferences: [{ type: "progression_checkpoint", progressionPlanId: "guide-plan", id: "blocked-route" }],
          status: "below",
        },
        {
          id: "build-ready",
          type: "player_check",
          label: "Build requirement with route",
          sourceIds: ["guide"],
          guidanceRole: "build_requirement",
          routeReferences: [{ type: "progression_checkpoint", progressionPlanId: "guide-plan", id: "ready-route" }],
          status: "below",
        },
        { id: "unclassified", type: "player_check", label: "Unclassified check", sourceIds: ["guide"], status: "below" },
      ],
    };
    const steps = [
      activityCheckpoint("blocked-route", 1, "needs_personal_data", [
        { category: "personal", key: "character", description: "Import current character data." },
      ]),
      activityCheckpoint("ready-route", 2),
    ];

    const result = diagnoseProgressionRoute(makeRoute(steps, [profile]), [], profile.id);

    expect(result.rankedActivityGaps.map(({ id }) => id)).toEqual([
      "gate",
      "build-ready",
      "build-needs-data",
      "comfort",
      "unclassified",
    ]);
    expect(result.status).toBe("actionable");
    expect(result.focusStep?.id).toBe("ready-route");
    expect(result.reason).toContain("Target gate is the highest guide-role gap, but has no ready cited route");
  });

  it("does not substitute a general route action when the selected activity gap has no linked action", () => {
    const profile: ReadinessProfileAssessment = {
      id: "uncovered-profile",
      title: "Uber target",
      activity: "uber_boss",
      claimType: "guide_requirements",
      summary: "Guide-backed target.",
      sourceIds: ["guide"],
      comparedWith: "active_build_snapshot",
      checks: [{
        id: "defense",
        type: "pob_metric_at_least",
        metric: "life",
        minimum: 6000,
        label: "Life threshold",
        sourceIds: ["guide"],
        status: "below",
      }],
    };

    const result = diagnoseProgressionRoute(makeRoute([citedStep({ id: "general-action" })], [profile]), [], profile.id);

    expect(result.status).toBe("uncovered");
    expect(result.focusStep).toBeUndefined();
    expect(result.rankedActivityGaps).toMatchObject([{ id: "defense", status: "uncovered" }]);
    expect(result.reason).toContain("Uber target");
    expect(result.reason).toContain("no available, linked SSF action");
  });

  it("keeps an unassessed selected activity from being treated as ready", () => {
    const profile: ReadinessProfileAssessment = {
      id: "unknown-profile",
      title: "Pinnacle target",
      activity: "pinnacle_boss",
      claimType: "guide_requirements",
      summary: "Guide-backed target.",
      sourceIds: ["guide"],
      comparedWith: "active_build_snapshot",
      checks: [{
        id: "life",
        type: "pob_metric_at_least",
        metric: "life",
        minimum: 5000,
        label: "Life threshold",
        sourceIds: ["guide"],
        status: "not_assessed",
      }],
    };

    const result = diagnoseProgressionRoute(makeRoute([citedStep()], [profile]), [], profile.id);

    expect(result.status).toBe("needs_data");
    expect(result.focusStep).toBeUndefined();
    expect(result.reason).toContain("cannot be assessed");
  });

  it("names a selected target when all of its listed guide checks match", () => {
    const profile: ReadinessProfileAssessment = {
      id: "matched-target",
      title: "Yellow maps",
      activity: "yellow_maps",
      claimType: "guide_requirements",
      summary: "Guide-backed target.",
      sourceIds: ["guide"],
      comparedWith: "active_build_snapshot",
      checks: [{
        id: "level",
        type: "character_level_at_least",
        minimum: 75,
        label: "Level 75 checkpoint",
        sourceIds: ["guide"],
        status: "matches",
      }],
    };

    const result = diagnoseProgressionRoute(makeRoute([citedStep({ id: "general-route" })], [profile]), [], profile.id);

    expect(result).toMatchObject({ status: "actionable", focusStep: { id: "general-route" } });
    expect(result.reason).toContain("Selected activity “Yellow maps”: all listed guide checks match the saved ACTIVE build snapshot");
    expect(result.reason).toContain("does not establish overall readiness or comfort");
  });

  it("puts the next cited route-guide checkpoint before gear goals", () => {
    const gear = citedStep({ id: "farm-unique", order: 2, goalId: "unique", target: "Unique" });
    const checkpoint = makeStep({
      id: "level-checkpoint",
      order: 1,
      kind: "progression_checkpoint",
      title: "Next checkpoint: campaign setup",
      evidence: [{ source: "route_knowledge_pack", version: "guide@3.29.0", detail: "Guide checkpoint." }],
      progressionCheckpoint: {
        id: "campaign-setup",
        level: 28,
        title: "Campaign setup",
        objective: "Follow the campaign transition.",
        steps: ["Use the guide's skill setup."],
        sourceIds: ["guide"],
        planName: "Target build guide",
        isNextCheckpoint: true,
        origin: "route_pack",
      },
    });

    const result = diagnoseProgressionRoute(makeRoute([gear, checkpoint]), [goal("unique", 5)]);

    expect(result).toMatchObject({ status: "actionable", focusStep: { id: "level-checkpoint" } });
    expect(result.reason).toContain("next level checkpoint");
  });

  it("focuses an exact source-backed conditional gem route", () => {
    const gemRoute = makeStep({
      id: "spark-siosa",
      order: 2,
      kind: "skill_gem_acquisition",
      title: "Review Spark route: Buy Spark from Siosa after A Fixture of Fate",
      action: "If Spark is not already owned, review the cited Siosa route.",
      target: "Spark",
      routeKnowledgeRef: { type: "acquisition_route", id: "spark-siosa" },
      skillGemAcquisition: {
        gemName: "Spark",
        routeId: "spark-siosa",
        stage: "campaign",
        method: "vendor",
        title: "Buy Spark from Siosa",
        steps: ["Complete A Fixture of Fate.", "Buy Spark from Siosa."],
      },
      evidence: [{ source: "route_knowledge_pack", version: "gem-routes@3.29", title: "Spark gem route", detail: "Exact Spark route from PoE Wiki.", url: "https://www.poewiki.net/wiki/Spark" }],
    });

    const result = diagnoseProgressionRoute(makeRoute([gemRoute]));

    expect(result).toMatchObject({ status: "actionable", focusStep: { id: "spark-siosa", kind: "skill_gem_acquisition" } });
  });

  it("ranks target-only gem routes alongside item goals and groups same-gem routes", () => {
    const itemGoal = goal("unique", 1);
    const transition = makeStep({
      id: "skill-transition",
      kind: "skill_transition",
      skillTransition: skillTransition({
        mainSkillChanged: true,
        activeMainSkill: "Winter Orb",
        targetMainSkill: "Spark",
      }),
    });
    const result = diagnoseProgressionRoute(makeRoute([
      citedStep({ id: "unique-farm", order: 1, goalId: itemGoal.id, target: "Unique" }),
      gemRouteStep("Spark", "spark-siosa", 2),
      gemRouteStep("Spark", "spark-quest", 3),
      transition,
    ]), [itemGoal]);

    expect(result.rankedGaps.map(({ kind, title, status }) => [kind, title, status])).toEqual([
      ["item_goal", "Unique", "actionable"],
      ["target_skill", "Spark", "actionable"],
    ]);
    expect(result.rankedGaps[1]?.routeOptions.map(({ id }) => id)).toEqual(["spark-siosa", "spark-quest"]);
    expect(result.rankedGaps[1]?.targetSkillRole).toBe("main_skill");
    expect(result.rankedGaps[1]?.reason).toContain("does not confirm current gem ownership");
  });

  it("keeps a generic gem-vendor check conditional in the ranked rationale", () => {
    const transition = makeStep({
      id: "skill-transition",
      kind: "skill_transition",
      skillTransition: skillTransition({
        mainSkillChanged: true,
        activeMainSkill: "Winter Orb",
        targetMainSkill: "Flame Dash",
      }),
    });
    const result = diagnoseProgressionRoute(makeRoute([
      gemRouteStep("Flame Dash", "lilly-gem-check", 1, "generic_vendor_stock_check"),
      transition,
    ]));

    expect(result.rankedGaps[0]).toMatchObject({ title: "Flame Dash", status: "actionable" });
    expect(result.rankedGaps[0]?.reason).toContain("this exact gem is in stock before buying");
  });

  it("splits gem progression gaps by exact target gem and orders them by PoB group role", () => {
    const transition = makeStep({
      id: "skill-transition",
      kind: "skill_transition",
      title: "Compare saved skill setups",
      status: "needs_curated_data",
      requiredData: [{
        category: "curated",
        key: "poe1_gem_unlock_and_progression",
        description: "Reviewed gem progression is not loaded.",
      }],
      skillTransition: skillTransition({
        gemStatDifferences: [
          { name: "Spark", level: { active: 19, target: 20 } },
          { name: "Added Lightning Damage Support", quality: { active: 0, target: 20 } },
        ],
        otherSkillGroupsChanged: true,
        targetOtherSkillGroups: [{
          index: 1,
          label: "Movement",
          skillGems: [{ name: "Flame Dash", enabled: true }],
          supportGems: [],
          unclassifiedGems: [],
        }],
        addedOtherGemNames: ["Flame Dash"],
      }),
    });

    const result = diagnoseProgressionRoute(makeRoute([transition]));

    expect(result.rankedGaps.map(({ title, kind, targetSkillRole }) => [title, kind, targetSkillRole])).toEqual([
      ["Spark", "skill_progression", "main_skill"],
      ["Added Lightning Damage Support", "skill_progression", "main_support"],
      ["Flame Dash", "skill_progression", "other_skill"],
    ]);
    expect(result.rankedGaps[0]?.reason).toContain("level 19 → 20");
    expect(result.rankedGaps[1]?.reason).toContain("quality 0% → 20%");
    expect(result.rankedGaps[2]?.reason).toContain("No exact cited SSF acquisition route is loaded");
    expect(result.rankedGaps[1]?.missingRequirements[0]?.description).toContain("Added Lightning Damage Support");
    expect(result.rankedGaps[1]?.missingRequirements[0]?.description).not.toContain("Flame Dash");
    expect(result.rankedGaps[2]?.missingRequirements[0]?.description).toContain("Flame Dash");
    expect(result.rankedGaps.every((gap) => gap.status === "needs_data")).toBe(true);
    expect(result.rankedGaps.every((gap) => gap.routeOptions.length === 0)).toBe(true);
  });

  it("ranks missing target gem progression evidence as a data gap", () => {
    const transition = makeStep({
      id: "skill-transition",
      kind: "skill_transition",
      title: "Compare saved skill setups",
      status: "needs_curated_data",
      requiredData: [{
        category: "curated",
        key: "poe1_gem_unlock_and_progression",
        description: "No exact source-backed acquisition route is loaded for: Added Lightning Damage Support.",
      }],
    });

    const result = diagnoseProgressionRoute(makeRoute([transition]));

    expect(result.rankedGaps).toMatchObject([{
      kind: "skill_progression",
      title: "Target gem progression",
      status: "needs_data",
      step: { id: "skill-transition" },
      routeOptions: [],
      missingRequirements: [{ key: "poe1_gem_unlock_and_progression" }],
    }]);
  });

  it("ranks cited goal actions by stored target priority and then route order", () => {
    const lower = citedStep({ id: "lower", order: 1, goalId: "lower-goal" });
    const firstHigh = citedStep({ id: "first-high", order: 3, goalId: "high-goal" });
    const secondHigh = citedStep({ id: "second-high", order: 4, goalId: "high-goal" });

    const result = diagnoseProgressionRoute(
      makeRoute([lower, firstHigh, secondHigh]),
      [goal("lower-goal", 2), goal("high-goal", 5)],
    );

    expect(result.focusStep?.id).toBe("first-high");
    expect(result.reason).toContain("priority 5 build goal");
    expect(result.reason).toContain("high-goal");
  });

  it("ranks distinct build gaps by route availability then goal priority and groups same-goal routes", () => {
    const highestGoal = goal("highest", 5);
    const secondGoal = goal("second", 4);
    const blockedGoal = goal("blocked", 5);
    const uncoveredGoal = goal("uncovered", 3);
    const steps = [
      makeStep({ id: "highest-gap", goalId: highestGoal.id, target: "Highest target" }),
      citedStep({ id: "highest-farm-a", order: 2, goalId: highestGoal.id, target: "Highest target" }),
      citedStep({ id: "highest-farm-b", order: 3, goalId: highestGoal.id, target: "Highest target" }),
      makeStep({ id: "second-gap", order: 4, goalId: secondGoal.id, target: "Second target" }),
      citedStep({ id: "second-farm", order: 5, goalId: secondGoal.id, target: "Second target" }),
      makeStep({
        id: "blocked-gap",
        order: 6,
        goalId: blockedGoal.id,
        target: "Blocked target",
        status: "needs_personal_data",
        requiredData: [{ category: "personal", key: "stash", description: "Import a complete stash snapshot." }],
      }),
      citedStep({ id: "blocked-farm", order: 7, goalId: blockedGoal.id, target: "Blocked target" }),
      makeStep({ id: "uncovered-gap", order: 8, goalId: uncoveredGoal.id, target: "Uncovered target" }),
    ];

    const result = diagnoseProgressionRoute(makeRoute(steps), [highestGoal, secondGoal, blockedGoal, uncoveredGoal]);

    expect(result.rankedGaps.map((gap) => [gap.goalId, gap.status])).toEqual([
      [highestGoal.id, "actionable"],
      [secondGoal.id, "actionable"],
      [blockedGoal.id, "needs_data"],
      [uncoveredGoal.id, "uncovered"],
    ]);
    expect(result.rankedGaps[0]).toMatchObject({
      title: "Highest target",
      priority: 5,
      step: { id: "highest-farm-a" },
      routeOptions: [{ id: "highest-farm-a" }, { id: "highest-farm-b" }],
    });
    expect(result.rankedGaps[2]).toMatchObject({
      step: { id: "blocked-gap" },
      missingRequirements: [{ description: "Import a complete stash snapshot." }],
    });
  });

  it("keeps a cited farm route reviewable while exposing unresolved gear ownership", () => {
    const target = goal("uncertain-target", 5);
    const gearGap = makeStep({
      id: "uncertain-gap",
      goalId: target.id,
      status: "needs_personal_data",
      requiredData: [{ category: "personal", key: "stash", description: "Import a complete stash snapshot." }],
    });
    const farm = citedStep({ id: "uncertain-farm", order: 2, goalId: target.id });

    const result = diagnoseProgressionRoute(makeRoute([gearGap, farm]), [target]);

    expect(result.status).toBe("actionable");
    expect(result.focusStep?.id).toBe("uncertain-farm");
    expect(result.rankedGaps).toMatchObject([{
      status: "needs_data",
      routeOptions: [{ id: "uncertain-farm" }],
      missingRequirements: [{ category: "personal", key: "stash" }],
    }]);
    expect(result.rankedGaps[0]?.reason).toContain("confirmed gap");
  });

  it("does not promote unsourced, incomplete, or non-actionable comparisons", () => {
    const unsourced = citedStep({ id: "unsourced", evidence: [] });
    const unresolved = citedStep({ id: "missing-stage", status: "needs_personal_data", requiredData: [
      { category: "personal", key: "stage", description: "Choose the current stage." },
    ] });
    const comparison = makeStep({ id: "comparison", kind: "equipment_comparison" });

    const result = diagnoseProgressionRoute(makeRoute([unsourced, unresolved, comparison]));

    expect(result.status).toBe("needs_data");
    expect(result.focusStep?.id).toBe("missing-stage");
    expect(result.missingRequirements[0]?.description).toBe("Choose the current stage.");
  });

  it("surfaces an uncovered target rather than inventing an acquisition action", () => {
    const missingRoute = makeStep({ id: "unique-gap", kind: "gear_gap", target: "Unique", goalId: "unique" });

    const result = diagnoseProgressionRoute(makeRoute([missingRoute]), [goal("unique", 4)]);

    expect(result.status).toBe("uncovered");
    expect(result.focusStep?.id).toBe("unique-gap");
    expect(result.reason).toContain("no cited acquisition or craft action");
  });

  it("distinguishes a route with no open progression steps from an empty route", () => {
    const complete = makeStep({ status: "complete" });
    const aligned = makeStep({ id: "aligned", order: 2, status: "already_aligned" });

    expect(diagnoseProgressionRoute(makeRoute([complete, aligned])).status).toBe("caught_up");
    expect(diagnoseProgressionRoute(makeRoute([])).status).toBe("empty");
  });

  it("skips a higher-priority goal already aligned with the saved ACTIVE setup", () => {
    const alreadyAligned = makeStep({ id: "aligned", order: 1, status: "already_aligned", goalId: "aligned-goal" });
    const duplicateFarm = citedStep({ id: "aligned-farm", order: 2, goalId: "aligned-goal" });
    const openGap = citedStep({ id: "open-gap", order: 3, goalId: "open-goal" });

    const result = diagnoseProgressionRoute(
      makeRoute([alreadyAligned, duplicateFarm, openGap]),
      [goal("aligned-goal", 5), goal("open-goal", 3)],
    );

    expect(result.focusStep?.id).toBe("open-gap");
    expect(result.status).toBe("actionable");
  });

  it.each(["complete", "already_aligned"] as const)(
    "does not surface a cited acquisition action after its gear goal is %s",
    (status) => {
      const covered = makeStep({ id: "covered-goal", status, goalId: "covered-goal" });
      const duplicateFarm = citedStep({ id: "covered-farm", order: 2, goalId: "covered-goal" });

      const result = diagnoseProgressionRoute(makeRoute([covered, duplicateFarm]), [goal("covered-goal", 5)]);

      expect(result).toMatchObject({ status: "caught_up" });
      expect(result.focusStep).toBeUndefined();
    },
  );

  it("keeps a separate actionable route when another goal is already covered", () => {
    const covered = makeStep({ id: "covered-goal", status: "already_aligned", goalId: "covered-goal" });
    const coveredFarm = citedStep({ id: "covered-farm", order: 2, goalId: "covered-goal" });
    const openFarm = citedStep({ id: "open-farm", order: 3, goalId: "open-goal" });

    const result = diagnoseProgressionRoute(
      makeRoute([covered, coveredFarm, openFarm]),
      [goal("covered-goal", 5), goal("open-goal", 3)],
    );

    expect(result).toMatchObject({ status: "actionable", focusStep: { id: "open-farm" } });
  });

  it("keeps the cited craft plan for a base that is already acquired", () => {
    const baseGoal: ItemGoal = {
      id: "crafted-base",
      kind: "crafting",
      priority: 4,
      match: { baseTypes: ["Torturer's Mask"] },
    };
    const baseAcquired = makeStep({
      id: "base-acquired",
      status: "complete",
      goalId: baseGoal.id,
      target: "Torturer's Mask",
    });
    const craftPlan = citedStep({
      id: "craft-base",
      kind: "crafting_plan",
      goalId: baseGoal.id,
      target: "Torturer's Mask",
    });

    const result = diagnoseProgressionRoute(makeRoute([baseAcquired, craftPlan]), [baseGoal]);

    expect(result).toMatchObject({ status: "actionable", focusStep: { id: "craft-base" } });
  });
});
