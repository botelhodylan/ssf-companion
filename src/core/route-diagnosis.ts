import type { ItemGoal } from "./types";
import type { ProgressionRoute, ProgressionRouteStep, RouteDataRequirement } from "./progression-route";

export type RouteDiagnosisStatus = "actionable" | "needs_data" | "uncovered" | "caught_up" | "empty";

export interface RouteDiagnosis {
  readonly status: RouteDiagnosisStatus;
  readonly focusStep?: ProgressionRouteStep;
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
      missingRequirements: [],
      reason,
    };
  }

  const progressionSteps = route.steps.filter((step) => step.kind !== "loot_filter_priority");
  if (!progressionSteps.length) {
    return {
      status: "empty",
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
      missingRequirements: focusStep.requiredData,
      reason: "This step needs the following input before it can be treated as a supported action.",
    };
  }

  return {
    status: "uncovered",
    focusStep,
    missingRequirements: [],
    reason: focusStep.goalId
      ? `This target appears in the build, but the loaded route data has no cited acquisition or craft action for ${focusStep.target ?? focusStep.title} yet.`
      : "The route shows a difference to review, but has no cited action to recommend for it.",
  };
}
