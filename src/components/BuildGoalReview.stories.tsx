import type { Meta, StoryObj } from "@storybook/react-vite";
import type { BuildGoalReviewItem } from "../core/build-goal-preferences";
import { BuildGoalReview } from "./BuildGoalReview";

const goals: BuildGoalReviewItem[] = [
  {
    goal: {
      id: "story-cloak-of-flame",
      kind: "equip",
      priority: 4,
      match: { itemNames: ["Cloak of Flame"] },
      why: "This unique is equipped in the planned body armour slot.",
    },
    source: "build",
    label: "Cloak of Flame",
    defaultPriority: 4,
    priority: 5,
    priorityOverride: 5,
    included: true,
  },
  {
    goal: {
      id: "story-resistance-ring",
      kind: "upgrade",
      priority: 3,
      match: { baseTypes: ["Two-Stone Ring"] },
      why: "Pinned as a personal SSF goal.",
    },
    source: "player",
    label: "Two-Stone Ring",
    defaultPriority: 3,
    priority: 3,
    included: false,
  },
];

const meta = {
  title: "Route/Build goal review",
  component: BuildGoalReview,
  args: {
    goals,
    onIncludeChange: () => undefined,
    onPriorityChange: () => undefined,
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof BuildGoalReview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ClosedByDefault: Story = {};

export const Open: Story = {
  render: (args) => <BuildGoalReview {...args} />,
  play: async ({ canvasElement }) => {
    canvasElement.querySelector("details")?.setAttribute("open", "");
  },
};
