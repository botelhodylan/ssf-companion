import type { Meta, StoryObj } from "@storybook/react-vite";
import { DEMO_PRIORITY_ROW } from "../stories/priority-fixtures";
import { ExplanationPanel } from "./ExplanationPanel";

const meta = {
  title: "Loot priorities/Explanation panel",
  component: ExplanationPanel,
  parameters: {
    docs: {
      description: {
        component: "Shows the rule inputs behind a selected priority. Story data is fictional and does not represent a player's stash, a verified drop rate, or a game simulation.",
      },
    },
  },
  argTypes: {
    relevance: { control: false },
    sampleMode: { control: false },
  },
} satisfies Meta<typeof ExplanationPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NoSelection: Story = {
  args: { sampleMode: false },
  render: () => <div className="storybook-stage story-explanation-stage"><ExplanationPanel sampleMode={false} /></div>,
};

export const ExamplePriority: Story = {
  args: { sampleMode: true },
  render: () => (
    <div className="storybook-stage story-explanation-stage">
      <ExplanationPanel relevance={DEMO_PRIORITY_ROW.relevance} sampleMode />
    </div>
  ),
};
