import { describe, expect, it } from "vitest";
import {
  parsePoe1ModifierReferenceDataset,
  resolvePoe1ItemModifiers,
  resolvePoe1ModifierLine,
  type Poe1ModifierReferenceDataset,
} from "./poe1-modifier-reference";

const source = {
  id: "synthetic-source",
  title: "Synthetic test fixture source",
  url: "https://example.test/poe1/modifiers",
  checkedOn: "2026-10-13",
  revision: "fixture-v1",
  reuseStatus: "approved_local_use",
} as const;

function dataset(
  modifiers: readonly unknown[],
  baseItems: readonly unknown[] = [{
    baseType: "Torturer's Mask",
    itemClass: "Helmets",
    tags: ["helmet", "default"],
    sourceIds: [source.id],
  }],
): Poe1ModifierReferenceDataset {
  return parsePoe1ModifierReferenceDataset({
    schemaVersion: 1,
    game: "poe1",
    id: "synthetic-3.29",
    patchVersion: "3.29",
    sources: [source],
    modifiers,
    baseItems,
  });
}

function lifeModifier(id = "synthetic-life") {
  return {
    id,
    name: "Synthetic life modifier",
    itemClasses: ["Helmets"],
    baseTypes: ["Torturer's Mask"],
    minimumItemLevel: 70,
    maximumItemLevel: 84,
    generationType: "prefix",
    tierLabel: "T4",
    groups: ["LocalIncreasedLife"],
    spawnWeights: [
      { tag: "helmet", weight: 500 },
      { tag: "default", weight: 0 },
    ],
    translations: [{
      template: "{value} to maximum Life",
      valueRanges: [{ minimum: 80, maximum: 100 }],
    }],
    sourceIds: [source.id],
    reviewStatus: "reviewed",
  } as const;
}

const completeContext = {
  patchVersion: "3.29",
  itemClass: "Helmets",
  baseType: "Torturer's Mask",
  itemLevel: 84,
} as const;

describe("PoE 1 modifier reference adapter", () => {
  it("resolves an exact synthetic text template only when patch and item context match", () => {
    const reference = dataset([lifeModifier()]);
    const result = resolvePoe1ModifierLine("+90 to maximum Life", completeContext, reference);

    expect(result).toMatchObject({
      datasetId: "synthetic-3.29",
      patchVersion: "3.29",
      status: "matched",
      candidates: [{
        modifierId: "synthetic-life",
        name: "Synthetic life modifier",
        values: [90],
        valueRanges: [{ minimum: 80, maximum: 100 }],
        tierLabel: "T4",
        groups: ["LocalIncreasedLife"],
        minimumItemLevel: 70,
        maximumItemLevel: 84,
        baseSpawnPool: { status: "normal_pool", weight: 500, tag: "helmet", sourceIds: [source.id] },
        sourceIds: [source.id],
        reviewStatus: "reviewed",
        missingContext: [],
        generationType: "prefix",
      }],
    });
  });

  it("keeps two exact wording candidates ambiguous when item class is missing", () => {
    const secondModifier = {
      ...lifeModifier("synthetic-other-life"),
      itemClasses: ["Body Armours"],
      baseTypes: undefined,
      minimumItemLevel: undefined,
      maximumItemLevel: undefined,
    };
    const result = resolvePoe1ModifierLine("+90 to maximum Life", {
      patchVersion: "3.29",
      baseType: "Torturer's Mask",
      itemLevel: 84,
    }, dataset([lifeModifier(), secondModifier]));

    expect(result.status).toBe("ambiguous");
    expect(result.candidates.map((candidate) => candidate.modifierId)).toEqual([
      "synthetic-life",
      "synthetic-other-life",
    ]);
    expect(result.candidates[0]?.missingContext).toContain("itemClass");
  });

  it("returns unmatched when no declared literal template matches", () => {
    const result = resolvePoe1ModifierLine("+90 to maximum Mana", completeContext, dataset([lifeModifier()]));

    expect(result).toMatchObject({ status: "unmatched", reason: "no_template_match", candidates: [] });
  });

  it("does not force a unique candidate when required item context is missing", () => {
    const result = resolvePoe1ModifierLine("+90 to maximum Life", {
      patchVersion: "3.29",
      baseType: "Torturer's Mask",
      itemLevel: 84,
    }, dataset([lifeModifier()]));

    expect(result).toMatchObject({
      status: "needs_context",
      reason: "missing_item_context",
      missingContext: ["itemClass"],
      candidates: [{ modifierId: "synthetic-life" }],
    });
  });

  it("uses exact unique item names as context and asks when the imported name is absent", () => {
    const uniqueModifier = {
      ...lifeModifier("synthetic-unique-modifier"),
      uniqueNames: ["The Taming"],
      itemClasses: undefined,
      baseTypes: undefined,
      minimumItemLevel: undefined,
      maximumItemLevel: undefined,
    };
    const reference = dataset([uniqueModifier]);
    const missingName = resolvePoe1ModifierLine("+90 to maximum Life", { patchVersion: "3.29" }, reference);
    const matchedName = resolvePoe1ModifierLine("+90 to maximum Life", {
      patchVersion: "3.29",
      uniqueName: "The Taming",
    }, reference);
    const otherName = resolvePoe1ModifierLine("+90 to maximum Life", {
      patchVersion: "3.29",
      uniqueName: "Another unique",
    }, reference);

    expect(missingName).toMatchObject({ status: "needs_context", missingContext: ["uniqueName"] });
    expect(matchedName.status).toBe("matched");
    expect(otherName).toMatchObject({ status: "unmatched", reason: "no_eligible_candidate" });
  });

  it("rejects candidate ranges and item-level restrictions when known context disproves them", () => {
    const outOfRange = resolvePoe1ModifierLine("+101 to maximum Life", completeContext, dataset([lifeModifier()]));
    const tooLowItemLevel = resolvePoe1ModifierLine("+90 to maximum Life", {
      ...completeContext,
      itemLevel: 60,
    }, dataset([lifeModifier()]));

    expect(outOfRange).toMatchObject({ status: "unmatched", reason: "no_eligible_candidate" });
    expect(tooLowItemLevel).toMatchObject({ status: "unmatched", reason: "no_eligible_candidate" });
  });

  it("reports a source-provided tier and evaluates the first matching base spawn-weight tag", () => {
    const result = resolvePoe1ModifierLine("+90 to maximum Life", completeContext, dataset([lifeModifier()]));

    expect(result.candidates[0]).toMatchObject({
      tierLabel: "T4",
      valueRanges: [{ minimum: 80, maximum: 100 }],
      groups: ["LocalIncreasedLife"],
      baseSpawnPool: { status: "normal_pool", weight: 500, tag: "helmet", sourceIds: [source.id] },
    });
  });

  it("distinguishes an excluded normal pool, missing base data, and unresolved conditional weights", () => {
    const excludedModifier = {
      ...lifeModifier(),
      spawnWeights: [
        { tag: "default", weight: 0 },
        { tag: "helmet", weight: 500 },
      ],
    };
    const excluded = resolvePoe1ModifierLine("+90 to maximum Life", completeContext, dataset([excludedModifier]));
    const missingBase = resolvePoe1ModifierLine("+90 to maximum Life", completeContext, dataset([lifeModifier()], []));
    const conditional = resolvePoe1ModifierLine("+90 to maximum Life", completeContext, dataset([{
      ...lifeModifier(),
      generationWeights: [{ tag: "life", weight: 100 }],
    }]));

    expect(excluded.candidates[0]?.baseSpawnPool).toEqual({
      status: "excluded_from_normal_pool",
      weight: 0,
      tag: "default",
      sourceIds: [source.id],
    });
    expect(missingBase.candidates[0]?.baseSpawnPool).toEqual({ status: "unknown", reason: "base_not_in_snapshot" });
    expect(conditional.candidates[0]?.baseSpawnPool).toEqual({
      status: "unknown",
      weight: 500,
      tag: "helmet",
      sourceIds: [source.id],
      reason: "generation_weights_require_item_state",
    });
  });

  it("requires matching patch data and reviewed local-use provenance before returning a match", () => {
    const reference = dataset([lifeModifier()]);
    const wrongPatch = resolvePoe1ModifierLine("+90 to maximum Life", { ...completeContext, patchVersion: "3.28" }, reference);
    const missingPatch = resolvePoe1ModifierLine("+90 to maximum Life", { ...completeContext, patchVersion: undefined }, reference);
    const notReviewed = dataset([{ ...lifeModifier(), reviewStatus: "proposed" }]);
    const proposed = resolvePoe1ModifierLine("+90 to maximum Life", completeContext, notReviewed);
    const reviewOnly = parsePoe1ModifierReferenceDataset({
      schemaVersion: 1,
      game: "poe1",
      id: "review-only-3.29",
      patchVersion: "3.29",
      sources: [{ ...source, reuseStatus: "review_only" }],
      modifiers: [lifeModifier()],
    });
    const notClearedForLocalUse = resolvePoe1ModifierLine("+90 to maximum Life", completeContext, reviewOnly);

    expect(wrongPatch.status).toBe("patch_mismatch");
    expect(missingPatch).toMatchObject({ status: "needs_context", missingContext: ["patchVersion"] });
    expect(proposed).toMatchObject({ status: "needs_review", reason: "candidate_review_incomplete" });
    expect(notClearedForLocalUse).toMatchObject({ status: "needs_review", reason: "candidate_review_incomplete" });
  });

  it("resolves parsed item lines using item class, base, and item level without changing their text", () => {
    const results = resolvePoe1ItemModifiers({
      itemClass: "Helmets",
      baseType: "Torturer's Mask",
      itemLevel: 84,
      modifierLines: ["+90 to maximum Life", "+45% to Fire Resistance"],
    }, "3.29", dataset([lifeModifier()]));

    expect(results).toMatchObject([
      { line: "+90 to maximum Life", status: "matched" },
      { line: "+45% to Fire Resistance", status: "unmatched", reason: "no_template_match" },
    ]);
  });

  it("validates provenance, patch scope, and placeholder ranges before resolution", () => {
    expect(() => parsePoe1ModifierReferenceDataset({
      schemaVersion: 1,
      game: "poe1",
      id: "bad-snapshot",
      patchVersion: "3.29",
      sources: [source],
      modifiers: [{ ...lifeModifier(), sourceIds: ["missing-source"] }],
    })).toThrow(/reference one or more declared sources/);

    expect(() => parsePoe1ModifierReferenceDataset({
      schemaVersion: 1,
      game: "poe1",
      id: "bad-snapshot",
      patchVersion: "3.29",
      sources: [source],
      modifiers: [{
        ...lifeModifier(),
        translations: [{ template: "{value} to maximum Life", valueRanges: [{ minimum: 100, maximum: 80 }] }],
      }],
    })).toThrow(/finite minimum and maximum values in order/);

    expect(() => parsePoe1ModifierReferenceDataset({
      schemaVersion: 1,
      game: "poe1",
      id: "bad-snapshot",
      patchVersion: "3.29",
      sources: [source],
      modifiers: [{ ...lifeModifier(), spawnWeights: [{ tag: "helmet", weight: -1 }] }],
    })).toThrow(/must be an integer from 0 to/);

    expect(() => parsePoe1ModifierReferenceDataset({
      schemaVersion: 1,
      game: "poe1",
      id: "bad-snapshot",
      patchVersion: "3.29",
      sources: [source],
      modifiers: [lifeModifier()],
      baseItems: [
        { baseType: "Torturer's Mask", itemClass: "Helmets", tags: ["helmet"], sourceIds: [source.id] },
        { baseType: " torturer's mask ", itemClass: "helmets", tags: ["default"], sourceIds: [source.id] },
      ],
    })).toThrow(/duplicate item class and base type pairs/);
  });
});
