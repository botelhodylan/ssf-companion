import type { ItemGoal } from "./types";
import { poe1Provider } from "./game-provider";
import type { ProgressionRoute, ProgressionRouteStep, RouteDataRequirement, SkillTransitionComparison } from "./progression-route";
import { relatedRouteStepsForCheck, type ReadinessCheckAssessment } from "./readiness-profile";
import type { Poe1ReadinessGuidanceRole } from "./poe1-route-pack";

export type RouteDiagnosisStatus = "actionable" | "needs_data" | "uncovered" | "caught_up" | "empty";

export type RankedRouteGapStatus = "actionable" | "needs_data" | "uncovered";

export type RankedRouteGapKind = "item_goal" | "target_skill" | "skill_progression" | "passive_tree";
export type RankedTargetSkillRole = "main_skill" | "main_support" | "other_skill" | "unknown";

export interface RankedRouteGap {
  readonly id: string;
  readonly kind: RankedRouteGapKind;
  readonly goalId?: string;
  readonly title: string;
  readonly priority?: ItemGoal["priority"];
  /** Position in the selected target PoB, not a damage or build-value score. */
  readonly targetSkillRole?: RankedTargetSkillRole;
  readonly status: RankedRouteGapStatus;
  /** Step to open for this comparison or goal; same-goal route options remain grouped below. */
  readonly step: ProgressionRouteStep;
  readonly routeOptions: readonly ProgressionRouteStep[];
  readonly missingRequirements: readonly RouteDataRequirement[];
  readonly reason: string;
}

export interface RankedActivityGap {
  readonly id: string;
  readonly check: ReadinessCheckAssessment & { readonly status: "below" };
  readonly status: RankedRouteGapStatus;
  /** Exact route-pack steps linked by the selected check; alternatives are not efficiency-ranked. */
  readonly routeOptions: readonly ProgressionRouteStep[];
  readonly missingRequirements: readonly RouteDataRequirement[];
  readonly reason: string;
}

export interface TargetItemDifference {
  readonly id: string;
  readonly goalId?: string;
  readonly slotName: string;
  readonly targetLabel: string;
  readonly summary: string;
  readonly details: readonly string[];
  readonly additionalDetailCount: number;
  readonly step: ProgressionRouteStep;
}

export interface RouteDiagnosis {
  readonly status: RouteDiagnosisStatus;
  readonly focusStep?: ProgressionRouteStep;
  /** Open build gaps ordered by evidence status, saved goal priority, PoB role, and stable route order. */
  readonly rankedGaps: readonly RankedRouteGap[];
  /** Selected-profile gaps confirmed below by saved ACTIVE data, ordered by guide role, route status, and guide order. */
  readonly rankedActivityGaps: readonly RankedActivityGap[];
  /** Target-PoB observations linked to a matching goal row when possible; never ranked as upgrades. */
  readonly targetItemDifferences: readonly TargetItemDifference[];
  readonly missingRequirements: readonly RouteDataRequirement[];
  readonly reason: string;
}

const TARGET_SKILL_ROLE_ORDER: Readonly<Record<RankedTargetSkillRole, number>> = {
  main_skill: 0,
  main_support: 1,
  other_skill: 2,
  unknown: 3,
};

function normalizeGemName(value: string): string {
  return value.normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase("en-US");
}

function targetSkillRole(transition: SkillTransitionComparison, gemName: string): RankedTargetSkillRole {
  const key = normalizeGemName(gemName);
  if (transition.targetMainSkill && normalizeGemName(transition.targetMainSkill) === key) return "main_skill";
  if (transition.targetSupportGems.some((name) => normalizeGemName(name) === key)) return "main_support";
  const otherGroupNames = transition.targetOtherSkillGroups.flatMap((group) => [
    ...group.skillGems.map((gem) => gem.name),
    ...group.supportGems.map((gem) => gem.name),
    ...group.unclassifiedGems.map((gem) => gem.name),
  ]);
  if (otherGroupNames.some((name) => normalizeGemName(name) === key)) return "other_skill";
  return "unknown";
}

function targetSkillRoleDescription(role: RankedTargetSkillRole): string {
  switch (role) {
    case "main_skill": return "the selected main skill";
    case "main_support": return "a support listed in the selected main skill group";
    case "other_skill": return "another configured target skill group";
    case "unknown": return "a target gem with no identified PoB group role";
  }
}

/**
 * Select a transparent route focus from existing route facts. This is not a
 * build-value, farming-cost, drop-odds, or time-to-goal optimizer.
 */
export function diagnoseProgressionRoute(
  route: ProgressionRoute,
  goals: readonly ItemGoal[] = [],
  selectedActivityProfileId?: string,
): RouteDiagnosis {
  const goalById = new Map(goals.map((goal) => [goal.id, goal]));
  const priorityByGoalId = new Map(goals.map((goal) => [goal.id, goal.priority]));
  const coveredGearGoalIds = new Set(route.steps.flatMap((step) =>
    step.kind === "gear_gap" && (step.status === "complete" || step.status === "already_aligned") && step.goalId
      ? [step.goalId]
      : [],
  ));
  const isSupersededAcquisition = (step: ProgressionRouteStep) =>
    step.kind === "farming_atlas" && step.goalId !== undefined && coveredGearGoalIds.has(step.goalId);
  const gearGapByGoalId = new Map(route.steps.flatMap((step) =>
    step.kind === "gear_gap" && step.goalId ? [[step.goalId, step] as const] : [],
  ));
  const routePackEvidence = (step: ProgressionRouteStep) =>
    step.evidence.some((evidence) => evidence.source === "route_knowledge_pack");
  const isNextGuideCheckpoint = (step: ProgressionRouteStep) =>
    step.kind === "progression_checkpoint"
    && step.progressionCheckpoint?.origin === "route_pack"
    && step.progressionCheckpoint.isNextCheckpoint
    && routePackEvidence(step);
  const isCitedAction = (step: ProgressionRouteStep) => {
    if (isSupersededAcquisition(step)) return false;
    if (step.status !== "ready" || !routePackEvidence(step)) return false;
    if (isNextGuideCheckpoint(step)) return true;
    if (step.kind === "skill_gem_acquisition" && step.skillGemAcquisition !== undefined) return true;
    return (step.kind === "crafting_plan" || step.kind === "farming_atlas" || step.kind === "readiness_action")
      && step.knowledgePlan !== undefined;
  };
  const isCalculatedModifierCraftOption = (step: ProgressionRouteStep) =>
    step.kind === "equipment_comparison"
    && step.goalId !== undefined
    && step.status === "ready"
    && step.equipmentComparison?.modifierReferenceResolution?.exaltedTargetModifierEstimate?.status === "estimated"
    && step.evidence.some((evidence) => evidence.source === "modifier_reference");
  const isUnselectedTargetPassiveSpec = (step: ProgressionRouteStep) =>
    step.kind === "passive_tree"
    && step.passiveTree !== undefined
    && !step.passiveTree.isSelectedTargetSpec;
  const isPassiveTreeReview = (step: ProgressionRouteStep) =>
    step.kind === "passive_tree"
    && step.passiveTree?.isSelectedTargetSpec === true
    && step.status === "ready"
    && step.passiveTree?.comparison === "compared"
    && ((step.passiveTree.addedNodeIds?.length ?? 0) > 0 || (step.passiveTree.removedNodeIds?.length ?? 0) > 0);
  const isSupportedAction = (step: ProgressionRouteStep) =>
    isCitedAction(step) || isCalculatedModifierCraftOption(step) || isPassiveTreeReview(step);
  const compareByGoalPriority = (left: ProgressionRouteStep, right: ProgressionRouteStep) =>
    (priorityByGoalId.get(right.goalId ?? "") ?? 0) - (priorityByGoalId.get(left.goalId ?? "") ?? 0)
    || left.order - right.order
    || left.id.localeCompare(right.id);

  // Direct readiness actions belong to a selected, source-backed activity
  // check. Keep them out of generic route focus when no check is selected;
  // the readiness panel still exposes the exact linked action.
  const isDirectReadinessAction = (step: ProgressionRouteStep) => step.routeKnowledgeRef?.type === "readiness_action";
  const supportedActions = route.steps.filter((step) => !isDirectReadinessAction(step) && isSupportedAction(step));
  const selectedActivityProfile = route.readinessProfiles.find((profile) => profile.id === selectedActivityProfileId);
  const isCitedActivityAction = (step: ProgressionRouteStep) =>
    isCitedAction(step)
    || (step.status === "ready"
      && routePackEvidence(step)
      && !isSupersededAcquisition(step)
      && step.kind === "progression_checkpoint"
      && step.progressionCheckpoint?.origin === "route_pack");
  const activityStatusOrder: Record<RankedRouteGapStatus, number> = { actionable: 0, needs_data: 1, uncovered: 2 };
  const guidanceRoleOrder: Record<Poe1ReadinessGuidanceRole, number> = {
    target_gate: 0,
    build_requirement: 1,
    comfort_support: 2,
    reference: 3,
  };
  const rankedActivityGaps = selectedActivityProfile
    ? selectedActivityProfile.checks.flatMap((check, order) => {
      if (check.status !== "below") return [];
      const belowCheck = check as RankedActivityGap["check"];
      const linkedSteps = relatedRouteStepsForCheck(belowCheck, route.steps);
      const readyOptions = linkedSteps.filter(isCitedActivityAction).sort((left, right) =>
        left.order - right.order || left.id.localeCompare(right.id),
      );
      const blockedOptions = linkedSteps.filter((step) =>
        step.requiredData.length > 0 || step.status.startsWith("needs_"),
      ).sort((left, right) => left.order - right.order || left.id.localeCompare(right.id));
      const status: RankedRouteGapStatus = readyOptions.length > 0
        ? "actionable"
        : blockedOptions.length > 0
          ? "needs_data"
          : "uncovered";
      const routeOptions = status === "actionable" ? readyOptions : status === "needs_data" ? blockedOptions : [];
      const missingRequirements = [...new Map(
        routeOptions.flatMap((step) => step.requiredData)
          .map((requirement) => [`${requirement.category}:${requirement.key}`, requirement] as const),
      ).values()];
      const reason = status === "actionable"
        ? `${readyOptions.length} exact guide-linked route ${readyOptions.length === 1 ? "step is" : "steps are"} ready to review; alternatives are not efficiency-ranked.`
        : status === "needs_data"
          ? "The guide links this confirmed gap to a route, but that route needs input before it can be treated as a supported action."
          : "The loaded guide has no open, cited route action for this below check yet.";
      return [{ order, gap: { id: belowCheck.id, check: belowCheck, status, routeOptions, missingRequirements, reason } satisfies RankedActivityGap }];
    }).sort((left, right) => {
      const leftRole = left.gap.check.guidanceRole;
      const rightRole = right.gap.check.guidanceRole;
      if (leftRole !== undefined || rightRole !== undefined) {
        const roleOrder = (leftRole === undefined ? 4 : guidanceRoleOrder[leftRole])
          - (rightRole === undefined ? 4 : guidanceRoleOrder[rightRole]);
        if (roleOrder !== 0) return roleOrder;
      }
      return activityStatusOrder[left.gap.status] - activityStatusOrder[right.gap.status] || left.order - right.order;
    })
      .map(({ gap }) => gap)
    : [];
  const selectedTargetMatchNote = selectedActivityProfile
    && selectedActivityProfile.comparedWith === "active_build_snapshot"
    && selectedActivityProfile.checks.length > 0
    && selectedActivityProfile.checks.every((check) => check.status === "matches")
    ? `Selected activity “${selectedActivityProfile.title}”: all listed guide checks match the saved ACTIVE build snapshot. This covers only the guide’s listed checks; it does not establish overall readiness or comfort. `
    : "";
  const goalIds = new Set([
    ...goals.map((goal) => goal.id),
    ...route.steps.flatMap((step) => step.goalId && step.kind !== "loot_filter_priority" ? [step.goalId] : []),
  ]);
  const rankedGoalGaps = [...goalIds].flatMap((goalId): RankedRouteGap[] => {
    const goalSteps = route.steps.filter((step) => step.goalId === goalId && step.kind !== "loot_filter_priority");
    const openSteps = goalSteps.filter((step) =>
      step.status !== "complete"
      && step.status !== "already_aligned"
      && !isSupersededAcquisition(step),
    );
    if (!openSteps.length) return [];

    const routeOptions = openSteps.filter(isSupportedAction).sort((left, right) =>
      left.order - right.order || left.id.localeCompare(right.id),
    );
    const hasRequiredData = openSteps.some((step) => step.requiredData.length > 0 || step.status.startsWith("needs_"));
    const status: RankedRouteGapStatus = hasRequiredData
      ? "needs_data"
      : routeOptions.length
        ? "actionable"
        : "uncovered";
    const calculatedModifierOption = routeOptions.find(isCalculatedModifierCraftOption);
    const step = status === "actionable"
      ? routeOptions[0]!
      : calculatedModifierOption
        ?? [...openSteps].sort((left, right) =>
          Number(right.requiredData.length > 0 || right.status.startsWith("needs_"))
            - Number(left.requiredData.length > 0 || left.status.startsWith("needs_"))
          || Number(right.kind === "gear_gap") - Number(left.kind === "gear_gap")
          || left.order - right.order
          || left.id.localeCompare(right.id),
        )[0]!;
    const goal = goalById.get(goalId);
    const goalTitle = goal?.match.itemNames?.[0]
      ?? goal?.match.baseTypes?.[0]
      ?? goal?.match.anyTags?.join(" or ");
    const title = step.kind === "equipment_comparison"
      ? goalTitle ?? step.title
      : step.target ?? goalTitle ?? step.title;
    const gearGap = gearGapByGoalId.get(goalId);
    const gearGapNeedsInput = gearGap && (gearGap.status.startsWith("needs_") || gearGap.requiredData.length > 0);
    const reason = status === "actionable"
      ? `${routeOptions.length} supported ${routeOptions.length === 1 ? "action is" : "actions are"} available for this goal; same-goal options are grouped, not efficiency-ranked.`
      : status === "needs_data"
        ? routeOptions.length > 0
          ? "Review the missing input below before treating this target as a confirmed gap."
          : "Supplied character or guide data is needed before this goal can be treated as an actionable gap."
        : "No cited acquisition or craft action for this goal is available in the loaded route data.";

    return [{
      id: goalId,
      kind: "item_goal",
      goalId,
      title,
      ...(goal ? { priority: goal.priority } : {}),
      status,
      step,
      routeOptions,
      missingRequirements: [...new Map(
        [
          ...openSteps.flatMap((openStep) => openStep.requiredData),
          ...(gearGapNeedsInput ? gearGap!.requiredData : []),
        ]
          .map((requirement) => [`${requirement.category}:${requirement.key}`, requirement] as const),
      ).values()],
      reason,
    }];
  }).sort((left, right) => {
    const statusOrder: Record<RankedRouteGapStatus, number> = { actionable: 0, needs_data: 1, uncovered: 2 };
    return statusOrder[left.status] - statusOrder[right.status]
      || (right.priority ?? 0) - (left.priority ?? 0)
      || left.step.order - right.step.order
      || left.id.localeCompare(right.id);
  });
  const gemRoutesByName = new Map<string, { readonly name: string; readonly steps: ProgressionRouteStep[] }>();
  for (const step of route.steps) {
    const detail = step.skillGemAcquisition;
    if (step.kind !== "skill_gem_acquisition" || !detail || step.status === "complete" || step.status === "already_aligned") continue;
    const key = normalizeGemName(detail.gemName);
    const existing = gemRoutesByName.get(key);
    if (existing) existing.steps.push(step);
    else gemRoutesByName.set(key, { name: detail.gemName, steps: [step] });
  }
  const skillTransitions = route.steps.filter((step) => step.kind === "skill_transition" && step.skillTransition);
  const roleForTargetGem = (gemName: string): RankedTargetSkillRole => {
    for (const step of skillTransitions) {
      const role = targetSkillRole(step.skillTransition!, gemName);
      if (role !== "unknown") return role;
    }
    return "unknown";
  };
  const rankedSkillRouteGaps: RankedRouteGap[] = [...gemRoutesByName.entries()].map(([key, group]) => {
    const routeOptions = group.steps.filter(isCitedAction).sort((left, right) =>
      left.order - right.order || left.id.localeCompare(right.id),
    );
    const hasGenericVendorCheck = routeOptions.some((option) =>
      option.skillGemAcquisition?.matchScope === "generic_vendor_stock_check",
    );
    const blockedOptions = group.steps.filter((step) => step.requiredData.length > 0 || step.status.startsWith("needs_"));
    const status: RankedRouteGapStatus = routeOptions.length > 0
      ? "actionable"
      : blockedOptions.length > 0
        ? "needs_data"
        : "uncovered";
    const options = status === "actionable" ? routeOptions : blockedOptions;
    const step = options[0] ?? group.steps[0]!;
    const missingRequirements = [...new Map(
      options.flatMap((option) => option.requiredData)
        .map((requirement) => [`${requirement.category}:${requirement.key}`, requirement] as const),
    ).values()];
    return {
      id: `target-gem:${key}`,
      kind: "target_skill",
      title: group.name,
      targetSkillRole: roleForTargetGem(group.name),
      status,
      step,
      routeOptions: options,
      missingRequirements,
      reason: status === "actionable"
        ? `The target PoB lists ${group.name} as ${targetSkillRoleDescription(roleForTargetGem(group.name))}; this does not confirm current gem ownership or measure build impact. ${routeOptions.length} cited route ${routeOptions.length === 1 ? "option is" : "options are"} available to review if needed.${hasGenericVendorCheck ? " A generic vendor option requires checking that this exact gem is in stock before buying." : ""}`
        : status === "needs_data"
          ? `The target PoB lists ${group.name} as ${targetSkillRoleDescription(roleForTargetGem(group.name))}, but the linked route needs additional input before it is supported.`
          : `The target PoB lists ${group.name} as ${targetSkillRoleDescription(roleForTargetGem(group.name))}, but this route pack has no usable cited acquisition step for it.`,
    };
  });
  const rankedSkillDataGaps: RankedRouteGap[] = route.steps.flatMap((step): RankedRouteGap[] => {
    if (step.kind !== "skill_transition") return [];
    const missingGemProgression = step.requiredData.filter((requirement) =>
      requirement.category === "curated" && requirement.key === "poe1_gem_unlock_and_progression",
    );
    if (missingGemProgression.length === 0) return [];
    const transition = step.skillTransition;
    const unresolvedByGem = new Map<string, {
      gemName: string;
      targetSkillRole: RankedTargetSkillRole;
      missingAcquisitionRoute: boolean;
      higherLevelOrQuality: string[];
    }>();
    const recordGap = (gemName: string, kind: "acquisition" | "progression", detail?: string) => {
      const key = normalizeGemName(gemName);
      if (!key) return;
      const existing = unresolvedByGem.get(key) ?? {
        gemName,
        targetSkillRole: transition ? targetSkillRole(transition, gemName) : "unknown",
        missingAcquisitionRoute: false,
        higherLevelOrQuality: [],
      };
      if (kind === "acquisition") existing.missingAcquisitionRoute = true;
      if (kind === "progression" && detail) existing.higherLevelOrQuality.push(detail);
      unresolvedByGem.set(key, existing);
    };

    if (transition) {
      const targetOnlyNames = [
        ...(transition.mainSkillChanged && transition.targetMainSkill ? [transition.targetMainSkill] : []),
        ...transition.addedSupportGems,
        ...transition.addedOtherGemNames,
      ];
      for (const gemName of targetOnlyNames) {
        if (!gemRoutesByName.has(normalizeGemName(gemName))) recordGap(gemName, "acquisition");
      }
      for (const difference of transition.gemStatDifferences) {
        const higherStats = [
          difference.level && difference.level.target > difference.level.active
            ? `level ${difference.level.active} → ${difference.level.target}`
            : undefined,
          difference.quality && difference.quality.target > difference.quality.active
            ? `quality ${difference.quality.active}% → ${difference.quality.target}%`
            : undefined,
        ].filter((value): value is string => value !== undefined);
        if (higherStats.length > 0) recordGap(difference.name, "progression", higherStats.join(", "));
      }
    }

    if (unresolvedByGem.size === 0) {
      return [{
        id: `skill-progression:${step.id}`,
        kind: "skill_progression",
        title: "Target gem progression",
        targetSkillRole: "unknown",
        status: "needs_data",
        step,
        routeOptions: [],
        missingRequirements: missingGemProgression,
        reason: "The saved target PoB contains gem differences that need reviewed PoE 1 progression data before the app can give an SSF step.",
      }];
    }

    return [...unresolvedByGem.entries()].map(([key, gap]) => {
      const facts = [
        gap.missingAcquisitionRoute ? "No exact cited SSF acquisition route is loaded for this target change." : undefined,
        gap.higherLevelOrQuality.length
          ? `The target PoB records a higher ${gap.higherLevelOrQuality.join(" and ")} than ACTIVE; sourced gem progression for that difference is not loaded.`
          : undefined,
      ].filter((value): value is string => value !== undefined);
      const missingEvidence = [
        gap.missingAcquisitionRoute ? "an exact, cited SSF acquisition route" : undefined,
        gap.higherLevelOrQuality.length
          ? `reviewed PoE 1 progression evidence for ${gap.higherLevelOrQuality.join(" and ")}`
          : undefined,
      ].filter((value): value is string => value !== undefined);
      return {
        id: `skill-progression:${step.id}:${key}`,
        kind: "skill_progression",
        title: gap.gemName,
        targetSkillRole: gap.targetSkillRole,
        status: "needs_data",
        step,
        routeOptions: [],
        missingRequirements: [{
          category: missingGemProgression[0]!.category,
          key: missingGemProgression[0]!.key,
          description: `Add ${missingEvidence.join(" and ")} for ${gap.gemName} before presenting it as an SSF step.`,
        }],
        reason: `The target PoB lists ${gap.gemName} as ${targetSkillRoleDescription(gap.targetSkillRole)}. ${facts.join(" ")} This is a PoB-structure cue, not a damage-impact score or proof of current gem ownership.`,
      };
    });
  });
  const rankedPassiveTreeGaps: RankedRouteGap[] = route.steps.flatMap((step): RankedRouteGap[] => {
    if (step.kind !== "passive_tree"
      || isUnselectedTargetPassiveSpec(step)
      || step.status === "complete"
      || step.status === "already_aligned") return [];
    const passiveTree = step.passiveTree;
    const addedNodeCount = passiveTree?.addedNodeIds?.length ?? 0;
    const removedNodeCount = passiveTree?.removedNodeIds?.length ?? 0;
    const hasDifference = addedNodeCount > 0 || removedNodeCount > 0;
    if (passiveTree?.comparison === "compared" && !hasDifference) return [];

    const missingRequirements = step.requiredData.filter((requirement) => requirement.key !== "poe1_passive_tree_order_data");
    const status: RankedRouteGap["status"] = passiveTree?.comparison === "compared" && hasDifference
      ? "actionable"
      : "needs_data";
    const title = passiveTree?.specName
      ? `Target PoB spec: ${passiveTree.specName}`
      : step.title;
    return [{
      id: step.id,
      kind: "passive_tree",
      title,
      status,
      step,
      routeOptions: status === "actionable" ? [step] : [],
      missingRequirements,
      reason: status === "actionable"
        ? `Compared with saved ACTIVE PoB: ${addedNodeCount} target-only node ${addedNodeCount === 1 ? "ID" : "IDs"}; ${removedNodeCount} ACTIVE-only node ${removedNodeCount === 1 ? "ID" : "IDs"}. ${passiveTree?.selectionBasis === "marked_active"
          ? "This target spec is marked active in PoB."
          : passiveTree?.selectionBasis === "only_spec"
            ? "This is the only target PoB spec."
            : "This is the selected target PoB spec."} Review the saved-tree difference in Path of Building; this is not a node-value rating or optimized path.`
        : `A passive-tree comparison is not available yet. ${missingRequirements[0]?.description ?? "Select one intended target spec and provide comparable ACTIVE tree data."}`,
    }];
  });
  const rankedGaps = [...rankedGoalGaps, ...rankedSkillRouteGaps, ...rankedSkillDataGaps, ...rankedPassiveTreeGaps].sort((left, right) => {
    const statusOrder: Record<RankedRouteGapStatus, number> = { actionable: 0, needs_data: 1, uncovered: 2 };
    const gapKindOrder: Record<RankedRouteGapKind, number> = { item_goal: 0, target_skill: 1, skill_progression: 1, passive_tree: 1 };
    return statusOrder[left.status] - statusOrder[right.status]
      || (right.priority ?? 0) - (left.priority ?? 0)
      || gapKindOrder[left.kind] - gapKindOrder[right.kind]
      || ((left.targetSkillRole ? TARGET_SKILL_ROLE_ORDER[left.targetSkillRole] : 4)
        - (right.targetSkillRole ? TARGET_SKILL_ROLE_ORDER[right.targetSkillRole] : 4))
      || left.step.order - right.step.order
      || left.id.localeCompare(right.id);
  });
  const targetItemDifferences: TargetItemDifference[] = route.steps.flatMap((step) => {
    const comparison = step.equipmentComparison;
    const targetItem = comparison?.targetItem;
    if (step.kind !== "equipment_comparison"
      || !comparison
      || !targetItem
      || (comparison.relation !== "changed" && comparison.relation !== "target_only")) return [];

    const targetBaseIdentity = poe1Provider.normalizeItemIdentity(targetItem.baseType ?? "");
    const targetLabelIdentity = poe1Provider.normalizeItemIdentity(targetItem.label);
    const matchingNameGoal = goals.find((goal) => (goal.match.itemNames ?? []).some((name) => {
      const normalizedName = poe1Provider.normalizeItemIdentity(name);
      return targetLabelIdentity === normalizedName
        || (targetBaseIdentity.length > 0 && targetLabelIdentity === normalizedName + " " + targetBaseIdentity);
    }));
    const matchingBaseGoal = goals.find((goal) => (goal.match.baseTypes ?? []).some((baseType) =>
      targetBaseIdentity === poe1Provider.normalizeItemIdentity(baseType),
    ));
    const goalId = step.goalId ?? matchingNameGoal?.id ?? matchingBaseGoal?.id;

    const lineComparison = comparison.modifierLineComparison;
    const detailRows = lineComparison?.status === "compared"
      ? [
          ...lineComparison.targetOnly.map((line) => `Target only: ${line}`),
          ...lineComparison.sameWordingValueChanges.map(({ activeLine, targetLine }) => `ACTIVE: ${activeLine} → target: ${targetLine}`),
          ...lineComparison.activeOnly.map((line) => `ACTIVE only: ${line}`),
        ]
      : [];
    const summary = lineComparison?.status === "compared"
      ? detailRows.length > 0
        ? `${detailRows.length} imported modifier-line ${detailRows.length === 1 ? "difference" : "differences"} are available to review.`
        : "The saved item records differ, but no unique modifier-line difference was paired."
      : lineComparison?.status === "partial"
        ? "The saved item records differ, but one or both modifier-line lists are incomplete."
        : "The saved target item differs; imported modifier lines are unavailable for comparison.";

    return [{
      id: step.id,
      ...(goalId ? { goalId } : {}),
      slotName: comparison.slotName,
      targetLabel: targetItem.label,
      summary,
      details: detailRows.slice(0, 2),
      additionalDetailCount: Math.max(0, detailRows.length - 2),
      step,
    }];
  }).sort((left, right) => left.step.order - right.step.order || left.id.localeCompare(right.id));
  if (selectedActivityProfile) {
    const belowChecks = selectedActivityProfile.checks.filter((check) => check.status === "below");
    const nextActionableActivityGap = rankedActivityGaps.find((gap) => gap.status === "actionable");
    const nextNeedsDataActivityGap = rankedActivityGaps.find((gap) => gap.status === "needs_data");
    const highestRankedActivityGap = rankedActivityGaps[0];

    if (nextActionableActivityGap) {
      const focusStep = nextActionableActivityGap.routeOptions[0]!;
      const hasHigherRankedUncoveredGap = highestRankedActivityGap !== nextActionableActivityGap
        && highestRankedActivityGap !== undefined
        && highestRankedActivityGap.check.guidanceRole !== undefined
        && (highestRankedActivityGap.status !== "actionable"
          || (nextActionableActivityGap.check.guidanceRole !== undefined
            && guidanceRoleOrder[highestRankedActivityGap.check.guidanceRole]
              < guidanceRoleOrder[nextActionableActivityGap.check.guidanceRole]));
      const reason = hasHigherRankedUncoveredGap
        ? `${highestRankedActivityGap.check.label} is the highest guide-role gap, but has no ready cited route. Opening ${nextActionableActivityGap.check.label}, the highest-ranked gap with a ready route.`
        : `Selected activity “${selectedActivityProfile.title}”: ${nextActionableActivityGap.check.label} is below its guide check and ranks first among confirmed gaps with a ready route.`;
      return {
        status: "actionable",
        focusStep,
        rankedGaps,
        rankedActivityGaps,
        targetItemDifferences,
        missingRequirements: [],
        reason,
      };
    }

    if (belowChecks.length > 0) {
      if (nextNeedsDataActivityGap) {
        const focusStep = nextNeedsDataActivityGap.routeOptions[0]!;
        return {
          status: "needs_data",
          focusStep,
          rankedGaps,
          rankedActivityGaps,
          targetItemDifferences,
          missingRequirements: nextNeedsDataActivityGap.missingRequirements,
          reason: `Selected activity “${selectedActivityProfile.title}”: ${nextNeedsDataActivityGap.check.label} is below its guide check, but the linked route needs input before it can be treated as a supported action.`,
        };
      }
      const firstGap = highestRankedActivityGap?.check ?? belowChecks[0]!;
      return {
        status: "uncovered",
        rankedGaps,
        rankedActivityGaps,
        targetItemDifferences,
        missingRequirements: [],
        reason: `Selected activity “${selectedActivityProfile.title}”: ${firstGap.label} is below its guide check, but the loaded pack has no available, linked SSF action for this gap yet.`,
      };
    }

    const unresolvedChecks = selectedActivityProfile.checks.filter((check) => check.status !== "matches");
    if (unresolvedChecks.length > 0) {
      const needsPlayerCheck = unresolvedChecks.some((check) => check.status === "player_check");
      return {
        status: "needs_data",
        rankedGaps,
        rankedActivityGaps,
        targetItemDifferences,
        missingRequirements: [],
        reason: needsPlayerCheck
          ? `Selected activity “${selectedActivityProfile.title}” still has a guide condition to check in game. Review the marked player checks before treating this target as ready.`
          : `Selected activity “${selectedActivityProfile.title}” has guide checks that cannot be assessed from the available saved ACTIVE build data. Add the missing build or PoB facts before treating this target as ready.`,
      };
    }
  }

  const nextGuideCheckpoint = supportedActions
    .filter(isNextGuideCheckpoint)
    .sort((left, right) => left.order - right.order || left.id.localeCompare(right.id))[0];
  const goalAction = supportedActions
    .filter((step) => !isNextGuideCheckpoint(step) && step.goalId)
    .sort(compareByGoalPriority)[0];
  const unscopedAction = supportedActions
    .filter((step) => !isNextGuideCheckpoint(step) && !step.goalId)
    .sort((left, right) => left.order - right.order || left.id.localeCompare(right.id))[0];
  const focusAction = nextGuideCheckpoint ?? goalAction ?? unscopedAction;

  if (focusAction) {
    let reason: string;
    if (isNextGuideCheckpoint(focusAction)) {
      reason = "Ranked first because it is the next level checkpoint in the matching guide, ahead of item goals.";
    } else if (isPassiveTreeReview(focusAction)) {
      const tree = focusAction.passiveTree!;
      const addedCount = tree.addedNodeIds?.length ?? 0;
      const removedCount = tree.removedNodeIds?.length ?? 0;
      reason = `The selected target PoB tree differs from the saved ACTIVE tree by ${addedCount} target node ${addedCount === 1 ? "ID" : "IDs"} and ${removedCount} omitted ACTIVE node ${removedCount === 1 ? "ID" : "IDs"}. Review the saved specs in Path of Building; this is not an upgrade score or optimized passive path.`;
    } else if (isCalculatedModifierCraftOption(focusAction)) {
      const goal = goalById.get(focusAction.goalId ?? "");
      const goalLabel = goal?.match.itemNames?.[0]
        ?? goal?.match.baseTypes?.[0]
        ?? goal?.match.anyTags?.[0]
        ?? focusAction.target
        ?? focusAction.title;
      reason = goal
        ? `Ranked from priority ${goal.priority} build goal “${goalLabel}”; reviewed local modifier data supports a one-Exalted estimate for the saved ACTIVE item. Confirm the current in-game item before crafting; this does not rank build value.`
        : `Reviewed local modifier data supports a one-Exalted estimate for the saved ACTIVE item. Confirm the current in-game item before crafting; this does not rank build value.`;
    } else if (focusAction.goalId) {
      const goal = goalById.get(focusAction.goalId);
      const goalLabel = focusAction.target
        ?? goal?.match.itemNames?.[0]
        ?? goal?.match.baseTypes?.[0]
        ?? goal?.match.anyTags?.[0]
        ?? focusAction.title;
      reason = goal
        ? `Ranked from priority ${goal.priority} build goal “${goalLabel}”; its route action is cited in the loaded guide.`
        : `Ranked from build goal ${focusAction.goalId}; priority data is unavailable, and its route action is cited in the loaded guide.`;
    } else {
      reason = "First cited route action available in the current plan.";
    }
    return {
      status: "actionable",
      focusStep: focusAction,
      rankedGaps,
      rankedActivityGaps,
      targetItemDifferences,
      missingRequirements: [],
      reason: `${selectedTargetMatchNote}${reason}`,
    };
  }

  const progressionSteps = route.steps.filter((step) =>
    step.kind !== "loot_filter_priority"
    && !isDirectReadinessAction(step)
    && !isUnselectedTargetPassiveSpec(step),
  );
  if (!progressionSteps.length) {
    return {
      status: "empty",
      rankedGaps,
      rankedActivityGaps,
      targetItemDifferences,
      missingRequirements: [],
      reason: `${selectedTargetMatchNote}No progression route steps are available for this build yet.`,
    };
  }

  const openSteps = progressionSteps.filter((step) =>
    step.status !== "complete"
    && step.status !== "already_aligned"
    && !isSupersededAcquisition(step),
  );
  if (!openSteps.length) {
    return {
      status: "caught_up",
      rankedGaps,
      rankedActivityGaps,
      targetItemDifferences,
      missingRequirements: [],
      reason: `${selectedTargetMatchNote}No open progression steps remain based on the supplied data. This is not an in-game completion check.`,
    };
  }

  const focusStep = [...openSteps].sort((left, right) => {
    const leftCheckpoint = Number(isNextGuideCheckpoint(left));
    const rightCheckpoint = Number(isNextGuideCheckpoint(right));
    return rightCheckpoint - leftCheckpoint
      || Number(right.requiredData.length > 0) - Number(left.requiredData.length > 0)
      || compareByGoalPriority(left, right);
  })[0]!;
  if (focusStep.requiredData.length) {
    return {
      status: "needs_data",
      focusStep,
      rankedGaps,
      rankedActivityGaps,
      targetItemDifferences,
      missingRequirements: focusStep.requiredData,
      reason: `${selectedTargetMatchNote}This step needs the following input before it can be treated as a supported action.`,
    };
  }

  return {
    status: "uncovered",
    focusStep,
    rankedGaps,
    rankedActivityGaps,
    targetItemDifferences,
    missingRequirements: [],
    reason: `${selectedTargetMatchNote}${focusStep.goalId
      ? `This target appears in the build, but the loaded route data has no cited acquisition or craft action for ${focusStep.target ?? focusStep.title} yet.`
      : "The route shows a difference to review, but has no cited action to recommend for it."}`,
  };
}
