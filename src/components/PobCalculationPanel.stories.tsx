import type { Meta, StoryObj } from "@storybook/react-vite";
import type { BuildManifest } from "../core/types";
import { PobCalculationPanel } from "./PobCalculationPanel";

const snapshot = {
  schemaVersion: 1 as const,
  engine: "Path of Building Community" as const,
  engineVersion: "2.67.2",
  treeDataVersion: "3_29",
  calculatedAt: "2026-10-13T12:00:00.000Z",
  scope: "imported_pob_configuration" as const,
  metrics: {
    hitDps: 1_350_000,
    combinedDps: 1_620_000,
    life: 4_200,
    effectiveHitPool: 72_000,
    physicalMaximumHit: 17_500,
    fireResistance: 75,
    coldResistance: 75,
    lightningResistance: 75,
    chaosResistance: 12,
    spellSuppressionChance: 100,
  },
};

const activeBuild: BuildManifest = {
  schemaVersion: 1,
  game: "poe1",
  id: "pob-active-snapshot",
  name: "Current setup",
  className: "Ranger",
  role: "ACTIVE",
  progressionStage: "atlas",
  source: { kind: "pob_code", importState: "complete" },
  skills: {
    activeSkillSetName: "Mapping",
    mainSkillName: "Winter Orb",
    gemRoleMethod: "name_suffix_heuristic",
    supportGemNames: [],
    groups: [],
  },
  calculationSnapshot: snapshot,
  itemGoals: [],
};

const targetBuild: BuildManifest = {
  ...activeBuild,
  id: "pob-target-snapshot",
  name: "Target setup",
  role: "NEXT",
  calculationSnapshot: { ...snapshot, metrics: { ...snapshot.metrics, hitDps: 2_100_000, life: 4_500 } },
};

const meta = {
  title: "Progression/PoB Calculation Panel",
  component: PobCalculationPanel,
  args: { build: targetBuild, activeBuild },
} satisfies Meta<typeof PobCalculationPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ActiveToTargetComparison: Story = {};
export const SingleBuildSnapshot: Story = { args: { build: activeBuild } };
export const CalculationUnavailable: Story = {
  args: {
    activeBuild: undefined,
    build: {
      ...activeBuild,
      id: "pob-unavailable",
      calculationSnapshot: undefined,
      calculationUnavailableReason: "engine_not_configured",
    },
  },
};
