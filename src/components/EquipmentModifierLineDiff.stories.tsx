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
