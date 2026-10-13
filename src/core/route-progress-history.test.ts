import { describe, expect, it } from "vitest";
import { POE1_ROUTE_RULES_VERSION, type ProgressionRouteStep } from "./progression-route";
import {
  latestRouteProgressEvent,
  MAX_ROUTE_PROGRESS_EVENTS,
  recordRouteProgressAction,
  type LocalRouteProgressEvent,
  type RouteProgressEventSnapshot,
  type RouteProgressScope,
} from "./route-progress-history";

const scope: RouteProgressScope = { leagueId: "league-1", characterId: "character-1", buildId: "build-1" };
const step: ProgressionRouteStep = {
  id: "gear-gap:build-1:ring",
  order: 1,
  kind: "gear_gap",
  status: "needs_personal_data",
  title: "Find a Prismatic Ring",
  action: "Check the selected league stash for a Prismatic Ring.",
  confidence: "medium",
  dataVersion: {
    routeRules: POE1_ROUTE_RULES_VERSION,
    buildManifestSchema: 1,
    progressionSnapshot: "local-character-1-atlas",
    stashSnapshot: null,
    atlasProgressSnapshot: null,
    curatedData: "not-loaded",
  },
  evidence: [],
  requiredData: [],
  goalId: "goal-ring",
  target: "Prismatic Ring",
  targetQuantity: 1,
};

function snapshot(overrides: Partial<RouteProgressEventSnapshot> = {}): RouteProgressEventSnapshot {
  return {
    id: "event-1",
    occurredAt: "2026-10-12T20:00:00.000Z",
    scope,
    leagueName: "Synthetic SSF",
    characterName: "Example Ranger",
    buildName: "Winter Orb",
    game: "poe1",
    routeRulesVersion: POE1_ROUTE_RULES_VERSION,
    step,
    ...overrides,
  };
}

describe("local route progress history", () => {
  it("records a player completion snapshot without changing evidence status", () => {
    const result = recordRouteProgressAction([], snapshot());

    expect(result.action).toBe("completed");
    expect(result.event).toMatchObject({
      action: "completed",
      leagueName: "Synthetic SSF",
      characterName: "Example Ranger",
      buildName: "Winter Orb",
      stepId: step.id,
      stepTitle: step.title,
      stepAction: step.action,
      goalId: "goal-ring",
      target: "Prismatic Ring",
      stepStatusAtAction: "needs_personal_data",
      dataVersion: step.dataVersion,
    });
    expect(latestRouteProgressEvent(result.events, scope, step.id)?.action).toBe("completed");
  });

  it("reopens a step as a new event and preserves its completion snapshot", () => {
    const completed = recordRouteProgressAction([], snapshot());
    const reopened = recordRouteProgressAction(completed.events, snapshot({ id: "event-2", occurredAt: "2026-10-12T21:00:00.000Z" }));

    expect(reopened.action).toBe("reopened");
    expect(reopened.events).toHaveLength(2);
    expect(reopened.events.map((event) => event.action)).toEqual(["reopened", "completed"]);
    expect(latestRouteProgressEvent(reopened.events, scope, step.id)?.action).toBe("reopened");
  });

  it("keeps progress isolated by league, character, build, and step", () => {
    const completed = recordRouteProgressAction([], snapshot());
    const otherCharacter = { ...scope, characterId: "character-2" };
    const otherStep = "other-step";

    expect(latestRouteProgressEvent(completed.events, otherCharacter, step.id)).toBeUndefined();
    expect(latestRouteProgressEvent(completed.events, scope, otherStep)).toBeUndefined();
    expect(latestRouteProgressEvent(completed.events, { ...scope, leagueId: "league-2" }, step.id)).toBeUndefined();
  });

  it("caps retained local history while keeping the newest event", () => {
    const priorEvents = Array.from({ length: MAX_ROUTE_PROGRESS_EVENTS }, (_, index) => ({
      ...recordRouteProgressAction([], snapshot({ id: `old-${index}` })).event,
      id: `old-${index}`,
      action: "reopened" as const,
    })) satisfies LocalRouteProgressEvent[];
    const result = recordRouteProgressAction(priorEvents, snapshot());

    expect(result.events).toHaveLength(MAX_ROUTE_PROGRESS_EVENTS);
    expect(result.events[0].id).toBe("event-1");
  });
});
