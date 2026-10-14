import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { evaluateReadinessProfiles } from "../core/readiness-profile";
import type { BuildManifest } from "../core/types";
import type { Poe1ReadinessProfile, Poe1RoutePackSource } from "../core/poe1-route-pack";
import { ReadinessProfilePanel } from "./ReadinessProfilePanel";

const sources: readonly Poe1RoutePackSource[] = [{
  id: "guide",
  title: "Synthetic creator guide",
  url: "https://example.org/synthetic-guide",
  checkedOn: "2026-10-13",
}];

const profiles: readonly Poe1ReadinessProfile[] = [{
  id: "synthetic-four-stone-profile",
  title: "Four-boss setup",
  activity: "pinnacle_boss",
  claimType: "guide_requirements",
  summary: "Synthetic guide claim for visual review only; this is not PoE advice.",
  sourceIds: ["guide"],
  checks: [
    {
      id: "six-link",
      type: "main_skill_support_count_at_least",
      minimum: 5,
      label: "Six-link main skill",
      rationale: "Synthetic requirement.",
      mechanicsStatementId: "synthetic-support-scaling",
      mechanicsStatement: {
        id: "synthetic-support-scaling",
        title: "Support multipliers shape this setup",
        explanation: "The synthetic creator guide describes support-gem multipliers as part of this example build's damage model.",
        sourceIds: ["guide"],
      },
      sourceIds: ["guide"],
    },
    { id: "quality", type: "main_skill_support_quality_at_least", minimum: 20, label: "Supports at 20% quality", rationale: "Synthetic requirement.", sourceIds: ["guide"] },
    { id: "life", type: "pob_metric_at_least", metric: "life", minimum: 5200, label: "Saved PoB life threshold", rationale: "Synthetic threshold for visual review only.", sourceIds: ["guide"], routeReferences: [{ type: "progression_checkpoint", progressionPlanId: "synthetic-route", id: "t16-checkpoint" }] },
    {
      id: "manual",
      type: "player_check",
      label: "Review a player-controlled setup",
      rationale: "Synthetic manual check.",
      sourceIds: ["guide"],
      routeReferences: [{ type: "progression_checkpoint", progressionPlanId: "synthetic-route", id: "t16-checkpoint" }],
    },
  ],
  searchSnippets: [{
    id: "synthetic-map-search",
    label: "Synthetic map search string",
    surface: "in_game_search",
    content: "!example|pattern",
    instructions: "Synthetic text for visual review only; it is not a PoE regex.",
    sourceIds: ["guide"],
  }],
}];

const helmetGuideReference: Poe1ReadinessProfile = {
  id: "synthetic-optional-helmet-reference",
  title: "Optional helmet reference",
  activity: "itemization_target",
  claimType: "guide_reference",
  summary: "Synthetic example for visual review only; it is not PoE advice or an activity gate.",
  sourceIds: ["guide"],
  checks: [{
    id: "minion-helmet-line",
    type: "pob_equipment_modifier_present",
    slotName: "Helmet",
    modifierText: "+2 to Level of all Minion Skill Gems",
    label: "Saved helmet has +2 to Level of all Minion Skill Gems",
    rationale: "Synthetic guide reference; it does not establish map or boss readiness.",
    mechanicsStatementId: "synthetic-minion-levels",
    mechanicsStatement: {
      id: "synthetic-minion-levels",
      title: "Minion levels establish the damage base",
      explanation: "This synthetic explanation shows how a guide-authored mechanic can sit directly under the check it explains.",
      sourceIds: ["guide"],
    },
    sourceIds: ["guide"],
    routeReferences: [{ type: "readiness_action", progressionPlanId: "synthetic-srs", id: "optional-helmet-route" }],
  }],
};

const syntheticClawDpsReference: Poe1ReadinessProfile = {
  id: "synthetic-claw-dps-reference",
  title: "Assassin weapon reference",
  activity: "red_maps",
  claimType: "guide_reference",
  summary: "Synthetic saved-item reference for visual review only; it is not PoE advice or an activity gate.",
  sourceIds: ["guide"],
  checks: [{
    id: "synthetic-claw-dps",
    type: "pob_weapon_elemental_dps_at_least",
    slotName: "Weapon 1",
    itemClass: "Claws",
    minimum: 400,
    label: "Synthetic claw elemental-DPS reference",
    rationale: "Synthetic comparison point for the saved item's displayed ranges.",
    sourceIds: ["guide"],
  }],
};

const routeSteps = [{
  id: "synthetic-t16-route-step",
  title: "Synthetic T16 checkpoint",
  routeKnowledgeRef: { type: "progression_checkpoint", progressionPlanId: "synthetic-route", id: "t16-checkpoint" },
  kind: "progression_checkpoint",
  status: "ready",
}] as const;

const helmetRouteSteps = [
  ...routeSteps,
  {
    id: "synthetic-optional-helmet-route",
    title: "Synthetic optional helmet route",
    routeKnowledgeRef: { type: "readiness_action", progressionPlanId: "synthetic-srs", id: "optional-helmet-route" },
    kind: "readiness_action",
    status: "ready",
  },
] as const;

const activeBuild: BuildManifest = {
  schemaVersion: 1,
  game: "poe1",
  id: "synthetic-active",
  name: "Synthetic ACTIVE build",
  level: 90,
  role: "ACTIVE",
  progressionStage: "endgame",
  source: { kind: "pob_code", importState: "complete" },
  skills: {
    mainSkillName: "Synthetic main skill",
    gemRoleMethod: "name_suffix_heuristic",
    supportGemNames: ["Support A", "Support B", "Support C", "Support D", "Support E"],
    groups: [{
      index: 1,
      isMainSkillGroup: true,
      mainSkillName: "Synthetic main skill",
      supportGemNames: ["Support A", "Support B", "Support C", "Support D", "Support E"],
      gems: [
        { name: "Support A", role: "support", quality: 20 },
        { name: "Support B", role: "support", quality: 20 },
        { name: "Support C", role: "support", quality: 20 },
        { name: "Support D", role: "support", quality: 15 },
        { name: "Support E", role: "support", quality: 20 },
      ],
    }],
  },
  itemGoals: [],
};

const activeBuildWithCalculation: BuildManifest = {
  ...activeBuild,
  calculationSnapshot: {
    schemaVersion: 1,
    engine: "Path of Building Community",
    engineVersion: "2.67.2",
    treeDataVersion: "3.29.0",
    calculatedAt: "2026-10-13T12:00:00.000Z",
    scope: "imported_pob_configuration",
    metrics: { life: 4900 },
  },
};

const activeBuildWithHelmetReference: BuildManifest = {
  ...activeBuild,
  className: "Witch",
  ascendancy: "Necromancer",
  skills: {
    ...activeBuild.skills!,
    mainSkillName: "Summon Raging Spirit",
  },
  equippedItems: [{
    slotName: "Helmet",
    itemId: "synthetic-helmet",
    itemName: "Synthetic Cowl",
    baseType: "Bone Helmet",
    detailTextComplete: true,
    modifierLines: ["+1 to Level of all Minion Skill Gems", "+68 to maximum Life"],
  }],
};

const nextBuildWithHelmetReference: BuildManifest = {
  ...activeBuildWithHelmetReference,
  id: "synthetic-next-helmet",
  name: "Synthetic NEXT helmet target",
  role: "NEXT",
  equippedItems: [{
    slotName: "Helmet",
    itemId: "synthetic-next-helmet",
    itemName: "Synthetic Minion Cowl",
    baseType: "Bone Helmet",
    detailTextComplete: true,
    modifierLines: ["+2 to Level of all Minion Skill Gems", "+68 to maximum Life"],
  }],
};

const nextBuildWithCalculation: BuildManifest = {
  ...activeBuildWithCalculation,
  id: "synthetic-next",
  name: "Synthetic target build",
  role: "NEXT",
  calculationSnapshot: {
    ...activeBuildWithCalculation.calculationSnapshot!,
    metrics: { life: 5_600 },
  },
};

const activeBuildWithClaw: BuildManifest = {
  ...activeBuild,
  className: "Shadow",
  ascendancy: "Assassin",
  equippedItems: [{
    slotName: "Weapon 1",
    itemId: "synthetic-claw",
    itemClass: "Claws",
    detailTextComplete: true,
    itemProperties: [
      { name: "Elemental Damage", value: "50-150, 80-160" },
      { name: "Attacks per Second", value: "1.60" },
    ],
  }],
};

const nextBuildWithClaw: BuildManifest = {
  ...activeBuildWithClaw,
  id: "synthetic-next-claw",
  name: "Synthetic NEXT claw target",
  role: "NEXT",
  equippedItems: [{
    slotName: "Weapon 1",
    itemId: "synthetic-next-claw",
    itemClass: "Claws",
    detailTextComplete: true,
    itemProperties: [
      { name: "Elemental Damage", value: "100-300, 100-200" },
      { name: "Attacks per Second", value: "1.30" },
    ],
  }],
};

const meta = {
  title: "Route/Guide activity checks",
  component: ReadinessProfilePanel,
  args: {
    assessments: evaluateReadinessProfiles(profiles, activeBuildWithCalculation),
    selectedProfileId: undefined,
    packVersion: "3.29",
    sources,
    routeSteps,
    onOpenSource: () => undefined,
    onOpenRouteStep: () => undefined,
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof ReadinessProfilePanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ActiveBuildComparison: Story = {};

export const ActiveAndTargetComparison: Story = {
  args: { assessments: evaluateReadinessProfiles(profiles, activeBuildWithCalculation, nextBuildWithCalculation) },
};

export const SelectedActivityTarget: Story = {
  args: { selectedProfileId: "synthetic-four-stone-profile" },
};

export const NoActiveBuild: Story = {
  args: { assessments: evaluateReadinessProfiles(profiles) },
};

export const MissingCalculationSnapshot: Story = {
  args: { assessments: evaluateReadinessProfiles(profiles, activeBuild) },
};

function OptionalHelmetReferenceStory() {
  const [selectedRouteStepId, setSelectedRouteStepId] = useState<string>();
  const selectedRouteStep = helmetRouteSteps.find((step) => step.id === selectedRouteStepId);

  return (
    <>
      <ReadinessProfilePanel
        assessments={evaluateReadinessProfiles([helmetGuideReference], activeBuildWithHelmetReference, nextBuildWithHelmetReference)}
        selectedProfileId={helmetGuideReference.id}
        packVersion="3.29"
        sources={sources}
        routeSteps={helmetRouteSteps}
        onOpenSource={() => undefined}
        onOpenRouteStep={setSelectedRouteStepId}
      />
      {selectedRouteStep && <p role="status">Selected route step: {selectedRouteStep.title}</p>}
    </>
  );
}

export const OptionalGuideReferenceWithInlineMechanics: Story = {
  render: () => <OptionalHelmetReferenceStory />,
};

export const SavedClawPropertyCalculation: Story = {
  args: {
    assessments: evaluateReadinessProfiles([syntheticClawDpsReference], activeBuildWithClaw, nextBuildWithClaw),
    selectedProfileId: syntheticClawDpsReference.id,
  },
};
