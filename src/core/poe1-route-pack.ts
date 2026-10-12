import { poe1Provider } from "./game-provider";
import { parseAtlasTreeShareUrl } from "./atlas-tree-import";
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
  };
  readonly stage: ProgressionStage;
  readonly method: "campaign" | "vendor" | "drop" | "divination_card" | "league_mechanic" | "boss" | "atlas";
  readonly title: string;
  readonly steps: readonly string[];
  readonly atlasTreeName?: string;
  readonly atlasNodeNames?: readonly string[];
  readonly atlasShareUrl?: string;
  /** Optional detailed operating playbook for a league-mechanic route. */
  readonly mechanicPlanId?: string;
  readonly sourceIds: readonly string[];
}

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
  };
  readonly checkpoints: readonly Poe1ProgressionCheckpoint[];
  /** Claims about what this pack actually covers; absent claims mean unknown/uncovered. */
  readonly coverage: readonly Poe1ProgressionCoverageClaim[];
  /** Build-specific, stage-scoped Atlas/farming strategy; distinct from a level checkpoint. */
  readonly atlasStrategies: readonly Poe1AtlasStrategyPlan[];
}

export const POE1_ROUTE_COVERAGE_DOMAINS = [
  "leveling",
  "skill_setup",
  "character_tree",
  "gear",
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
const VALID_ROUTE_COVERAGE_DOMAINS = new Set<string>(POE1_ROUTE_COVERAGE_DOMAINS);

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
  if (itemNames.length + baseTypes.length === 0) throw new Error(`${label} needs at least one exact item name or base type.`);
  return {
    ...(itemNames.length ? { itemNames } : {}),
    ...(baseTypes.length ? { baseTypes } : {}),
  };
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
    const checkedOn = source.checkedOn === undefined ? undefined : boundedText(source.checkedOn, `sources[${index}].checkedOn`, 10);
    if (checkedOn !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(checkedOn)) throw new Error(`sources[${index}].checkedOn must use YYYY-MM-DD.`);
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
  return { schemaVersion: 1, game: "poe1", id, name, contentVersion, sources, acquisitionRoutes, craftPlans, mechanicPlans, progressionPlans };
}

function parseProgressionPlans(value: unknown, knownSources: ReadonlySet<string>): readonly Poe1ProgressionPlan[] {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > MAX_RECORDS) throw new Error(`progressionPlans must be a list with at most ${MAX_RECORDS} entries.`);
  const planIds = new Set<string>();
  const selectorSpecs: Poe1ProgressionPlan["match"][] = [];
  return value.map((entry, index) => {
    const input = record(entry, `progressionPlans[${index}]`);
    const id = boundedText(input.id, `progressionPlans[${index}].id`, 80);
    if (!/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(id) || planIds.has(id)) throw new Error(`progressionPlans[${index}].id is invalid or duplicated.`);
    planIds.add(id);
    const matchInput = record(input.match, `progressionPlans[${index}].match`);
    const match = {
      ...(matchInput.className === undefined ? {} : { className: boundedText(matchInput.className, `progressionPlans[${index}].match.className`, 100) }),
      ...(matchInput.ascendancy === undefined ? {} : { ascendancy: boundedText(matchInput.ascendancy, `progressionPlans[${index}].match.ascendancy`, 100) }),
      ...(matchInput.mainSkillName === undefined ? {} : { mainSkillName: boundedText(matchInput.mainSkillName, `progressionPlans[${index}].match.mainSkillName`, 160) }),
    };
    if (!match.className && !match.ascendancy && !match.mainSkillName) {
      throw new Error(`progressionPlans[${index}].match needs a className, ascendancy, or mainSkillName selector.`);
    }
    const normalizedMatch = Object.fromEntries(Object.entries(match)
      .filter((entry): entry is [string, string] => Boolean(entry[1]))
      .map(([key, value]) => [key, poe1Provider.normalizeItemIdentity(value)]));
    const specificity = Object.keys(normalizedMatch).length;
    const overlapsSameSpecificity = selectorSpecs.some((otherMatch) => {
      const normalizedOther = Object.fromEntries(Object.entries(otherMatch)
        .filter((entry): entry is [string, string] => Boolean(entry[1]))
        .map(([key, value]) => [key, poe1Provider.normalizeItemIdentity(value)]));
      if (Object.keys(normalizedOther).length !== specificity) return false;
      return Object.entries(normalizedMatch).every(([key, value]) =>
        normalizedOther[key] === undefined || normalizedOther[key] === value,
      );
    });
    if (overlapsSameSpecificity) {
      throw new Error(`progressionPlans[${index}].match overlaps another equally specific plan; add a selector or represent variants within one plan.`);
    }
    selectorSpecs.push(match);
    if (!Array.isArray(input.checkpoints) || input.checkpoints.length === 0 || input.checkpoints.length > 100) {
      throw new Error(`progressionPlans[${index}].checkpoints must contain between 1 and 100 entries.`);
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
    return {
      id,
      name: boundedText(input.name, `progressionPlans[${index}].name`, 160),
      match,
      checkpoints,
      coverage,
      atlasStrategies,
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
    if (!["campaign", "vendor", "drop", "divination_card", "league_mechanic", "boss", "atlas"].includes(String(method))) {
      throw new Error(`acquisitionRoutes[${index}].method is not supported by the SSF route planner.`);
    }
    const atlasNodeNames = input.atlasNodeNames === undefined ? [] : textList(input.atlasNodeNames, `acquisitionRoutes[${index}].atlasNodeNames`, 60);
    const atlasShareUrl = input.atlasShareUrl === undefined
      ? undefined
      : parseAtlasTreeShareUrl(boundedText(input.atlasShareUrl, `acquisitionRoutes[${index}].atlasShareUrl`, 16_000)).sourceUrl;
    if ((input.atlasTreeName !== undefined || atlasNodeNames.length > 0) && !atlasShareUrl) {
      throw new Error(`acquisitionRoutes[${index}] must include a validated GGG Atlas share URL when naming an Atlas setup.`);
    }
    return {
      id,
      match: exactMatch(input.match, `acquisitionRoutes[${index}].match`),
      stage: stage(input.stage, `acquisitionRoutes[${index}].stage`),
      method: method as Poe1AcquisitionRoute["method"],
      title: boundedText(input.title, `acquisitionRoutes[${index}].title`, 200),
      steps: textList(input.steps, `acquisitionRoutes[${index}].steps`, MAX_STEPS),
      ...(input.atlasTreeName === undefined ? {} : { atlasTreeName: boundedText(input.atlasTreeName, `acquisitionRoutes[${index}].atlasTreeName`, 160) }),
      ...(atlasNodeNames.length ? { atlasNodeNames } : {}),
      ...(atlasShareUrl ? { atlasShareUrl } : {}),
      ...(input.mechanicPlanId === undefined ? {} : { mechanicPlanId: boundedText(input.mechanicPlanId, `acquisitionRoutes[${index}].mechanicPlanId`, 80) }),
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
  const mainSkillName = build.skills?.mainSkillName
    ?? build.skillSets?.flatMap((set) => set.groups).find((group) => group.isMainSkillGroup)?.mainSkillName;
  const normalize = poe1Provider.normalizeItemIdentity;
  const matches = pack.progressionPlans.filter((plan) =>
    (!plan.match.className || normalize(plan.match.className) === normalize(build.className ?? ""))
    && (!plan.match.ascendancy || normalize(plan.match.ascendancy) === normalize(build.ascendancy ?? ""))
    && (!plan.match.mainSkillName || normalize(plan.match.mainSkillName) === normalize(mainSkillName ?? "")),
  );
  if (matches.length < 2) return matches;
  const specificity = (plan: Poe1ProgressionPlan) => Object.values(plan.match).filter(Boolean).length;
  const bestSpecificity = Math.max(...matches.map(specificity));
  return matches.filter((plan) => specificity(plan) === bestSpecificity);
}
