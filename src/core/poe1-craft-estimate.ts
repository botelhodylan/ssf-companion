import type { EquippedItemFact } from "./types";
import type {
  Poe1ModifierLineResolution,
  Poe1ModifierReferenceDataset,
  Poe1ModifierReferenceEntry,
} from "./poe1-modifier-reference";

export type Poe1ExaltedEstimateUnavailableReason =
  | "patch_not_confirmed"
  | "target_has_no_exact_missing_modifier"
  | "different_item_base"
  | "active_item_context_missing"
  | "active_item_not_rare"
  | "unsupported_item_state"
  | "item_affix_layout_invalid"
  | "item_text_incomplete"
  | "modifier_lines_unresolved"
  | "no_open_affix_slot"
  | "base_data_missing"
  | "complete_pool_missing"
  | "pool_data_unreviewed"
  | "pool_entry_mismatch"
  | "modifier_tag_data_missing"
  | "empty_eligible_pool";

export interface Poe1ExaltedTargetModifierEstimate {
  readonly status: "estimated" | "not_available" | "not_applicable";
  readonly probability?: number;
  readonly reason?: Poe1ExaltedEstimateUnavailableReason;
  readonly patchVersion: string;
  readonly baseType: string;
  readonly itemLevel?: number;
  readonly targetModifierNames: readonly string[];
  readonly eligibleTargetModifierNames: readonly string[];
  readonly targetWeight?: string;
  readonly totalEligibleWeight?: string;
  readonly eligibleModifierCount?: number;
  readonly openAffixTypes?: readonly ("prefix" | "suffix")[];
  readonly sourceIds: readonly string[];
}

interface EstimateInput {
  readonly activeItem: EquippedItemFact;
  readonly targetItem: EquippedItemFact;
  readonly activeResolutions: readonly Poe1ModifierLineResolution[];
  readonly targetResolutions: readonly Poe1ModifierLineResolution[];
  readonly confirmedPatchVersion?: string;
  readonly dataset: Poe1ModifierReferenceDataset;
}

interface ResolvedItemModifiers {
  readonly modifiers: readonly Poe1ModifierReferenceEntry[];
  readonly reason?: Poe1ExaltedEstimateUnavailableReason;
}

function normalizeText(value: string): string {
  return value.normalize("NFKC").replace(/\u00a0/g, " ").replace(/−/g, "-").replace(/[\t ]+/g, " ").trim().toLocaleLowerCase("en-US");
}

function sourceAllowsLocalUse(reuseStatus: string | undefined): boolean {
  return reuseStatus === "approved_local_use" || reuseStatus === "approved_redistribution";
}

function exactItemModifiers(
  item: EquippedItemFact,
  resolutions: readonly Poe1ModifierLineResolution[],
  dataset: Poe1ModifierReferenceDataset,
): ResolvedItemModifiers {
  if (item.detailTextComplete !== true || (item.modifierLines?.length ?? 0) !== resolutions.length) {
    return { modifiers: [], reason: "item_text_incomplete" };
  }
  const byId = new Map(dataset.modifiers.map((modifier) => [modifier.id, modifier]));
  const resolved: Poe1ModifierReferenceEntry[] = [];
  for (const resolution of resolutions) {
    if (resolution.status !== "matched" || resolution.candidates.length !== 1) {
      return { modifiers: [], reason: "modifier_lines_unresolved" };
    }
    const modifier = byId.get(resolution.candidates[0]!.modifierId);
    if (!modifier || modifier.reviewStatus !== "reviewed") return { modifiers: [], reason: "pool_data_unreviewed" };
    resolved.push(modifier);
  }
  return { modifiers: [...new Map(resolved.map((modifier) => [modifier.id, modifier])).values()] };
}

function unsupportedItemFlag(item: EquippedItemFact): boolean {
  const unsupported = new Set([
    "unidentified",
    "corrupted",
    "mirrored",
    "split",
    "synthesised item",
    "foulborn item",
    "shaper item",
    "elder item",
    "crusader item",
    "redeemer item",
    "hunter item",
    "warlord item",
    "veiled prefix",
    "veiled suffix",
  ]);
  return (item.itemFlags ?? []).some((flag) => unsupported.has(normalizeText(flag)));
}

function addTagsForExistingItem(
  baseTags: readonly string[],
  existingModifiers: readonly Poe1ModifierReferenceEntry[],
  anyConditionalWeights: boolean,
): readonly string[] | undefined {
  if (anyConditionalWeights && existingModifiers.some((modifier) => modifier.addsTags === undefined)) return undefined;
  return [...new Set([
    ...baseTags,
    ...existingModifiers.flatMap((modifier) => modifier.addsTags ?? []),
  ].map(normalizeText))];
}

function effectiveWeight(
  modifier: Poe1ModifierReferenceEntry,
  itemTags: ReadonlySet<string>,
): { readonly weight: bigint } | { readonly reason: "pool_entry_mismatch" } {
  if (!modifier.spawnWeights?.length) return { reason: "pool_entry_mismatch" };
  const spawnWeight = modifier.spawnWeights.find((entry) => itemTags.has(normalizeText(entry.tag)));
  if (!spawnWeight) return { weight: 0n };
  if (spawnWeight.weight === 0) return { weight: 0n };
  if (!modifier.generationWeights?.length) return { weight: BigInt(spawnWeight.weight) * 100n };
  const generationWeight = modifier.generationWeights.find((entry) => itemTags.has(normalizeText(entry.tag)));
  if (!generationWeight) return { weight: 0n };
  return { weight: BigInt(spawnWeight.weight) * BigInt(generationWeight.weight) };
}

function fail(
  reason: Poe1ExaltedEstimateUnavailableReason,
  input: EstimateInput,
  targetModifierNames: readonly string[] = [],
  sourceIds: readonly string[] = [],
): Poe1ExaltedTargetModifierEstimate {
  return {
    status: reason === "target_has_no_exact_missing_modifier" ? "not_applicable" : "not_available",
    reason,
    patchVersion: input.dataset.patchVersion,
    baseType: input.activeItem.baseType ?? "Unknown base",
    ...(input.activeItem.itemLevel !== undefined ? { itemLevel: input.activeItem.itemLevel } : {}),
    targetModifierNames,
    eligibleTargetModifierNames: [],
    sourceIds: [...new Set(sourceIds)],
  };
}

/**
 * Estimate one standard Exalted Orb add from a source-declared complete normal
 * affix pool. It models the single added modifier, not the chance to finish an
 * entire target item or to repeat the craft from an unchanged state.
 */
export function estimateExaltedOrbTargetModifier(
  input: EstimateInput,
): Poe1ExaltedTargetModifierEstimate {
  const { activeItem, targetItem, dataset, activeResolutions, targetResolutions } = input;
  if (input.confirmedPatchVersion !== dataset.patchVersion) return fail("patch_not_confirmed", input);
  if (!activeItem.baseType || !activeItem.itemClass || activeItem.itemLevel === undefined) {
    return fail("active_item_context_missing", input);
  }
  if (normalizeText(activeItem.rarity ?? "") !== "rare") return fail("active_item_not_rare", input);
  if (unsupportedItemFlag(activeItem)) return fail("unsupported_item_state", input);
  if (normalizeText(activeItem.baseType) !== normalizeText(targetItem.baseType ?? "")
    || normalizeText(activeItem.itemClass) !== normalizeText(targetItem.itemClass ?? "")) {
    return fail("different_item_base", input);
  }

  const activeResolved = exactItemModifiers(activeItem, activeResolutions, dataset);
  const targetResolved = exactItemModifiers(targetItem, targetResolutions, dataset);
  if (activeResolved.reason || targetResolved.reason) {
    return fail(activeResolved.reason ?? targetResolved.reason!, input);
  }
  const activeIds = new Set(activeResolved.modifiers.map((modifier) => modifier.id));
  const targetOnlyModifiers = targetResolved.modifiers.filter((modifier) => !activeIds.has(modifier.id));
  const targetModifierNames = targetOnlyModifiers.map((modifier) => modifier.name);
  if (!targetOnlyModifiers.length) return fail("target_has_no_exact_missing_modifier", input);

  const baseMatches = (dataset.baseItems ?? []).filter((base) =>
    normalizeText(base.baseType) === normalizeText(activeItem.baseType!)
      && normalizeText(base.itemClass) === normalizeText(activeItem.itemClass!),
  );
  if (baseMatches.length !== 1) return fail("base_data_missing", input, targetModifierNames);
  const base = baseMatches[0]!;
  const sourcesById = new Map(dataset.sources.map((source) => [source.id, source]));
  const sourceIds = new Set<string>(base.sourceIds);
  const addSourceIds = (ids: readonly string[]) => ids.forEach((id) => sourceIds.add(id));
  if (base.sourceIds.some((id) => !sourceAllowsLocalUse(sourcesById.get(id)?.reuseStatus))) {
    return fail("pool_data_unreviewed", input, targetModifierNames, [...sourceIds]);
  }

  const occupiedGroups = new Set<string>();
  let prefixCount = 0;
  let suffixCount = 0;
  for (const modifier of activeResolved.modifiers) {
    addSourceIds(modifier.sourceIds);
    if (modifier.sourceIds.some((id) => !sourceAllowsLocalUse(sourcesById.get(id)?.reuseStatus))) {
      return fail("pool_data_unreviewed", input, targetModifierNames, [...sourceIds]);
    }
    if (!modifier.groups?.length) return fail("pool_data_unreviewed", input, targetModifierNames, [...sourceIds]);
    modifier.groups.forEach((group) => occupiedGroups.add(normalizeText(group)));
    const affixType = modifier.generationType === "prefix" || modifier.generationType === "suffix"
      ? modifier.generationType
      : modifier.generationType === "implicit"
        ? undefined
        : modifier.affixType;
    if (modifier.generationType === "implicit") continue;
    if (affixType === "prefix") prefixCount += 1;
    else if (affixType === "suffix") suffixCount += 1;
    else return fail("modifier_lines_unresolved", input, targetModifierNames, [...sourceIds]);
  }
  for (const modifier of targetOnlyModifiers) {
    addSourceIds(modifier.sourceIds);
    if (modifier.sourceIds.some((id) => !sourceAllowsLocalUse(sourcesById.get(id)?.reuseStatus))) {
      return fail("pool_data_unreviewed", input, targetModifierNames, [...sourceIds]);
    }
  }

  const openAffixTypes = ([(prefixCount < 3 ? "prefix" : undefined), (suffixCount < 3 ? "suffix" : undefined)]
    .filter((value): value is "prefix" | "suffix" => value !== undefined));
  if (prefixCount > 3 || suffixCount > 3 || prefixCount + suffixCount > 6) {
    return fail("item_affix_layout_invalid", input, targetModifierNames, [...sourceIds]);
  }
  if (!openAffixTypes.length) return fail("no_open_affix_slot", input, targetModifierNames, [...sourceIds]);

  const pools = openAffixTypes.map((generationType) => (dataset.normalAffixPools ?? []).find((pool) =>
    normalizeText(pool.baseType) === normalizeText(activeItem.baseType!)
      && normalizeText(pool.itemClass) === normalizeText(activeItem.itemClass!)
      && pool.itemLevel === activeItem.itemLevel
      && pool.generationType === generationType,
  ));
  if (pools.some((pool) => !pool || pool.completeness !== "complete")) {
    return fail("complete_pool_missing", input, targetModifierNames, [...sourceIds]);
  }
  const completePools = pools as NonNullable<typeof pools[number]>[];
  completePools.forEach((pool) => addSourceIds(pool.sourceIds));
  if (completePools.some((pool) => pool.sourceIds.some((id) => !sourceAllowsLocalUse(sourcesById.get(id)?.reuseStatus)))) {
    return fail("pool_data_unreviewed", input, targetModifierNames, [...sourceIds]);
  }

  const modifiersById = new Map(dataset.modifiers.map((modifier) => [modifier.id, modifier]));
  const poolModifiersById = new Map<string, Poe1ModifierReferenceEntry>();
  for (const pool of completePools) {
    for (const modifierId of pool.modifierIds) {
      const modifier = modifiersById.get(modifierId);
      if (modifier) poolModifiersById.set(modifier.id, modifier);
    }
  }
  const poolModifiers = [...poolModifiersById.values()];
  const baseTags = new Set(base.tags.map(normalizeText));
  const anyConditionalWeights = poolModifiers.some((modifier) =>
    (modifier.generationWeights?.length ?? 0) > 0
      || (modifier.spawnWeights ?? []).some((weight) => !baseTags.has(normalizeText(weight.tag))),
  );
  const itemTags = addTagsForExistingItem(base.tags, activeResolved.modifiers, anyConditionalWeights);
  if (!itemTags) return fail("modifier_tag_data_missing", input, targetModifierNames, [...sourceIds]);
  const itemTagSet = new Set(itemTags);
  const targetOnlyIds = new Set(targetOnlyModifiers.map((modifier) => modifier.id));
  let totalEligibleWeight = 0n;
  let targetWeight = 0n;
  let eligibleModifierCount = 0;
  const eligibleTargetModifierNames = new Set<string>();

  for (const pool of completePools) {
    for (const modifierId of pool.modifierIds) {
      const modifier = modifiersById.get(modifierId);
      if (!modifier || modifier.generationType !== pool.generationType) {
        return fail("pool_entry_mismatch", input, targetModifierNames, [...sourceIds]);
      }
      addSourceIds(modifier.sourceIds);
      if (modifier.reviewStatus !== "reviewed"
        || modifier.sourceIds.some((id) => !sourceAllowsLocalUse(sourcesById.get(id)?.reuseStatus))) {
        return fail("pool_data_unreviewed", input, targetModifierNames, [...sourceIds]);
      }
      if (!modifier.groups?.length) return fail("pool_data_unreviewed", input, targetModifierNames, [...sourceIds]);
      if ((modifier.itemClasses?.length && !modifier.itemClasses.some((value) => normalizeText(value) === normalizeText(activeItem.itemClass!)))
        || (modifier.baseTypes?.length && !modifier.baseTypes.some((value) => normalizeText(value) === normalizeText(activeItem.baseType!)))
        || (modifier.minimumItemLevel !== undefined && modifier.minimumItemLevel > activeItem.itemLevel!)
        || (modifier.maximumItemLevel !== undefined && modifier.maximumItemLevel < activeItem.itemLevel!)) {
        return fail("pool_entry_mismatch", input, targetModifierNames, [...sourceIds]);
      }
      if ((modifier.groups ?? []).some((group) => occupiedGroups.has(normalizeText(group)))) continue;
      const evaluatedWeight = effectiveWeight(modifier, itemTagSet);
      if ("reason" in evaluatedWeight) return fail(evaluatedWeight.reason, input, targetModifierNames, [...sourceIds]);
      if (evaluatedWeight.weight <= 0n) continue;
      totalEligibleWeight += evaluatedWeight.weight;
      eligibleModifierCount += 1;
      if (targetOnlyIds.has(modifier.id)) {
        targetWeight += evaluatedWeight.weight;
        eligibleTargetModifierNames.add(modifier.name);
      }
    }
  }
  if (totalEligibleWeight <= 0n) return fail("empty_eligible_pool", input, targetModifierNames, [...sourceIds]);

  return {
    status: "estimated",
    probability: Number(targetWeight) / Number(totalEligibleWeight),
    patchVersion: dataset.patchVersion,
    baseType: activeItem.baseType,
    itemLevel: activeItem.itemLevel,
    targetModifierNames,
    eligibleTargetModifierNames: [...eligibleTargetModifierNames],
    targetWeight: targetWeight.toString(),
    totalEligibleWeight: totalEligibleWeight.toString(),
    eligibleModifierCount,
    openAffixTypes,
    sourceIds: [...sourceIds],
  };
}
