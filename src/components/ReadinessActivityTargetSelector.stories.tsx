import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReadinessProfileAssessment } from "../core/readiness-profile";
import { ReadinessActivityTargetSelector } from "./ReadinessActivityTargetSelector";

const assessments: readonly ReadinessProfileAssessment[] = [
  {
    id: "yellow-maps",
    title: "Yellow maps",
    activity: "yellow_maps",
    claimType: "guide_requirements",
    summary: "Synthetic guide checkpoint for component preview.",
    sourceIds: ["synthetic-guide"],
    comparedWith: "active_build_snapshot",
    checks: [{
      id: "level-75",
      type: "character_level_at_least",
      minimum: 75,
      label: "Level 75 checkpoint",
      sourceIds: ["synthetic-guide"],
      status: "matches",
    }],
  },
  {
    id: "t16-farming",
    title: "Comfortable Tier 16 farming",
    activity: "t16_farming",
    claimType: "creator_checkpoint",
    summary: "Synthetic guide checkpoint for component preview.",
    sourceIds: ["synthetic-guide"],
    comparedWith: "active_build_snapshot",
    checks: [{
      id: "life-5000",
      type: "pob_metric_at_least",
      metric: "life",
      minimum: 5000,
      label: "Life threshold",
      sourceIds: ["synthetic-guide"],
      status: "below",
      observedText: "Saved snapshot is below this synthetic threshold.",
    }],
  },
];

const meta = {
  title: "Route/Activity target selector",
  component: ReadinessActivityTargetSelector,
  args: { assessments, onSelectProfile: () => undefined },
  parameters: { layout: "padded" },
} satisfies Meta<typeof ReadinessActivityTargetSelector>;

export default meta;
type Story = StoryObj<typeof meta>;

export const GeneralProgression: Story = {};

export const SelectedActivity: Story = {
  args: { selectedProfileId: "t16-farming" },
};
