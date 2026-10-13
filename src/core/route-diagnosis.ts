import type { ItemGoal } from "./types";
import type { ProgressionRoute, ProgressionRouteStep, RouteDataRequirement } from "./progression-route";

export type RouteDiagnosisStatus = "actionable" | "needs_data" | "uncovered" | "caught_up" | "empty";

export type RankedRouteGapStatus = "actionable" | "needs_data" | "uncovered";

export interface RankedRouteGap {
  readonly id: string;
  readonly goalId: string;
  readonly title: string;
  readonly priority?: ItemGoal["priority"];
  readonly status: RankedRouteGapStatus;
  /** First step to open for this goal; same-goal route options remain grouped below. */
  readonly step: ProgressionRouteStep;
  readonly routeOptions: readonly ProgressionRouteStep[];
  readonly missingRequirements: readonly RouteDataRequirement[];
  readonly reason: string;
}

export interface RouteDiagnosis {
  readonly status: RouteDiagnosisStatus;
  readonly focusStep?: ProgressionRouteStep;
  /** Open, goal-level comparisons ordered by route availability and explicit goal priority. */
  readonly rankedGaps: readonly RankedRouteGap[];
  readonly missingRequirements: readonly RouteDataRequirement[];
  readonly reason: string;
}

/**
 * Select a transparent route focus from existing route facts. This is not a
 * build-value, farming-cost, drop-odds, or time-to-goal optimizer.
 */
export function diagnoseProgressionRoute(
  route: ProgressionRoute,
  goals: readonly ItemGoal[] = [],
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
    return (step.kind === "crafting_plan" || step.kind === "farming_atlas")
      && step.knowledgePlan !== undefined;
  };
  const compareByGoalPriority = (left: ProgressionRouteStep, right: ProgressionRouteStep) =>
    (priorityByGoalId.get(right.goalId ?? "") ?? 0) - (priorityByGoalId.get(left.goalId ?? "") ?? 0)
    || left.order - right.order
    || left.id.localeCompare(right.id);

  const citedActions = route.steps.filter(isCitedAction);
  const goalIds = new Set([
    ...goals.map((goal) => goal.id),
    ...route.steps.flatMap((step) => step.goalId && step.kind !== "loot_filter_priority" ? [step.goalId] : []),
  ]);
  const rankedGaps = [...goalIds].flatMap((goalId): RankedRouteGap[] => {
    const goalSteps = route.steps.filter((step) => step.goalId === goalId && step.kind !== "loot_filter_priority");
    const openSteps = goalSteps.filter((step) =>
      step.status !== "complete"
      && step.status !== "already_aligned"
      && !isSupersededAcquisition(step),
    );
    if (!openSteps.length) return [];

    const routeOptions = openSteps.filter(isCitedAction).sort((left, right) =>
      left.order - right.order || left.id.localeCompare(right.id),
    );
    const hasRequiredData = openSteps.some((step) => step.requiredData.length > 0 || step.status.startsWith("needs_"));
    const status: RankedRouteGapStatus = hasRequiredData
      ? "needs_data"
      : routeOptions.length
        ? "actionable"
        : "uncovered";
    const step = status === "actionable"
      ? routeOptions[0]!
      : [...openSteps].sort((left, right) =>
        Number(right.requiredData.length > 0 || right.status.startsWith("needs_"))
          - Number(left.requiredData.length > 0 || left.status.startsWith("needs_"))
        || Number(right.kind === "gear_gap") - Number(left.kind === "gear_gap")
        || left.order - right.order
        || left.id.localeCompare(right.id),
      )[0]!;
    const goal = goalById.get(goalId);
    const title = step.target
      ?? goal?.match.itemNames?.[0]
      ?? goal?.match.baseTypes?.[0]
      ?? goal?.match.anyTags?.join(" or ")
      ?? step.title;
    const gearGap = gearGapByGoalId.get(goalId);
    const gearGapNeedsInput = gearGap && (gearGap.status.startsWith("needs_") || gearGap.requiredData.length > 0);
    const reason = status === "actionable"
      ? `${routeOptions.length} cited route ${routeOptions.length === 1 ? "step is" : "steps are"} available for this goal; same-goal steps are grouped, not efficiency-ranked.`
      : status === "needs_data"
        ? routeOptions.length > 0
          ? "Review the missing input below before treating this target as a confirmed gap."
          : "Supplied character or guide data is needed before this goal can be treated as an actionable gap."
        : "No cited acquisition or craft action for this goal is available in the loaded route data.";

    return [{
      id: goalId,
      goalId,
      title,
      ...(goal ? { priority: goal.priority } : {}),
      status,
      step,
      routeOptions,
      missingRequirements: [...new Map(
        [...step.requiredData, ...(gearGapNeedsInput ? gearGap!.requiredData : [])]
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
  const nextGuideCheckpoint = citedActions
    .filter(isNextGuideCheckpoint)
    .sort((left, right) => left.order - right.order || left.id.localeCompare(right.id))[0];
  const goalAction = citedActions
    .filter((step) => !isNextGuideCheckpoint(step) && step.goalId)
    .sort(compareByGoalPriority)[0];
  const unscopedAction = citedActions
    .filter((step) => !isNextGuideCheckpoint(step) && !step.goalId)
    .sort((left, right) => left.order - right.order || left.id.localeCompare(right.id))[0];
  const focusAction = nextGuideCheckpoint ?? goalAction ?? unscopedAction;

  if (focusAction) {
    let reason: string;
    if (isNextGuideCheckpoint(focusAction)) {
      reason = "Ranked first because it is the next level checkpoint in the matching guide, ahead of item goals.";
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
      missingRequirements: [],
      reason,
    };
  }

  const progressionSteps = route.steps.filter((step) => step.kind !== "loot_filter_priority");
  if (!progressionSteps.length) {
    return {
      status: "empty",
      rankedGaps,
      missingRequirements: [],
      reason: "No progression route steps are available for this build yet.",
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
      missingRequirements: [],
      reason: "No open progression steps remain based on the supplied data. This is not an in-game completion check.",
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
      missingRequirements: focusStep.requiredData,
      reason: "This step needs the following input before it can be treated as a supported action.",
    };
  }

  return {
    status: "uncovered",
    focusStep,
    rankedGaps,
    missingRequirements: [],
    reason: focusStep.goalId
      ? `This target appears in the build, but the loaded route data has no cited acquisition or craft action for ${focusStep.target ?? focusStep.title} yet.`
      : "The route shows a difference to review, but has no cited action to recommend for it.",
  };
}
