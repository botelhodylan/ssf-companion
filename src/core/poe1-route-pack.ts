import { poe1Provider } from "./game-provider";
import { parseAtlasTreeShareUrl } from "./atlas-tree-import";
import { POB_CALCULATED_METRICS, POB_CAPACITY_METRIC_PAIRS, POB_METRIC_DEFINITIONS, type PobCalculatedMetric } from "./pob-calculation";
import type { BuildManifest, ItemGoal, ProgressionStage } from "./types";

export interface Poe1RoutePackSource {
  readonly id: string;
  readonly title: string;
  readonly url: string;
  readonly checkedOn?: string;
}

export interface Poe1AcquisitionRoute {
  readonly id: string;
  readonly match: {
    readonly itemNames?: readonly string[];
    readonly baseTypes?: readonly string[];
    /** Exact skill-gem names; kept separate from equipment and crafting item identity. */
    readonly gemNames?: readonly string[];
    /** Apply a conditional vendor-stock check to a target-only gem of any name. */
    readonly anyGem?: boolean;
  };
  readonly stage: ProgressionStage;
  readonly method: "campaign" | "vendor" | "gambling" | "drop" | "divination_card" | "league_mechanic" | "boss" | "atlas";
  readonly title: string;
  /** Conditions, mode limits, or eligibility facts the planner cannot verify itself. */
  readonly appliesWhen?: string;
  readonly steps: readonly string[];
  readonly atlasTreeName?: string;
  readonly atlasNodeNames?: readonly string[];
  readonly atlasShareUrl?: string;
  /** Optional detailed operating playbook for a league-mechanic route. */
  readonly mechanicPlanId?: string;
  /** Optional numeric samples from a cited farming source. These are observations, not drop guarantees. */
  readonly yieldSamples?: readonly Poe1FarmYieldSample[];
  /** A source-reported chance for one explicitly defined farm attempt. */
  readonly estimate?: Poe1RouteEstimate;
  readonly sourceIds: readonly string[];
}

export interface Poe1RouteEstimate {
  readonly method: "source_reported";
  readonly targetOutcome: string;
  readonly attemptDefinition: string;
  readonly probability: number;
  readonly assumptions: readonly string[];
  readonly sourceIds: readonly string[];
}

export interface Poe1FarmYieldSample {
  readonly id: string;
  readonly outcome: string;
  readonly aggregation: "total" | "mean";
  readonly value: number;
  readonly unit: string;
  readonly sampleSize: number;
  readonly sampleUnit: string;
  readonly league: string;
  readonly mode: "ssf" | "trade" | "unknown";
  readonly patchVersion: string;
  readonly strategy: string;
  readonly collectionMethod: string;
  readonly conditions: readonly string[];
  readonly observedOn?: string;
  readonly sourceIds: readonly string[];
}

export type Poe1CraftEstimate =
  | {
      readonly method: "calculated";
      readonly targetOutcome: string;
      readonly attemptDefinition: string;
      readonly probability: number;
      readonly engine: string;
      readonly engineVersion?: string;
      readonly assumptions: readonly string[];
      readonly sourceIds: readonly string[];
    }
  | {
      readonly method: "simulation";
      readonly targetOutcome: string;
      readonly attemptDefinition: string;
      readonly successes: number;
      readonly trials: number;
      readonly engine: string;
      readonly engineVersion?: string;
      readonly assumptions: readonly string[];
      readonly sourceIds: readonly string[];
    };

export interface Poe1CraftPlan {
  readonly id: string;
  readonly match: {
    readonly itemNames?: readonly string[];
    readonly baseTypes?: readonly string[];
  };
  readonly stage: ProgressionStage;
  readonly title: string;
  readonly baseType: string;
  readonly requiredItemLevel?: number;
  readonly prerequisites: readonly string[];
  readonly materials: readonly { readonly name: string; readonly quantity: number }[];
  readonly steps: readonly string[];
  readonly stopCondition: string;
  /** Optional probability evidence for the complete attempt definition. */
  readonly estimate?: Poe1CraftEstimate;
  readonly sourceIds: readonly string[];
}

export interface Poe1MechanicPlan {
  readonly id: string;
  /** Stable slug such as `betrayal`, `bestiary`, or `kingsmarch`. */
  readonly mechanicId: string;
  readonly name: string;
  readonly match: {
    readonly itemNames?: readonly string[];
    readonly baseTypes?: readonly string[];
  };
  readonly stage: ProgressionStage;
  readonly objective: string;
  readonly prerequisites: readonly string[];
  readonly setupSteps: readonly string[];
  readonly executionSteps: readonly string[];
  readonly decisionRules: readonly { readonly when: string; readonly do: string }[];
  readonly stopCondition: string;
  readonly atlasTreeName?: string;
  readonly atlasNodeNames?: readonly string[];
  readonly atlasShareUrl?: string;
  readonly sourceIds: readonly string[];
}

/** A build-specific sequence of source-backed level checkpoints. */
export interface Poe1ProgressionPlan {
  readonly id: string;
  readonly name: string;
  readonly match: {
    readonly className?: string;
    readonly ascendancy?: string;
    readonly mainSkillName?: string;
    /** Exact, case-sensitive PoB skillId for the selected main active gem. */
    readonly mainSkillId?: string;
    /** Every listed gem must be present in the imported active skill set. */
    readonly requiredSkillNames?: readonly string[];
    /** Every listed exact, case-sensitive PoB skillId must be present on an enabled active gem. */
    readonly requiredSkillIds?: readonly string[];
  };
  readonly checkpoints: readonly Poe1ProgressionCheckpoint[];
  /** Claims about what this pack actually covers; absent claims mean unknown/uncovered. */
  readonly coverage: readonly Poe1ProgressionCoverageClaim[];
  /** Build-specific, stage-scoped Atlas/farming strategy; distinct from a level checkpoint. */
  readonly atlasStrategies: readonly Poe1AtlasStrategyPlan[];
  /** Source-backed farm, craft, or setup actions directly linked to activity checks. */
  readonly readinessActions?: readonly Poe1ReadinessActionPlan[];
  /** Activity-specific source claims and the facts that can be compared with an ACTIVE build snapshot. */
  readonly readinessProfiles?: readonly Poe1ReadinessProfile[];
  /** A source-authored explanation of how this exact guide build deals damage, survives, and is played. */
  readonly mechanicsProfile?: Poe1BuildMechanicsProfile;
}

export type Poe1ReadinessActionType = "farm" | "craft" | "farm_and_craft" | "setup";

/** An exact guide action that can be materialized without a named target-item goal. */
export interface Poe1ReadinessActionPlan {
  readonly id: string;
  readonly type: Poe1ReadinessActionType;
  readonly title: string;
  readonly stage: ProgressionStage;
  readonly objective: string;
  readonly appliesWhen: string;
  readonly farmFocus?: readonly string[];
  readonly prerequisites: readonly string[];
  /** Optional exact material costs for this reviewed action. */
  readonly materials?: readonly { readonly name: string; readonly quantity: number }[];
  readonly steps: readonly string[];
  readonly stopCondition: string;
  readonly cautions?: readonly string[];
  /** A cited source-reported chance for one explicitly defined attempt. */
  readonly estimate?: Poe1RouteEstimate;
  readonly sourceIds: readonly string[];
}

export interface Poe1BuildMechanicsProfile {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly sourceIds: readonly string[];
  readonly offense: readonly Poe1BuildMechanicsStatement[];
  readonly defense: readonly Poe1BuildMechanicsStatement[];
  readonly execution: readonly Poe1BuildMechanicsStatement[];
}

export interface Poe1BuildMechanicsStatement {
  readonly id: string;
  readonly title: string;
  readonly explanation: string;
  readonly sourceIds: readonly string[];
}

export type Poe1ReadinessActivity =
  | "campaign_transition"
  | "yellow_maps"
  | "red_maps"
  | "t16_farming"
  | "pinnacle_boss"
  | "uber_boss"
  | "valdo_maps"
  | "nightmare_maps"
  | "itemization_target"
  | "farm_strategy"
  | "other";

export interface Poe1ReadinessProfile {
  readonly id: string;
  readonly title: string;
  readonly activity: Poe1ReadinessActivity;
  /** A checkpoint is an observed route milestone; requirements and reference values remain guide-authored claims. */
  readonly claimType: "creator_checkpoint" | "guide_requirements" | "guide_reference";
  readonly summary: string;
  readonly sourceIds: readonly string[];
  readonly checks: readonly Poe1ReadinessCheck[];
  /** Exact, source-linked search text the player may copy into a named search surface. */
  readonly searchSnippets?: readonly Poe1GuideSearchSnippet[];
}

/** An exact local knowledge-pack entry that can help resolve a failed check. */
export type Poe1ReadinessRouteReference =
  | { readonly type: "acquisition_route"; readonly id: string }
  | { readonly type: "craft_plan"; readonly id: string }
  | { readonly type: "progression_checkpoint"; readonly progressionPlanId: string; readonly id: string }
  | { readonly type: "atlas_strategy"; readonly progressionPlanId: string; readonly id: string }
  | { readonly type: "readiness_action"; readonly progressionPlanId: string; readonly id: string };

/** Stable identity for a route step materialized from a local knowledge pack. */
export type Poe1RouteKnowledgeReference = Poe1ReadinessRouteReference;

export interface Poe1GuideSearchSnippet {
  readonly id: string;
  readonly label: string;
  readonly surface: "in_game_search" | "awakened_poe_trade_search";
  readonly content: string;
  readonly instructions?: string;
  readonly sourceIds: readonly string[];
}

/** Source-reviewed role for ranking below-checks within one selected activity profile. */
export const POE1_READINESS_GUIDANCE_ROLES = [
  "target_gate",
  "build_requirement",
  "comfort_support",
  "reference",
] as const;

export type Poe1ReadinessGuidanceRole = typeof POE1_READINESS_GUIDANCE_ROLES[number];

export const POE1_READINESS_GUIDANCE_ROLE_LABELS: Readonly<Record<Poe1ReadinessGuidanceRole, string>> = {
  target_gate: "Target gate",
  build_requirement: "Build requirement",
  comfort_support: "Comfort support",
  reference: "Reference",
};

export type Poe1ReadinessCheck = {
  readonly id: string;
  readonly label: string;
  readonly rationale?: string;
  /** Optional guide-authored explanation displayed inline with this check. */
  readonly mechanicsStatementId?: string;
  /** Parser-resolved explanation; populated only after same-plan validation. */
  readonly mechanicsStatement?: Poe1BuildMechanicsStatement;
  /** Source-reviewed significance; used only to order gaps inside this guide profile. */
  readonly guidanceRole?: Poe1ReadinessGuidanceRole;
  readonly sourceIds: readonly string[];
  /** Optional exact route-pack entries to open when this check is below its requirement. */
  readonly routeReferences?: readonly Poe1ReadinessRouteReference[];
} & (
  | { readonly type: "character_level_at_least"; readonly minimum: number }
  | { readonly type: "main_skill_support_count_at_least"; readonly minimum: number }
  | { readonly type: "main_skill_support_quality_at_least"; readonly minimum: number }
  | { readonly type: "gem_level_at_least"; readonly gemName: string; readonly minimum: number }
  | { readonly type: "gem_quality_at_least"; readonly gemName: string; readonly minimum: number }
  | { readonly type: "pob_metric_at_least"; readonly metric: PobCalculatedMetric; readonly minimum: number }
  | {
      readonly type: "pob_metric_in_range";
      readonly metric: PobCalculatedMetric;
      readonly minimum: number;
      readonly maximum: number;
      /** Keep a source-backed player review visible when this optional PoB value is unavailable. */
      readonly missingDataBehavior?: "player_check";
    }
  | ({ readonly type: "pob_metric_at_capacity" } & (typeof POB_CAPACITY_METRIC_PAIRS)[number])
  | {
      readonly type: "pob_damage_entry_at_least";
      readonly entryName: string;
      readonly skillPart?: string;
      readonly basis: "per_instance" | "count_adjusted";
      readonly minimum: number;
    }
  | {
      readonly type: "pob_weapon_elemental_dps_at_least";
      /** Exact PoB slot whose displayed weapon properties are compared. */
      readonly slotName: string;
      /** Exact imported PoB item class required for this check. */
      readonly itemClass: string;
      readonly minimum: number;
    }
  | {
      readonly type: "pob_equipment_modifier_present";
      /** Exact ACTIVE or target PoB equipment slot name, such as `Helmet`. */
      readonly slotName: string;
      /** Exact modifier-like line copied from that saved PoB item text. */
      readonly modifierText: string;
    }
  | { readonly type: "player_check" }
);

export const POE1_ROUTE_COVERAGE_DOMAINS = [
  "leveling",
  "skill_setup",
  "character_tree",
  "gear",
  "defense",
  "farming",
  "crafting",
  "atlas",
  "boss_readiness",
  "loot_filter",
] as const;

export type Poe1RouteCoverageDomain = typeof POE1_ROUTE_COVERAGE_DOMAINS[number];

export const POE1_ROUTE_COVERAGE_DOMAIN_LABELS: Readonly<Record<Poe1RouteCoverageDomain, string>> = {
  leveling: "Leveling",
  skill_setup: "Skill setup",
  character_tree: "Character tree",
  gear: "Gear",
  defense: "Defense",
  farming: "Target farming",
  crafting: "Crafting",
  atlas: "Atlas",
  boss_readiness: "Boss readiness",
  loot_filter: "Loot filter",
};

export type Poe1RouteCoverageScope =
  | { readonly fromLevel: number; readonly toLevel: number; readonly stages?: never }
  | { readonly stages: readonly ProgressionStage[]; readonly fromLevel?: never; readonly toLevel?: never };

export interface Poe1ProgressionCoverageClaim {
  readonly id: string;
  readonly domain: Poe1RouteCoverageDomain;
  readonly scope: Poe1RouteCoverageScope;
  readonly support: "in_app_steps" | "source_reference";
  readonly summary: string;
  readonly sourceIds: readonly string[];
}

export interface Poe1AtlasStrategyPlan {
  readonly id: string;
  readonly title: string;
  readonly stage: "early_mapping" | "atlas";
  readonly appliesWhen: string;
  readonly objective: string;
  readonly farmFocus: readonly string[];
  readonly prerequisites: readonly string[];
  readonly milestones: readonly {
    readonly atlasPoints: number;
    readonly steps: readonly string[];
  }[];
  readonly cautions: readonly string[];
  readonly stopCondition: string;
  readonly sourceIds: readonly string[];
}

export interface Poe1ProgressionCheckpoint {
  readonly id: string;
  readonly level: number;
  readonly title: string;
  readonly objective: string;
  readonly steps: readonly string[];
  readonly passiveSpecName?: string;
  readonly atlasTreeName?: string;
  readonly atlasNodeNames?: readonly string[];
  readonly atlasShareUrl?: string;
  readonly sourceIds: readonly string[];
}

/** Player-selected, patch-versioned local knowledge; no pack is bundled by default. */
export interface Poe1RouteKnowledgePack {
  readonly schemaVersion: 1;
  readonly game: "poe1";
  readonly id: string;
  readonly name: string;
  readonly contentVersion: string;
  readonly sources: readonly Poe1RoutePackSource[];
  readonly acquisitionRoutes: readonly Poe1AcquisitionRoute[];
  readonly craftPlans: readonly Poe1CraftPlan[];
  readonly mechanicPlans: readonly Poe1MechanicPlan[];
  readonly progressionPlans: readonly Poe1ProgressionPlan[];
}

export interface Poe1RouteKnowledgePlan {
  readonly heading: string;
  readonly stage: ProgressionStage;
  readonly baseType?: string;
  readonly requiredItemLevel?: number;
  readonly prerequisites?: readonly string[];
  readonly materials?: readonly {
    readonly name: string;
    readonly quantity: number;
    readonly ownedQuantity?: number;
  }[];
  readonly steps: readonly string[];
  readonly atlasTreeName?: string;
  readonly atlasNodeNames?: readonly string[];
  readonly atlasShareUrl?: string;
  readonly stopCondition?: string;
  readonly appliesWhen?: string;
  readonly farmFocus?: readonly string[];
  readonly atlasMilestones?: readonly {
    readonly atlasPoints: number;
    readonly steps: readonly string[];
  }[];
  readonly cautions?: readonly string[];
  readonly packContentVersion?: string;
  readonly farmYieldSamples?: readonly Poe1FarmYieldSample[];
  readonly routeEstimate?: Poe1RouteEstimate;
  readonly craftEstimate?: Poe1CraftEstimate;
  readonly mechanicPlaybook?: Pick<Poe1MechanicPlan,
    "mechanicId" | "name" | "objective" | "prerequisites" | "setupSteps" | "executionSteps" | "decisionRules" | "stopCondition"
  >;
}

const VALID_STAGES = new Set<ProgressionStage>(["campaign", "early_mapping", "atlas", "endgame"]);
const MAX_PACK_BYTES = 1_500_000;
const MAX_SOURCES = 100;
const MAX_RECORDS = 500;
const MAX_STEPS = 30;
const MAX_TEXT = 4_000;
const MAX_YIELD_SAMPLES = 20;
const MAX_QUANTITATIVE_VALUE = 1_000_000_000;
const VALID_ROUTE_COVERAGE_DOMAINS = new Set<string>(POE1_ROUTE_COVERAGE_DOMAINS);
const VALID_READINESS_ACTIVITIES = new Set<Poe1ReadinessActivity>([
  "campaign_transition", "yellow_maps", "red_maps", "t16_farming", "pinnacle_boss", "uber_boss", "valdo_maps", "nightmare_maps", "itemization_target", "farm_strategy", "other",
]);

type UnknownRecord = Record<string, unknown>;

function record(value: unknown, label: string): UnknownRecord {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(`${label} must be an object.`);
  return value as UnknownRecord;
}

function boundedText(value: unknown, label: string, max = MAX_TEXT): string {
  if (typeof value !== "string" || !value.trim() || value.length > max || value.includes("\0")) {
    throw new Error(`${label} must be non-empty text of at most ${max} characters.`);
  }
  return value.trim();
}

function textList(value: unknown, label: string, maximum = MAX_STEPS): readonly string[] {
  if (!Array.isArray(value) || value.length > maximum) throw new Error(`${label} must be a list with at most ${maximum} entries.`);
  const values = value.map((entry, index) => boundedText(entry, `${label}[${index}]`));
  if (new Set(values.map((entry) => poe1Provider.normalizeItemIdentity(entry))).size !== values.length) {
    throw new Error(`${label} must not contain duplicate entries.`);
  }
  return values;
}

function opaqueSkillId(value: unknown, label: string): string {
  if (typeof value !== "string" || !value || value.length > 240 || value.trim() !== value || value.includes("\0")) {
    throw new Error(`${label} must be an exact non-empty skill ID of at most 240 characters.`);
  }
  return value;
}

function opaqueSkillIdList(value: unknown, label: string, maximum = 20): readonly string[] {
  if (!Array.isArray(value) || value.length > maximum) throw new Error(`${label} must be a list with at most ${maximum} entries.`);
  const ids = value.map((entry, index) => opaqueSkillId(entry, `${label}[${index}]`));
  if (new Set(ids).size !== ids.length) throw new Error(`${label} must not contain duplicate entries.`);
  return ids;
}

function uniqueIds(value: unknown, label: string, maximum: number): readonly string[] {
  const ids = textList(value, label, maximum);
  if (ids.some((id) => !/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(id))) throw new Error(`${label} contains an invalid ID.`);
  if (new Set(ids).size !== ids.length) throw new Error(`${label} must not contain duplicate IDs.`);
  return ids;
}

function exactMatch(value: unknown, label: string): Poe1AcquisitionRoute["match"] {
  const match = record(value, label);
  const itemNames = match.itemNames === undefined ? [] : textList(match.itemNames, `${label}.itemNames`, 40);
  const baseTypes = match.baseTypes === undefined ? [] : textList(match.baseTypes, `${label}.baseTypes`, 40);
  const gemNames = match.gemNames === undefined ? [] : textList(match.gemNames, `${label}.gemNames`, 40);
  if (itemNames.length + baseTypes.length + gemNames.length === 0) {
    throw new Error(`${label} needs at least one exact item name, base type, or gem name.`);
  }
  return {
    ...(itemNames.length ? { itemNames } : {}),
    ...(baseTypes.length ? { baseTypes } : {}),
    ...(gemNames.length ? { gemNames } : {}),
  };
}

function acquisitionRouteMatch(value: unknown, label: string): Poe1AcquisitionRoute["match"] {
  const match = record(value, label);
  if (match.anyGem !== undefined) {
    if (match.anyGem !== true) throw new Error(`${label}.anyGem must be true when provided.`);
    if (match.itemNames !== undefined || match.baseTypes !== undefined || match.gemNames !== undefined) {
      throw new Error(`${label}.anyGem cannot be combined with exact item, base, or gem matches.`);
    }
    return { anyGem: true };
  }
  return exactMatch(value, label);
}

function stage(value: unknown, label: string): ProgressionStage {
  if (typeof value !== "string" || !VALID_STAGES.has(value as ProgressionStage)) {
    throw new Error(`${label} must be campaign, early_mapping, atlas, or endgame.`);
  }
  return value as ProgressionStage;
}

function sourceIds(value: unknown, label: string, knownSources: ReadonlySet<string>): readonly string[] {
  const ids = uniqueIds(value, label, MAX_SOURCES);
  if (!ids.length) throw new Error(`${label} must reference at least one source.`);
  if (ids.some((id) => !knownSources.has(id))) throw new Error(`${label} references a source that is not declared in sources.`);
  return ids;
}

function dateOnly(value: unknown, label: string): string {
  const date = boundedText(value, label, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`${label} must use YYYY-MM-DD.`);
  const parsed = new Date(`${date}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) throw new Error(`${label} must be a real calendar date.`);
  return date;
}

function patchVersion(value: unknown, label: string): string {
  const version = boundedText(value, label, 40);
  if (!/^\d+\.\d+(?:\.\d+)?(?:[a-z]\d*)?(?:[-+][a-z0-9.-]+)?$/i.test(version)) {
    throw new Error(`${label} must identify a PoE patch, such as 3.29 or 3.29.3b.`);
  }
  return version;
}

function finiteNonNegative(value: unknown, label: string): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > MAX_QUANTITATIVE_VALUE) {
    throw new Error(`${label} must be a finite number from 0 to ${MAX_QUANTITATIVE_VALUE}.`);
  }
  return value;
}

function parseYieldSamples(value: unknown, label: string, knownSources: ReadonlySet<string>): readonly Poe1FarmYieldSample[] {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > MAX_YIELD_SAMPLES) throw new Error(`${label} must be a list with at most ${MAX_YIELD_SAMPLES} entries.`);
  const ids = new Set<string>();
  return value.map((rawSample, index) => {
    const sample = record(rawSample, `${label}[${index}]`);
    const sampleId = boundedText(sample.id, `${label}[${index}].id`, 80);
    if (!/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(sampleId) || ids.has(sampleId)) throw new Error(`${label}[${index}].id is invalid or duplicated.`);
    ids.add(sampleId);
    const aggregation = sample.aggregation;
    if (aggregation !== "total" && aggregation !== "mean") throw new Error(`${label}[${index}].aggregation must be total or mean.`);
    const amount = finiteNonNegative(sample.value, `${label}[${index}].value`);
    if (aggregation === "total" && !Number.isInteger(amount)) throw new Error(`${label}[${index}].value must be an integer when aggregation is total.`);
    if (!Number.isInteger(sample.sampleSize) || Number(sample.sampleSize) < 1 || Number(sample.sampleSize) > MAX_QUANTITATIVE_VALUE) {
      throw new Error(`${label}[${index}].sampleSize must be a positive integer no greater than ${MAX_QUANTITATIVE_VALUE}.`);
    }
    const mode = sample.mode;
    if (mode !== "ssf" && mode !== "trade" && mode !== "unknown") throw new Error(`${label}[${index}].mode must be ssf, trade, or unknown.`);
    const observedOn = sample.observedOn === undefined ? undefined : dateOnly(sample.observedOn, `${label}[${index}].observedOn`);
    return {
      id: sampleId,
      outcome: boundedText(sample.outcome, `${label}[${index}].outcome`, 300),
      aggregation,
      value: amount,
      unit: boundedText(sample.unit, `${label}[${index}].unit`, 80),
      sampleSize: Number(sample.sampleSize),
      sampleUnit: boundedText(sample.sampleUnit, `${label}[${index}].sampleUnit`, 80),
      league: boundedText(sample.league, `${label}[${index}].league`, 120),
      mode,
      patchVersion: patchVersion(sample.patchVersion, `${label}[${index}].patchVersion`),
      strategy: boundedText(sample.strategy, `${label}[${index}].strategy`, 1_000),
      collectionMethod: boundedText(sample.collectionMethod, `${label}[${index}].collectionMethod`, 1_000),
      conditions: sample.conditions === undefined ? [] : textList(sample.conditions, `${label}[${index}].conditions`, 20),
      ...(observedOn ? { observedOn } : {}),
      sourceIds: sourceIds(sample.sourceIds, `${label}[${index}].sourceIds`, knownSources),
    };
  });
}

function parseCraftEstimate(value: unknown, label: string, knownSources: ReadonlySet<string>): Poe1CraftEstimate | undefined {
  if (value === undefined) return undefined;
  const estimate = record(value, label);
  const method = estimate.method;
  if (method !== "calculated" && method !== "simulation") throw new Error(`${label}.method must be calculated or simulation.`);
  const common = {
    targetOutcome: boundedText(estimate.targetOutcome, `${label}.targetOutcome`, 500),
    attemptDefinition: boundedText(estimate.attemptDefinition, `${label}.attemptDefinition`, 1_000),
    engine: boundedText(estimate.engine, `${label}.engine`, 160),
    ...(estimate.engineVersion === undefined ? {} : { engineVersion: boundedText(estimate.engineVersion, `${label}.engineVersion`, 80) }),
    assumptions: textList(estimate.assumptions, `${label}.assumptions`, 20),
    sourceIds: sourceIds(estimate.sourceIds, `${label}.sourceIds`, knownSources),
  };
  if (common.assumptions.length === 0) throw new Error(`${label}.assumptions must include at least one model assumption.`);
  if (method === "calculated") {
    const probability = estimate.probability;
    if (typeof probability !== "number" || !Number.isFinite(probability) || probability < 0 || probability > 1) {
      throw new Error(`${label}.probability must be a number from 0 to 1.`);
    }
    return { ...common, method, probability };
  }
  if (!Number.isInteger(estimate.trials) || Number(estimate.trials) < 1 || Number(estimate.trials) > MAX_QUANTITATIVE_VALUE) {
    throw new Error(`${label}.trials must be a positive integer no greater than ${MAX_QUANTITATIVE_VALUE}.`);
  }
  if (!Number.isInteger(estimate.successes) || Number(estimate.successes) < 0 || Number(estimate.successes) > Number(estimate.trials)) {
    throw new Error(`${label}.successes must be an integer from 0 through trials.`);
  }
  return { ...common, method, successes: Number(estimate.successes), trials: Number(estimate.trials) };
}

function parseRouteEstimate(value: unknown, label: string, knownSources: ReadonlySet<string>): Poe1RouteEstimate | undefined {
  if (value === undefined) return undefined;
  const estimate = record(value, label);
  if (estimate.method !== "source_reported") throw new Error(`${label}.method must be source_reported.`);
  if (typeof estimate.probability !== "number" || !Number.isFinite(estimate.probability)
    || estimate.probability < 0 || estimate.probability > 1) {
    throw new Error(`${label}.probability must be a number from 0 to 1.`);
  }
  const assumptions = textList(estimate.assumptions, `${label}.assumptions`, 20);
  if (!assumptions.length) throw new Error(`${label}.assumptions must include at least one assumption.`);
  return {
    method: "source_reported",
    targetOutcome: boundedText(estimate.targetOutcome, `${label}.targetOutcome`, 500),
    attemptDefinition: boundedText(estimate.attemptDefinition, `${label}.attemptDefinition`, 1_000),
    probability: estimate.probability,
    assumptions,
    sourceIds: sourceIds(estimate.sourceIds, `${label}.sourceIds`, knownSources),
  };
}

function httpsUrl(value: unknown, label: string): string {
  const text = boundedText(value, label, 2_000);
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    throw new Error(`${label} must be a valid HTTPS URL.`);
  }
  if (url.protocol !== "https:" || url.username || url.password) throw new Error(`${label} must be a valid HTTPS URL without embedded credentials.`);
  return url.toString();
}

export function parsePoe1RouteKnowledgePack(raw: string): Poe1RouteKnowledgePack {
  if (new TextEncoder().encode(raw).byteLength > MAX_PACK_BYTES) throw new Error("Route knowledge pack exceeds the 1.5 MB import limit.");
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw) as unknown;
  } catch {
    throw new Error("Route knowledge pack must be valid JSON.");
  }
  const input = record(parsed, "Route knowledge pack");
  if (input.schemaVersion !== 1 || input.game !== "poe1") throw new Error("Unsupported route knowledge pack schema or game.");
  const id = boundedText(input.id, "id", 80);
  if (!/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(id)) throw new Error("id must use letters, numbers, dot, underscore, or hyphen.");
  const name = boundedText(input.name, "name", 160);
  const contentVersion = boundedText(input.contentVersion, "contentVersion", 40);
  if (!/^\d+\.\d+(?:\.\d+)?(?:[a-z]\d*)?(?:[-+][a-z0-9.-]+)?$/i.test(contentVersion)) {
    throw new Error("contentVersion must identify a PoE patch, such as 3.28, 3.28.1, or 3.29.3b.");
  }

  if (!Array.isArray(input.sources) || input.sources.length === 0 || input.sources.length > MAX_SOURCES) {
    throw new Error(`sources must contain between 1 and ${MAX_SOURCES} entries.`);
  }
  const sources: Poe1RoutePackSource[] = input.sources.map((entry, index) => {
    const source = record(entry, `sources[${index}]`);
    const sourceId = boundedText(source.id, `sources[${index}].id`, 80);
    if (!/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(sourceId)) throw new Error(`sources[${index}].id is invalid.`);
    const checkedOn = source.checkedOn === undefined ? undefined : dateOnly(source.checkedOn, `sources[${index}].checkedOn`);
    return {
      id: sourceId,
      title: boundedText(source.title, `sources[${index}].title`, 200),
      url: httpsUrl(source.url, `sources[${index}].url`),
      ...(checkedOn ? { checkedOn } : {}),
    };
  });
  const sourceIds = new Set(sources.map((source) => source.id));
  if (sourceIds.size !== sources.length) throw new Error("sources contains duplicate IDs.");

  const mechanicPlans = parseMechanicPlans(input.mechanicPlans, sourceIds);
  const acquisitionRoutes = parseAcquisitionRoutes(input.acquisitionRoutes, sourceIds);
  validateMechanicPlanReferences(acquisitionRoutes, mechanicPlans);
  const craftPlans = parseCraftPlans(input.craftPlans, sourceIds);
  const progressionPlans = parseProgressionPlans(input.progressionPlans, sourceIds);
  validateReadinessRouteReferences(progressionPlans, acquisitionRoutes, craftPlans);
  return { schemaVersion: 1, game: "poe1", id, name, contentVersion, sources, acquisitionRoutes, craftPlans, mechanicPlans, progressionPlans };
}

function parseProgressionPlans(value: unknown, knownSources: ReadonlySet<string>): readonly Poe1ProgressionPlan[] {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > MAX_RECORDS) throw new Error(`progressionPlans must be a list with at most ${MAX_RECORDS} entries.`);
  const planIds = new Set<string>();
  return value.map((entry, index) => {
    const input = record(entry, `progressionPlans[${index}]`);
    const id = boundedText(input.id, `progressionPlans[${index}].id`, 80);
    if (!/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(id) || planIds.has(id)) throw new Error(`progressionPlans[${index}].id is invalid or duplicated.`);
    planIds.add(id);
    const matchInput = record(input.match, `progressionPlans[${index}].match`);
    const requiredSkillNames = matchInput.requiredSkillNames === undefined
      ? []
      : textList(matchInput.requiredSkillNames, `progressionPlans[${index}].match.requiredSkillNames`, 20);
    const requiredSkillIds = matchInput.requiredSkillIds === undefined
      ? []
      : opaqueSkillIdList(matchInput.requiredSkillIds, `progressionPlans[${index}].match.requiredSkillIds`);
    const match = {
      ...(matchInput.className === undefined ? {} : { className: boundedText(matchInput.className, `progressionPlans[${index}].match.className`, 100) }),
      ...(matchInput.ascendancy === undefined ? {} : { ascendancy: boundedText(matchInput.ascendancy, `progressionPlans[${index}].match.ascendancy`, 100) }),
      ...(matchInput.mainSkillName === undefined ? {} : { mainSkillName: boundedText(matchInput.mainSkillName, `progressionPlans[${index}].match.mainSkillName`, 160) }),
      ...(matchInput.mainSkillId === undefined ? {} : { mainSkillId: opaqueSkillId(matchInput.mainSkillId, `progressionPlans[${index}].match.mainSkillId`) }),
      ...(requiredSkillNames.length ? { requiredSkillNames } : {}),
      ...(requiredSkillIds.length ? { requiredSkillIds } : {}),
    };
    if (!match.className && !match.ascendancy && !match.mainSkillName && !match.mainSkillId && !requiredSkillNames.length && !requiredSkillIds.length) {
      throw new Error(`progressionPlans[${index}].match needs a className, ascendancy, mainSkillName, mainSkillId, requiredSkillNames, or requiredSkillIds selector.`);
    }
    if (!Array.isArray(input.checkpoints) || input.checkpoints.length > 100) {
      throw new Error(`progressionPlans[${index}].checkpoints must contain at most 100 entries.`);
    }
    const checkpointIds = new Set<string>();
    let previousLevel = 0;
    const checkpoints = input.checkpoints.map((rawCheckpoint, checkpointIndex) => {
      const checkpoint = record(rawCheckpoint, `progressionPlans[${index}].checkpoints[${checkpointIndex}]`);
      const checkpointId = boundedText(checkpoint.id, `progressionPlans[${index}].checkpoints[${checkpointIndex}].id`, 80);
      if (!/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(checkpointId) || checkpointIds.has(checkpointId)) {
        throw new Error(`progressionPlans[${index}].checkpoints[${checkpointIndex}].id is invalid or duplicated.`);
      }
      checkpointIds.add(checkpointId);
      if (!Number.isInteger(checkpoint.level) || Number(checkpoint.level) < 1 || Number(checkpoint.level) > 100) {
        throw new Error(`progressionPlans[${index}].checkpoints[${checkpointIndex}].level must be an integer from 1 to 100.`);
      }
      const level = Number(checkpoint.level);
      if (level <= previousLevel) throw new Error(`progressionPlans[${index}].checkpoints must be ordered by strictly increasing level.`);
      previousLevel = level;
      const atlasNodeNames = checkpoint.atlasNodeNames === undefined
        ? []
        : textList(checkpoint.atlasNodeNames, `progressionPlans[${index}].checkpoints[${checkpointIndex}].atlasNodeNames`, 60);
      const atlasShareUrl = checkpoint.atlasShareUrl === undefined
        ? undefined
        : parseAtlasTreeShareUrl(boundedText(checkpoint.atlasShareUrl, `progressionPlans[${index}].checkpoints[${checkpointIndex}].atlasShareUrl`, 16_000)).sourceUrl;
      if ((checkpoint.atlasTreeName !== undefined || atlasNodeNames.length > 0) && !atlasShareUrl) {
        throw new Error(`progressionPlans[${index}].checkpoints[${checkpointIndex}] must include a validated GGG Atlas share URL when naming an Atlas setup.`);
      }
      const steps = textList(checkpoint.steps, `progressionPlans[${index}].checkpoints[${checkpointIndex}].steps`, MAX_STEPS);
      if (!steps.length) throw new Error(`progressionPlans[${index}].checkpoints[${checkpointIndex}].steps must contain at least one action.`);
      return {
        id: checkpointId,
        level,
        title: boundedText(checkpoint.title, `progressionPlans[${index}].checkpoints[${checkpointIndex}].title`, 200),
        objective: boundedText(checkpoint.objective, `progressionPlans[${index}].checkpoints[${checkpointIndex}].objective`, 1_000),
        steps,
        ...(checkpoint.passiveSpecName === undefined ? {} : { passiveSpecName: boundedText(checkpoint.passiveSpecName, `progressionPlans[${index}].checkpoints[${checkpointIndex}].passiveSpecName`, 160) }),
        ...(checkpoint.atlasTreeName === undefined ? {} : { atlasTreeName: boundedText(checkpoint.atlasTreeName, `progressionPlans[${index}].checkpoints[${checkpointIndex}].atlasTreeName`, 160) }),
        ...(atlasNodeNames.length ? { atlasNodeNames } : {}),
        ...(atlasShareUrl ? { atlasShareUrl } : {}),
        sourceIds: sourceIds(checkpoint.sourceIds, `progressionPlans[${index}].checkpoints[${checkpointIndex}].sourceIds`, knownSources),
      };
    });
    const coverage = parseProgressionCoverage(input.coverage, knownSources, `progressionPlans[${index}].coverage`);
    const atlasStrategies = parseAtlasStrategyPlans(input.atlasStrategies, knownSources, `progressionPlans[${index}].atlasStrategies`);
    const readinessActions = parseReadinessActions(input.readinessActions, knownSources, `progressionPlans[${index}].readinessActions`);
    const mechanicsProfile = parseBuildMechanicsProfile(input.mechanicsProfile, knownSources, `progressionPlans[${index}].mechanicsProfile`);
    const mechanicsStatementsById = new Map([
      ...(mechanicsProfile?.offense ?? []),
      ...(mechanicsProfile?.defense ?? []),
      ...(mechanicsProfile?.execution ?? []),
    ].map((statement) => [statement.id, statement] as const));
    const readinessProfiles = parseReadinessProfiles(
      input.readinessProfiles,
      knownSources,
      mechanicsStatementsById,
      `progressionPlans[${index}].readinessProfiles`,
    );
    if (!checkpoints.length && !coverage.length && !atlasStrategies.length && !readinessActions.length && !readinessProfiles.length && !mechanicsProfile) {
      throw new Error(`progressionPlans[${index}] needs at least one checkpoint, coverage claim, Atlas strategy, readiness action, readiness profile, or mechanics profile.`);
    }
    return {
      id,
      name: boundedText(input.name, `progressionPlans[${index}].name`, 160),
      match,
      checkpoints,
      coverage,
      atlasStrategies,
      ...(input.readinessActions === undefined ? {} : { readinessActions }),
      ...(input.readinessProfiles === undefined ? {} : { readinessProfiles }),
      ...(mechanicsProfile ? { mechanicsProfile } : {}),
    };
  });
}

function parseReadinessActions(
  value: unknown,
  knownSources: ReadonlySet<string>,
  label: string,
): readonly Poe1ReadinessActionPlan[] {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > MAX_RECORDS) throw new Error(`${label} must be a list with at most ${MAX_RECORDS} entries.`);
  const ids = new Set<string>();
  return value.map((rawAction, index) => {
    const action = record(rawAction, `${label}[${index}]`);
    const id = boundedText(action.id, `${label}[${index}].id`, 80);
    if (!/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(id) || ids.has(id)) throw new Error(`${label}[${index}].id is invalid or duplicated.`);
    ids.add(id);
    const type = action.type;
    if (type !== "farm" && type !== "craft" && type !== "farm_and_craft" && type !== "setup") {
      throw new Error(`${label}[${index}].type must be farm, craft, farm_and_craft, or setup.`);
    }
    const prerequisites = textList(action.prerequisites, `${label}[${index}].prerequisites`, MAX_STEPS);
    const steps = textList(action.steps, `${label}[${index}].steps`, MAX_STEPS);
    if (!steps.length) throw new Error(`${label}[${index}].steps must contain at least one action.`);
    const farmFocus = action.farmFocus === undefined ? undefined : textList(action.farmFocus, `${label}[${index}].farmFocus`, 20);
    const cautions = action.cautions === undefined ? undefined : textList(action.cautions, `${label}[${index}].cautions`, 20);
    const materialNames = new Set<string>();
    const materials = action.materials === undefined ? undefined : (() => {
      if (!Array.isArray(action.materials) || action.materials.length > 40) {
        throw new Error(`${label}[${index}].materials must be a list with at most 40 entries.`);
      }
      return action.materials.map((rawMaterial, materialIndex) => {
        const material = record(rawMaterial, `${label}[${index}].materials[${materialIndex}]`);
        const name = boundedText(material.name, `${label}[${index}].materials[${materialIndex}].name`, 200);
        const normalizedName = poe1Provider.normalizeItemIdentity(name);
        if (materialNames.has(normalizedName)) throw new Error(`${label}[${index}].materials contains duplicate names.`);
        materialNames.add(normalizedName);
        if (!Number.isInteger(material.quantity) || Number(material.quantity) < 1 || Number(material.quantity) > 1_000_000) {
          throw new Error(`${label}[${index}].materials[${materialIndex}].quantity must be a positive integer.`);
        }
        return { name, quantity: Number(material.quantity) };
      });
    })();
    const estimate = parseRouteEstimate(action.estimate, `${label}[${index}].estimate`, knownSources);
    return {
      id,
      type,
      title: boundedText(action.title, `${label}[${index}].title`, 200),
      stage: stage(action.stage, `${label}[${index}].stage`),
      objective: boundedText(action.objective, `${label}[${index}].objective`, 1_000),
      appliesWhen: boundedText(action.appliesWhen, `${label}[${index}].appliesWhen`, 1_000),
      ...(farmFocus?.length ? { farmFocus } : {}),
      prerequisites,
      ...(materials?.length ? { materials } : {}),
      steps,
      stopCondition: boundedText(action.stopCondition, `${label}[${index}].stopCondition`, 1_000),
      ...(cautions?.length ? { cautions } : {}),
      ...(estimate ? { estimate } : {}),
      sourceIds: sourceIds(action.sourceIds, `${label}[${index}].sourceIds`, knownSources),
    };
  });
}

function parseBuildMechanicsProfile(
  value: unknown,
  knownSources: ReadonlySet<string>,
  label: string,
): Poe1BuildMechanicsProfile | undefined {
  if (value === undefined) return undefined;
  const profile = record(value, label);
  const id = boundedText(profile.id, `${label}.id`, 80);
  if (!/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(id)) throw new Error(`${label}.id is invalid.`);
  const sourceIdsForProfile = sourceIds(profile.sourceIds, `${label}.sourceIds`, knownSources);
  if (!sourceIdsForProfile.length) throw new Error(`${label}.sourceIds must include at least one source.`);

  const statementIds = new Set<string>();
  const parseStatements = (raw: unknown, section: "offense" | "defense" | "execution"): readonly Poe1BuildMechanicsStatement[] => {
    const sectionLabel = `${label}.${section}`;
    if (!Array.isArray(raw) || raw.length > 20) throw new Error(`${sectionLabel} must be a list with at most 20 entries.`);
    return raw.map((entry, index) => {
      const statement = record(entry, `${sectionLabel}[${index}]`);
      const statementId = boundedText(statement.id, `${sectionLabel}[${index}].id`, 80);
      if (!/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(statementId) || statementIds.has(statementId)) {
        throw new Error(`${sectionLabel}[${index}].id is invalid or duplicated.`);
      }
      statementIds.add(statementId);
      const statementSources = sourceIds(statement.sourceIds, `${sectionLabel}[${index}].sourceIds`, knownSources);
      if (!statementSources.length) throw new Error(`${sectionLabel}[${index}].sourceIds must include at least one source.`);
      return {
        id: statementId,
        title: boundedText(statement.title, `${sectionLabel}[${index}].title`, 160),
        explanation: boundedText(statement.explanation, `${sectionLabel}[${index}].explanation`, 1_200),
        sourceIds: statementSources,
      };
    });
  };

  const offense = parseStatements(profile.offense, "offense");
  const defense = parseStatements(profile.defense, "defense");
  const execution = parseStatements(profile.execution, "execution");
  if (offense.length + defense.length + execution.length === 0) {
    throw new Error(`${label} must include at least one mechanics statement.`);
  }
  return {
    id,
    title: boundedText(profile.title, `${label}.title`, 180),
    summary: boundedText(profile.summary, `${label}.summary`, 1_200),
    sourceIds: sourceIdsForProfile,
    offense,
    defense,
    execution,
  };
}

function parseReadinessProfiles(
  value: unknown,
  knownSources: ReadonlySet<string>,
  mechanicsStatementsById: ReadonlyMap<string, Poe1BuildMechanicsStatement>,
  label: string,
): readonly Poe1ReadinessProfile[] {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > 50) throw new Error(`${label} must be a list with at most 50 entries.`);
  const profileIds = new Set<string>();
  return value.map((rawProfile, index): Poe1ReadinessProfile => {
    const profile = record(rawProfile, `${label}[${index}]`);
    const profileId = boundedText(profile.id, `${label}[${index}].id`, 80);
    if (!/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(profileId) || profileIds.has(profileId)) {
      throw new Error(`${label}[${index}].id is invalid or duplicated.`);
    }
    profileIds.add(profileId);
    if (typeof profile.activity !== "string" || !VALID_READINESS_ACTIVITIES.has(profile.activity as Poe1ReadinessActivity)) {
      throw new Error(`${label}[${index}].activity is not a supported activity.`);
    }
    if (profile.claimType !== "creator_checkpoint" && profile.claimType !== "guide_requirements" && profile.claimType !== "guide_reference") {
      throw new Error(`${label}[${index}].claimType must be creator_checkpoint, guide_requirements, or guide_reference.`);
    }
    const searchSnippets = parseGuideSearchSnippets(profile.searchSnippets, knownSources, `${label}[${index}].searchSnippets`);
    if (!Array.isArray(profile.checks) || profile.checks.length === 0 || profile.checks.length > 20) {
      throw new Error(`${label}[${index}].checks must contain between 1 and 20 entries.`);
    }
    const checkIds = new Set<string>();
    const checks = profile.checks.map((rawCheck, checkIndex): Poe1ReadinessCheck => {
      const check = record(rawCheck, `${label}[${index}].checks[${checkIndex}]`);
      const checkId = boundedText(check.id, `${label}[${index}].checks[${checkIndex}].id`, 80);
      if (!/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(checkId) || checkIds.has(checkId)) {
        throw new Error(`${label}[${index}].checks[${checkIndex}].id is invalid or duplicated.`);
      }
      checkIds.add(checkId);
      if (typeof check.type !== "string" || ![
        "character_level_at_least",
        "main_skill_support_count_at_least",
        "main_skill_support_quality_at_least",
        "gem_level_at_least",
        "gem_quality_at_least",
        "pob_metric_at_least",
        "pob_metric_in_range",
        "pob_metric_at_capacity",
        "pob_damage_entry_at_least",
        "pob_weapon_elemental_dps_at_least",
        "pob_equipment_modifier_present",
        "player_check",
      ].includes(check.type)) {
        throw new Error(`${label}[${index}].checks[${checkIndex}].type is not supported.`);
      }
      const type = check.type as Poe1ReadinessCheck["type"];
      const mechanicsStatementId = check.mechanicsStatementId === undefined
        ? undefined
        : boundedText(check.mechanicsStatementId, `${label}[${index}].checks[${checkIndex}].mechanicsStatementId`, 80);
      if (mechanicsStatementId !== undefined
        && (!/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(mechanicsStatementId) || !mechanicsStatementsById.has(mechanicsStatementId))) {
        throw new Error(`${label}[${index}].checks[${checkIndex}].mechanicsStatementId must reference a statement in this progression plan's mechanicsProfile.`);
      }
      if (check.guidanceRole !== undefined
        && (typeof check.guidanceRole !== "string" || !POE1_READINESS_GUIDANCE_ROLES.includes(check.guidanceRole as Poe1ReadinessGuidanceRole))) {
        throw new Error(`${label}[${index}].checks[${checkIndex}].guidanceRole is not supported.`);
      }
      const minimum = type === "player_check" || type === "pob_metric_at_capacity" || type === "pob_equipment_modifier_present"
        ? undefined
        : check.minimum;
      const metric = type === "pob_metric_at_least" || type === "pob_metric_in_range" ? check.metric : undefined;
      if ((type === "pob_metric_at_least" || type === "pob_metric_in_range")
        && (typeof metric !== "string" || !POB_CALCULATED_METRICS.includes(metric as PobCalculatedMetric))) {
        throw new Error(`${label}[${index}].checks[${checkIndex}].metric is not a supported PoB metric.`);
      }
      const metricDefinition = type === "pob_metric_at_least" || type === "pob_metric_in_range"
        ? POB_METRIC_DEFINITIONS.find((definition) => definition.key === metric)
        : undefined;
      const maximumValue = type === "pob_metric_in_range" ? check.maximum : undefined;
      const missingDataBehavior = type === "pob_metric_in_range" ? check.missingDataBehavior : undefined;
      if (type !== "pob_metric_in_range" && (check.maximum !== undefined || check.missingDataBehavior !== undefined)) {
        throw new Error(`${label}[${index}].checks[${checkIndex}] only supports maximum and missingDataBehavior on pob_metric_in_range.`);
      }
      if (type === "pob_metric_in_range" && missingDataBehavior !== undefined && missingDataBehavior !== "player_check") {
        throw new Error(`${label}[${index}].checks[${checkIndex}].missingDataBehavior is not supported.`);
      }
      const capacityMetricPair = type === "pob_metric_at_capacity"
        ? POB_CAPACITY_METRIC_PAIRS.find((pair) => pair.metric === check.metric && pair.maximumMetric === check.maximumMetric)
        : undefined;
      if (type === "pob_metric_at_capacity" && !capacityMetricPair) {
        throw new Error(`${label}[${index}].checks[${checkIndex}] must use a supported PoB capacity metric pair.`);
      }
      if (type === "pob_metric_at_capacity" && check.minimum !== undefined) {
        throw new Error(`${label}[${index}].checks[${checkIndex}] must omit minimum because capacity checks compare the metric with maximumMetric.`);
      }
      if (type === "pob_equipment_modifier_present" && check.minimum !== undefined) {
        throw new Error(`${label}[${index}].checks[${checkIndex}] must omit minimum because this check matches one exact modifier line.`);
      }
      const slotName = type === "pob_equipment_modifier_present" ? check.slotName : undefined;
      const modifierText = type === "pob_equipment_modifier_present" ? check.modifierText : undefined;
      if (type === "pob_equipment_modifier_present"
        && (typeof slotName !== "string" || !slotName.trim() || typeof modifierText !== "string" || !modifierText.trim())) {
        throw new Error(`${label}[${index}].checks[${checkIndex}] requires a slotName and modifierText.`);
      }
      const weaponSlotName = type === "pob_weapon_elemental_dps_at_least" ? check.slotName : undefined;
      const weaponItemClass = type === "pob_weapon_elemental_dps_at_least" ? check.itemClass : undefined;
      if (type === "pob_weapon_elemental_dps_at_least"
        && (typeof weaponSlotName !== "string" || !weaponSlotName.trim()
          || typeof weaponItemClass !== "string" || !weaponItemClass.trim())) {
        throw new Error(`${label}[${index}].checks[${checkIndex}] requires a slotName and itemClass.`);
      }
      const entryName = type === "pob_damage_entry_at_least" ? check.entryName : undefined;
      const gemName = type === "gem_level_at_least" || type === "gem_quality_at_least" ? check.gemName : undefined;
      if ((type === "gem_level_at_least" || type === "gem_quality_at_least")
        && (typeof gemName !== "string" || !gemName.trim())) {
        throw new Error(`${label}[${index}].checks[${checkIndex}].gemName is required.`);
      }
      const skillPart = type === "pob_damage_entry_at_least" ? check.skillPart : undefined;
      const basis = type === "pob_damage_entry_at_least" ? check.basis : undefined;
      if (type === "pob_damage_entry_at_least") {
        if (typeof entryName !== "string" || !entryName.trim()) {
          throw new Error(`${label}[${index}].checks[${checkIndex}].entryName is required.`);
        }
        if (skillPart !== undefined && (typeof skillPart !== "string" || !skillPart.trim())) {
          throw new Error(`${label}[${index}].checks[${checkIndex}].skillPart must be non-empty when provided.`);
        }
        if (basis !== "per_instance" && basis !== "count_adjusted") {
          throw new Error(`${label}[${index}].checks[${checkIndex}].basis must be per_instance or count_adjusted.`);
        }
      }
      const minimumAllowed = type === "main_skill_support_quality_at_least" || type === "gem_quality_at_least"
        || type === "pob_weapon_elemental_dps_at_least" ? 0
        : type === "pob_metric_at_least" || type === "pob_metric_in_range"
          ? metricDefinition?.thresholdRange?.minimum ?? (metricDefinition?.group === "Resistances" ? -1000 : 0)
          : type === "pob_damage_entry_at_least" ? 0
          : 1;
      const maximum = type === "character_level_at_least" ? 100
        : type === "main_skill_support_count_at_least" ? 10
          : type === "main_skill_support_quality_at_least" ? 100
            : type === "gem_level_at_least" ? 40
              : type === "gem_quality_at_least" ? 100
                : type === "pob_metric_at_least" || type === "pob_metric_in_range" ? metricDefinition?.unit === "percent"
              ? metricDefinition?.thresholdRange?.maximum ?? (metricDefinition.group === "Resistances" ? 1000 : 100)
              : 1_000_000_000_000
            : type === "pob_damage_entry_at_least" || type === "pob_weapon_elemental_dps_at_least" ? 1_000_000_000_000
              : undefined;
      const metricPrecision = type === "pob_weapon_elemental_dps_at_least" ? 2
        : type === "pob_damage_entry_at_least" ? 1
        : metricDefinition?.unit === "dps" || metricDefinition?.unit === "per_second" ? 1
          : metricDefinition?.unit === "percent" ? 2 : 0;
      const validMinimum = type === "pob_metric_at_least" || type === "pob_metric_in_range"
        || type === "pob_damage_entry_at_least" || type === "pob_weapon_elemental_dps_at_least"
        ? typeof minimum === "number" && Number.isFinite(minimum) && Number(minimum.toFixed(metricPrecision)) === minimum
        : Number.isInteger(minimum);
      if (minimum !== undefined && (!validMinimum || Number(minimum) < minimumAllowed || Number(minimum) > Number(maximum))) {
        throw new Error(`${label}[${index}].checks[${checkIndex}].minimum is outside its supported range.`);
      }
      const validMaximumValue = typeof maximumValue === "number"
        && Number.isFinite(maximumValue)
        && Number(maximumValue.toFixed(metricPrecision)) === maximumValue;
      if (type === "pob_metric_in_range"
        && (!validMaximumValue
          || Number(maximumValue) < minimumAllowed
          || Number(maximumValue) > Number(maximum)
          || Number(maximumValue) < Number(minimum))) {
        throw new Error(`${label}[${index}].checks[${checkIndex}].maximum is outside its supported range.`);
      }
      if (type !== "player_check" && type !== "pob_metric_at_capacity" && type !== "pob_equipment_modifier_present" && minimum === undefined) {
        throw new Error(`${label}[${index}].checks[${checkIndex}].minimum is required.`);
      }
      const routeReferences = parseReadinessRouteReferences(check.routeReferences, `${label}[${index}].checks[${checkIndex}].routeReferences`);
      const common = {
        id: checkId,
        label: boundedText(check.label, `${label}[${index}].checks[${checkIndex}].label`, 200),
        ...(check.rationale === undefined ? {} : { rationale: boundedText(check.rationale, `${label}[${index}].checks[${checkIndex}].rationale`, 1_000) }),
        ...(mechanicsStatementId === undefined ? {} : {
          mechanicsStatementId,
          mechanicsStatement: mechanicsStatementsById.get(mechanicsStatementId)!,
        }),
        ...(check.guidanceRole === undefined ? {} : { guidanceRole: check.guidanceRole as Poe1ReadinessGuidanceRole }),
        sourceIds: sourceIds(check.sourceIds, `${label}[${index}].checks[${checkIndex}].sourceIds`, knownSources),
        ...(routeReferences.length ? { routeReferences } : {}),
      };
      if (type === "player_check") return { ...common, type };
      if (type === "pob_metric_at_capacity") return { ...common, type, ...capacityMetricPair! };
      if (type === "gem_level_at_least" || type === "gem_quality_at_least") {
        return { ...common, type, gemName: boundedText(gemName, `${label}[${index}].checks[${checkIndex}].gemName`, 160), minimum: Number(minimum) };
      }
      if (type === "pob_metric_at_least") return { ...common, type, metric: metric as PobCalculatedMetric, minimum: Number(minimum) };
      if (type === "pob_metric_in_range") return {
        ...common,
        type,
        metric: metric as PobCalculatedMetric,
        minimum: Number(minimum),
        maximum: Number(maximumValue),
        ...(missingDataBehavior === undefined ? {} : { missingDataBehavior: "player_check" as const }),
      };
      if (type === "pob_damage_entry_at_least") {
        return {
          ...common,
          type,
          entryName: boundedText(entryName, `${label}[${index}].checks[${checkIndex}].entryName`, 160),
          ...(skillPart === undefined ? {} : { skillPart: boundedText(skillPart, `${label}[${index}].checks[${checkIndex}].skillPart`, 160) }),
          basis: basis as "per_instance" | "count_adjusted",
          minimum: Number(minimum),
        };
      }
      if (type === "pob_weapon_elemental_dps_at_least") {
        return {
          ...common,
          type,
          slotName: boundedText(weaponSlotName, `${label}[${index}].checks[${checkIndex}].slotName`, 80),
          itemClass: boundedText(weaponItemClass, `${label}[${index}].checks[${checkIndex}].itemClass`, 80),
          minimum: Number(minimum),
        };
      }
      if (type === "pob_equipment_modifier_present") {
        return {
          ...common,
          type,
          slotName: boundedText(slotName, `${label}[${index}].checks[${checkIndex}].slotName`, 80),
          modifierText: boundedText(modifierText, `${label}[${index}].checks[${checkIndex}].modifierText`, 400),
        };
      }
      return { ...common, type, minimum: Number(minimum) } as Poe1ReadinessCheck;
    });
    return {
      id: profileId,
      title: boundedText(profile.title, `${label}[${index}].title`, 200),
      activity: profile.activity as Poe1ReadinessActivity,
      claimType: profile.claimType,
      summary: boundedText(profile.summary, `${label}[${index}].summary`, 1_000),
      sourceIds: sourceIds(profile.sourceIds, `${label}[${index}].sourceIds`, knownSources),
      checks,
      ...(profile.searchSnippets === undefined ? {} : { searchSnippets }),
    };
  });
}

function parseReadinessRouteReferences(value: unknown, label: string): readonly Poe1ReadinessRouteReference[] {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > 10) throw new Error(`${label} must be a list with at most 10 entries.`);
  const seen = new Set<string>();
  return value.map((rawReference, index): Poe1ReadinessRouteReference => {
    const reference = record(rawReference, `${label}[${index}]`);
    const type = reference.type;
    const id = boundedText(reference.id, `${label}[${index}].id`, 80);
    if (!/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(id)) throw new Error(`${label}[${index}].id is invalid.`);
    let parsed: Poe1ReadinessRouteReference;
    if (type === "acquisition_route" || type === "craft_plan") {
      parsed = { type, id };
    } else if (type === "progression_checkpoint" || type === "atlas_strategy" || type === "readiness_action") {
      const progressionPlanId = boundedText(reference.progressionPlanId, `${label}[${index}].progressionPlanId`, 80);
      if (!/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(progressionPlanId)) {
        throw new Error(`${label}[${index}].progressionPlanId is invalid.`);
      }
      parsed = { type, progressionPlanId, id };
    } else {
      throw new Error(`${label}[${index}].type is not a supported route reference.`);
    }
    const key = JSON.stringify(parsed);
    if (seen.has(key)) throw new Error(`${label} must not contain duplicate references.`);
    seen.add(key);
    return parsed;
  });
}

function validateReadinessRouteReferences(
  progressionPlans: readonly Poe1ProgressionPlan[],
  acquisitionRoutes: readonly Poe1AcquisitionRoute[],
  craftPlans: readonly Poe1CraftPlan[],
): void {
  const acquisitionIds = new Set(acquisitionRoutes.map((route) => route.id));
  const craftIds = new Set(craftPlans.map((plan) => plan.id));
  const progressionPlansById = new Map(progressionPlans.map((plan) => [plan.id, plan]));
  for (const plan of progressionPlans) {
    for (const profile of plan.readinessProfiles ?? []) {
      for (const check of profile.checks) {
        for (const reference of check.routeReferences ?? []) {
          if (reference.type === "acquisition_route" && !acquisitionIds.has(reference.id)) {
            throw new Error(`readiness check ${plan.id}/${profile.id}/${check.id} references an acquisition route that is not declared.`);
          }
          if (reference.type === "craft_plan" && !craftIds.has(reference.id)) {
            throw new Error(`readiness check ${plan.id}/${profile.id}/${check.id} references a craft plan that is not declared.`);
          }
          if (reference.type === "progression_checkpoint") {
            if (reference.progressionPlanId !== plan.id) {
              throw new Error(`readiness check ${plan.id}/${profile.id}/${check.id} must reference a checkpoint in its own progression plan.`);
            }
            const targetPlan = progressionPlansById.get(reference.progressionPlanId);
            if (!targetPlan?.checkpoints.some((checkpoint) => checkpoint.id === reference.id)) {
              throw new Error(`readiness check ${plan.id}/${profile.id}/${check.id} references a progression checkpoint that is not declared.`);
            }
          }
          if (reference.type === "atlas_strategy") {
            if (reference.progressionPlanId !== plan.id) {
              throw new Error(`readiness check ${plan.id}/${profile.id}/${check.id} must reference an Atlas strategy in its own progression plan.`);
            }
            const targetPlan = progressionPlansById.get(reference.progressionPlanId);
            if (!targetPlan?.atlasStrategies.some((strategy) => strategy.id === reference.id)) {
              throw new Error(`readiness check ${plan.id}/${profile.id}/${check.id} references an Atlas strategy that is not declared.`);
            }
          }
          if (reference.type === "readiness_action") {
            if (reference.progressionPlanId !== plan.id) {
              throw new Error(`readiness check ${plan.id}/${profile.id}/${check.id} must reference an action in its own progression plan.`);
            }
            const targetPlan = progressionPlansById.get(reference.progressionPlanId);
            if (!targetPlan?.readinessActions?.some((action) => action.id === reference.id)) {
              throw new Error(`readiness check ${plan.id}/${profile.id}/${check.id} references a readiness action that is not declared.`);
            }
          }
        }
      }
    }
  }
}

function parseGuideSearchSnippets(
  value: unknown,
  knownSources: ReadonlySet<string>,
  label: string,
): readonly Poe1GuideSearchSnippet[] {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > 10) throw new Error(`${label} must be a list with at most 10 entries.`);
  const ids = new Set<string>();
  return value.map((rawSnippet, index) => {
    const snippet = record(rawSnippet, `${label}[${index}]`);
    const id = boundedText(snippet.id, `${label}[${index}].id`, 80);
    if (!/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(id) || ids.has(id)) {
      throw new Error(`${label}[${index}].id is invalid or duplicated.`);
    }
    ids.add(id);
    if (snippet.surface !== "in_game_search" && snippet.surface !== "awakened_poe_trade_search") {
      throw new Error(`${label}[${index}].surface is not supported.`);
    }
    return {
      id,
      label: boundedText(snippet.label, `${label}[${index}].label`, 160),
      surface: snippet.surface,
      content: boundedText(snippet.content, `${label}[${index}].content`, 500),
      ...(snippet.instructions === undefined ? {} : { instructions: boundedText(snippet.instructions, `${label}[${index}].instructions`, 500) }),
      sourceIds: sourceIds(snippet.sourceIds, `${label}[${index}].sourceIds`, knownSources),
    };
  });
}

function parseProgressionCoverage(
  value: unknown,
  knownSources: ReadonlySet<string>,
  label: string,
): readonly Poe1ProgressionCoverageClaim[] {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > MAX_RECORDS) throw new Error(`${label} must be a list with at most ${MAX_RECORDS} entries.`);
  const ids = new Set<string>();
  const claims = value.map((rawClaim, index): Poe1ProgressionCoverageClaim => {
    const claim = record(rawClaim, `${label}[${index}]`);
    const id = boundedText(claim.id, `${label}[${index}].id`, 80);
    if (!/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(id) || ids.has(id)) throw new Error(`${label}[${index}].id is invalid or duplicated.`);
    ids.add(id);
    if (typeof claim.domain !== "string" || !VALID_ROUTE_COVERAGE_DOMAINS.has(claim.domain)) {
      throw new Error(`${label}[${index}].domain is not a supported route coverage domain.`);
    }
    if (claim.support !== "in_app_steps" && claim.support !== "source_reference") {
      throw new Error(`${label}[${index}].support must be in_app_steps or source_reference.`);
    }
    const scopeInput = record(claim.scope, `${label}[${index}].scope`);
    const hasFrom = scopeInput.fromLevel !== undefined;
    const hasTo = scopeInput.toLevel !== undefined;
    const hasStages = scopeInput.stages !== undefined;
    if (hasStages === (hasFrom || hasTo) || hasFrom !== hasTo) {
      throw new Error(`${label}[${index}].scope must contain either both fromLevel/toLevel or stages, but not both.`);
    }
    let scope: Poe1RouteCoverageScope;
    if (hasStages) {
      if (!Array.isArray(scopeInput.stages) || scopeInput.stages.length === 0 || scopeInput.stages.length > VALID_STAGES.size) {
        throw new Error(`${label}[${index}].scope.stages must contain one or more supported progression stages.`);
      }
      const stages = scopeInput.stages.map((entry, stageIndex) => stage(entry, `${label}[${index}].scope.stages[${stageIndex}]`));
      if (new Set(stages).size !== stages.length) throw new Error(`${label}[${index}].scope.stages must not contain duplicates.`);
      scope = { stages };
    } else {
      if (!Number.isInteger(scopeInput.fromLevel) || !Number.isInteger(scopeInput.toLevel)
        || Number(scopeInput.fromLevel) < 1 || Number(scopeInput.toLevel) > 100
        || Number(scopeInput.fromLevel) > Number(scopeInput.toLevel)) {
        throw new Error(`${label}[${index}].scope level range must be an inclusive range from 1 to 100.`);
      }
      scope = { fromLevel: Number(scopeInput.fromLevel), toLevel: Number(scopeInput.toLevel) };
    }
    return {
      id,
      domain: claim.domain as Poe1RouteCoverageDomain,
      scope,
      support: claim.support,
      summary: boundedText(claim.summary, `${label}[${index}].summary`, 1_000),
      sourceIds: sourceIds(claim.sourceIds, `${label}[${index}].sourceIds`, knownSources),
    };
  });

  for (let index = 0; index < claims.length; index += 1) {
    for (let otherIndex = index + 1; otherIndex < claims.length; otherIndex += 1) {
      const current = claims[index];
      const other = claims[otherIndex];
      if (current.domain !== other.domain) continue;
      const currentLevelScope = typeof current.scope.fromLevel === "number"
        ? current.scope as Extract<Poe1RouteCoverageScope, { fromLevel: number }>
        : undefined;
      const otherLevelScope = typeof other.scope.fromLevel === "number"
        ? other.scope as Extract<Poe1RouteCoverageScope, { fromLevel: number }>
        : undefined;
      if (currentLevelScope && otherLevelScope
        && currentLevelScope.fromLevel <= otherLevelScope.toLevel && otherLevelScope.fromLevel <= currentLevelScope.toLevel) {
        throw new Error(`${label} has overlapping level ranges for ${current.domain}.`);
      }
      const currentStageScope = Array.isArray(current.scope.stages)
        ? current.scope as Extract<Poe1RouteCoverageScope, { stages: readonly ProgressionStage[] }>
        : undefined;
      const otherStageScope = Array.isArray(other.scope.stages)
        ? other.scope as Extract<Poe1RouteCoverageScope, { stages: readonly ProgressionStage[] }>
        : undefined;
      if (currentStageScope && otherStageScope
        && currentStageScope.stages.some((progressionStage) => otherStageScope.stages.includes(progressionStage))) {
        throw new Error(`${label} has overlapping progression stages for ${current.domain}.`);
      }
    }
  }
  return claims;
}

function parseAtlasStrategyPlans(
  value: unknown,
  knownSources: ReadonlySet<string>,
  label: string,
): readonly Poe1AtlasStrategyPlan[] {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > MAX_RECORDS) throw new Error(`${label} must be a list with at most ${MAX_RECORDS} entries.`);
  const ids = new Set<string>();
  return value.map((rawPlan, index): Poe1AtlasStrategyPlan => {
    const plan = record(rawPlan, `${label}[${index}]`);
    const id = boundedText(plan.id, `${label}[${index}].id`, 80);
    if (!/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(id) || ids.has(id)) throw new Error(`${label}[${index}].id is invalid or duplicated.`);
    ids.add(id);
    if (plan.stage !== "early_mapping" && plan.stage !== "atlas") {
      throw new Error(`${label}[${index}].stage must be early_mapping or atlas.`);
    }
    if (!Array.isArray(plan.milestones) || plan.milestones.length === 0 || plan.milestones.length > 10) {
      throw new Error(`${label}[${index}].milestones must contain between 1 and 10 Atlas point milestones.`);
    }
    let previousPoints = 0;
    const milestones = plan.milestones.map((rawMilestone, milestoneIndex) => {
      const milestone = record(rawMilestone, `${label}[${index}].milestones[${milestoneIndex}]`);
      if (!Number.isInteger(milestone.atlasPoints) || Number(milestone.atlasPoints) < 1 || Number(milestone.atlasPoints) > 200) {
        throw new Error(`${label}[${index}].milestones[${milestoneIndex}].atlasPoints must be an integer from 1 to 200.`);
      }
      const atlasPoints = Number(milestone.atlasPoints);
      if (atlasPoints <= previousPoints) throw new Error(`${label}[${index}].milestones must be ordered by increasing Atlas points.`);
      previousPoints = atlasPoints;
      const steps = textList(milestone.steps, `${label}[${index}].milestones[${milestoneIndex}].steps`, MAX_STEPS);
      if (steps.length === 0) throw new Error(`${label}[${index}].milestones[${milestoneIndex}].steps must include at least one action.`);
      return { atlasPoints, steps };
    });
    return {
      id,
      title: boundedText(plan.title, `${label}[${index}].title`, 200),
      stage: plan.stage,
      appliesWhen: boundedText(plan.appliesWhen, `${label}[${index}].appliesWhen`, 1_000),
      objective: boundedText(plan.objective, `${label}[${index}].objective`, 1_000),
      farmFocus: textList(plan.farmFocus, `${label}[${index}].farmFocus`, MAX_STEPS),
      prerequisites: textList(plan.prerequisites, `${label}[${index}].prerequisites`, MAX_STEPS),
      milestones,
      cautions: textList(plan.cautions, `${label}[${index}].cautions`, MAX_STEPS),
      stopCondition: boundedText(plan.stopCondition, `${label}[${index}].stopCondition`, 1_000),
      sourceIds: sourceIds(plan.sourceIds, `${label}[${index}].sourceIds`, knownSources),
    };
  });
}

function parseAcquisitionRoutes(value: unknown, knownSources: ReadonlySet<string>): readonly Poe1AcquisitionRoute[] {
  if (!Array.isArray(value) || value.length > MAX_RECORDS) throw new Error(`acquisitionRoutes must be a list with at most ${MAX_RECORDS} entries.`);
  const ids = new Set<string>();
  return value.map((entry, index) => {
    const input = record(entry, `acquisitionRoutes[${index}]`);
    const id = boundedText(input.id, `acquisitionRoutes[${index}].id`, 80);
    if (!/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(id) || ids.has(id)) throw new Error(`acquisitionRoutes[${index}].id is invalid or duplicated.`);
    ids.add(id);
    const method = input.method;
    if (!["campaign", "vendor", "gambling", "drop", "divination_card", "league_mechanic", "boss", "atlas"].includes(String(method))) {
      throw new Error(`acquisitionRoutes[${index}].method is not supported by the SSF route planner.`);
    }
    const atlasNodeNames = input.atlasNodeNames === undefined ? [] : textList(input.atlasNodeNames, `acquisitionRoutes[${index}].atlasNodeNames`, 60);
    const atlasShareUrl = input.atlasShareUrl === undefined
      ? undefined
      : parseAtlasTreeShareUrl(boundedText(input.atlasShareUrl, `acquisitionRoutes[${index}].atlasShareUrl`, 16_000)).sourceUrl;
    const yieldSamples = parseYieldSamples(input.yieldSamples, `acquisitionRoutes[${index}].yieldSamples`, knownSources);
    const estimate = parseRouteEstimate(input.estimate, `acquisitionRoutes[${index}].estimate`, knownSources);
    const match = acquisitionRouteMatch(input.match, `acquisitionRoutes[${index}].match`);
    const appliesWhen = input.appliesWhen === undefined ? undefined : boundedText(input.appliesWhen, `acquisitionRoutes[${index}].appliesWhen`, 1_000);
    if (match.anyGem && method !== "vendor") {
      throw new Error(`acquisitionRoutes[${index}].match.anyGem is supported only for conditional vendor-stock checks.`);
    }
    if (match.anyGem && !appliesWhen) {
      throw new Error(`acquisitionRoutes[${index}].appliesWhen is required when match.anyGem is true.`);
    }
    if ((input.atlasTreeName !== undefined || atlasNodeNames.length > 0) && !atlasShareUrl) {
      throw new Error(`acquisitionRoutes[${index}] must include a validated GGG Atlas share URL when naming an Atlas setup.`);
    }
    return {
      id,
      match,
      stage: stage(input.stage, `acquisitionRoutes[${index}].stage`),
      method: method as Poe1AcquisitionRoute["method"],
      title: boundedText(input.title, `acquisitionRoutes[${index}].title`, 200),
      ...(appliesWhen ? { appliesWhen } : {}),
      steps: textList(input.steps, `acquisitionRoutes[${index}].steps`, MAX_STEPS),
      ...(input.atlasTreeName === undefined ? {} : { atlasTreeName: boundedText(input.atlasTreeName, `acquisitionRoutes[${index}].atlasTreeName`, 160) }),
      ...(atlasNodeNames.length ? { atlasNodeNames } : {}),
      ...(atlasShareUrl ? { atlasShareUrl } : {}),
      ...(input.mechanicPlanId === undefined ? {} : { mechanicPlanId: boundedText(input.mechanicPlanId, `acquisitionRoutes[${index}].mechanicPlanId`, 80) }),
      ...(yieldSamples.length ? { yieldSamples } : {}),
      ...(estimate ? { estimate } : {}),
      sourceIds: sourceIds(input.sourceIds, `acquisitionRoutes[${index}].sourceIds`, knownSources),
    };
  });
}

function parseMechanicPlans(value: unknown, knownSources: ReadonlySet<string>): readonly Poe1MechanicPlan[] {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > MAX_RECORDS) throw new Error(`mechanicPlans must be a list with at most ${MAX_RECORDS} entries.`);
  const ids = new Set<string>();
  return value.map((entry, index) => {
    const input = record(entry, `mechanicPlans[${index}]`);
    const id = boundedText(input.id, `mechanicPlans[${index}].id`, 80);
    const mechanicId = boundedText(input.mechanicId, `mechanicPlans[${index}].mechanicId`, 80);
    if (!/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(id) || ids.has(id)) throw new Error(`mechanicPlans[${index}].id is invalid or duplicated.`);
    if (!/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(mechanicId)) throw new Error(`mechanicPlans[${index}].mechanicId is invalid.`);
    ids.add(id);
    const atlasNodeNames = input.atlasNodeNames === undefined ? [] : textList(input.atlasNodeNames, `mechanicPlans[${index}].atlasNodeNames`, 60);
    const atlasShareUrl = input.atlasShareUrl === undefined
      ? undefined
      : parseAtlasTreeShareUrl(boundedText(input.atlasShareUrl, `mechanicPlans[${index}].atlasShareUrl`, 16_000)).sourceUrl;
    if ((input.atlasTreeName !== undefined || atlasNodeNames.length > 0) && !atlasShareUrl) {
      throw new Error(`mechanicPlans[${index}] must include a validated GGG Atlas share URL when naming an Atlas setup.`);
    }
    if (!Array.isArray(input.decisionRules) || input.decisionRules.length > MAX_STEPS) {
      throw new Error(`mechanicPlans[${index}].decisionRules must be a list with at most ${MAX_STEPS} entries.`);
    }
    const decisionRules = input.decisionRules.map((rawRule, ruleIndex) => {
      const rule = record(rawRule, `mechanicPlans[${index}].decisionRules[${ruleIndex}]`);
      return {
        when: boundedText(rule.when, `mechanicPlans[${index}].decisionRules[${ruleIndex}].when`, 1_000),
        do: boundedText(rule.do, `mechanicPlans[${index}].decisionRules[${ruleIndex}].do`, 1_000),
      };
    });
    return {
      id,
      mechanicId,
      name: boundedText(input.name, `mechanicPlans[${index}].name`, 160),
      match: exactMatch(input.match, `mechanicPlans[${index}].match`),
      stage: stage(input.stage, `mechanicPlans[${index}].stage`),
      objective: boundedText(input.objective, `mechanicPlans[${index}].objective`, 1_000),
      prerequisites: textList(input.prerequisites, `mechanicPlans[${index}].prerequisites`, MAX_STEPS),
      setupSteps: textList(input.setupSteps, `mechanicPlans[${index}].setupSteps`, MAX_STEPS),
      executionSteps: textList(input.executionSteps, `mechanicPlans[${index}].executionSteps`, MAX_STEPS),
      decisionRules,
      stopCondition: boundedText(input.stopCondition, `mechanicPlans[${index}].stopCondition`, 1_000),
      ...(input.atlasTreeName === undefined ? {} : { atlasTreeName: boundedText(input.atlasTreeName, `mechanicPlans[${index}].atlasTreeName`, 160) }),
      ...(atlasNodeNames.length ? { atlasNodeNames } : {}),
      ...(atlasShareUrl ? { atlasShareUrl } : {}),
      sourceIds: sourceIds(input.sourceIds, `mechanicPlans[${index}].sourceIds`, knownSources),
    };
  });
}

function validateMechanicPlanReferences(
  routes: readonly Poe1AcquisitionRoute[],
  plans: readonly Poe1MechanicPlan[],
): void {
  const plansById = new Map(plans.map((plan) => [plan.id, plan]));
  for (const route of routes) {
    if (!route.mechanicPlanId) continue;
    if (route.method !== "league_mechanic") throw new Error(`acquisitionRoutes[${route.id}] can reference a mechanic plan only when method is league_mechanic.`);
    const plan = plansById.get(route.mechanicPlanId);
    if (!plan) throw new Error(`acquisitionRoutes[${route.id}] references a mechanic plan that is not declared in mechanicPlans.`);
    if (plan.stage !== route.stage) throw new Error(`acquisitionRoutes[${route.id}] and mechanicPlans[${plan.id}] must use the same progression stage.`);
    if (!matchesIntersect(route.match, plan.match)) throw new Error(`acquisitionRoutes[${route.id}] and mechanicPlans[${plan.id}] must share an exact item or base target.`);
  }
}

function matchesIntersect(
  left: Poe1AcquisitionRoute["match"],
  right: Poe1AcquisitionRoute["match"],
): boolean {
  const leftTargets = new Set([...(left.itemNames ?? []), ...(left.baseTypes ?? [])].map(poe1Provider.normalizeItemIdentity));
  return [...(right.itemNames ?? []), ...(right.baseTypes ?? [])]
    .some((target) => leftTargets.has(poe1Provider.normalizeItemIdentity(target)));
}

function parseCraftPlans(value: unknown, knownSources: ReadonlySet<string>): readonly Poe1CraftPlan[] {
  if (!Array.isArray(value) || value.length > MAX_RECORDS) throw new Error(`craftPlans must be a list with at most ${MAX_RECORDS} entries.`);
  const ids = new Set<string>();
  return value.map((entry, index) => {
    const input = record(entry, `craftPlans[${index}]`);
    const id = boundedText(input.id, `craftPlans[${index}].id`, 80);
    if (!/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(id) || ids.has(id)) throw new Error(`craftPlans[${index}].id is invalid or duplicated.`);
    ids.add(id);
    if (!Array.isArray(input.materials) || input.materials.length > 40) throw new Error(`craftPlans[${index}].materials must be a list with at most 40 entries.`);
    const materialNames = new Set<string>();
    const materials = input.materials.map((rawMaterial, materialIndex) => {
      const material = record(rawMaterial, `craftPlans[${index}].materials[${materialIndex}]`);
      const materialName = boundedText(material.name, `craftPlans[${index}].materials[${materialIndex}].name`, 200);
      const normalizedName = poe1Provider.normalizeItemIdentity(materialName);
      if (materialNames.has(normalizedName)) throw new Error(`craftPlans[${index}].materials contains duplicate names.`);
      materialNames.add(normalizedName);
      if (!Number.isInteger(material.quantity) || Number(material.quantity) < 1 || Number(material.quantity) > 1_000_000) {
        throw new Error(`craftPlans[${index}].materials[${materialIndex}].quantity must be a positive integer.`);
      }
      return { name: materialName, quantity: Number(material.quantity) };
    });
    const requiredItemLevel = input.requiredItemLevel;
    if (requiredItemLevel !== undefined && (!Number.isInteger(requiredItemLevel) || Number(requiredItemLevel) < 1 || Number(requiredItemLevel) > 100)) {
      throw new Error(`craftPlans[${index}].requiredItemLevel must be an integer from 1 to 100.`);
    }
    const estimate = parseCraftEstimate(input.estimate, `craftPlans[${index}].estimate`, knownSources);
    return {
      id,
      match: exactMatch(input.match, `craftPlans[${index}].match`),
      stage: stage(input.stage, `craftPlans[${index}].stage`),
      title: boundedText(input.title, `craftPlans[${index}].title`, 200),
      baseType: boundedText(input.baseType, `craftPlans[${index}].baseType`, 200),
      ...(requiredItemLevel === undefined ? {} : { requiredItemLevel: Number(requiredItemLevel) }),
      prerequisites: textList(input.prerequisites, `craftPlans[${index}].prerequisites`, MAX_STEPS),
      materials,
      steps: textList(input.steps, `craftPlans[${index}].steps`, MAX_STEPS),
      stopCondition: boundedText(input.stopCondition, `craftPlans[${index}].stopCondition`),
      ...(estimate ? { estimate } : {}),
      sourceIds: sourceIds(input.sourceIds, `craftPlans[${index}].sourceIds`, knownSources),
    };
  });
}

function exactTargetSet(goal: ItemGoal): Set<string> {
  return new Set([...(goal.match.itemNames ?? []), ...(goal.match.baseTypes ?? [])]
    .map(poe1Provider.normalizeItemIdentity)
    .filter(Boolean));
}

function exactRouteMatch(goal: ItemGoal, match: Poe1AcquisitionRoute["match"]): boolean {
  const targets = exactTargetSet(goal);
  return [...(match.itemNames ?? []), ...(match.baseTypes ?? [])]
    .some((candidate) => targets.has(poe1Provider.normalizeItemIdentity(candidate)));
}

export function acquisitionRoutesForGoal(goal: ItemGoal, pack?: Poe1RouteKnowledgePack | null): readonly Poe1AcquisitionRoute[] {
  if (!pack || (goal.match.itemNames?.length ?? 0) + (goal.match.baseTypes?.length ?? 0) === 0) return [];
  return pack.acquisitionRoutes.filter((route) => exactRouteMatch(goal, route.match));
}

/** Exact-name gem routes are separate from equipment goal matching. */
export function acquisitionRoutesForGemName(gemName: string, pack?: Poe1RouteKnowledgePack | null): readonly Poe1AcquisitionRoute[] {
  if (!pack || !gemName.trim()) return [];
  const target = poe1Provider.normalizeItemIdentity(gemName);
  return pack.acquisitionRoutes.filter((route) =>
    route.match.anyGem === true
      || (route.match.gemNames ?? []).some((candidate) => poe1Provider.normalizeItemIdentity(candidate) === target),
  );
}

export function craftPlanForGoal(goal: ItemGoal, pack?: Poe1RouteKnowledgePack | null): Poe1CraftPlan | undefined {
  if (!pack || (goal.match.itemNames?.length ?? 0) + (goal.match.baseTypes?.length ?? 0) === 0) return undefined;
  return pack.craftPlans.find((plan) => exactRouteMatch(goal, plan.match));
}

export function mechanicPlanById(id: string | undefined, pack?: Poe1RouteKnowledgePack | null): Poe1MechanicPlan | undefined {
  if (!id || !pack) return undefined;
  return pack.mechanicPlans.find((plan) => plan.id === id);
}

export function progressionPlansForBuild(build: BuildManifest, pack?: Poe1RouteKnowledgePack | null): readonly Poe1ProgressionPlan[] {
  if (!pack) return [];
  const activeGroups = build.skills?.groups.length
    ? build.skills.groups
    : build.skillSets?.find((set) => set.isActive)?.groups ?? [];
  const mainSkillName = build.skills?.mainSkillName
    ?? activeGroups.find((group) => group.isMainSkillGroup)?.mainSkillName;
  const mainGroup = activeGroups.find((group) => group.isMainSkillGroup);
  const mainActiveGems = mainGroup?.gems.filter((gem) => gem.role === "other" && gem.name) ?? [];
  const selectedMainGem = mainActiveGems[(mainGroup?.mainActiveSkillIndex ?? 1) - 1];
  const mainSkillId = mainGroup?.enabled !== false && selectedMainGem?.enabled !== false
    ? selectedMainGem?.skillId
    : undefined;
  const normalize = poe1Provider.normalizeItemIdentity;
  const activeSkillNames = new Set<string>();
  const activeSkillIds = new Set<string>();
  if (mainSkillName) activeSkillNames.add(normalize(mainSkillName));
  for (const group of activeGroups) {
    if (group.enabled === false) continue;
    if (group.mainSkillName) activeSkillNames.add(normalize(group.mainSkillName));
    const enabledGems = group.gems.filter((gem) => gem.enabled !== false && gem.name);
    for (const gem of enabledGems) activeSkillNames.add(normalize(gem.name!));
    for (const gem of group.gems) {
      if (gem.enabled !== false && gem.skillId) activeSkillIds.add(gem.skillId);
    }
    if (!group.gems.length) {
      for (const name of group.supportGemNames) activeSkillNames.add(normalize(name));
    }
  }
  if (!activeGroups.length) {
    for (const name of build.skills?.supportGemNames ?? []) activeSkillNames.add(normalize(name));
  }
  const matches = pack.progressionPlans.filter((plan) =>
    (!plan.match.className || normalize(plan.match.className) === normalize(build.className ?? ""))
    && (!plan.match.ascendancy || normalize(plan.match.ascendancy) === normalize(build.ascendancy ?? ""))
    && (!plan.match.mainSkillName || normalize(plan.match.mainSkillName) === normalize(mainSkillName ?? ""))
    && (!plan.match.mainSkillId || plan.match.mainSkillId === mainSkillId)
    && (plan.match.requiredSkillNames ?? []).every((name) => activeSkillNames.has(normalize(name)))
    && (plan.match.requiredSkillIds ?? []).every((skillId) => activeSkillIds.has(skillId)),
  );
  if (matches.length < 2) return matches;
  const specificity = (plan: Poe1ProgressionPlan) => Object.values(plan.match).filter(Boolean).length;
  const bestSpecificity = Math.max(...matches.map(specificity));
  return matches.filter((plan) => specificity(plan) === bestSpecificity);
}

/** Apply one best-matching path; equally specific alternatives need a player choice. */
export function selectedProgressionPlansForBuild(
  build: BuildManifest,
  pack: Poe1RouteKnowledgePack | null | undefined,
  selectedPlanId?: string,
): readonly Poe1ProgressionPlan[] {
  const matches = progressionPlansForBuild(build, pack);
  if (matches.length <= 1) return matches;
  const selected = matches.find((plan) => plan.id === selectedPlanId);
  return selected ? [selected] : [];
}

/**
 * Resolve guide context for a selected build pair. If the selected target has
 * no exact guide match, allow the ACTIVE guide plan to carry forward only when
 * both saved setups have the same class and ascendancy; this supports sourced
 * transitions without applying one archetype's route to another.
 */
export function progressionPlansForBuildPair(
  build: BuildManifest,
  currentBuild: BuildManifest | undefined,
  pack: Poe1RouteKnowledgePack | null | undefined,
  selectedPlanId?: string,
): readonly Poe1ProgressionPlan[] {
  const candidates = progressionPlanCandidatesForBuildPair(build, currentBuild, pack);
  if (candidates.length <= 1) return candidates;
  const selected = candidates.find((plan) => plan.id === selectedPlanId);
  return selected ? [selected] : [];
}

/** Resolve applicable guide candidates without making a choice between variants. */
export function progressionPlanCandidatesForBuildPair(
  build: BuildManifest,
  currentBuild: BuildManifest | undefined,
  pack: Poe1RouteKnowledgePack | null | undefined,
): readonly Poe1ProgressionPlan[] {
  const targetPlans = progressionPlansForBuild(build, pack);
  if (targetPlans.length) return targetPlans;
  if (build.role === "ACTIVE" || currentBuild?.role !== "ACTIVE" || currentBuild.id === build.id) return [];
  const normalize = poe1Provider.normalizeItemIdentity;
  if (!build.className || !currentBuild.className || normalize(build.className) !== normalize(currentBuild.className)) return [];
  if (!build.ascendancy || !currentBuild.ascendancy || normalize(build.ascendancy) !== normalize(currentBuild.ascendancy)) return [];
  return progressionPlansForBuild(currentBuild, pack);
}
