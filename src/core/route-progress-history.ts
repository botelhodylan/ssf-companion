import type { ProgressionRouteDataVersion, ProgressionRouteStep } from "./progression-route";

export const MAX_ROUTE_PROGRESS_EVENTS = 1000;

export type RouteProgressAction = "completed" | "reopened";

export interface RouteProgressScope {
  readonly leagueId: string;
  readonly characterId: string | null;
  readonly buildId: string;
}

export interface LocalRouteProgressEvent extends RouteProgressScope {
  readonly id: string;
  readonly action: RouteProgressAction;
  readonly occurredAt: string;
  readonly leagueName: string;
  readonly characterName?: string;
  readonly buildName: string;
  readonly stepId: string;
  readonly stepTitle: string;
  readonly stepAction: string;
  readonly stepKind: ProgressionRouteStep["kind"];
  readonly stepStatusAtAction: ProgressionRouteStep["status"];
  readonly goalId?: string;
  readonly target?: string;
  readonly targetQuantity?: number;
  readonly ownedQuantity?: number;
  readonly game: "poe1";
  readonly routeRulesVersion: string;
  readonly dataVersion: ProgressionRouteDataVersion;
}

export interface RouteProgressEventSnapshot {
  readonly id: string;
  readonly occurredAt: string;
  readonly scope: RouteProgressScope;
  readonly leagueName: string;
  readonly characterName?: string;
  readonly buildName: string;
  readonly game: "poe1";
  readonly routeRulesVersion: string;
  readonly step: ProgressionRouteStep;
}

export function routeProgressScopeMatches(
  event: RouteProgressScope,
  scope: RouteProgressScope,
): boolean {
  return event.leagueId === scope.leagueId
    && event.characterId === scope.characterId
    && event.buildId === scope.buildId;
}

export function latestRouteProgressEvent(
  events: readonly LocalRouteProgressEvent[],
  scope: RouteProgressScope,
  stepId: string,
): LocalRouteProgressEvent | undefined {
  return events.find((event) => routeProgressScopeMatches(event, scope) && event.stepId === stepId);
}

/** Record an explicit player check-in while preserving the route's evidence-based status. */
export function recordRouteProgressAction(
  events: readonly LocalRouteProgressEvent[],
  snapshot: RouteProgressEventSnapshot,
): { readonly action: RouteProgressAction; readonly event: LocalRouteProgressEvent; readonly events: LocalRouteProgressEvent[] } {
  const previous = latestRouteProgressEvent(events, snapshot.scope, snapshot.step.id);
  const action: RouteProgressAction = previous?.action === "completed" ? "reopened" : "completed";
  const { step } = snapshot;
  const event: LocalRouteProgressEvent = {
    ...snapshot.scope,
    id: snapshot.id,
    action,
    occurredAt: snapshot.occurredAt,
    leagueName: snapshot.leagueName,
    ...(snapshot.characterName ? { characterName: snapshot.characterName } : {}),
    buildName: snapshot.buildName,
    stepId: step.id,
    stepTitle: step.title,
    stepAction: step.action,
    stepKind: step.kind,
    stepStatusAtAction: step.status,
    ...(step.goalId ? { goalId: step.goalId } : {}),
    ...(step.target ? { target: step.target } : {}),
    ...(step.targetQuantity !== undefined ? { targetQuantity: step.targetQuantity } : {}),
    ...(step.ownedQuantity !== undefined ? { ownedQuantity: step.ownedQuantity } : {}),
    game: snapshot.game,
    routeRulesVersion: snapshot.routeRulesVersion,
    dataVersion: { ...step.dataVersion },
  };

  return {
    action,
    event,
    events: [event, ...events].slice(0, MAX_ROUTE_PROGRESS_EVENTS),
  };
}
