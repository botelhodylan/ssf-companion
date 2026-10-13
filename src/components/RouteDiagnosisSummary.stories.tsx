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
  missingRequirements: [],
  reason: "Ranked by the highest-priority build goal with a cited route action in the loaded guide.",
};

export const ActionReady: Story = {
  args: { diagnosis: actionable },
};

export const NeedsCurrentStage: Story = {
  args: {
    diagnosis: {
      status: "needs_data",
      focusStep: sampleStepWithGuideEvidence,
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
      missingRequirements: [],
      reason: "This target appears in the build, but the loaded route data has no cited acquisition or craft action for it yet.",
    },
  },
};

export const NoOpenSteps: Story = {
  args: {
    diagnosis: {
      status: "caught_up",
      missingRequirements: [],
      reason: "No open progression steps remain based on the supplied data. This is not an in-game completion check.",
    },
  },
};

export const EmptyRoute: Story = {
  args: {
    diagnosis: {
      status: "empty",
      missingRequirements: [],
      reason: "No progression route steps are available for this build yet.",
    },
  },
};
