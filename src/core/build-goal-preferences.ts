import type { BuildManifest, ItemGoal } from "./types";

export type BuildGoalPriority = ItemGoal["priority"];

/** Player choices are stored separately from imported build facts. */
export interface BuildGoalPreference {
  readonly buildId: string;
  readonly goalId: string;
  /** Omitted means included, which preserves the imported/default behavior. */
  readonly includeInRoute?: boolean;
  /** Omitted means use the priority on the imported or pinned goal. */
  readonly priority?: BuildGoalPriority;
}

export interface BuildGoalReviewItem {
  readonly goal: ItemGoal;
  readonly source: "build" | "player";
  readonly label: string;
  readonly defaultPriority: BuildGoalPriority;
  readonly priority: BuildGoalPriority;
  readonly priorityOverride?: BuildGoalPriority;
  readonly included: boolean;
}

export function reviewBuildGoals(
  build: BuildManifest,
  playerGoals: readonly ItemGoal[],
  preferences: readonly BuildGoalPreference[],
): BuildGoalReviewItem[] {
  const goalsByIdentity = new Map<string, { goal: ItemGoal; source: BuildGoalReviewItem["source"] }>();
  for (const goal of build.itemGoals) {
    goalsByIdentity.set(goalIdentity(goal), { goal, source: "build" });
  }
  for (const goal of playerGoals) {
    const key = goalIdentity(goal);
    if (!goalsByIdentity.has(key)) goalsByIdentity.set(key, { goal, source: "player" });
  }

  const preferenceByGoalId = new Map(
    preferences
      .filter((preference) => preference.buildId === build.id)
      .map((preference) => [preference.goalId, preference]),
  );

  return [...goalsByIdentity.values()].map(({ goal, source }) => {
    const preference = preferenceByGoalId.get(goal.id);
    const label = goal.match.itemNames?.[0]
      ?? goal.match.baseTypes?.[0]
      ?? goal.match.anyTags?.join(", ")
      ?? "Unspecified target";
    return {
      goal,
      source,
      label,
      defaultPriority: goal.priority,
      priority: preference?.priority ?? goal.priority,
      ...(preference?.priority !== undefined ? { priorityOverride: preference.priority } : {}),
      included: preference?.includeInRoute !== false,
    };
  });
}

/** Return a route/scoring projection without changing the imported manifest. */
export function buildWithGoalPreferences(
  build: BuildManifest,
  reviewedGoals: readonly BuildGoalReviewItem[],
): BuildManifest {
  return {
    ...build,
    itemGoals: reviewedGoals
      .filter((entry) => entry.included)
      .map((entry) => entry.goal.priority === entry.priority
        ? entry.goal
        : { ...entry.goal, priority: entry.priority }),
  };
}

export function updateBuildGoalPreference(
  preferences: readonly BuildGoalPreference[],
  buildId: string,
  goalId: string,
  patch: { readonly includeInRoute?: boolean; readonly priority?: BuildGoalPriority | null },
): BuildGoalPreference[] {
  const current = preferences.find((preference) => preference.buildId === buildId && preference.goalId === goalId);
  const next: { buildId: string; goalId: string; includeInRoute?: boolean; priority?: BuildGoalPriority } = {
    buildId,
    goalId,
    ...(current?.includeInRoute === false ? { includeInRoute: false } : {}),
    ...(current?.priority !== undefined ? { priority: current.priority } : {}),
  };

  if (patch.includeInRoute !== undefined) {
    if (patch.includeInRoute) delete next.includeInRoute;
    else next.includeInRoute = false;
  }
  if (patch.priority !== undefined) {
    if (patch.priority === null) delete next.priority;
    else next.priority = patch.priority;
  }

  const remaining = preferences.filter((preference) => !(preference.buildId === buildId && preference.goalId === goalId));
  if (next.includeInRoute === undefined && next.priority === undefined) return remaining;
  return [...remaining, next];
}

function goalIdentity(goal: ItemGoal): string {
  const names = normalizeTerms(goal.match.itemNames);
  const bases = normalizeTerms(goal.match.baseTypes);
  const tags = normalizeTerms(goal.match.anyTags);
  if (!names && !bases && !tags) return `${goal.kind}|id=${goal.id}`;
  return `${goal.kind}|name=${names}|base=${bases}|tag=${tags}`;
}

function normalizeTerms(values: readonly string[] | undefined): string {
  return (values ?? []).map((value) => value.trim().toLocaleLowerCase("en-US")).filter(Boolean).sort().join("\u001f");
}
