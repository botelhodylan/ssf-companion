import {
  type Poe1ProgressionCoverageClaim,
  type Poe1RouteCoverageDomain,
  type Poe1RouteCoverageScope,
} from "./poe1-route-pack";
import type { ProgressionStage } from "./types";

const COVERAGE_STAGES: readonly ProgressionStage[] = ["campaign", "early_mapping", "atlas", "endgame"];

export interface Poe1RouteCoverageDisplayRow {
  readonly id: string;
  readonly scope: Poe1RouteCoverageScope;
  readonly support?: Poe1ProgressionCoverageClaim["support"];
  readonly summary?: string;
  readonly covered: boolean;
}

type LevelCoverageClaim = Poe1ProgressionCoverageClaim & {
  readonly scope: { readonly fromLevel: number; readonly toLevel: number };
};

/** Expand explicit coverage claims with every gap in the level or stage domain they describe. */
export function routeCoverageRowsForDomain(
  claims: readonly Poe1ProgressionCoverageClaim[],
  domain: Poe1RouteCoverageDomain,
): readonly Poe1RouteCoverageDisplayRow[] {
  const domainClaims = claims.filter((claim) => claim.domain === domain);
  const rows: Poe1RouteCoverageDisplayRow[] = domainClaims.map((claim) => ({
    id: claim.id,
    scope: claim.scope,
    support: claim.support,
    summary: claim.summary,
    covered: true,
  }));

  const levelClaims = domainClaims
    .filter((claim): claim is LevelCoverageClaim => typeof claim.scope.fromLevel === "number")
    .slice()
    .sort((left, right) => left.scope.fromLevel - right.scope.fromLevel);
  const stageClaims = domainClaims.filter((claim) => Array.isArray(claim.scope.stages));

  if (levelClaims.length > 0) {
    let nextLevel = 1;
    for (const claim of levelClaims) {
      if (claim.scope.fromLevel > nextLevel) {
        rows.push({
          id: `${domain}-uncovered-levels-${nextLevel}-${claim.scope.fromLevel - 1}`,
          scope: { fromLevel: nextLevel, toLevel: claim.scope.fromLevel - 1 },
          covered: false,
        });
      }
      nextLevel = claim.scope.toLevel + 1;
    }
    if (nextLevel <= 100) {
      rows.push({
        id: `${domain}-uncovered-levels-${nextLevel}-100`,
        scope: { fromLevel: nextLevel, toLevel: 100 },
        covered: false,
      });
    }
  } else if (domain !== "defense" && domain !== "farming" && domain !== "atlas") {
    rows.push({
      id: `${domain}-uncovered-levels-1-100`,
      scope: { fromLevel: 1, toLevel: 100 },
      covered: false,
    });
  }

  if (stageClaims.length > 0 || domain === "farming" || domain === "atlas") {
    const coveredStages = new Set(stageClaims.flatMap((claim) => claim.scope.stages ?? []));
    const missingStages = COVERAGE_STAGES.filter((stage) => !coveredStages.has(stage));
    if (missingStages.length > 0) {
      rows.push({
        id: `${domain}-uncovered-stages-${missingStages.join("-")}`,
        scope: { stages: missingStages },
        covered: false,
      });
    }
  }

  return rows;
}
