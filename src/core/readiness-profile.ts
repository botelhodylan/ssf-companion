import type { BuildManifest, BuildSkillGroup, BuildGemFact } from "./types";
import type { Poe1ReadinessCheck, Poe1ReadinessProfile, Poe1RouteKnowledgeReference } from "./poe1-route-pack";
import { formatPobMetric, POB_METRIC_DEFINITIONS } from "./pob-calculation";
import type { ProgressionRouteStep } from "./progression-route";

export type ReadinessCheckStatus = "matches" | "below" | "not_assessed" | "player_check";

export type ReadinessCheckAssessment = Poe1ReadinessCheck & {
  readonly status: ReadinessCheckStatus;
  readonly observedText?: string;
};

export type ReadinessProfileAssessment = Omit<Poe1ReadinessProfile, "checks"> & {
  readonly comparedWith: "active_build_snapshot" | "no_active_build";
  readonly checks: readonly ReadinessCheckAssessment[];
};

type ReadinessLinkedRouteStep = Pick<ProgressionRouteStep, "id" | "title" | "routeKnowledgeRef" | "kind" | "status" | "goalId">;

function sameRouteReference(left: Poe1RouteKnowledgeReference, right: Poe1RouteKnowledgeReference): boolean {
  if (left.type !== right.type || left.id !== right.id) return false;
  if (left.type === "acquisition_route" || left.type === "craft_plan") return true;
  return (right.type === "progression_checkpoint" || right.type === "atlas_strategy")
    && left.progressionPlanId === right.progressionPlanId;
}

/** Resolve only the exact knowledge-pack actions declared by a readiness check. */
export function relatedRouteStepsForCheck(
  check: Pick<Poe1ReadinessCheck, "routeReferences">,
  routeSteps: readonly ReadinessLinkedRouteStep[],
): readonly ReadinessLinkedRouteStep[] {
  const coveredGearGoalIds = new Set(routeSteps.flatMap((step) =>
    step.kind === "gear_gap" && (step.status === "complete" || step.status === "already_aligned") && step.goalId
      ? [step.goalId]
      : [],
  ));
  return (check.routeReferences ?? []).flatMap((reference) => {
    const step = routeSteps.find((candidate) =>
      candidate.routeKnowledgeRef !== undefined && sameRouteReference(reference, candidate.routeKnowledgeRef),
    );
    if (!step || step.status === "complete" || step.status === "already_aligned") return [];
    if (reference.type === "acquisition_route" && step.goalId && coveredGearGoalIds.has(step.goalId)) return [];
    return [step];
  });
}

function activeMainSkillGroup(build: BuildManifest): BuildSkillGroup | undefined {
  return build.skills?.groups.find((group) => group.isMainSkillGroup)
    ?? build.skillSets?.find((set) => set.isActive)?.groups.find((group) => group.isMainSkillGroup);
}

function mainSkillSupports(group: BuildSkillGroup): readonly BuildGemFact[] {
  return group.gems.filter((gem) => gem.role === "support");
}

function assessCheck(check: Poe1ReadinessCheck, build: BuildManifest | undefined): ReadinessCheckAssessment {
  if (check.type === "player_check") {
    return { ...check, status: "player_check" };
  }
  if (!build) return { ...check, status: "not_assessed" };

  if (check.type === "character_level_at_least") {
    if (build.level === undefined) return { ...check, status: "not_assessed" };
    return {
      ...check,
      status: build.level >= check.minimum ? "matches" : "below",
      observedText: `ACTIVE build level ${build.level} · guide checkpoint ${check.minimum}`,
    };
  }

  if (check.type === "pob_metric_at_least") {
    const snapshot = build.calculationSnapshot;
    if (!snapshot) {
      return {
        ...check,
        status: "not_assessed",
        observedText: "No saved ACTIVE PoB calculation snapshot is available; this metric was not assessed.",
      };
    }
    const definition = POB_METRIC_DEFINITIONS.find((candidate) => candidate.key === check.metric);
    const value = snapshot.metrics[check.metric];
    if (!definition || typeof value !== "number" || !Number.isFinite(value)) {
      return {
        ...check,
        status: "not_assessed",
        observedText: `Saved ACTIVE PoB v${snapshot.engineVersion} snapshot does not report this metric; it was not assessed.`,
      };
    }
    return {
      ...check,
      status: value >= check.minimum ? "matches" : "below",
      observedText: `Saved ACTIVE PoB v${snapshot.engineVersion}: ${definition.label} ${formatPobMetric(value, definition)} · guide threshold ${formatPobMetric(check.minimum, definition)}`,
    };
  }

  if (check.type === "pob_damage_entry_at_least") {
    const snapshot = build.calculationSnapshot;
    if (!snapshot) {
      return {
        ...check,
        status: "not_assessed",
        observedText: "No saved ACTIVE PoB calculation snapshot is available; this damage entry was not assessed.",
      };
    }
    if (snapshot.schemaVersion !== 2) {
      return {
        ...check,
        status: "not_assessed",
        observedText: `Saved ACTIVE PoB v${snapshot.engineVersion} snapshot predates damage-entry detail; this check was not assessed.`,
      };
    }

    const matches = snapshot.damageBreakdown.entries.filter((entry) =>
      entry.name === check.entryName && (check.skillPart === undefined || entry.skillPart === check.skillPart),
    );
    if (matches.length > 1) {
      return {
        ...check,
        status: "not_assessed",
        observedText: `Saved ACTIVE PoB v${snapshot.engineVersion} reports multiple “${check.entryName}” entries${check.skillPart ? ` for ${check.skillPart}` : ""}; this check needs a unique entry.`,
      };
    }
    const entry = matches[0];
    if (!entry) {
      const omissionNote = snapshot.damageBreakdown.truncated
        ? " The saved list is truncated, so the entry may have been omitted."
        : "";
      return {
        ...check,
        status: "not_assessed",
        observedText: `Saved ACTIVE PoB v${snapshot.engineVersion} does not report the exact damage entry “${check.entryName}”; this check was not assessed.${omissionNote}`,
      };
    }

    const value = check.basis === "count_adjusted" ? entry.dps * entry.count : entry.dps;
    const formatDps = (amount: number) => `${new Intl.NumberFormat("en", { maximumFractionDigits: 1 }).format(amount)} DPS`;
    const valueText = check.basis === "count_adjusted"
      ? formatDps(entry.dps) + " × PoB count " + new Intl.NumberFormat("en", { maximumFractionDigits: 2 }).format(entry.count) + " = " + formatDps(value)
      : formatDps(value);
    const partText = entry.skillPart ? ` · ${entry.skillPart}` : "";
    return {
      ...check,
      status: value >= check.minimum ? "matches" : "below",
      observedText: `Saved ACTIVE PoB v${snapshot.engineVersion}: “${entry.name}”${partText} · ${check.basis === "count_adjusted" ? "count-adjusted" : "per-instance"} ${valueText} · guide threshold ${formatDps(check.minimum)}`,
    };
  }

  const group = activeMainSkillGroup(build);
  if (!group) return { ...check, status: "not_assessed" };

  if (check.type === "main_skill_support_count_at_least") {
    const supportFacts = mainSkillSupports(group);
    const supportCount = group.gems.length ? supportFacts.length : group.supportGemNames.length;
    const unknownGemRoles = group.gems.some((gem) => gem.role === "unknown");
    if (unknownGemRoles && supportCount < check.minimum) {
      return {
        ...check,
        status: "not_assessed",
        observedText: `ACTIVE build: ${supportCount} support gems identified · other gem roles are unknown`,
      };
    }
    return {
      ...check,
      status: supportCount >= check.minimum ? "matches" : "below",
      observedText: `ACTIVE build: ${supportCount} main-skill supports · guide lists ${check.minimum}`,
    };
  }

  const supports = mainSkillSupports(group);
  const unknownGemRoles = group.gems.some((gem) => gem.role === "unknown");
  if (!supports.length) {
    const hasKnownSupportNames = group.supportGemNames.length > 0 || unknownGemRoles;
    return {
      ...check,
      status: hasKnownSupportNames ? "not_assessed" : "below",
      observedText: hasKnownSupportNames
        ? "Support names are present, but their quality was not imported."
        : "No main-skill support gems are listed in the ACTIVE build.",
    };
  }
  const supportsWithQuality = supports.filter((gem) => gem.quality !== undefined);
  const meetingCount = supportsWithQuality.filter((gem) => (gem.quality ?? 0) >= check.minimum).length;
  const hasKnownGap = supportsWithQuality.some((gem) => (gem.quality ?? 0) < check.minimum);
  const allQualitiesKnown = supportsWithQuality.length === supports.length;
  const status: ReadinessCheckStatus = hasKnownGap
    ? "below"
    : allQualitiesKnown && !unknownGemRoles
      ? "matches"
      : "not_assessed";
  const observedText = allQualitiesKnown && !unknownGemRoles
    ? `ACTIVE build: ${meetingCount}/${supports.length} main-skill supports at ${check.minimum}% quality or higher`
    : `ACTIVE build: ${meetingCount}/${supports.length} identified supports meet ${check.minimum}% quality · gem quality or role data is incomplete`;
  return { ...check, status, observedText };
}

/** Compare source-authored activity claims with fields in an explicitly ACTIVE build snapshot. */
export function evaluateReadinessProfiles(
  profiles: readonly Poe1ReadinessProfile[] | undefined,
  activeBuild?: BuildManifest,
): readonly ReadinessProfileAssessment[] {
  const comparableBuild = activeBuild?.role === "ACTIVE" ? activeBuild : undefined;
  return (profiles ?? []).map((profile) => ({
    ...profile,
    comparedWith: comparableBuild ? "active_build_snapshot" : "no_active_build",
    checks: profile.checks.map((check) => assessCheck(check, comparableBuild)),
  }));
}
