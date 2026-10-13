import { describe, expect, it } from "vitest";
import { SAMPLE_BUILD_MANIFEST } from "./sample-build";
import {
  buildWithGoalPreferences,
  reviewBuildGoals,
  updateBuildGoalPreference,
  type BuildGoalPreference,
} from "./build-goal-preferences";
import type { ItemGoal } from "./types";

const importedGoal: ItemGoal = {
  id: "goal-unique",
  kind: "equip",
  priority: 4,
  match: { itemNames: ["The Example Unique"] },
  why: "Equipped in the target PoB.",
};

const playerGoal: ItemGoal = {
  id: "user-pin-example-base",
  kind: "equip",
  priority: 4,
  match: { baseTypes: ["Example Base"] },
  why: "Pinned from the loot-priority review as a personal SSF goal.",
};

const targetBuild = {
  ...SAMPLE_BUILD_MANIFEST,
  id: "target-build",
  role: "NEXT" as const,
  itemGoals: [importedGoal],
};

describe("per-build route goal preferences", () => {
  it("keeps imported defaults and adds distinct player-pinned goals", () => {
    const reviewed = reviewBuildGoals(targetBuild, [playerGoal], []);

    expect(reviewed.map(({ label, source, priority, included }) => ({ label, source, priority, included }))).toEqual([
      { label: "The Example Unique", source: "build", priority: 4, included: true },
      { label: "Example Base", source: "player", priority: 4, included: true },
    ]);
  });

  it("does not duplicate the same exact target when it was also pinned personally", () => {
    const sameTarget = { ...playerGoal, id: "user-pin-unique", match: importedGoal.match };

    expect(reviewBuildGoals(targetBuild, [sameTarget], [])).toHaveLength(1);
  });

  it("applies only this build's priority and inclusion choices to its route projection", () => {
    const preferences: BuildGoalPreference[] = [
      { buildId: "target-build", goalId: "goal-unique", priority: 2 },
      { buildId: "another-build", goalId: "user-pin-example-base", includeInRoute: false },
    ];
    const reviewed = reviewBuildGoals(targetBuild, [playerGoal], preferences);
    const projected = buildWithGoalPreferences(targetBuild, reviewed);

    expect(reviewed.find(({ goal }) => goal.id === "goal-unique")?.priority).toBe(2);
    expect(reviewed.find(({ goal }) => goal.id === "user-pin-example-base")?.included).toBe(true);
    expect(projected.itemGoals.map(({ id, priority }) => ({ id, priority }))).toEqual([
      { id: "goal-unique", priority: 2 },
      { id: "user-pin-example-base", priority: 4 },
    ]);
    expect(targetBuild.itemGoals[0]?.priority).toBe(4);
  });

  it("persists reversible changes and removes an empty preference on reset", () => {
    const excluded = updateBuildGoalPreference([], "target-build", "goal-unique", {
      includeInRoute: false,
      priority: 1,
    });
    const restoredPriority = updateBuildGoalPreference(excluded, "target-build", "goal-unique", {
      includeInRoute: true,
    });
    const reset = updateBuildGoalPreference(restoredPriority, "target-build", "goal-unique", {
      priority: null,
    });

    expect(excluded).toEqual([{ buildId: "target-build", goalId: "goal-unique", includeInRoute: false, priority: 1 }]);
    expect(restoredPriority).toEqual([{ buildId: "target-build", goalId: "goal-unique", priority: 1 }]);
    expect(reset).toEqual([]);
  });
});
