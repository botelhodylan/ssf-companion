import type { Meta, StoryObj } from "@storybook/react-vite";
import type { RouteDiagnosis } from "../core/route-diagnosis";
import { SAMPLE_PROGRESSION_ROUTE } from "../core/sample-route";
import { RouteDiagnosisSummary } from "./RouteDiagnosisSummary";

const sampleStep = SAMPLE_PROGRESSION_ROUTE.steps[0];
const sampleStepWithGuideEvidence = {
  ...sampleStep,
  evidence: [
    ...sampleStep.evidence,
    {
      source: "route_knowledge_pack" as const,
      version: "storybook-example@3.29.3b",
      title: "Storybook fixture guide",
      detail: "Story-only source metadata used to demonstrate the diagnosis summary.",
    },
  ],
};

const meta = {
  title: "Route/Diagnosis summary",
  component: RouteDiagnosisSummary,
  args: {
    onOpenStep: () => undefined,
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof RouteDiagnosisSummary>;

export default meta;
type Story = StoryObj<typeof meta>;

const actionable: RouteDiagnosis = {
  status: "actionable",
  focusStep: sampleStepWithGuideEvidence,
  rankedGaps: [],
  missingRequirements: [],
  reason: "Ranked by the highest-priority build goal with a cited route action in the loaded guide.",
};

const rankedGaps: RouteDiagnosis["rankedGaps"] = [
  {
    id: "target-unique",
    goalId: "target-unique",
    title: "Cloak of Flame",
    priority: 5,
    status: "actionable",
    step: { ...sampleStepWithGuideEvidence, id: "farm-cloak", goalId: "target-unique", title: "Farm the cited card route", targetQuantity: 2 },
    routeOptions: [
      { ...sampleStepWithGuideEvidence, id: "farm-cloak", goalId: "target-unique", title: "Farm the cited card route" },
      { ...sampleStepWithGuideEvidence, id: "farm-cloak-alt", goalId: "target-unique", title: "Review another cited route" },
    ],
    missingRequirements: [],
    reason: "2 cited route steps are available for this goal; same-goal steps are grouped, not efficiency-ranked.",
  },
  {
    id: "target-base",
    goalId: "target-base",
    title: "Torturer's Mask",
    priority: 4,
    status: "needs_data",
    step: { ...sampleStep, id: "base-gap", goalId: "target-base", title: "Confirm the base gap" },
    routeOptions: [],
    missingRequirements: [{ category: "personal", key: "stash", description: "Import a complete stash snapshot to confirm whether this base is still missing." }],
    reason: "Supplied character or guide data is needed before this goal can be treated as an actionable gap.",
  },
  {
    id: "target-support",
    goalId: "target-support",
    title: "Socket and support setup",
    priority: 3,
    status: "uncovered",
    step: { ...sampleStep, id: "support-gap", goalId: "target-support", title: "Review this build goal" },
    routeOptions: [],
    missingRequirements: [],
    reason: "No cited acquisition or craft action for this goal is available in the loaded route data.",
  },
  {
    id: "target-passives",
    goalId: "target-passives",
    title: "Passive tree checkpoints",
    priority: 2,
    status: "uncovered",
    step: { ...sampleStep, id: "passive-gap", goalId: "target-passives", title: "Review the target tree checkpoints" },
    routeOptions: [],
    missingRequirements: [],
    reason: "The loaded guide does not yet provide a cited sequence for this goal.",
  },
  {
    id: "target-activity",
    goalId: "target-activity",
    title: "Activity readiness conditions",
    priority: 1,
    status: "uncovered",
    step: { ...sampleStep, id: "activity-gap", goalId: "target-activity", title: "Compare the build with activity guidance" },
    routeOptions: [],
    missingRequirements: [],
    reason: "No matching source-backed activity profile is loaded for this target.",
  },
];

export const ActionReady: Story = {
  args: { diagnosis: actionable },
};

export const RankedBuildGoals: Story = {
  args: {
    diagnosis: { ...actionable, rankedGaps },
  },
};

export const NeedsCurrentStage: Story = {
  args: {
    diagnosis: {
      status: "needs_data",
      focusStep: sampleStepWithGuideEvidence,
      rankedGaps: [],
      missingRequirements: [{
        category: "personal",
        key: "current_progression_stage",
        description: "Choose the character's current progression stage before ordering farm and Atlas recommendations.",
      }],
      reason: "This step needs the following input before it can be treated as a supported action.",
    },
  },
};

export const NoCitedAction: Story = {
  args: {
    diagnosis: {
      status: "uncovered",
      focusStep: sampleStep,
      rankedGaps: [],
      missingRequirements: [],
      reason: "This target appears in the build, but the loaded route data has no cited acquisition or craft action for it yet.",
    },
  },
};

export const NoOpenSteps: Story = {
  args: {
    diagnosis: {
      status: "caught_up",
      rankedGaps: [],
      missingRequirements: [],
      reason: "No open progression steps remain based on the supplied data. This is not an in-game completion check.",
    },
  },
};

export const EmptyRoute: Story = {
  args: {
    diagnosis: {
      status: "empty",
      rankedGaps: [],
      missingRequirements: [],
      reason: "No progression route steps are available for this build yet.",
    },
  },
};
