import type { EquippedItemFact } from "./types";

const MAX_SOURCES = 128;
const MAX_MODIFIERS = 20_000;
const MAX_BASE_ITEMS = 20_000;
const MAX_TRANSLATIONS_PER_MODIFIER = 16;
const MAX_TEXT_LENGTH = 500;
const MAX_LIST_ENTRIES = 64;
const MAX_WEIGHT_ENTRIES = 256;
const MAX_VALUE_PLACEHOLDERS = 8;

export type ModifierReuseStatus = "review_only" | "approved_local_use" | "approved_redistribution" | "unknown";
export type ModifierReviewStatus = "proposed" | "reviewed";

export interface Poe1ModifierReferenceSource {
  readonly id: string;
  readonly title: string;
  readonly url: string;
  readonly checkedOn: string;
  readonly revision?: string;
  readonly reuseStatus: ModifierReuseStatus;
}

export interface Poe1ModifierValueRange {
  readonly minimum: number;
  readonly maximum: number;
}

export interface Poe1ModifierSpawnWeight {
  readonly tag: string;
  readonly weight: number;
}

export interface Poe1ModifierBaseItem {
  readonly baseType: string;
  readonly itemClass: string;
  readonly tags: readonly string[];
  readonly sourceIds: readonly string[];
}

export interface Poe1ModifierTranslation {
  /** Literal source wording with numeric values represented by `{value}`. */
  readonly template: string;
  /** Inclusive value ranges, in placeholder order, when the source provides them. */
  readonly valueRanges?: readonly Poe1ModifierValueRange[];
}

export interface Poe1ModifierReferenceEntry {
  readonly id: string;
  readonly name: string;
  /** A source-provided tier label; never inferred from value or modifier ID. */
  readonly tierLabel?: string;
  readonly itemClasses?: readonly string[];
  readonly baseTypes?: readonly string[];
  readonly uniqueNames?: readonly string[];
  readonly minimumItemLevel?: number;
  readonly maximumItemLevel?: number;
  readonly generationType?: "prefix" | "suffix" | "implicit" | "crafted" | "unknown";
  /** Prefix/suffix occupancy for existing crafted modifiers when known from the source. */
  readonly affixType?: "prefix" | "suffix";
  /** Tags contributed to the current item's spawn state, when source data provides them. */
  readonly addsTags?: readonly string[];
  readonly groups?: readonly string[];
  readonly spawnWeights?: readonly Poe1ModifierSpawnWeight[];
  readonly generationWeights?: readonly Poe1ModifierSpawnWeight[];
  readonly translations: readonly Poe1ModifierTranslation[];
  readonly sourceIds: readonly string[];
  readonly reviewStatus: ModifierReviewStatus;
}

export interface Poe1NormalAffixPool {
  readonly baseType: string;
  readonly itemClass: string;
  readonly itemLevel: number;
  readonly generationType: "prefix" | "suffix";
  readonly completeness: "complete" | "partial";
  readonly modifierIds: readonly string[];
  readonly sourceIds: readonly string[];
}

/** A local, patch-pinned reference snapshot. The resolver never fetches it. */
export interface Poe1ModifierReferenceDataset {
  readonly schemaVersion: 1;
  readonly game: "poe1";
  readonly id: string;
  readonly patchVersion: string;
  readonly sources: readonly Poe1ModifierReferenceSource[];
  readonly modifiers: readonly Poe1ModifierReferenceEntry[];
  readonly baseItems?: readonly Poe1ModifierBaseItem[];
  /** Optional complete/partial normal-affix pools for exact base and item-level contexts. */
  readonly normalAffixPools?: readonly Poe1NormalAffixPool[];
}

export interface Poe1ModifierItemContext {
  readonly patchVersion?: string;
  readonly itemClass?: string;
  readonly baseType?: string;
  readonly uniqueName?: string;
  readonly itemLevel?: number;
}

export interface Poe1ModifierCandidateMatch {
  readonly modifierId: string;
  readonly name: string;
  readonly values: readonly number[];
  readonly valueRanges?: readonly Poe1ModifierValueRange[];
  readonly tierLabel?: string;
  readonly groups?: readonly string[];
  readonly minimumItemLevel?: number;
  readonly maximumItemLevel?: number;
  readonly baseSpawnPool: {
    readonly status: "normal_pool" | "excluded_from_normal_pool" | "unknown";
    readonly weight?: number;
    readonly tag?: string;
    readonly sourceIds?: readonly string[];
    readonly reason?: "base_not_in_snapshot" | "ambiguous_base" | "spawn_weights_unavailable" | "base_tags_do_not_resolve_pool" | "generation_weights_require_item_state";
  };
  readonly sourceIds: readonly string[];
  readonly reviewStatus: ModifierReviewStatus;
  readonly missingContext: readonly ("itemClass" | "baseType" | "uniqueName" | "itemLevel")[];
  readonly generationType?: Poe1ModifierReferenceEntry["generationType"];
}

export type Poe1ModifierResolutionStatus =
  | "matched"
  | "ambiguous"
  | "unmatched"
  | "needs_context"
  | "needs_review"
  | "patch_mismatch";

export interface Poe1ModifierLineResolution {
  readonly line: string;
  readonly datasetId: string;
  readonly patchVersion: string;
  readonly status: Poe1ModifierResolutionStatus;
  readonly reason?:
    | "no_template_match"
    | "no_eligible_candidate"
    | "missing_patch_version"
    | "dataset_patch_mismatch"
    | "missing_item_context"
    | "candidate_review_incomplete";
  readonly missingContext?: readonly string[];
  readonly candidates: readonly Poe1ModifierCandidateMatch[];
}

type PlainRecord = Record<string, unknown>;

function record(value: unknown, label: string): PlainRecord {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(`${label} must be an object.`);
  return value as PlainRecord;
}

function boundedText(value: unknown, label: string, maximum = MAX_TEXT_LENGTH): string {
  if (typeof value !== "string" || !value.trim() || value.length > maximum) {
    throw new Error(`${label} must be non-empty text no longer than ${maximum} characters.`);
  }
  return value.trim();
}

function idText(value: unknown, label: string): string {
  const id = boundedText(value, label, 120);
  if (!/^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(id)) throw new Error(`${label} contains unsupported characters.`);
  return id;
}

function stringList(value: unknown, label: string): readonly string[] {
  if (!Array.isArray(value) || value.length > MAX_LIST_ENTRIES) throw new Error(`${label} must be a list with at most ${MAX_LIST_ENTRIES} entries.`);
  const values = value.map((item, index) => boundedText(item, `${label}[${index}]`, 200));
  if (new Set(values.map(normalizeText)).size !== values.length) throw new Error(`${label} must not contain duplicates.`);
  return values;
}

function boundedInteger(value: unknown, label: string, minimum: number, maximum: number): number {
  if (!Number.isInteger(value) || Number(value) < minimum || Number(value) > maximum) {
    throw new Error(`${label} must be an integer from ${minimum} to ${maximum}.`);
  }
  return Number(value);
}

function versionText(value: unknown, label: string): string {
  const version = boundedText(value, label, 40);
  if (!/^3\.\d{1,3}(?:\.\d{1,3})*$/.test(version)) throw new Error(`${label} must be a PoE 1 patch version such as 3.29 or 3.29.1.`);
  return version;
}

function isoDate(value: unknown, label: string): string {
  const date = boundedText(value, label, 10);
  const timestamp = Date.parse(`${date}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(timestamp)
    || new Date(timestamp).toISOString().slice(0, 10) !== date) {
    throw new Error(`${label} must be an ISO date in YYYY-MM-DD format.`);
  }
  return date;
}

function normalizeText(value: string): string {
  return value.normalize("NFKC").replace(/\u00a0/g, " ").replace(/−/g, "-").replace(/[\t ]+/g, " ").trim().toLocaleLowerCase("en-US");
}

function parseSource(value: unknown, index: number): Poe1ModifierReferenceSource {
  const label = `sources[${index}]`;
  const source = record(value, label);
  const id = idText(source.id, `${label}.id`);
  const title = boundedText(source.title, `${label}.title`, 200);
  const url = boundedText(source.url, `${label}.url`, 2_000);
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    throw new Error(`${label}.url must be an HTTPS URL.`);
  }
  if (parsedUrl.protocol !== "https:" || parsedUrl.username || parsedUrl.password) {
    throw new Error(`${label}.url must be an HTTPS URL without embedded credentials.`);
  }
  const reuseStatus = source.reuseStatus;
  if (reuseStatus !== "review_only" && reuseStatus !== "approved_local_use" && reuseStatus !== "approved_redistribution" && reuseStatus !== "unknown") {
    throw new Error(`${label}.reuseStatus is not supported.`);
  }
  return {
    id,
    title,
    url: parsedUrl.toString(),
    checkedOn: isoDate(source.checkedOn, `${label}.checkedOn`),
    ...(source.revision === undefined ? {} : { revision: boundedText(source.revision, `${label}.revision`, 200) }),
    reuseStatus,
  };
}

function parseTranslation(value: unknown, label: string): Poe1ModifierTranslation {
  const translation = record(value, label);
  const template = boundedText(translation.template, `${label}.template`, 400);
  if (/[{}]/.test(template.replaceAll("{value}", ""))) {
    throw new Error(`${label}.template may use only the {value} placeholder.`);
  }
  const placeholderCount = template.match(/\{value\}/g)?.length ?? 0;
  if (placeholderCount > MAX_VALUE_PLACEHOLDERS) throw new Error(`${label}.template has too many numeric placeholders.`);
  let valueRanges: Poe1ModifierValueRange[] | undefined;
  if (translation.valueRanges !== undefined) {
    if (!Array.isArray(translation.valueRanges) || translation.valueRanges.length !== placeholderCount) {
      throw new Error(`${label}.valueRanges must match the number of {value} placeholders.`);
    }
    valueRanges = translation.valueRanges.map((rawRange, index) => {
      const range = record(rawRange, `${label}.valueRanges[${index}]`);
      if (typeof range.minimum !== "number" || !Number.isFinite(range.minimum)
        || typeof range.maximum !== "number" || !Number.isFinite(range.maximum)
        || range.minimum > range.maximum) {
        throw new Error(`${label}.valueRanges[${index}] must have finite minimum and maximum values in order.`);
      }
      return { minimum: range.minimum, maximum: range.maximum };
    });
  }
  return { template, ...(valueRanges ? { valueRanges } : {}) };
}

function parseWeightList(value: unknown, label: string): readonly Poe1ModifierSpawnWeight[] {
  if (!Array.isArray(value) || value.length > MAX_WEIGHT_ENTRIES) {
    throw new Error(`${label} must be a list with at most ${MAX_WEIGHT_ENTRIES} entries.`);
  }
  const weights = value.map((rawWeight, index) => {
    const weight = record(rawWeight, `${label}[${index}]`);
    const tag = boundedText(weight.tag, `${label}[${index}].tag`, 200);
    const amount = boundedInteger(weight.weight, `${label}[${index}].weight`, 0, 1_000_000_000);
    return { tag, weight: amount };
  });
  if (new Set(weights.map((weight) => normalizeText(weight.tag))).size !== weights.length) {
    throw new Error(`${label} must not contain duplicate tags.`);
  }
  return weights;
}

function parseBaseItem(value: unknown, index: number, knownSourceIds: ReadonlySet<string>): Poe1ModifierBaseItem {
  const label = `baseItems[${index}]`;
  const base = record(value, label);
  const tags = stringList(base.tags, `${label}.tags`);
  if (!tags.length) throw new Error(`${label}.tags must contain at least one tag.`);
  const sourceIds = stringList(base.sourceIds, `${label}.sourceIds`);
  if (!sourceIds.length || sourceIds.some((sourceId) => !knownSourceIds.has(sourceId))) {
    throw new Error(`${label}.sourceIds must reference one or more declared sources.`);
  }
  return {
    baseType: boundedText(base.baseType, `${label}.baseType`, 200),
    itemClass: boundedText(base.itemClass, `${label}.itemClass`, 200),
    tags,
    sourceIds,
  };
}

function parseModifier(value: unknown, index: number, knownSourceIds: ReadonlySet<string>): Poe1ModifierReferenceEntry {
  const label = `modifiers[${index}]`;
  const modifier = record(value, label);
  const id = idText(modifier.id, `${label}.id`);
  const name = boundedText(modifier.name, `${label}.name`, 200);
  const translationsInput = modifier.translations;
  if (!Array.isArray(translationsInput) || translationsInput.length < 1 || translationsInput.length > MAX_TRANSLATIONS_PER_MODIFIER) {
    throw new Error(`${label}.translations must contain 1 to ${MAX_TRANSLATIONS_PER_MODIFIER} entries.`);
  }
  const sourceIds = stringList(modifier.sourceIds, `${label}.sourceIds`);
  if (!sourceIds.length || sourceIds.some((sourceId) => !knownSourceIds.has(sourceId))) {
    throw new Error(`${label}.sourceIds must reference one or more declared sources.`);
  }
  const reviewStatus = modifier.reviewStatus;
  if (reviewStatus !== "proposed" && reviewStatus !== "reviewed") throw new Error(`${label}.reviewStatus must be proposed or reviewed.`);
  const generationType = modifier.generationType;
  if (generationType !== undefined && !["prefix", "suffix", "implicit", "crafted", "unknown"].includes(String(generationType))) {
    throw new Error(`${label}.generationType is not supported.`);
  }
  const affixType = modifier.affixType;
  if (affixType !== undefined && affixType !== "prefix" && affixType !== "suffix") {
    throw new Error(`${label}.affixType must be prefix or suffix.`);
  }
  const minimumItemLevel = modifier.minimumItemLevel === undefined
    ? undefined
    : boundedInteger(modifier.minimumItemLevel, `${label}.minimumItemLevel`, 1, 100);
  const maximumItemLevel = modifier.maximumItemLevel === undefined
    ? undefined
    : boundedInteger(modifier.maximumItemLevel, `${label}.maximumItemLevel`, 1, 100);
  if (minimumItemLevel !== undefined && maximumItemLevel !== undefined && minimumItemLevel > maximumItemLevel) {
    throw new Error(`${label}.minimumItemLevel cannot exceed maximumItemLevel.`);
  }
  const tierLabel = modifier.tierLabel === undefined ? undefined : boundedText(modifier.tierLabel, `${label}.tierLabel`, 40);
  const groups = modifier.groups === undefined ? undefined : stringList(modifier.groups, `${label}.groups`);
  const spawnWeights = modifier.spawnWeights === undefined ? undefined : parseWeightList(modifier.spawnWeights, `${label}.spawnWeights`);
  const generationWeights = modifier.generationWeights === undefined ? undefined : parseWeightList(modifier.generationWeights, `${label}.generationWeights`);
  const addsTags = modifier.addsTags === undefined ? undefined : stringList(modifier.addsTags, `${label}.addsTags`);
  return {
    id,
    name,
    ...(tierLabel === undefined ? {} : { tierLabel }),
    ...(modifier.itemClasses === undefined ? {} : { itemClasses: stringList(modifier.itemClasses, `${label}.itemClasses`) }),
    ...(modifier.baseTypes === undefined ? {} : { baseTypes: stringList(modifier.baseTypes, `${label}.baseTypes`) }),
    ...(modifier.uniqueNames === undefined ? {} : { uniqueNames: stringList(modifier.uniqueNames, `${label}.uniqueNames`) }),
    ...(minimumItemLevel === undefined ? {} : { minimumItemLevel }),
    ...(maximumItemLevel === undefined ? {} : { maximumItemLevel }),
    ...(generationType === undefined ? {} : { generationType: generationType as Poe1ModifierReferenceEntry["generationType"] }),
    ...(affixType === undefined ? {} : { affixType }),
    ...(addsTags === undefined ? {} : { addsTags }),
    ...(groups === undefined ? {} : { groups }),
    ...(spawnWeights === undefined ? {} : { spawnWeights }),
    ...(generationWeights === undefined ? {} : { generationWeights }),
    translations: translationsInput.map((translation, translationIndex) => parseTranslation(translation, `${label}.translations[${translationIndex}]`)),
    sourceIds,
    reviewStatus,
  };
}

function parseNormalAffixPool(
  value: unknown,
  index: number,
  knownSourceIds: ReadonlySet<string>,
  modifiersById: ReadonlyMap<string, Poe1ModifierReferenceEntry>,
): Poe1NormalAffixPool {
  const label = `normalAffixPools[${index}]`;
  const pool = record(value, label);
  const generationType = pool.generationType;
  if (generationType !== "prefix" && generationType !== "suffix") {
    throw new Error(`${label}.generationType must be prefix or suffix.`);
  }
  const completeness = pool.completeness;
  if (completeness !== "complete" && completeness !== "partial") {
    throw new Error(`${label}.completeness must be complete or partial.`);
  }
  if (!Array.isArray(pool.modifierIds) || pool.modifierIds.length > MAX_MODIFIERS) {
    throw new Error(`${label}.modifierIds must be a list with at most ${MAX_MODIFIERS} entries.`);
  }
  const modifierIds = pool.modifierIds.map((modifierId, modifierIndex) => idText(modifierId, `${label}.modifierIds[${modifierIndex}]`));
  if (new Set(modifierIds).size !== modifierIds.length) throw new Error(`${label}.modifierIds must not contain duplicates.`);
  for (const modifierId of modifierIds) {
    const modifier = modifiersById.get(modifierId);
    if (!modifier) throw new Error(`${label}.modifierIds references undeclared modifier ${modifierId}.`);
    if (modifier.generationType !== generationType) {
      throw new Error(`${label}.modifierIds entry ${modifierId} must have generationType ${generationType}.`);
    }
  }
  const sourceIds = stringList(pool.sourceIds, `${label}.sourceIds`);
  if (!sourceIds.length || sourceIds.some((sourceId) => !knownSourceIds.has(sourceId))) {
    throw new Error(`${label}.sourceIds must reference one or more declared sources.`);
  }
  return {
    baseType: boundedText(pool.baseType, `${label}.baseType`, 200),
    itemClass: boundedText(pool.itemClass, `${label}.itemClass`, 200),
    itemLevel: boundedInteger(pool.itemLevel, `${label}.itemLevel`, 1, 100),
    generationType,
    completeness,
    modifierIds,
    sourceIds,
  };
}

/** Validate a local snapshot before it is used by the resolver. */
export function parsePoe1ModifierReferenceDataset(value: unknown): Poe1ModifierReferenceDataset {
  const dataset = record(value, "modifier reference dataset");
  if (dataset.schemaVersion !== 1) throw new Error("modifier reference dataset.schemaVersion must be 1.");
  if (dataset.game !== "poe1") throw new Error("modifier reference dataset.game must be poe1.");
  const id = idText(dataset.id, "modifier reference dataset.id");
  const patchVersion = versionText(dataset.patchVersion, "modifier reference dataset.patchVersion");
  if (!Array.isArray(dataset.sources) || dataset.sources.length < 1 || dataset.sources.length > MAX_SOURCES) {
    throw new Error(`modifier reference dataset.sources must contain 1 to ${MAX_SOURCES} entries.`);
  }
  const sources = dataset.sources.map(parseSource);
  const sourceIds = new Set(sources.map((source) => source.id));
  if (sourceIds.size !== sources.length) throw new Error("modifier reference dataset.sources contains duplicate IDs.");
  if (!Array.isArray(dataset.modifiers) || dataset.modifiers.length > MAX_MODIFIERS) {
    throw new Error(`modifier reference dataset.modifiers must be a list with at most ${MAX_MODIFIERS} entries.`);
  }
  const modifiers = dataset.modifiers.map((modifier, index) => parseModifier(modifier, index, sourceIds));
  if (new Set(modifiers.map((modifier) => modifier.id)).size !== modifiers.length) {
    throw new Error("modifier reference dataset.modifiers contains duplicate IDs.");
  }
  let normalAffixPools: Poe1NormalAffixPool[] | undefined;
  if (dataset.normalAffixPools !== undefined) {
    if (!Array.isArray(dataset.normalAffixPools) || dataset.normalAffixPools.length > 256) {
      throw new Error("modifier reference dataset.normalAffixPools must be a list with at most 256 entries.");
    }
    const modifiersById = new Map(modifiers.map((modifier) => [modifier.id, modifier]));
    normalAffixPools = dataset.normalAffixPools.map((pool, index) =>
      parseNormalAffixPool(pool, index, sourceIds, modifiersById));
    const poolKeys = normalAffixPools.map((pool) => [pool.itemClass, pool.baseType, String(pool.itemLevel), pool.generationType]
      .map(normalizeText).join("\u0000"));
    if (new Set(poolKeys).size !== poolKeys.length) {
      throw new Error("modifier reference dataset.normalAffixPools contains duplicate item class, base type, item level, and generation type records.");
    }
  }
  let baseItems: Poe1ModifierBaseItem[] | undefined;
  if (dataset.baseItems !== undefined) {
    if (!Array.isArray(dataset.baseItems) || dataset.baseItems.length > MAX_BASE_ITEMS) {
      throw new Error(`modifier reference dataset.baseItems must be a list with at most ${MAX_BASE_ITEMS} entries.`);
    }
    baseItems = dataset.baseItems.map((base, index) => parseBaseItem(base, index, sourceIds));
    const baseKeys = baseItems.map((base) => `${normalizeText(base.itemClass)}\u0000${normalizeText(base.baseType)}`);
    if (new Set(baseKeys).size !== baseKeys.length) throw new Error("modifier reference dataset.baseItems contains duplicate item class and base type pairs.");
  }
  return {
    schemaVersion: 1,
    game: "poe1",
    id,
    patchVersion,
    sources,
    modifiers,
    ...(baseItems === undefined ? {} : { baseItems }),
    ...(normalAffixPools === undefined ? {} : { normalAffixPools }),
  };
}

const NUMERIC_TOKEN = "([+\\-]?\\s*(?:(?:\\d{1,3}(?:,\\d{3})+)|\\d+)(?:\\.\\d+)?)";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function valuesFromTemplate(line: string, template: string): readonly number[] | undefined {
  const parts = normalizeText(template).split("{value}");
  const pattern = `^${parts.map(escapeRegex).join(NUMERIC_TOKEN)}$`;
  const match = new RegExp(pattern, "i").exec(normalizeText(line));
  if (!match) return undefined;
  const values = match.slice(1).map((rawValue) => Number(rawValue.replace(/[+,\s]/g, "")));
  return values.every(Number.isFinite) ? values : undefined;
}

function includesText(values: readonly string[] | undefined, input: string | undefined): "match" | "mismatch" | "missing" {
  if (!values?.length) return "match";
  if (input === undefined || !input.trim()) return "missing";
  return values.some((value) => normalizeText(value) === normalizeText(input)) ? "match" : "mismatch";
}

function sourceAllowsLocalUse(source: Poe1ModifierReferenceSource | undefined): boolean {
  return source?.reuseStatus === "approved_local_use" || source?.reuseStatus === "approved_redistribution";
}

function baseSpawnPool(
  modifier: Poe1ModifierReferenceEntry,
  context: Poe1ModifierItemContext,
  dataset: Poe1ModifierReferenceDataset,
): Poe1ModifierCandidateMatch["baseSpawnPool"] {
  if (!modifier.spawnWeights?.length) return { status: "unknown", reason: "spawn_weights_unavailable" };
  const baseType = context.baseType?.trim();
  if (!baseType) return { status: "unknown", reason: "base_not_in_snapshot" };
  const matchingBases = (dataset.baseItems ?? []).filter((base) =>
    normalizeText(base.baseType) === normalizeText(baseType)
      && (context.itemClass === undefined || normalizeText(base.itemClass) === normalizeText(context.itemClass)),
  );
  if (matchingBases.length === 0) return { status: "unknown", reason: "base_not_in_snapshot" };
  if (matchingBases.length > 1) return { status: "unknown", reason: "ambiguous_base" };

  const tags = new Set(matchingBases[0]!.tags.map(normalizeText));
  const matchedWeight = modifier.spawnWeights.find((weight) => tags.has(normalizeText(weight.tag)));
  if (!matchedWeight) return { status: "unknown", reason: "base_tags_do_not_resolve_pool" };
  if (matchedWeight.weight > 0 && modifier.generationWeights?.length) {
    return {
      status: "unknown",
      weight: matchedWeight.weight,
      tag: matchedWeight.tag,
      sourceIds: matchingBases[0]!.sourceIds,
      reason: "generation_weights_require_item_state",
    };
  }
  return {
    status: matchedWeight.weight > 0 ? "normal_pool" : "excluded_from_normal_pool",
    weight: matchedWeight.weight,
    tag: matchedWeight.tag,
    sourceIds: matchingBases[0]!.sourceIds,
  };
}

/**
 * Resolve one imported modifier-like line using literal, escaped templates.
 * Similar wording is never treated as a match, and uncertain context stays visible.
 */
export function resolvePoe1ModifierLine(
  line: string,
  context: Poe1ModifierItemContext,
  dataset: Poe1ModifierReferenceDataset,
): Poe1ModifierLineResolution {
  const base = { line, datasetId: dataset.id, patchVersion: dataset.patchVersion };
  if (!context.patchVersion) {
    return { ...base, status: "needs_context", reason: "missing_patch_version", missingContext: ["patchVersion"], candidates: [] };
  }
  if (context.patchVersion !== dataset.patchVersion) {
    return { ...base, status: "patch_mismatch", reason: "dataset_patch_mismatch", candidates: [] };
  }
  const normalizedLine = normalizeText(line);
  if (!normalizedLine || normalizedLine.length > MAX_TEXT_LENGTH) {
    return { ...base, status: "unmatched", reason: "no_template_match", candidates: [] };
  }

  let matchedTranslation = false;
  let rejectedByContext = false;
  const candidates = new Map<string, Poe1ModifierCandidateMatch>();
  for (const modifier of dataset.modifiers) {
    for (const translation of modifier.translations) {
      const values = valuesFromTemplate(normalizedLine, translation.template);
      if (!values) continue;
      matchedTranslation = true;
      if (translation.valueRanges && values.some((value, index) => {
        const range = translation.valueRanges?.[index];
        return !range || value < range.minimum || value > range.maximum;
      })) {
        rejectedByContext = true;
        continue;
      }

      const missingContext: ("itemClass" | "baseType" | "uniqueName" | "itemLevel")[] = [];
      const classMatch = includesText(modifier.itemClasses, context.itemClass);
      const baseMatch = includesText(modifier.baseTypes, context.baseType);
      const uniqueMatch = includesText(modifier.uniqueNames, context.uniqueName);
      if (classMatch === "mismatch" || baseMatch === "mismatch" || uniqueMatch === "mismatch") {
        rejectedByContext = true;
        continue;
      }
      if (classMatch === "missing") missingContext.push("itemClass");
      if (baseMatch === "missing") missingContext.push("baseType");
      if (uniqueMatch === "missing") missingContext.push("uniqueName");
      if (modifier.minimumItemLevel !== undefined || modifier.maximumItemLevel !== undefined) {
        if (context.itemLevel === undefined) missingContext.push("itemLevel");
        else if ((modifier.minimumItemLevel !== undefined && context.itemLevel < modifier.minimumItemLevel)
          || (modifier.maximumItemLevel !== undefined && context.itemLevel > modifier.maximumItemLevel)) {
          rejectedByContext = true;
          continue;
        }
      }

      const existing = candidates.get(modifier.id);
      if (!existing || existing.missingContext.length > missingContext.length) {
        candidates.set(modifier.id, {
          modifierId: modifier.id,
          name: modifier.name,
          values,
          ...(translation.valueRanges ? { valueRanges: translation.valueRanges } : {}),
          ...(modifier.tierLabel ? { tierLabel: modifier.tierLabel } : {}),
          ...(modifier.groups ? { groups: modifier.groups } : {}),
          ...(modifier.minimumItemLevel !== undefined ? { minimumItemLevel: modifier.minimumItemLevel } : {}),
          ...(modifier.maximumItemLevel !== undefined ? { maximumItemLevel: modifier.maximumItemLevel } : {}),
          baseSpawnPool: baseSpawnPool(modifier, context, dataset),
          sourceIds: modifier.sourceIds,
          reviewStatus: modifier.reviewStatus,
          missingContext,
          ...(modifier.generationType ? { generationType: modifier.generationType } : {}),
        });
      }
    }
  }
  const resolvedCandidates = [...candidates.values()].sort((left, right) => left.modifierId.localeCompare(right.modifierId));
  if (resolvedCandidates.length > 1) return { ...base, status: "ambiguous", candidates: resolvedCandidates };
  const candidate = resolvedCandidates[0];
  if (candidate?.missingContext.length) {
    return { ...base, status: "needs_context", reason: "missing_item_context", missingContext: candidate.missingContext, candidates: resolvedCandidates };
  }
  if (candidate) {
    const sourceMap = new Map(dataset.sources.map((source) => [source.id, source]));
    const mayUse = candidate.sourceIds.every((sourceId) => sourceAllowsLocalUse(sourceMap.get(sourceId)));
    if (candidate.reviewStatus !== "reviewed" || !mayUse) {
      return { ...base, status: "needs_review", reason: "candidate_review_incomplete", candidates: resolvedCandidates };
    }
    return { ...base, status: "matched", candidates: resolvedCandidates };
  }
  return {
    ...base,
    status: "unmatched",
    reason: matchedTranslation || rejectedByContext ? "no_eligible_candidate" : "no_template_match",
    candidates: [],
  };
}

/** Resolve every parsed modifier line while preserving its original display text. */
export function resolvePoe1ItemModifiers(
  item: Pick<EquippedItemFact, "itemClass" | "baseType" | "uniqueName" | "itemLevel" | "modifierLines">,
  patchVersion: string | undefined,
  dataset: Poe1ModifierReferenceDataset,
): readonly Poe1ModifierLineResolution[] {
  return (item.modifierLines ?? []).map((line) => resolvePoe1ModifierLine(line, {
    patchVersion,
    ...(item.itemClass ? { itemClass: item.itemClass } : {}),
    ...(item.baseType ? { baseType: item.baseType } : {}),
    ...(item.uniqueName ? { uniqueName: item.uniqueName } : {}),
    ...(item.itemLevel !== undefined ? { itemLevel: item.itemLevel } : {}),
  }, dataset));
}
