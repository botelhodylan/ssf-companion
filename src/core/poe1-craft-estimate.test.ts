import { describe, expect, it } from "vitest";
import { estimateExaltedOrbTargetModifier } from "./poe1-craft-estimate";
import { parsePoe1ModifierReferenceDataset, resolvePoe1ItemModifiers, type Poe1ModifierReferenceDataset } from "./poe1-modifier-reference";
import type { EquippedItemFact } from "./types";

const source = {
  id: "synthetic-craft-source",
  title: "Synthetic crafting data",
  url: "https://example.test/poe1/crafting-data",
  checkedOn: "2026-10-13",
  reuseStatus: "approved_local_use",
} as const;

function makeModifier(
  id: string,
  name: string,
  generationType: "prefix" | "suffix",
  group: string,
  weight: number,
  template: string,
  extra: Record<string, unknown> = {},
) {
  return {
    id,
    name,
    itemClasses: ["Rings"],
    baseTypes: ["Two-Stone Ring"],
    generationType,
    groups: [group],
    spawnWeights: [{ tag: "ring", weight }, { tag: "default", weight: 0 }],
    translations: [{ template }],
    sourceIds: [source.id],
    reviewStatus: "reviewed",
    ...extra,
  };
}

function fixtureDataset(overrides: Record<string, unknown> = {}): Poe1ModifierReferenceDataset {
  const modifiers = [
    makeModifier("life_t1", "Synthetic Life T1", "prefix", "IncreasedLife", 500, "+{value} to maximum Life", {
      tierLabel: "T1",
      translations: [{ template: "+{value} to maximum Life", valueRanges: [{ minimum: 80, maximum: 100 }] }],
    }),
    makeModifier("life_t4", "Synthetic Life T4", "prefix", "IncreasedLife", 900, "+{value} to maximum Life", {
      tierLabel: "T4",
      translations: [{ template: "+{value} to maximum Life", valueRanges: [{ minimum: 65, maximum: 79 }] }],
    }),
    makeModifier("mana", "Synthetic Mana", "prefix", "Mana", 400, "+{value} to maximum Mana"),
    makeModifier("lightning_res", "Synthetic Lightning Resistance", "suffix", "LightningResistance", 500, "+{value}% to Lightning Resistance"),
    makeModifier("fire_res", "Synthetic Fire Resistance", "suffix", "FireResistance", 300, "+{value}% to Fire Resistance"),
    makeModifier("cold_res", "Synthetic Cold Resistance", "suffix", "ColdResistance", 400, "+{value}% to Cold Resistance"),
    makeModifier("chaos_res", "Synthetic Chaos Resistance", "suffix", "ChaosResistance", 600, "+{value}% to Chaos Resistance"),
  ];
  return parsePoe1ModifierReferenceDataset({
    schemaVersion: 1,
    game: "poe1",
    id: "synthetic-3.29-craft-pool",
    patchVersion: "3.29",
    sources: [source],
    baseItems: [{ baseType: "Two-Stone Ring", itemClass: "Rings", tags: ["ring", "default"], sourceIds: [source.id] }],
    modifiers,
    normalAffixPools: [
      { baseType: "Two-Stone Ring", itemClass: "Rings", itemLevel: 84, generationType: "prefix", completeness: "complete", modifierIds: ["life_t1", "life_t4", "mana"], sourceIds: [source.id] },
      { baseType: "Two-Stone Ring", itemClass: "Rings", itemLevel: 84, generationType: "suffix", completeness: "complete", modifierIds: ["lightning_res", "fire_res", "cold_res", "chaos_res"], sourceIds: [source.id] },
    ],
    ...overrides,
  });
}

const activeItem: EquippedItemFact = {
  slotName: "Ring 1",
  itemId: "active-ring",
  rarity: "RARE",
  baseType: "Two-Stone Ring",
  itemClass: "Rings",
  itemLevel: 84,
  modifierLines: ["+74 to maximum Life", "+36% to Lightning Resistance"],
  detailTextComplete: true,
};

const targetItem: EquippedItemFact = {
  ...activeItem,
  itemId: "target-ring",
  modifierLines: ["+92 to maximum Life", "+41% to Fire Resistance"],
};

function estimate(
  dataset = fixtureDataset(),
  active = activeItem,
  target = targetItem,
  confirmedPatchVersion: string | undefined = "3.29",
) {
  return estimateExaltedOrbTargetModifier({
    activeItem: active,
    targetItem: target,
    activeResolutions: resolvePoe1ItemModifiers(active, confirmedPatchVersion, dataset),
    targetResolutions: resolvePoe1ItemModifiers(target, confirmedPatchVersion, dataset),
    confirmedPatchVersion,
    dataset,
  });
}

describe("single Exalted Orb target-mod estimate", () => {
  it("calculates one source-weighted add chance and excludes occupied mod groups", () => {
    const result = estimate();

    expect(result).toMatchObject({
      status: "estimated",
      probability: 300 / 1700,
      targetModifierNames: ["Synthetic Life T1", "Synthetic Fire Resistance"],
      eligibleTargetModifierNames: ["Synthetic Fire Resistance"],
      totalEligibleWeight: "170000",
      targetWeight: "30000",
      eligibleModifierCount: 4,
      openAffixTypes: ["prefix", "suffix"],
      sourceIds: [source.id],
    });
  });

  it("applies the first matching generation-weight multiplier from base and existing-mod tags", () => {
    const weightedDataset = fixtureDataset({
      modifiers: [
        makeModifier("life_t1", "Synthetic Life T1", "prefix", "IncreasedLife", 500, "+{value} to maximum Life", {
          tierLabel: "T1",
          translations: [{ template: "+{value} to maximum Life", valueRanges: [{ minimum: 80, maximum: 100 }] }],
          addsTags: ["life"],
        }),
        makeModifier("life_t4", "Synthetic Life T4", "prefix", "IncreasedLife", 900, "+{value} to maximum Life", {
          tierLabel: "T4",
          translations: [{ template: "+{value} to maximum Life", valueRanges: [{ minimum: 65, maximum: 79 }] }],
          addsTags: ["life"],
        }),
        makeModifier("mana", "Synthetic Mana", "prefix", "Mana", 400, "+{value} to maximum Mana", { addsTags: [] }),
        makeModifier("lightning_res", "Synthetic Lightning Resistance", "suffix", "LightningResistance", 500, "+{value}% to Lightning Resistance", { addsTags: [] }),
        makeModifier("fire_res", "Synthetic Fire Resistance", "suffix", "FireResistance", 300, "+{value}% to Fire Resistance", {
          spawnWeights: [{ tag: "life", weight: 300 }, { tag: "ring", weight: 100 }, { tag: "default", weight: 0 }],
          generationWeights: [{ tag: "life", weight: 50 }, { tag: "default", weight: 100 }],
        }),
        makeModifier("cold_res", "Synthetic Cold Resistance", "suffix", "ColdResistance", 400, "+{value}% to Cold Resistance", { addsTags: [] }),
        makeModifier("chaos_res", "Synthetic Chaos Resistance", "suffix", "ChaosResistance", 600, "+{value}% to Chaos Resistance", { addsTags: [] }),
      ],
    });
    const result = estimate(weightedDataset);

    expect(result).toMatchObject({ status: "estimated" });
    expect(result.probability).toBeCloseTo(15_000 / 155_000, 10);
  });

  it("does not estimate when the patch is unconfirmed", () => {
    expect(estimate(fixtureDataset(), activeItem, targetItem, "")).toMatchObject({
      status: "not_available",
      reason: "patch_not_confirmed",
    });
  });

  it("requires existing modifier tags when conditional weights may depend on them", () => {
    const conditionalDataset = fixtureDataset({
      modifiers: fixtureDataset().modifiers.map((modifier) => modifier.id === "fire_res"
        ? { ...modifier, generationWeights: [{ tag: "life", weight: 50 }, { tag: "default", weight: 100 }] }
        : modifier),
    });
    expect(estimate(conditionalDataset)).toMatchObject({
      status: "not_available",
      reason: "modifier_tag_data_missing",
    });
  });

  it("does not estimate when the declared pool is partial or absent", () => {
    const partial = parsePoe1ModifierReferenceDataset({
      schemaVersion: 1,
      game: "poe1",
      id: "partial-pool",
      patchVersion: "3.29",
      sources: [source],
      baseItems: [{ baseType: "Two-Stone Ring", itemClass: "Rings", tags: ["ring", "default"], sourceIds: [source.id] }],
      modifiers: fixtureDataset().modifiers,
      normalAffixPools: fixtureDataset().normalAffixPools!.map((pool) => ({ ...pool, completeness: "partial" })),
    });
    expect(estimate(partial)).toMatchObject({ status: "not_available", reason: "complete_pool_missing" });
    expect(estimate(fixtureDataset({ normalAffixPools: undefined }))).toMatchObject({
      status: "not_available",
      reason: "complete_pool_missing",
    });
  });

  it("requires an unchanged base and an open rare-item affix slot", () => {
    expect(estimate(fixtureDataset(), activeItem, { ...targetItem, baseType: "Amethyst Ring" })).toMatchObject({
      status: "not_available",
      reason: "different_item_base",
    });
    const fullItem = {
      ...activeItem,
      modifierLines: [
        "+74 to maximum Life", "+36% to Lightning Resistance", "+1 to maximum Mana", "+1% to Fire Resistance",
        "+1% to Cold Resistance", "+1 to maximum Energy Shield",
      ],
    };
    const fullDataset = fixtureDataset({
      modifiers: [
        ...fixtureDataset().modifiers,
        makeModifier("extra_prefix", "Synthetic Extra Prefix", "prefix", "ExtraPrefix", 10, "+{value} to maximum Energy Shield"),
      ],
      normalAffixPools: [
        { ...fixtureDataset().normalAffixPools![0]!, modifierIds: ["life_t1", "life_t4", "mana", "extra_prefix"] },
        { ...fixtureDataset().normalAffixPools![1]!, modifierIds: ["lightning_res", "fire_res", "cold_res"] },
      ],
    });
    expect(estimate(fullDataset, fullItem)).toMatchObject({ status: "not_available", reason: "no_open_affix_slot" });

    const invalidAffixLayout = {
      ...activeItem,
      modifierLines: [
        "+74 to maximum Life", "+36% to Lightning Resistance", "+1% to Fire Resistance",
        "+1% to Cold Resistance", "+1% to Chaos Resistance",
      ],
    };
    expect(estimate(fixtureDataset(), invalidAffixLayout)).toMatchObject({
      status: "not_available",
      reason: "item_affix_layout_invalid",
    });
  });

  it("declines unsupported influences and unresolved item modifier lines", () => {
    expect(estimate(fixtureDataset(), { ...activeItem, itemFlags: ["Shaper Item"] })).toMatchObject({
      status: "not_available",
      reason: "unsupported_item_state",
    });
    expect(estimate(fixtureDataset(), { ...activeItem, detailTextComplete: false })).toMatchObject({
      status: "not_available",
      reason: "item_text_incomplete",
    });
  });
});
