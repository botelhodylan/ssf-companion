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
      targetOnly: ["+92 to maximum Life", "+41% to Lightning Resistance"],
      activeOnly: ["+74 to maximum Life", "+36% to Lightning Resistance"],
    },
  },
};

export const MatchingLines: Story = {
  args: { comparison: { status: "compared", targetOnly: [], activeOnly: [] } },
};

export const PartialItemText: Story = {
  args: { comparison: { status: "partial", targetOnly: [], activeOnly: [] } },
};
