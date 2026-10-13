import type { Meta, StoryObj } from "@storybook/react-vite";
import { RouteQuantitativeEvidence } from "./RouteQuantitativeEvidence";

const meta = {
  title: "Route/Quantitative evidence",
  component: RouteQuantitativeEvidence,
  args: {
    packContentVersion: "3.29",
    sources: [
      { id: "synthetic-craft", title: "Synthetic craft fixture", url: "https://example.org/synthetic-craft" },
      { id: "synthetic-farm", title: "Synthetic farm fixture", url: "https://example.org/synthetic-farm" },
      { id: "synthetic-rate", title: "Synthetic source-reported route fixture", url: "https://example.org/synthetic-route-rate" },
    ],
    onOpenSource: () => undefined,
    craftEstimate: {
      method: "simulation",
      targetOutcome: "Fixture-only target outcome",
      attemptDefinition: "One synthetic trial from a clean fixture base",
      successes: 7,
      trials: 100,
      engine: "Synthetic simulator",
      engineVersion: "fixture-1",
      assumptions: ["Synthetic assumption; not a Path of Exile rule."],
      sourceIds: ["synthetic-craft"],
    },
    ownedAttemptBudget: 10,
    farmYieldSamples: [{
      id: "sample-1",
      outcome: "Fixture-only farm outcome",
      aggregation: "total",
      value: 3,
      unit: "fixture drops",
      sampleSize: 25,
      sampleUnit: "fixture runs",
      league: "Synthetic league",
      mode: "unknown",
      patchVersion: "3.29",
      strategy: "Synthetic strategy; not game advice.",
      collectionMethod: "Synthetic fixture counter.",
      conditions: ["Fixture only."],
      observedOn: "2026-10-13",
      sourceIds: ["synthetic-farm"],
    }],
  },
} satisfies Meta<typeof RouteQuantitativeEvidence>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SyntheticFixtureValues: Story = {};

export const CalculatedModelFixture: Story = {
  args: {
    farmYieldSamples: [],
    craftEstimate: {
      method: "calculated",
      targetOutcome: "Synthetic target outcome; not a Path of Exile result.",
      attemptDefinition: "One synthetic model attempt from a fixture base.",
      probability: 1 / 11,
      engine: "Synthetic model",
      engineVersion: "fixture-1",
      assumptions: ["Synthetic assumption; not a Path of Exile rule."],
      sourceIds: ["synthetic-craft"],
    },
    ownedAttemptBudget: 3,
  },
};

export const SourceReportedRouteRateFixture: Story = {
  args: {
    farmYieldSamples: [],
    craftEstimate: undefined,
    routeEstimate: {
      method: "source_reported",
      targetOutcome: "Synthetic target drop; not game data.",
      attemptDefinition: "One synthetic encounter.",
      probability: 0.08,
      assumptions: ["Synthetic rate only.", "Cumulative estimate assumes independent equivalent attempts."],
      sourceIds: ["synthetic-rate"],
    },
  },
};
