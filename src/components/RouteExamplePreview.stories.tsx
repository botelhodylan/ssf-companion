import type { Meta, StoryObj } from "@storybook/react-vite";
import { SAMPLE_PROGRESSION_ROUTE } from "../core/sample-route";
import { RouteExamplePreview } from "./RouteExamplePreview";

const meta = {
  title: "Progression route/First-run preview",
  component: RouteExamplePreview,
  argTypes: {
    route: { control: false },
    onImportBuild: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component: "Read-only deterministic demo route shown before a player imports a build. It contains no account, character, or stash data.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div className="route-story-stage">
        <div className="route-empty-state">
          <Story />
        </div>
      </div>
    ),
  ],
} satisfies Meta<typeof RouteExamplePreview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const BeforeBuildImport: Story = {
  args: {
    route: SAMPLE_PROGRESSION_ROUTE,
    onImportBuild: () => undefined,
  },
};
