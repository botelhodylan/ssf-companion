import { describe, expect, it } from "vitest";
import type { Poe1ReadinessCheck } from "./poe1-route-pack";
import { relatedRouteStepsForCheck } from "./readiness-profile";

const routeSteps = [
  {
    id: "farm-step",
    title: "Farm the target base",
    routeKnowledgeRef: { type: "acquisition_route", id: "base-farm" },
    kind: "farming_atlas",
    status: "ready",
    goalId: "goal-base",
  },
  {
    id: "checkpoint-step",
    title: "Review the red-map checkpoint",
    routeKnowledgeRef: { type: "progression_checkpoint", progressionPlanId: "build-route", id: "red-maps" },
    kind: "progression_checkpoint",
    status: "ready",
  },
  {
    id: "activity-action-step",
    title: "Review the cited activity action",
    routeKnowledgeRef: { type: "readiness_action", progressionPlanId: "build-route", id: "life-regen-boots" },
    kind: "readiness_action",
    status: "ready",
  },
  {
    id: "unrelated-step",
    title: "Review another build route",
    routeKnowledgeRef: { type: "progression_checkpoint", progressionPlanId: "other-route", id: "red-maps" },
    kind: "progression_checkpoint",
    status: "ready",
  },
] as const;

describe("readiness route links", () => {
  it("resolves only exact declared route references in the check's order", () => {
    const check: Pick<Poe1ReadinessCheck, "routeReferences"> = {
      routeReferences: [
        { type: "progression_checkpoint", progressionPlanId: "build-route", id: "red-maps" },
        { type: "readiness_action", progressionPlanId: "build-route", id: "life-regen-boots" },
        { type: "acquisition_route", id: "base-farm" },
        { type: "craft_plan", id: "not-materialized" },
      ],
    };

    expect(relatedRouteStepsForCheck(check, routeSteps)).toEqual([routeSteps[1], routeSteps[2], routeSteps[0]]);
  });

  it("matches direct readiness actions only within their exact progression plan", () => {
    const check: Pick<Poe1ReadinessCheck, "routeReferences"> = {
      routeReferences: [{ type: "readiness_action", progressionPlanId: "other-route", id: "life-regen-boots" }],
    };

    expect(relatedRouteStepsForCheck(check, routeSteps)).toEqual([]);
  });

  it("keeps an unlinked gap distinct from its route links", () => {
    expect(relatedRouteStepsForCheck({}, routeSteps)).toEqual([]);
  });

  it("does not resurface an acquisition route when its gear goal is already covered", () => {
    const coveredRoute = [
      ...routeSteps,
      { id: "covered-gap", title: "Target already present", kind: "gear_gap", status: "already_aligned", goalId: "goal-base" },
    ] as const;

    expect(relatedRouteStepsForCheck({ routeReferences: [{ type: "acquisition_route", id: "base-farm" }] }, coveredRoute)).toEqual([]);
  });
});
