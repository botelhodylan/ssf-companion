import type { Meta, StoryObj } from "@storybook/react-vite";
import { EquipmentModifierLineDiff } from "./EquipmentModifierLineDiff";

const meta = {
  title: "Route/Equipment modifier line differences",
  component: EquipmentModifierLineDiff,
  parameters: { layout: "padded" },
} satisfies Meta<typeof EquipmentModifierLineDiff>;

export default meta;
type Story = StoryObj<typeof meta>;

export const CompleteDifference: Story = {
  args: {
    comparison: {
      status: "compared",
      targetOnly: ["10% increased Attack Speed"],
      activeOnly: ["8% increased Attack Speed"],
      sameWordingValueChanges: [
        { activeLine: "+74 to maximum Life", targetLine: "+92 to maximum Life" },
        { activeLine: "+36% to Lightning Resistance", targetLine: "+41% to Lightning Resistance" },
      ],
    },
  },
};

export const MatchingLines: Story = {
  args: { comparison: { status: "compared", targetOnly: [], activeOnly: [], sameWordingValueChanges: [] } },
};

export const PartialItemText: Story = {
  args: { comparison: { status: "partial", targetOnly: [], activeOnly: [], sameWordingValueChanges: [] } },
};

const fixtureSource = {
  id: "fixture-source",
  title: "Synthetic modifier source",
  url: "https://example.org/synthetic-modifiers",
  checkedOn: "2026-10-13",
  reuseStatus: "approved_local_use" as const,
};

export const PatchConfirmedLocalCandidates: Story = {
  args: {
    comparison: {
      status: "compared",
      targetOnly: [],
      activeOnly: [],
      sameWordingValueChanges: [{ activeLine: "+74 to maximum Life", targetLine: "+92 to maximum Life" }],
    },
    modifierReference: {
      datasetId: "synthetic-reference-329",
      patchVersion: "3.29",
      sources: [fixtureSource],
      activeItemTextComplete: true,
      active: [{
        line: "+74 to maximum Life",
        datasetId: "synthetic-reference-329",
        patchVersion: "3.29",
        status: "matched",
        candidates: [{
          modifierId: "fixture_life_local4",
          name: "Synthetic Local Life · lower tier",
          values: [74],
          valueRanges: [{ minimum: 65, maximum: 79 }],
          tierLabel: "T4",
          groups: ["LocalIncreasedLife"],
          minimumItemLevel: 68,
          baseSpawnPool: { status: "normal_pool", weight: 500, tag: "ring", sourceIds: ["fixture-source"] },
          sourceIds: ["fixture-source"],
          reviewStatus: "reviewed",
          missingContext: [],
          generationType: "prefix",
        }],
      }],
      targetItemTextComplete: true,
      target: [{
        line: "+92 to maximum Life",
        datasetId: "synthetic-reference-329",
        patchVersion: "3.29",
        status: "matched",
        candidates: [{
          modifierId: "fixture_life_local1",
          name: "Synthetic Local Life · higher tier",
          values: [92],
          valueRanges: [{ minimum: 80, maximum: 100 }],
          tierLabel: "T1",
          groups: ["LocalIncreasedLife"],
          minimumItemLevel: 84,
          baseSpawnPool: { status: "normal_pool", weight: 500, tag: "ring", sourceIds: ["fixture-source"] },
          sourceIds: ["fixture-source"],
          reviewStatus: "reviewed",
          missingContext: [],
          generationType: "prefix",
        }],
      }],
      exaltedTargetModifierEstimate: {
        status: "estimated",
        probability: 300 / 1700,
        patchVersion: "3.29",
        baseType: "Two-Stone Ring",
        itemLevel: 84,
        targetModifierNames: ["Synthetic Local Life · higher tier", "Synthetic Fire Resistance"],
        eligibleTargetModifierNames: ["Synthetic Fire Resistance"],
        targetWeight: "30000",
        totalEligibleWeight: "170000",
        eligibleModifierCount: 4,
        openAffixTypes: ["prefix", "suffix"],
        sourceIds: ["fixture-source"],
      },
    },
    onOpenSource: () => undefined,
  },
};

export const PatchNotConfirmed: Story = {
  args: {
    modifierReference: {
      datasetId: "synthetic-reference-329",
      patchVersion: "3.29",
      sources: [fixtureSource],
      activeItemTextComplete: true,
      active: [{
        line: "+74 to maximum Life",
        datasetId: "synthetic-reference-329",
        patchVersion: "3.29",
        status: "needs_context",
        reason: "missing_patch_version",
        missingContext: ["patchVersion"],
        candidates: [],
      }],
      targetItemTextComplete: true,
      target: [],
      exaltedTargetModifierEstimate: {
        status: "not_available",
        reason: "patch_not_confirmed",
        patchVersion: "3.29",
        baseType: "Two-Stone Ring",
        targetModifierNames: [],
        eligibleTargetModifierNames: [],
        sourceIds: [],
      },
    },
    onOpenSource: () => undefined,
  },
};

export const CandidateReviewAndReuseStates: Story = {
  args: {
    modifierReference: {
      datasetId: "synthetic-reference-329",
      patchVersion: "3.29",
      sources: [
        fixtureSource,
        { ...fixtureSource, id: "fixture-review-only", title: "Synthetic review-only source", reuseStatus: "review_only" },
        { ...fixtureSource, id: "fixture-unknown-reuse", title: "Synthetic unknown-reuse source", reuseStatus: "unknown" },
        { ...fixtureSource, id: "fixture-redistribution", title: "Synthetic redistribution source", reuseStatus: "approved_redistribution" },
      ],
      activeItemTextComplete: true,
      active: [{
        line: "+74 to maximum Life",
        datasetId: "synthetic-reference-329",
        patchVersion: "3.29",
        status: "matched",
        candidates: [{
          modifierId: "fixture_life_proposed",
          name: "Synthetic Proposed Life",
          values: [74],
          baseSpawnPool: { status: "unknown", reason: "spawn_weights_unavailable" },
          sourceIds: ["fixture-review-only", "fixture-unknown-reuse"],
          reviewStatus: "proposed",
          missingContext: [],
          generationType: "prefix",
        }],
      }],
      targetItemTextComplete: true,
      target: [{
        line: "+92 to maximum Life",
        datasetId: "synthetic-reference-329",
        patchVersion: "3.29",
        status: "ambiguous",
        candidates: [{
          modifierId: "fixture_life_reviewed",
          name: "Synthetic Reviewed Life",
          values: [92],
          baseSpawnPool: { status: "unknown", reason: "base_not_in_snapshot" },
          sourceIds: ["fixture-source", "fixture-redistribution"],
          reviewStatus: "reviewed",
          missingContext: [],
          generationType: "prefix",
        }],
      }],
    },
    onOpenSource: () => undefined,
  },
};
