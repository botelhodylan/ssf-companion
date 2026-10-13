import type { Meta, StoryObj } from "@storybook/react-vite";
import type { Poe1BuildMechanicsProfile, Poe1RoutePackSource } from "../core/poe1-route-pack";
import { BuildMechanicsPanel } from "./BuildMechanicsPanel";

const sources: readonly Poe1RoutePackSource[] = [{
  id: "guide",
  title: "Synthetic SRS guide",
  url: "https://example.org/synthetic-guide",
  checkedOn: "2026-10-13",
}];

const profiles: readonly Poe1BuildMechanicsProfile[] = [{
  id: "synthetic-minion-profile",
  title: "Synthetic minion build model",
  summary: "Synthetic mechanics notes for visual review only; this is not PoE advice or an ACTIVE character reading.",
  sourceIds: ["guide"],
  offense: [{
    id: "minion-levels",
    title: "Minion levels establish the base",
    explanation: "The synthetic guide describes minion levels as the base for later damage scaling.",
    sourceIds: ["guide"],
  }],
  defense: [{
    id: "defense-layers",
    title: "Layered defense has upkeep",
    explanation: "The synthetic build combines a defensive layer with a player-maintained action.",
    sourceIds: ["guide"],
  }],
  execution: [{
    id: "low-button-play",
    title: "A low-button play pattern",
    explanation: "The synthetic guide uses one direct action while other effects are automated.",
    sourceIds: ["guide"],
  }],
}];

const meta = {
  title: "Route/Build mechanics",
  component: BuildMechanicsPanel,
  args: {
    profiles,
    packVersion: "3.29",
    sources,
    onOpenSource: () => undefined,
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof BuildMechanicsPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const GuideAuthoredModel: Story = {};
