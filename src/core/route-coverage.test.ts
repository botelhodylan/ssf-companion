import { describe, expect, it } from "vitest";
import { routeCoverageRowsForDomain } from "./route-coverage";
import type { Poe1ProgressionCoverageClaim } from "./poe1-route-pack";

const claims: readonly Poe1ProgressionCoverageClaim[] = [
  {
    id: "leveling-1-30",
    domain: "leveling",
    scope: { fromLevel: 1, toLevel: 30 },
    support: "in_app_steps",
    summary: "Early campaign actions.",
    sourceIds: ["guide"],
  },
  {
    id: "leveling-31-40",
    domain: "leveling",
    scope: { fromLevel: 31, toLevel: 40 },
    support: "in_app_steps",
    summary: "Build transition actions.",
    sourceIds: ["guide"],
  },
  {
    id: "tree-1-90",
    domain: "character_tree",
    scope: { fromLevel: 1, toLevel: 90 },
    support: "source_reference",
    summary: "External tree references.",
    sourceIds: ["guide"],
  },
  {
    id: "tree-95-100",
    domain: "character_tree",
    scope: { fromLevel: 95, toLevel: 100 },
    support: "source_reference",
    summary: "Late tree variants.",
    sourceIds: ["guide"],
  },
  {
    id: "atlas-early",
    domain: "atlas",
    scope: { stages: ["early_mapping", "atlas"] },
    support: "in_app_steps",
    summary: "Staged Atlas strategy.",
    sourceIds: ["guide"],
  },
  {
    id: "defense-late",
    domain: "defense",
    scope: { stages: ["atlas", "endgame"] },
    support: "in_app_steps",
    summary: "Guide-specific defensive references.",
    sourceIds: ["guide"],
  },
];

describe("route knowledge coverage display", () => {
  it("fills all gaps through level 100 even when early ranges are covered", () => {
    expect(routeCoverageRowsForDomain(claims, "leveling")).toMatchObject([
      { id: "leveling-1-30", scope: { fromLevel: 1, toLevel: 30 }, covered: true },
      { id: "leveling-31-40", scope: { fromLevel: 31, toLevel: 40 }, covered: true },
      { id: "leveling-uncovered-levels-41-100", scope: { fromLevel: 41, toLevel: 100 }, covered: false },
    ]);
  });

  it("marks interior level gaps and late missing stages explicitly", () => {
    expect(routeCoverageRowsForDomain(claims, "character_tree")).toMatchObject([
      { id: "tree-1-90", support: "source_reference", covered: true },
      { id: "tree-95-100", support: "source_reference", covered: true },
      { id: "character_tree-uncovered-levels-91-94", scope: { fromLevel: 91, toLevel: 94 }, covered: false },
    ]);
    expect(routeCoverageRowsForDomain(claims, "atlas")).toMatchObject([
      { id: "atlas-early", scope: { stages: ["early_mapping", "atlas"] }, covered: true },
      { id: "atlas-uncovered-stages-campaign-endgame", scope: { stages: ["campaign", "endgame"] }, covered: false },
    ]);
    expect(routeCoverageRowsForDomain(claims, "defense")).toEqual([
      { id: "defense-late", scope: { stages: ["atlas", "endgame"] }, support: "in_app_steps", summary: "Guide-specific defensive references.", covered: true },
      { id: "defense-uncovered-stages-campaign-early_mapping", scope: { stages: ["campaign", "early_mapping"] }, covered: false },
    ]);
  });

  it("shows domains without any claims as uncovered for the full level range", () => {
    expect(routeCoverageRowsForDomain(claims, "crafting")).toEqual([{
      id: "crafting-uncovered-levels-1-100",
      scope: { fromLevel: 1, toLevel: 100 },
      covered: false,
    }]);
  });

  it("does not invent gaps when the full level or stage scope is claimed", () => {
    const fullClaims: readonly Poe1ProgressionCoverageClaim[] = [
      { ...claims[0], id: "leveling-1-100", scope: { fromLevel: 1, toLevel: 100 } },
      { ...claims[4], id: "atlas-all-stages", scope: { stages: ["campaign", "early_mapping", "atlas", "endgame"] } },
    ];

    expect(routeCoverageRowsForDomain(fullClaims, "leveling")).toMatchObject([
      { id: "leveling-1-100", covered: true },
    ]);
    expect(routeCoverageRowsForDomain(fullClaims, "atlas")).toMatchObject([
      { id: "atlas-all-stages", covered: true },
    ]);
  });
});
