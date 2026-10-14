import type { Meta, StoryObj } from "@storybook/react-vite";
import type { Poe1ProgressionPlan } from "../core/poe1-route-pack";
import { ProgressionPlanSelection } from "./ProgressionPlanSelection";

const plans: readonly Poe1ProgressionPlan[] = [
  {
    id: "standard-route",
    name: "Standard league starter",
    match: { className: "Marauder", ascendancy: "Chieftain", mainSkillName: "Righteous Fire", mainSkillId: "RighteousFireFixture" },
    checkpoints: [{
      id: "standard-campaign",
      level: 40,
      title: "Standard campaign transition",
      objective: "Story fixture only.",
      steps: ["Use the standard route fixture."],
      sourceIds: ["guide"],
    }],
    coverage: [],
    atlasStrategies: [],
  },
  {
    id: "low-life-route",
    name: "Low-life variant",
    match: { className: "Marauder", ascendancy: "Chieftain", mainSkillName: "Righteous Fire", requiredSkillIds: ["SupportFixtureOne", "SupportFixtureTwo"] },
    checkpoints: [{
      id: "low-life-campaign",
      level: 40,
      title: "Low-life campaign transition",
      objective: "Story fixture only.",
      steps: ["Use the low-life route fixture."],
      sourceIds: ["guide"],
    }],
    coverage: [],
    atlasStrategies: [],
  },
];

const meta = {
  title: "Route/Progression path selection",
  component: ProgressionPlanSelection,
  args: {
    plans,
    packVersion: "3.29.3b",
    onSelectPlan: () => undefined,
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof ProgressionPlanSelection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const RequiresChoice: Story = {};

export const PathSelected: Story = {
  args: { selectedPlanId: "low-life-route" },
};
