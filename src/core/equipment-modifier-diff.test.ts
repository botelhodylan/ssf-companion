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
  it("matches normalized exact text but preserves changes in values", () => {
    const target: EquippedItemFact = {
      ...active,
      itemId: "target-ring",
      modifierLines: ["+92 to maximum Life", "+36%   to lightning Resistance", "10% increased Attack Speed"],
    };

    expect(compareEquipmentModifierLines(active, target)).toEqual({
      status: "compared",
      targetOnly: ["+92 to maximum Life"],
      activeOnly: ["+74 to maximum Life"],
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
    });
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
    });
  });

  it("marks absent modifier data as unavailable and complete empty lists as matching", () => {
    expect(compareEquipmentModifierLines(undefined, undefined)).toEqual({
      status: "unavailable",
      targetOnly: [],
      activeOnly: [],
    });
    expect(compareEquipmentModifierLines(
      { ...active, modifierLines: [] },
      { ...active, itemId: "target-ring", modifierLines: [] },
    )).toEqual({ status: "compared", targetOnly: [], activeOnly: [] });
  });
});
