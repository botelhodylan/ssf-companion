import { describe, expect, it } from "vitest";
import { compareEquipmentModifierLines } from "./progression-route";
import type { EquippedItemFact } from "./types";

const active: EquippedItemFact = {
  slotName: "Ring 1",
  itemId: "active-ring",
  baseType: "Two-Stone Ring",
  detailTextComplete: true,
  modifierLines: ["+74 to maximum Life", "+36% to Lightning Resistance", "10% increased Attack Speed"],
};

describe("imported equipment modifier-line differences", () => {
  it("pairs one unambiguous numeric change with the same wording, sign, and unit", () => {
    const target: EquippedItemFact = {
      ...active,
      itemId: "target-ring",
      modifierLines: ["+92 to maximum Life", "+36%   to lightning Resistance", "10% increased Attack Speed"],
    };

    expect(compareEquipmentModifierLines(active, target)).toEqual({
      status: "compared",
      targetOnly: [],
      activeOnly: [],
      sameWordingValueChanges: [
        { activeLine: "+74 to maximum Life", targetLine: "+92 to maximum Life" },
      ],
    });
  });

  it("pairs changed numeric ranges while preserving both original lines", () => {
    const activeItem: EquippedItemFact = {
      ...active,
      modifierLines: ["Adds 1 to 8 Fire Damage to Attacks"],
    };
    const targetItem: EquippedItemFact = {
      ...active,
      itemId: "target-ring",
      modifierLines: ["Adds 3 to 10 Fire Damage to Attacks"],
    };

    expect(compareEquipmentModifierLines(activeItem, targetItem)).toEqual({
      status: "compared",
      targetOnly: [],
      activeOnly: [],
      sameWordingValueChanges: [{
        activeLine: "Adds 1 to 8 Fire Damage to Attacks",
        targetLine: "Adds 3 to 10 Fire Damage to Attacks",
      }],
    });
  });

  it("preserves duplicate lines as separate facts", () => {
    const target: EquippedItemFact = {
      ...active,
      itemId: "target-ring",
      modifierLines: [...active.modifierLines!, "10% increased Attack Speed"],
    };

    expect(compareEquipmentModifierLines(active, target)).toMatchObject({
      status: "compared",
      targetOnly: ["10% increased Attack Speed"],
      activeOnly: [],
      sameWordingValueChanges: [],
    });
  });

  it("leaves repeated matching patterns unpaired when their line-to-line mapping is ambiguous", () => {
    const activeItem: EquippedItemFact = {
      ...active,
      modifierLines: ["+10 to Strength", "+20 to Strength"],
    };
    const targetItem: EquippedItemFact = {
      ...active,
      itemId: "target-ring",
      modifierLines: ["+12 to Strength", "+22 to Strength"],
    };

    expect(compareEquipmentModifierLines(activeItem, targetItem)).toEqual({
      status: "compared",
      targetOnly: ["+12 to Strength", "+22 to Strength"],
      activeOnly: ["+10 to Strength", "+20 to Strength"],
      sameWordingValueChanges: [],
    });
  });

  it("does not pair lines when their signs or units differ", () => {
    const variants = [
      { activeLine: "10% increased Attack Speed", targetLine: "+10% increased Attack Speed" },
      { activeLine: "+10% increased Attack Speed", targetLine: "+10 increased Attack Speed" },
    ];

    for (const [index, { activeLine, targetLine }] of variants.entries()) {
      expect(compareEquipmentModifierLines(
        { ...active, modifierLines: [activeLine] },
        { ...active, itemId: `target-ring-${index}`, modifierLines: [targetLine] },
      )).toEqual({
        status: "compared",
        targetOnly: [targetLine],
        activeOnly: [activeLine],
        sameWordingValueChanges: [],
      });
    }
  });

  it("withholds a line-difference claim when either source item is incomplete", () => {
    const target: EquippedItemFact = {
      ...active,
      itemId: "target-ring",
      modifierLines: ["+92 to maximum Life"],
      detailTextComplete: false,
    };

    expect(compareEquipmentModifierLines(active, target)).toEqual({
      status: "partial",
      targetOnly: [],
      activeOnly: [],
      sameWordingValueChanges: [],
    });
  });

  it("marks absent modifier data as unavailable and complete empty lists as matching", () => {
    expect(compareEquipmentModifierLines(undefined, undefined)).toEqual({
      status: "unavailable",
      targetOnly: [],
      activeOnly: [],
      sameWordingValueChanges: [],
    });
    expect(compareEquipmentModifierLines(
      { ...active, modifierLines: [] },
      { ...active, itemId: "target-ring", modifierLines: [] },
    )).toEqual({ status: "compared", targetOnly: [], activeOnly: [], sameWordingValueChanges: [] });
  });
});
