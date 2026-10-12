import type { PriorityRow } from "../components/PriorityTable";

/** Explicitly fictional content for Storybook; it is not player or game-drop data. */
export const DEMO_PRIORITY_ROW: PriorityRow = {
  candidate: {
    id: "storybook-demo-ring-target",
    name: "Demo: Prismatic Ring target",
    baseType: "Prismatic Ring",
    demo: true,
    scarcity: 0.7,
    clutterCost: 1,
  },
  relevance: {
    itemId: "storybook-demo-ring-target",
    itemName: "Demo: Prismatic Ring target",
    score: 82,
    recommendation: "keep",
    matchedBuilds: [{ id: "storybook-demo-build", name: "Demo: Winter Orb Elementalist", role: "ACTIVE" }],
    reasons: [
      {
        code: "build_goal",
        text: "Illustrative match for a build target.",
        points: 60,
        buildId: "storybook-demo-build",
        role: "ACTIVE",
      },
      { code: "scarcity", text: "Illustrative scarcity input.", points: 12 },
      { code: "clutter_cost", text: "Illustrative space input.", points: -2 },
    ],
  },
  kindLabel: "Example build item",
};
