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

const routeSteps = [{
  id: "synthetic-t16-route-step",
  title: "Synthetic T16 checkpoint",
  routeKnowledgeRef: { type: "progression_checkpoint", progressionPlanId: "synthetic-route", id: "t16-checkpoint" },
  kind: "progression_checkpoint",
  status: "ready",
}] as const;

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
