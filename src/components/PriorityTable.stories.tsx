import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { PriorityRow } from "./PriorityTable";
import { PriorityTable } from "./PriorityTable";
import { DEMO_PRIORITY_ROW } from "../stories/priority-fixtures";

const meta = {
  title: "Loot priorities/Priority table",
  component: PriorityTable,
  parameters: {
    docs: {
      description: {
        component: "Select a candidate to inspect its rule inputs or add it as a build goal. The populated state uses a clearly labeled fictional fixture.",
      },
    },
  },
  argTypes: {
    rows: { control: false },
    selectedItemId: { control: false },
    onSelect: { control: false },
    onPinGoal: { control: false },
    pinnedIds: { control: false },
  },
} satisfies Meta<typeof PriorityTable>;

export default meta;
type Story = StoryObj<typeof meta>;

function PriorityTablePlayground({ rows }: { rows: readonly PriorityRow[] }) {
  const [selectedItemId, setSelectedItemId] = useState<string>();
  const [pinnedIds, setPinnedIds] = useState<ReadonlySet<string>>(() => new Set());

  return (
    <div className="storybook-stage story-priority-table-stage">
      <PriorityTable
        rows={rows}
        selectedItemId={selectedItemId}
        onSelect={(row) => setSelectedItemId(row.relevance.itemId)}
        onPinGoal={(row) => setPinnedIds((previous) => new Set([...previous, row.relevance.itemId]))}
        pinnedIds={pinnedIds}
      />
    </div>
  );
}

export const Empty: Story = {
  args: { rows: [], pinnedIds: new Set(), onSelect: () => undefined, onPinGoal: () => undefined },
  render: () => <PriorityTablePlayground rows={[]} />,
};

export const ExamplePriority: Story = {
  args: { rows: [DEMO_PRIORITY_ROW], pinnedIds: new Set(), onSelect: () => undefined, onPinGoal: () => undefined },
  render: () => <PriorityTablePlayground rows={[DEMO_PRIORITY_ROW]} />,
};
