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
  rankedActivityGaps: [],
  targetItemDifferences: [],
  missingRequirements: [],
  reason: "Ranked by the highest-priority build goal with a cited route action in the loaded guide.",
};

const rankedGaps: RouteDiagnosis["rankedGaps"] = [
  {
    id: "target-unique",
    kind: "item_goal",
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
    kind: "item_goal",
    goalId: "target-base",
    title: "Torturer's Mask",
    priority: 4,
    status: "needs_data",
    step: { ...sampleStep, id: "base-gap", goalId: "target-base", title: "Confirm the base gap" },
    routeOptions: [],
    missingRequirements: [
      { category: "personal", key: "stash", description: "Import a complete stash snapshot to confirm whether this base is still missing." },
      { category: "curated", key: "guide", description: "Import a reviewed route pack to see a cited acquisition or craft action for this exact base." },
    ],
    reason: "Supplied character or guide data is needed before this goal can be treated as an actionable gap.",
  },
  {
    id: "target-support",
    kind: "item_goal",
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
    kind: "item_goal",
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
    kind: "item_goal",
    goalId: "target-activity",
    title: "Activity readiness conditions",
    priority: 1,
    status: "uncovered",
    step: { ...sampleStep, id: "activity-gap", goalId: "target-activity", title: "Compare the build with activity guidance" },
    routeOptions: [],
    missingRequirements: [],
    reason: "No matching source-backed activity profile is loaded for this target.",
  },
  {
    id: "target-gem:spark",
    kind: "target_skill",
    title: "Spark",
    targetSkillRole: "main_skill",
    status: "actionable",
    step: {
      ...sampleStepWithGuideEvidence,
      id: "spark-siosa",
      kind: "skill_gem_acquisition",
      title: "Review Spark route: Buy Spark from Siosa after A Fixture of Fate",
      target: "Spark",
      skillGemAcquisition: {
        gemName: "Spark",
        routeId: "spark-siosa",
        stage: "campaign",
        method: "vendor",
        title: "Buy Spark from Siosa after A Fixture of Fate",
        appliesWhen: "Non-Ruthless PoE 1.",
        steps: ["Complete A Fixture of Fate.", "Review Siosa's gem vendor inventory."],
      },
    },
    routeOptions: [{
      ...sampleStepWithGuideEvidence,
      id: "spark-siosa",
      kind: "skill_gem_acquisition",
      title: "Review Spark route: Buy Spark from Siosa after A Fixture of Fate",
      target: "Spark",
      skillGemAcquisition: {
        gemName: "Spark",
        routeId: "spark-siosa",
        stage: "campaign",
        method: "vendor",
        title: "Buy Spark from Siosa after A Fixture of Fate",
        appliesWhen: "Non-Ruthless PoE 1.",
        steps: ["Complete A Fixture of Fate.", "Review Siosa's gem vendor inventory."],
      },
    }],
    missingRequirements: [],
    reason: "The target PoB lists Spark as the selected main skill; this does not confirm current gem ownership or measure build impact. One exact cited route option is available to review if needed.",
  },
  {
    id: "target-gem-progression:support",
    kind: "skill_progression",
    title: "Added Lightning Damage Support",
    targetSkillRole: "main_support",
    status: "needs_data",
    step: { ...sampleStep, id: "skill-transition-data", kind: "skill_transition", title: "Compare saved skill setups" },
    routeOptions: [],
    missingRequirements: [{ category: "curated", key: "poe1_gem_unlock_and_progression", description: "Import exact, cited data for target gem unlocks, levels, or quality progression." }],
    reason: "The target PoB lists Added Lightning Damage Support as a support in the selected main skill group. The target PoB records higher quality 0% → 20% than ACTIVE; sourced gem progression for that difference is not loaded. This is a PoB-structure cue, not a damage-impact score or proof of current gem ownership.",
  },
  {
    id: "target-gem-progression:other",
    kind: "skill_progression",
    title: "Flame Dash",
    targetSkillRole: "other_skill",
    status: "needs_data",
    step: { ...sampleStep, id: "skill-transition-data", kind: "skill_transition", title: "Compare saved skill setups" },
    routeOptions: [],
    missingRequirements: [{ category: "curated", key: "poe1_gem_unlock_and_progression", description: "Import exact, cited data for target gem unlocks, levels, or quality progression." }],
    reason: "The target PoB lists Flame Dash as another configured target skill group. No exact cited SSF acquisition route is loaded for this target change. This is a PoB-structure cue, not a damage-impact score or proof of current gem ownership.",
  },
];

const modifierEstimateStep = {
  ...sampleStep,
  id: "equipment-comparison:active:target:ring:1",
  kind: "equipment_comparison" as const,
  status: "ready" as const,
  goalId: "target-ring",
  target: "Ring 1",
  title: "Review Exalted estimate: Ring 1",
  action: "Review the one-add estimate from the saved ACTIVE PoB item, then compare the current in-game item before crafting.",
  requiredData: [],
  evidence: [{
    source: "modifier_reference" as const,
    version: "reviewed-ring-snapshot@3.29",
    reference: "reviewed-ring-snapshot",
    detail: "Local, player-imported modifier data supports one standard Exalted Orb add.",
  }],
};

const modifierEstimateDiagnosis: RouteDiagnosis = {
  status: "actionable",
  focusStep: modifierEstimateStep,
  rankedGaps: [{
    id: "target-ring",
    kind: "item_goal",
    goalId: "target-ring",
    title: "Two-Stone Ring",
    priority: 3,
    status: "needs_data",
    step: modifierEstimateStep,
    routeOptions: [modifierEstimateStep],
    missingRequirements: [{
      category: "personal",
      key: "current-ring",
      description: "Compare the saved ACTIVE item with the current in-game ring before crafting.",
    }],
    reason: "One supported estimate is available to review; confirm the current item before acting.",
  }],
  rankedActivityGaps: [],
  targetItemDifferences: [],
  missingRequirements: [],
  reason: "Reviewed local modifier data supports a one-Exalted estimate for the saved ACTIVE item. Confirm the current in-game item before crafting; this does not rank build value.",
};

const activityLifeRouteStep = {
  ...sampleStepWithGuideEvidence,
  id: "activity-life-route",
  title: "Review the guide-linked life route",
  action: "Review this source-linked route for the below Life guide check.",
};

const rankedActivityGaps: RouteDiagnosis["rankedActivityGaps"] = [
  {
    id: "activity-supports",
    check: {
      id: "supports",
      type: "main_skill_support_count_at_least",
      minimum: 5,
      label: "Five-link main skill",
      guidanceRole: "build_requirement",
      sourceIds: ["guide"],
      status: "below",
      observedText: "ACTIVE build: 4 main-skill supports · guide lists 5",
    },
    status: "needs_data",
    routeOptions: [{
      ...sampleStep,
      id: "activity-support-input",
      title: "Review the five-link main-skill setup",
      action: "Import the current gem setup before treating this guide-linked route as supported.",
      status: "needs_personal_data",
      requiredData: [{ category: "personal", key: "gem-levels", description: "Import the current gem setup to confirm the route." }],
    }],
    missingRequirements: [{ category: "personal", key: "gem-levels", description: "Import the current gem setup to confirm the route." }],
    reason: "The linked route needs current input before it can be treated as a supported action.",
  },
  {
    id: "activity-life",
    check: {
      id: "life",
      type: "pob_metric_at_least",
      metric: "life",
      minimum: 6000,
      label: "Life reference",
      guidanceRole: "reference",
      sourceIds: ["guide"],
      status: "below",
      observedText: "Saved ACTIVE PoB v2: Life 5,400 · guide threshold 6,000",
      targetComparison: {
        role: "NEXT",
        buildName: "Red-map setup",
        status: "matches",
        observedText: "Saved NEXT PoB v2: Life 6,200 · guide threshold 6,000",
      },
    },
    status: "actionable",
    routeOptions: [
      activityLifeRouteStep,
      { ...sampleStepWithGuideEvidence, id: "activity-life-route-alt", title: "Review another linked route" },
    ],
    missingRequirements: [],
    reason: "An exact guide-linked route is ready to review; alternatives are not efficiency-ranked.",
  },
];

export const ActionReady: Story = {
  args: { diagnosis: actionable },
};

export const RankedBuildGaps: Story = {
  args: {
    diagnosis: { ...actionable, rankedGaps },
  },
};

const passiveTreeReviewStep = {
  ...sampleStep,
  id: "passive-tree:spec-2",
  kind: "passive_tree" as const,
  status: "ready" as const,
  title: "Target PoB spec: Level 90 Mapping",
  action: "Review the selected target tree against the saved ACTIVE spec.",
  passiveTree: {
    specId: 2,
    specName: "Level 90 Mapping",
    isSelectedTargetSpec: true,
    selectionBasis: "marked_active" as const,
    treeVersion: "3_29",
    targetNodeCount: 112,
    comparison: "compared" as const,
    baselineSpecName: "Current Mapping",
    baselineTreeVersion: "3_29",
    addedNodeIds: [201, 202, 203],
    removedNodeIds: [117],
    allocationOrderStatus: "unavailable" as const,
    allocationOrderNote: "Import local tree links to see a topology-based traversal.",
  },
};

export const PassiveTreeDifference: Story = {
  args: {
    diagnosis: {
      ...actionable,
      focusStep: passiveTreeReviewStep,
      rankedGaps: [{
        id: passiveTreeReviewStep.id,
        kind: "passive_tree",
        title: "Target PoB spec: Level 90 Mapping",
        status: "actionable",
        step: passiveTreeReviewStep,
        routeOptions: [passiveTreeReviewStep],
        missingRequirements: [],
        reason: "Compared with saved ACTIVE PoB: 3 target-only node IDs; 1 ACTIVE-only node ID. This target spec is marked active in PoB. Review the saved-tree difference in Path of Building; this is not a node-value rating or optimized path.",
      }],
    },
  },
};

export const AmbiguousTargetPassiveSpec: Story = {
  args: {
    diagnosis: {
      ...actionable,
      status: "needs_data",
      focusStep: {
        ...sampleStep,
        id: "passive-tree:target-spec-selection",
        kind: "passive_tree",
        status: "needs_personal_data",
        title: "Select the target passive-tree spec",
        action: "The target PoB contains multiple saved specs without one active selection.",
        requiredData: [{
          category: "personal",
          key: "target_passive_spec_selection",
          description: "Mark the intended target passive spec active in Path of Building, then reimport the target build.",
        }],
      },
      rankedGaps: [{
        id: "passive-tree:target-spec-selection",
        kind: "passive_tree",
        title: "Select the target passive-tree spec",
        status: "needs_data",
        step: {
          ...sampleStep,
          id: "passive-tree:target-spec-selection",
          kind: "passive_tree",
          status: "needs_personal_data",
          title: "Select the target passive-tree spec",
          action: "The target PoB contains multiple saved specs without one active selection.",
          requiredData: [{
            category: "personal",
            key: "target_passive_spec_selection",
            description: "Mark the intended target passive spec active in Path of Building, then reimport the target build.",
          }],
        },
        routeOptions: [],
        missingRequirements: [{
          category: "personal",
          key: "target_passive_spec_selection",
          description: "Mark the intended target passive spec active in Path of Building, then reimport the target build.",
        }],
        reason: "A passive-tree comparison is not available yet. Mark the intended target passive spec active in Path of Building, then reimport the target build.",
      }],
    },
  },
};

export const ModifierEstimateOnRankedGap: Story = {
  args: { diagnosis: modifierEstimateDiagnosis },
};

const targetItemComparisonStep = {
  ...sampleStep,
  id: "equipment-comparison:active:target:body-armour:1",
  kind: "equipment_comparison" as const,
  target: "Body Armour",
  equipmentComparison: {
    slotName: "Body Armour",
    relation: "changed" as const,
    activeItem: { label: "Foe Mantle", baseType: "Full Plate", modifierLines: ["+62 to maximum Life"] },
    targetItem: { label: "Cloak of Flame", baseType: "Full Plate", modifierLines: ["50% of Physical Damage from Hits taken as Fire Damage"] },
    modifierLineComparison: {
      status: "compared" as const,
      targetOnly: ["50% of Physical Damage from Hits taken as Fire Damage"],
      activeOnly: ["+62 to maximum Life"],
      sameWordingValueChanges: [],
    },
  },
};

export const TargetItemDifferences: Story = {
  args: {
    diagnosis: {
      ...actionable,
      rankedGaps: [rankedGaps[0]!],
      targetItemDifferences: [{
        id: targetItemComparisonStep.id,
        goalId: "target-unique",
        slotName: "Body Armour",
        targetLabel: "Cloak of Flame",
        summary: "2 imported modifier-line differences are available to review.",
        details: ["Target only: 50% of Physical Damage from Hits taken as Fire Damage", "ACTIVE only: +62 to maximum Life"],
        additionalDetailCount: 0,
        step: targetItemComparisonStep,
      }],
    },
  },
};

export const RankedActivityGaps: Story = {
  args: {
    diagnosis: {
      ...actionable,
      focusStep: activityLifeRouteStep,
      reason: "Five-link main skill is the highest guide-role gap, but has no ready cited route. Opening Life reference, the highest-ranked gap with a ready route.",
      rankedActivityGaps,
    },
  },
};

export const NeedsCurrentStage: Story = {
  args: {
    diagnosis: {
      status: "needs_data",
      focusStep: sampleStepWithGuideEvidence,
      rankedGaps: [],
      rankedActivityGaps: [],
      targetItemDifferences: [],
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
      rankedActivityGaps: [],
      targetItemDifferences: [],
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
      rankedActivityGaps: [],
      targetItemDifferences: [],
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
      rankedActivityGaps: [],
      targetItemDifferences: [],
      missingRequirements: [],
      reason: "No progression route steps are available for this build yet.",
    },
  },
};
