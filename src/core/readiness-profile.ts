import type { BuildManifest, BuildRole, BuildSkillGroup, BuildGemFact } from "./types";
import type { Poe1ReadinessCheck, Poe1ReadinessProfile, Poe1RouteKnowledgeReference } from "./poe1-route-pack";
import { formatPobMetric, POB_METRIC_DEFINITIONS } from "./pob-calculation";
import type { ProgressionRouteStep } from "./progression-route";

export type ReadinessCheckStatus = "matches" | "below" | "not_assessed" | "player_check";

export type ReadinessCheckAssessment = Poe1ReadinessCheck & {
  readonly status: ReadinessCheckStatus;
  readonly observedText?: string;
  readonly targetComparison?: {
    readonly role: Exclude<BuildRole, "ACTIVE">;
    readonly buildName: string;
    readonly status: Exclude<ReadinessCheckStatus, "player_check">;
    readonly observedText?: string;
  };
};

export type ReadinessProfileAssessment = Omit<Poe1ReadinessProfile, "checks"> & {
  readonly comparedWith: "active_build_snapshot" | "no_active_build";
  readonly targetBuild?: {
    readonly role: Exclude<BuildRole, "ACTIVE">;
    readonly name: string;
  };
  readonly checks: readonly ReadinessCheckAssessment[];
};

type NonActiveBuild = BuildManifest & { readonly role: Exclude<BuildRole, "ACTIVE"> };
type ReadinessLinkedRouteStep = Pick<ProgressionRouteStep, "id" | "title" | "routeKnowledgeRef" | "kind" | "status" | "goalId">;

function isNonActiveBuild(build: BuildManifest | undefined): build is NonActiveBuild {
  return build !== undefined && build.role !== "ACTIVE";
}

function sameRouteReference(left: Poe1RouteKnowledgeReference, right: Poe1RouteKnowledgeReference): boolean {
  if (left.type !== right.type || left.id !== right.id) return false;
  if (left.type === "acquisition_route" || left.type === "craft_plan") return true;
  return (right.type === "progression_checkpoint" || right.type === "atlas_strategy" || right.type === "readiness_action")
    && left.progressionPlanId === right.progressionPlanId;
}

/** Resolve only the exact knowledge-pack actions declared by a readiness check. */
export function relatedRouteStepsForCheck<T extends ReadinessLinkedRouteStep>(
  check: Pick<Poe1ReadinessCheck, "routeReferences">,
  routeSteps: readonly T[],
): readonly T[] {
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

function activeSkillGroups(build: BuildManifest): readonly BuildSkillGroup[] {
  return build.skills?.groups.length
    ? build.skills.groups
    : build.skillSets?.find((set) => set.isActive)?.groups ?? [];
}

function normalizeGemName(value: string): string {
  return value.normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase("en-US");
}

function normalizePobModifierText(value: string): string {
  return value.normalize("NFKC").replace(/\u00a0/g, " ").replace(/−/g, "-").replace(/[\t ]+/g, " ").trim().toLocaleLowerCase("en-US");
}

function mainSkillSupports(group: BuildSkillGroup): readonly BuildGemFact[] {
  return group.gems.filter((gem) => gem.role === "support");
}

function buildSubject(build: BuildManifest): string {
  return build.role === "ACTIVE" ? "ACTIVE build" : `${build.role} target build`;
}

function savedPobSubject(build: BuildManifest): string {
  return build.role === "ACTIVE" ? "ACTIVE PoB" : `${build.role} target PoB`;
}

function assessCheck(check: Poe1ReadinessCheck, build: BuildManifest | undefined): ReadinessCheckAssessment {
  if (check.type === "player_check") {
    return { ...check, status: "player_check" };
  }
  if (!build) {
    return check.type === "pob_metric_in_range" && check.missingDataBehavior === "player_check"
      ? {
          ...check,
          status: "player_check",
          observedText: "No saved ACTIVE PoB calculation snapshot is available; confirm this source-specific target in Path of Building or in game.",
        }
      : { ...check, status: "not_assessed" };
  }
  const subject = buildSubject(build);
  const savedPob = savedPobSubject(build);

  if (check.type === "pob_equipment_modifier_present") {
    const slotItems = (build.equippedItems ?? []).filter((item) => normalizeGemName(item.slotName) === normalizeGemName(check.slotName));
    if (slotItems.length !== 1) {
      const reason = slotItems.length > 1
        ? `multiple items are recorded in the ${check.slotName} slot`
        : `no item text is recorded for the ${check.slotName} slot`;
      return {
        ...check,
        status: "not_assessed",
        observedText: `Saved ${savedPob}: ${reason}; the modifier check was not assessed.`,
      };
    }
    const item = slotItems[0]!;
    if (item.detailTextComplete !== true || item.modifierLines === undefined) {
      return {
        ...check,
        status: "not_assessed",
        observedText: `Saved ${savedPob} ${check.slotName.toLocaleLowerCase("en-US")} item text is incomplete; the modifier check was not assessed.`,
      };
    }
    const found = item.modifierLines.some((line) => normalizePobModifierText(line) === normalizePobModifierText(check.modifierText));
    return {
      ...check,
      status: found ? "matches" : "below",
      observedText: `Saved ${savedPob} item: ${found ? "lists" : "does not list"} “${check.modifierText}”.`,
    };
  }

  if (check.type === "character_level_at_least") {
    if (build.level === undefined) return { ...check, status: "not_assessed" };
    return {
      ...check,
      status: build.level >= check.minimum ? "matches" : "below",
      observedText: `${subject} level ${build.level} · guide checkpoint ${check.minimum}`,
    };
  }

  if (check.type === "pob_metric_at_least") {
    const snapshot = build.calculationSnapshot;
    if (!snapshot) {
      return {
        ...check,
        status: "not_assessed",
        observedText: `No saved ${savedPob} calculation snapshot is available; this metric was not assessed.`,
      };
    }
    const definition = POB_METRIC_DEFINITIONS.find((candidate) => candidate.key === check.metric);
    const value = snapshot.metrics[check.metric];
    if (!definition || typeof value !== "number" || !Number.isFinite(value)) {
      return {
        ...check,
        status: "not_assessed",
        observedText: `Saved ${savedPob} v${snapshot.engineVersion} snapshot does not report this metric; it was not assessed.`,
      };
    }
    return {
      ...check,
      status: value >= check.minimum ? "matches" : "below",
      observedText: `Saved ${savedPob} v${snapshot.engineVersion}: ${definition.label} ${formatPobMetric(value, definition)} · guide threshold ${formatPobMetric(check.minimum, definition)}`,
    };
  }

  if (check.type === "pob_metric_in_range") {
    const snapshot = build.calculationSnapshot;
    const missingStatus = check.missingDataBehavior === "player_check" ? "player_check" : "not_assessed";
    if (!snapshot) {
      return {
        ...check,
        status: missingStatus,
        observedText: check.missingDataBehavior === "player_check"
          ? `No saved ${savedPob} calculation snapshot is available; confirm this source-specific target in Path of Building or in game.`
          : `No saved ${savedPob} calculation snapshot is available; this range was not assessed.`,
      };
    }
    const definition = POB_METRIC_DEFINITIONS.find((candidate) => candidate.key === check.metric);
    const value = snapshot.metrics[check.metric];
    if (!definition || typeof value !== "number" || !Number.isFinite(value)) {
      return {
        ...check,
        status: missingStatus,
        observedText: check.missingDataBehavior === "player_check"
          ? `Saved ${savedPob} v${snapshot.engineVersion} snapshot does not report this metric; confirm the source-specific target in Path of Building or in game.`
          : `Saved ${savedPob} v${snapshot.engineVersion} snapshot does not report this metric; the range was not assessed.`,
      };
    }
    const matches = value >= check.minimum && value <= check.maximum;
    return {
      ...check,
      status: matches ? "matches" : "below",
      observedText: `Saved ${savedPob} v${snapshot.engineVersion}: ${definition.label} ${formatPobMetric(value, definition)} · guide range ${formatPobMetric(check.minimum, definition)}–${formatPobMetric(check.maximum, definition)}`,
    };
  }

  if (check.type === "pob_metric_at_capacity") {
    const snapshot = build.calculationSnapshot;
    if (!snapshot) {
      return {
        ...check,
        status: "not_assessed",
        observedText: `No saved ${savedPob} calculation snapshot is available; this block-cap comparison was not assessed.`,
      };
    }
    const definition = POB_METRIC_DEFINITIONS.find((candidate) => candidate.key === check.metric);
    const maximumDefinition = POB_METRIC_DEFINITIONS.find((candidate) => candidate.key === check.maximumMetric);
    const value = snapshot.metrics[check.metric];
    const maximum = snapshot.metrics[check.maximumMetric];
    if (!definition || !maximumDefinition
      || typeof value !== "number" || !Number.isFinite(value)
      || typeof maximum !== "number" || !Number.isFinite(maximum)) {
      return {
        ...check,
        status: "not_assessed",
        observedText: `Saved ${savedPob} v${snapshot.engineVersion} snapshot does not report both block chance and its maximum; this comparison was not assessed.`,
      };
    }
    const label = check.metric === "blockChance" ? "Attack block chance" : "Spell block chance";
    const relation = `${formatPobMetric(value, definition)} / ${formatPobMetric(maximum, maximumDefinition)} maximum`;
    if (maximum <= 0) {
      return {
        ...check,
        status: "below",
        observedText: `Saved ${savedPob} v${snapshot.engineVersion}: ${label} ${relation} · no positive block maximum is reported for this guide reference.`,
      };
    }
    return {
      ...check,
      status: value >= maximum ? "matches" : "below",
      observedText: `Saved ${savedPob} v${snapshot.engineVersion}: ${label} ${relation} · guide reference asks for the reported maximum`,
    };
  }

  if (check.type === "gem_level_at_least" || check.type === "gem_quality_at_least") {
    const gemName = normalizeGemName(check.gemName);
    const matches = activeSkillGroups(build)
      .filter((group) => group.enabled !== false)
      .flatMap((group) => group.gems)
      .filter((gem) => gem.enabled !== false && gem.name && normalizeGemName(gem.name) === gemName);
    const field = check.type === "gem_level_at_least" ? "level" : "quality";
    const fieldLabel = check.type === "gem_level_at_least" ? "level" : "quality";
    if (matches.length !== 1) {
      const reason = matches.length > 1
        ? `multiple active skill groups contain “${check.gemName}”`
        : `the selected active skill groups do not list “${check.gemName}”`;
      return {
        ...check,
        status: "not_assessed",
        observedText: `${subject}: ${reason}; its ${fieldLabel} was not assessed.`,
      };
    }
    const value = matches[0]![field];
    if (value === undefined) {
      return {
        ...check,
        status: "not_assessed",
        observedText: `${subject}: “${check.gemName}” is listed, but its ${fieldLabel} was not imported.`,
      };
    }
    return {
      ...check,
      status: value >= check.minimum ? "matches" : "below",
      observedText: `${subject}: “${check.gemName}” ${fieldLabel} ${value} · guide lists ${check.minimum}`,
    };
  }

  if (check.type === "pob_damage_entry_at_least") {
    const snapshot = build.calculationSnapshot;
    if (!snapshot) {
      return {
        ...check,
        status: "not_assessed",
        observedText: `No saved ${savedPob} calculation snapshot is available; this damage entry was not assessed.`,
      };
    }
    if (snapshot.schemaVersion !== 2) {
      return {
        ...check,
        status: "not_assessed",
        observedText: `Saved ${savedPob} v${snapshot.engineVersion} snapshot predates damage-entry detail; this check was not assessed.`,
      };
    }

    const matches = snapshot.damageBreakdown.entries.filter((entry) =>
      entry.name === check.entryName && (check.skillPart === undefined || entry.skillPart === check.skillPart),
    );
    if (matches.length > 1) {
      return {
        ...check,
        status: "not_assessed",
        observedText: `Saved ${savedPob} v${snapshot.engineVersion} reports multiple “${check.entryName}” entries${check.skillPart ? ` for ${check.skillPart}` : ""}; this check needs a unique entry.`,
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
        observedText: `Saved ${savedPob} v${snapshot.engineVersion} does not report the exact damage entry “${check.entryName}”; this check was not assessed.${omissionNote}`,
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
      observedText: `Saved ${savedPob} v${snapshot.engineVersion}: “${entry.name}”${partText} · ${check.basis === "count_adjusted" ? "count-adjusted" : "per-instance"} ${valueText} · guide threshold ${formatDps(check.minimum)}`,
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
        observedText: `${subject}: ${supportCount} support gems identified · other gem roles are unknown`,
      };
    }
    return {
      ...check,
      status: supportCount >= check.minimum ? "matches" : "below",
      observedText: `${subject}: ${supportCount} main-skill supports · guide lists ${check.minimum}`,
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
        : `No main-skill support gems are listed in the ${subject}.`,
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
    ? `${subject}: ${meetingCount}/${supports.length} main-skill supports at ${check.minimum}% quality or higher`
    : `${subject}: ${meetingCount}/${supports.length} identified supports meet ${check.minimum}% quality · gem quality or role data is incomplete`;
  return { ...check, status, observedText };
}

/** Compare source-authored activity claims with fields in an explicitly ACTIVE build snapshot. */
export function evaluateReadinessProfiles(
  profiles: readonly Poe1ReadinessProfile[] | undefined,
  activeBuild?: BuildManifest,
  targetBuild?: BuildManifest,
): readonly ReadinessProfileAssessment[] {
  const comparableBuild = activeBuild?.role === "ACTIVE" ? activeBuild : undefined;
  const comparableTarget: NonActiveBuild | undefined =
    isNonActiveBuild(targetBuild) && targetBuild.id !== comparableBuild?.id
      ? targetBuild
      : undefined;
  return (profiles ?? []).map((profile) => ({
    ...profile,
    comparedWith: comparableBuild ? "active_build_snapshot" : "no_active_build",
    ...(comparableTarget && profile.checks.some((check) => check.type !== "player_check")
      ? { targetBuild: { role: comparableTarget.role, name: comparableTarget.name } }
      : {}),
    checks: profile.checks.map((check) => {
      const activeAssessment = assessCheck(check, comparableBuild);
      if (!comparableTarget || check.type === "player_check") return activeAssessment;
      const targetAssessment = assessCheck(check, comparableTarget);
      if (targetAssessment.status === "player_check") return activeAssessment;
      return {
        ...activeAssessment,
        targetComparison: {
          role: comparableTarget.role,
          buildName: comparableTarget.name,
          status: targetAssessment.status,
          ...(targetAssessment.observedText ? { observedText: targetAssessment.observedText } : {}),
        },
      };
    }),
  }));
}
