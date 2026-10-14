import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { BuildManifest, ItemGoal } from "./types";
import { acquisitionRoutesForGemName, acquisitionRoutesForGoal, craftPlanForGoal, parsePoe1RouteKnowledgePack, progressionPlanCandidatesForBuildPair, progressionPlansForBuild, progressionPlansForBuildPair, selectedProgressionPlansForBuild } from "./poe1-route-pack";

const SOURCE = { id: "wiki", title: "PoE Wiki guide", url: "https://example.org/guide", checkedOn: "2026-10-05" };
type TestMatch = { itemNames?: string[]; baseTypes?: string[]; gemNames?: string[]; anyGem?: boolean; anyTags?: string[] };
type TestAcquisitionRoute = {
  id: string; match: TestMatch; stage: string; method: string; title: string; appliesWhen?: string; steps: string[];
  atlasTreeName?: string; atlasNodeNames?: string[]; atlasShareUrl?: string; mechanicPlanId?: string; yieldSamples?: Array<Record<string, unknown>>; estimate?: Record<string, unknown>; sourceIds: string[];
};
type TestCraftPlan = {
  id: string; match: TestMatch; stage: string; title: string; baseType: string; requiredItemLevel?: number;
  prerequisites: string[]; materials: Array<{ name: string; quantity: number }>; steps: string[]; stopCondition: string; estimate?: Record<string, unknown>; sourceIds: string[];
};
type TestMechanicPlan = {
  id: string; mechanicId: string; name: string; match: TestMatch; stage: string; objective: string;
  prerequisites: string[]; setupSteps: string[]; executionSteps: string[];
  decisionRules: Array<{ when: string; do: string }>; stopCondition: string; sourceIds: string[];
};
const VALID_PACK = {
  schemaVersion: 1,
  game: "poe1",
  id: "test-pack",
  name: "Test SSF pack",
  contentVersion: "3.28.0",
  sources: [SOURCE],
  acquisitionRoutes: [{
    id: "taming-card-route",
    match: { itemNames: ["The Taming"] },
    stage: "atlas",
    method: "divination_card",
    title: "Collect the card set",
    steps: ["Unlock the listed map pool.", "Run maps that can drop the card."],
    atlasTreeName: "Card-focused Atlas",
    atlasNodeNames: ["Card Chance"],
    atlasShareUrl: "https://www.pathofexile.com/atlas-skill-tree/AAAABgAAAfdPAAA=",
    sourceIds: ["wiki"],
  }] as TestAcquisitionRoute[],
  craftPlans: [{
    id: "mask-craft",
    match: { baseTypes: ["Torturer's Mask"] },
    stage: "early_mapping",
    title: "Life and resistance helmet",
    baseType: "Torturer's Mask",
    requiredItemLevel: 75,
    prerequisites: ["Have the required crafting bench unlock."],
    materials: [{ name: "Orb of Alteration", quantity: 4 }],
    steps: ["Use the named currency on the base.", "Inspect the result before continuing."],
    stopCondition: "Stop when the listed life and resistance targets are met.",
    sourceIds: ["wiki"],
  }] as TestCraftPlan[],
  mechanicPlans: [] as TestMechanicPlan[],
};

function serialize(value: unknown): string {
  return JSON.stringify(value);
}

describe("PoE 1 route knowledge packs", () => {
  it("loads a source-backed exact-gem route reference without matching equipment goals", () => {
    const source = readFileSync(new URL("../../data/packs/poe1-gem-routes-3.29.json", import.meta.url), "utf8");
    const pack = parsePoe1RouteKnowledgePack(source);
    const routes = acquisitionRoutesForGemName("spark", pack);
    const itemGoal: ItemGoal = {
      id: "spark-item-goal",
      kind: "equip",
      priority: 2,
      match: { itemNames: ["Spark"] },
    };

    expect(routes).toMatchObject([
      {
        id: "spark-siosa",
        match: { gemNames: ["Spark"] },
        method: "vendor",
        appliesWhen: "Non-Ruthless PoE 1. Ruthless uses an Uncarved Gemstone vendor route with different limits; that route is not covered by this reference.",
        sourceIds: ["spark-vendor-rewards", "siosa-vendor", "a-fixture-of-fate", "ruthless-mode-gem-vendor"],
      },
      {
        id: "lilly-drop-enabled-gem-check",
        match: { anyGem: true },
        method: "vendor",
        sourceIds: ["lilly-roth", "quest-rewards", "drop-only-gems", "ruthless-mode-gem-vendor"],
      },
    ]);
    expect(acquisitionRoutesForGemName("Frostblink", pack)).toMatchObject([
      { id: "lilly-drop-enabled-gem-check", match: { anyGem: true }, method: "vendor" },
    ]);
    expect(acquisitionRoutesForGemName("Flame Dash", pack)).toHaveLength(1);
    expect(acquisitionRoutesForGoal(itemGoal, pack)).toEqual([]);
  });

  it("limits any-gem matching to vendor stock checks with an explicit eligibility condition", () => {
    const anyGemRoute = {
      id: "any-gem-vendor-check",
      match: { anyGem: true },
      stage: "campaign",
      method: "vendor",
      title: "Check the vendor stock",
      appliesWhen: "Buy only if the exact gem is listed.",
      steps: ["Check the shop for the exact gem."],
      sourceIds: ["wiki"],
    };
    const parseRoute = (route: unknown) => parsePoe1RouteKnowledgePack(serialize({
      ...VALID_PACK,
      acquisitionRoutes: [route],
    }));

    expect(parseRoute(anyGemRoute).acquisitionRoutes[0]?.match).toEqual({ anyGem: true });
    expect(() => parseRoute({ ...anyGemRoute, appliesWhen: undefined }))
      .toThrow(/appliesWhen is required when match\.anyGem is true/);
    expect(() => parseRoute({ ...anyGemRoute, method: "drop" }))
      .toThrow(/supported only for conditional vendor-stock checks/);
    expect(() => parseRoute({ ...anyGemRoute, match: { anyGem: true, gemNames: ["Spark"] } }))
      .toThrow(/cannot be combined with exact item, base, or gem matches/);
  });

  it("keeps the repository template importable and empty of gameplay claims", () => {
    const template = readFileSync(new URL("../../data/poe1-route-pack-template.json", import.meta.url), "utf8");
    const pack = parsePoe1RouteKnowledgePack(template);

    expect(pack.acquisitionRoutes).toEqual([]);
    expect(pack.craftPlans).toEqual([]);
    expect(pack.mechanicPlans).toEqual([]);
    expect(pack.progressionPlans).toEqual([]);
  });

  it("loads the bundled Pohx 3.29 campaign route only for its exact RF Chieftain selectors", () => {
    const source = readFileSync(new URL("../../data/packs/pohx-rf-chief-3.29.json", import.meta.url), "utf8");
    const pack = parsePoe1RouteKnowledgePack(source);
    const build: BuildManifest = {
      schemaVersion: 1,
      game: "poe1",
      id: "pohx-fixture",
      name: "Pohx RF Chieftain fixture",
      className: "Marauder",
      ascendancy: "Chieftain",
      role: "NEXT",
      progressionStage: "campaign",
      source: { kind: "pob_code", importState: "complete" },
      skills: { mainSkillName: "Righteous Fire", gemRoleMethod: "name_suffix_heuristic", supportGemNames: [], groups: [] },
      itemGoals: [],
    };

    expect(pack).toMatchObject({
      id: "pohx-rf-chief-3.29-early-route",
      contentVersion: "3.29",
      progressionPlans: [{
        name: "Pohx Righteous Fire Chieftain · 3.29 progression references (partial)",
        checkpoints: [
          { level: 30, id: "melee-leveling" },
          { level: 31, id: "rf-start-sustain-check" },
          { level: 41, id: "rf-variant-41-60" },
          { level: 61, id: "rf-variant-61-80" },
          { level: 81, id: "rf-variant-81-90" },
          { level: 90, id: "rf-block-variant-90" },
          { level: 95, id: "rf-small-cluster-95" },
          { level: 100, id: "rf-level-100-options" },
        ],
      }],
    });
    expect(pack.sources).toHaveLength(10);
    expect(pack.progressionPlans[0].readinessProfiles?.find((profile) => profile.id === "optional-level-17-rf-start")).toMatchObject({
      id: "optional-level-17-rf-start",
      activity: "campaign_transition",
      checks: [
        {
          id: "uncapped-fire-resistance",
          type: "pob_metric_at_least",
          metric: "fireResistanceTotal",
          minimum: 120,
          mechanicsStatementId: "rf-self-sustain-before-switch",
          routeReferences: [{ type: "progression_checkpoint", progressionPlanId: "pohx-rf-chief-campaign-transition", id: "rf-start-sustain-check" }],
        },
        { id: "uncapped-fire-resistance-mastery", type: "player_check", mechanicsStatementId: "rf-self-sustain-before-switch" },
        { id: "early-rf-sustain-review", type: "player_check", mechanicsStatementId: "rf-self-sustain-before-switch" },
      ],
    });
    expect(pack.progressionPlans[0].readinessProfiles?.find((profile) => profile.id === "chieftain-t16-defense-reference")).toMatchObject({
      activity: "t16_farming",
      claimType: "guide_reference",
      checks: [
        { id: "chieftain-life-reference", type: "pob_metric_at_least", metric: "life", minimum: 7000 },
        { id: "chieftain-life-regen-reference", type: "pob_metric_at_least", metric: "lifeRegen", minimum: 1000 },
        {
          id: "chieftain-attack-block-cap",
          type: "pob_metric_at_capacity",
          metric: "blockChance",
          maximumMetric: "blockChanceMax",
          routeReferences: [{ type: "progression_checkpoint", progressionPlanId: "pohx-rf-chief-campaign-transition", id: "rf-block-variant-90" }],
        },
        {
          id: "chieftain-spell-block-cap",
          type: "pob_metric_at_capacity",
          metric: "spellBlockChance",
          maximumMetric: "spellBlockChanceMax",
          routeReferences: [{ type: "progression_checkpoint", progressionPlanId: "pohx-rf-chief-campaign-transition", id: "rf-block-variant-90" }],
        },
        {
          id: "chieftain-other-defense-layers",
          type: "player_check",
          sourceIds: ["pohx-rf-faq"],
          mechanicsStatementId: "rf-block-recovery-on-shield",
          routeReferences: [{ type: "progression_checkpoint", progressionPlanId: "pohx-rf-chief-campaign-transition", id: "rf-block-variant-90" }],
        },
        { id: "chieftain-map-mod-review", type: "player_check", sourceIds: ["pohx-rf-faq"], mechanicsStatementId: "rf-map-mod-recovery-risks" },
      ],
    });
    expect(pack.progressionPlans[0].readinessActions).toMatchObject([{
      id: "t16-life-regen-boots-upgrade",
      type: "farm_and_craft",
      stage: "atlas",
      sourceIds: ["pohx-rf-boots-craft", "pohx-rf-faq", "poewiki-essence-of-greed", "poe-atlas-essence-3-29"],
      steps: expect.arrayContaining([
        expect.stringContaining("Use an Essence of Greed"),
        expect.stringContaining("skip that trade-dependent step in SSF"),
      ]),
      cautions: expect.arrayContaining([expect.stringContaining("does not provide roll odds")]),
    }]);
    expect(pack.progressionPlans[0].readinessProfiles?.find((profile) => profile.id === "chieftain-beyond-block-farm")).toMatchObject({
      activity: "farm_strategy",
      claimType: "guide_requirements",
      checks: [
        {
          id: "beyond-block-variant-review",
          type: "player_check",
          mechanicsStatementId: "rf-beyond-block-gate",
          routeReferences: [{ type: "progression_checkpoint", progressionPlanId: "pohx-rf-chief-campaign-transition", id: "rf-block-variant-90" }],
        },
        { id: "beyond-attack-block-reference", type: "pob_metric_at_capacity", metric: "blockChance", maximumMetric: "blockChanceMax" },
        { id: "beyond-spell-block-reference", type: "pob_metric_at_capacity", metric: "spellBlockChance", maximumMetric: "spellBlockChanceMax" },
        { id: "beyond-life-on-block-recovery", type: "player_check", mechanicsStatementId: "rf-block-recovery-on-shield" },
        { id: "beyond-map-mod-review", type: "player_check", mechanicsStatementId: "rf-map-mod-recovery-risks" },
      ],
    });
    expect(pack.progressionPlans[0].checkpoints).toHaveLength(8);
    expect(pack.progressionPlans[0].checkpoints.find((checkpoint) => checkpoint.id === "rf-start-sustain-check")).toMatchObject({
      sourceIds: ["pohx-rf-chief-guide", "pohx-rf-faq", "poewiki-ruby-ring", "poewiki-crafting-bench"],
      steps: expect.arrayContaining([
        expect.stringContaining("+20–30% Fire Resistance implicit"),
        expect.stringContaining("starting +16–20% Fire Resistance craft"),
        expect.stringContaining("uncapped total Fire Resistance"),
      ]),
    });
    expect(pack.progressionPlans[0].checkpoints.find((checkpoint) => checkpoint.id === "rf-block-variant-90")).toMatchObject({
      sourceIds: expect.arrayContaining(["pohx-rf-atlas", "pohx-rf-shield-craft"]),
      steps: expect.arrayContaining([
        expect.stringContaining("Pristine Fossil or Harvest Reforge Life"),
        expect.stringContaining("at least 4% of Life when you block"),
        expect.stringContaining("does not calculate readiness"),
      ]),
    });
    expect(pack.progressionPlans[0].coverage.map((claim) => [claim.id, claim.support])).toEqual([
      ["leveling-melee", "in_app_steps"],
      ["leveling-rf-start", "in_app_steps"],
      ["skill-setup-campaign", "in_app_steps"],
      ["skill-setup-rf-start-source", "source_reference"],
      ["character-tree-campaign-order", "in_app_steps"],
      ["character-tree-through-90", "source_reference"],
      ["character-tree-95-100", "source_reference"],
      ["gear-variants", "source_reference"],
      ["gear-95-100", "source_reference"],
      ["farming-early-atlas", "in_app_steps"],
      ["atlas-early-atlas", "in_app_steps"],
    ]);
    expect(pack.progressionPlans[0].atlasStrategies).toHaveLength(2);
    expect(pack.progressionPlans[0].atlasStrategies).toMatchObject([{
      id: "early-ssf-map-sustain",
      stage: "early_mapping",
      milestones: [{ atlasPoints: 40 }, { atlasPoints: 80 }, { atlasPoints: 120 }],
    }, {
      id: "early-harvest-target-craft",
      stage: "early_mapping",
      farmFocus: ["map sustain", "Jun/Betrayal experience and items", "Harvest Lifeforce", "Elder/Shaper influenced bases for the selected build goal", "Maven-witnessed Shaper/Elder maps and invitations"],
      milestones: [{ atlasPoints: 40 }, { atlasPoints: 80 }, { atlasPoints: 120 }],
    }]);
    expect(progressionPlansForBuild(build, pack)).toHaveLength(1);
    expect(progressionPlansForBuild({ ...build, ascendancy: "Juggernaut" }, pack)).toEqual([]);
    expect(progressionPlansForBuild({ ...build, skills: { ...build.skills!, mainSkillName: "Scorching Ray of Immolation" } }, pack)).toEqual([]);
  });

  it("loads a bounded, patch-versioned pack with source-backed farming and craft plans", () => {
    const pack = parsePoe1RouteKnowledgePack(serialize(VALID_PACK));

    expect(pack).toMatchObject({
      id: "test-pack",
      contentVersion: "3.28.0",
      sources: [{ id: "wiki", url: "https://example.org/guide" }],
      acquisitionRoutes: [{ method: "divination_card", atlasTreeName: "Card-focused Atlas", atlasShareUrl: "https://www.pathofexile.com/atlas-skill-tree/AAAABgAAAfdPAAA=" }],
      craftPlans: [{ baseType: "Torturer's Mask", requiredItemLevel: 75 }],
    });
  });

  it("loads exact-build level checkpoints with ordered steps and cited Atlas setup", () => {
    const pack = parsePoe1RouteKnowledgePack(serialize({
      ...VALID_PACK,
      progressionPlans: [{
        id: "winter-orb-route",
        name: "Winter Orb progression route",
        match: { className: "Witch", ascendancy: "Elementalist", mainSkillName: "Winter Orb" },
        checkpoints: [
          {
            id: "campaign-transition",
            level: 33,
            title: "Campaign transition",
            objective: "Fixture checkpoint objective.",
            steps: ["Fixture action one.", "Fixture action two."],
            passiveSpecName: "Campaign",
            sourceIds: ["wiki"],
          },
          {
            id: "atlas-specialization",
            level: 86,
            title: "Atlas specialization",
            objective: "Fixture Atlas checkpoint objective.",
            steps: ["Review the imported tree before using it."],
            atlasTreeName: "Fixture Atlas tree",
            atlasNodeNames: ["Fixture node"],
            atlasShareUrl: "https://www.pathofexile.com/atlas-skill-tree/AAAABgAAAfdPAAA=",
            sourceIds: ["wiki"],
          },
        ],
      }],
    }));

    expect(pack.progressionPlans).toMatchObject([{
      id: "winter-orb-route",
      match: { className: "Witch", ascendancy: "Elementalist", mainSkillName: "Winter Orb" },
      checkpoints: [
        { id: "campaign-transition", level: 33, passiveSpecName: "Campaign", steps: ["Fixture action one.", "Fixture action two."] },
        { id: "atlas-specialization", level: 86, atlasTreeName: "Fixture Atlas tree", atlasShareUrl: "https://www.pathofexile.com/atlas-skill-tree/AAAABgAAAfdPAAA=" },
      ],
    }]);
  });

  it("loads activity-specific profiles with separate checkpoints, requirements, references, and cited checks", () => {
    const pack = parsePoe1RouteKnowledgePack(serialize({
      ...VALID_PACK,
      progressionPlans: [{
        id: "minion-plan",
        name: "Minion plan",
        match: { className: "Templar", ascendancy: "Guardian", mainSkillName: "Summon Raging Spirit" },
        checkpoints: [{ id: "level-90", level: 90, title: "2 stones", objective: "Guide report.", steps: ["Compare the guide."], sourceIds: ["wiki"] }],
        readinessProfiles: [{
          id: "four-stone-setup",
          title: "4-Voidstone boss setup",
          activity: "pinnacle_boss",
          claimType: "guide_requirements",
          summary: "Guide-reported conditions.",
          sourceIds: ["wiki"],
          checks: [
            { id: "six-link", type: "main_skill_support_count_at_least", minimum: 5, label: "Six-link", sourceIds: ["wiki"] },
            { id: "spectres", type: "player_check", label: "Review spectres", sourceIds: ["wiki"] },
          ],
          searchSnippets: [{
            id: "map-roll",
            label: "Map search string",
            surface: "in_game_search",
            content: "!example|pattern",
            instructions: "Paste into the in-game map search.",
            sourceIds: ["wiki"],
          }],
        }, {
          id: "t16-defense-reference",
          title: "T16 defense reference",
          activity: "t16_farming",
          claimType: "guide_reference",
          summary: "Guide reference values, not an overall readiness rule.",
          sourceIds: ["wiki"],
          checks: [
            { id: "life", type: "pob_metric_at_least", metric: "life", minimum: 7000, label: "Life reference", sourceIds: ["wiki"] },
          ],
        }],
      }],
    }));

    expect(pack.progressionPlans[0].readinessProfiles).toMatchObject([{
      activity: "pinnacle_boss",
      claimType: "guide_requirements",
      checks: [
        { type: "main_skill_support_count_at_least", minimum: 5 },
        { type: "player_check" },
      ],
      searchSnippets: [{
        id: "map-roll",
        surface: "in_game_search",
        content: "!example|pattern",
        sourceIds: ["wiki"],
      }],
    }, {
      activity: "t16_farming",
      claimType: "guide_reference",
      checks: [{ type: "pob_metric_at_least", metric: "life", minimum: 7000 }],
    }]);
  });

  it("loads guide-authored offense, defense, and execution explanations with cited evidence", () => {
    const profile = {
      id: "winter-orb-mechanics",
      title: "How this guide build works",
      summary: "A guide-authored explanation, not an ACTIVE build reading.",
      sourceIds: ["wiki"],
      offense: [{ id: "damage", title: "Damage model", explanation: "Guide-specific damage explanation.", sourceIds: ["wiki"] }],
      defense: [],
      execution: [{ id: "play", title: "How to play", explanation: "Guide-specific play pattern.", sourceIds: ["wiki"] }],
    };
    const plan = {
      id: "winter-orb-mechanics-plan",
      name: "Winter Orb plan",
      match: { className: "Witch", mainSkillName: "Winter Orb" },
      checkpoints: [{ id: "level-90", level: 90, title: "Checkpoint", objective: "Fixture.", steps: ["Review."], sourceIds: ["wiki"] }],
      readinessProfiles: [{
        id: "winter-orb-checks",
        title: "Winter Orb checks",
        activity: "red_maps",
        claimType: "guide_requirements",
        summary: "Synthetic check fixture.",
        sourceIds: ["wiki"],
        checks: [{
          id: "damage-check",
          type: "player_check",
          label: "Review the damage setup",
          mechanicsStatementId: "damage",
          sourceIds: ["wiki"],
        }],
      }],
      mechanicsProfile: profile,
    };
    const pack = parsePoe1RouteKnowledgePack(serialize({ ...VALID_PACK, progressionPlans: [plan] }));

    expect(pack.progressionPlans[0]?.mechanicsProfile).toEqual(profile);
    expect(pack.progressionPlans[0]?.readinessProfiles?.[0]?.checks[0]).toMatchObject({
      mechanicsStatementId: "damage",
      mechanicsStatement: profile.offense[0],
    });
    const invalidSource = structuredClone(plan);
    invalidSource.mechanicsProfile.offense[0].sourceIds = ["missing"];
    expect(() => parsePoe1RouteKnowledgePack(serialize({ ...VALID_PACK, progressionPlans: [invalidSource] })))
      .toThrow(/not declared in sources/);
    const invalidEmpty = structuredClone(plan);
    invalidEmpty.mechanicsProfile.offense = [];
    invalidEmpty.mechanicsProfile.execution = [];
    expect(() => parsePoe1RouteKnowledgePack(serialize({ ...VALID_PACK, progressionPlans: [invalidEmpty] })))
      .toThrow(/at least one mechanics statement/);
    const invalidReference = structuredClone(plan);
    invalidReference.readinessProfiles[0].checks[0].mechanicsStatementId = "missing-statement";
    expect(() => parsePoe1RouteKnowledgePack(serialize({ ...VALID_PACK, progressionPlans: [invalidReference] })))
      .toThrow(/mechanicsStatementId must reference a statement in this progression plan/);
    const otherPlan = structuredClone(plan);
    otherPlan.id = "winter-orb-other-plan";
    otherPlan.mechanicsProfile.offense[0].id = "other-plan-only-statement";
    const crossPlanReference = structuredClone(plan);
    crossPlanReference.readinessProfiles[0]!.checks[0]!.mechanicsStatementId = "other-plan-only-statement";
    expect(() => parsePoe1RouteKnowledgePack(serialize({
      ...VALID_PACK,
      progressionPlans: [crossPlanReference, otherPlan],
    }))).toThrow(/mechanicsStatementId must reference a statement in this progression plan/);
  });

  it("accepts readiness links only to declared farm, craft, checkpoint, Atlas, and direct activity actions", () => {
    const profile = {
      id: "t16-readiness",
      title: "T16 readiness",
      activity: "t16_farming",
      claimType: "guide_requirements",
      summary: "Synthetic route-link fixture.",
      sourceIds: ["wiki"],
      checks: [{
        id: "life-check",
        type: "main_skill_support_count_at_least",
        minimum: 5,
        label: "Review the life requirement",
        guidanceRole: "build_requirement",
        sourceIds: ["wiki"],
        routeReferences: [
          { type: "acquisition_route", id: "taming-card-route" },
          { type: "craft_plan", id: "mask-craft" },
          { type: "progression_checkpoint", progressionPlanId: "minion-plan", id: "level-90" },
          { type: "atlas_strategy", progressionPlanId: "minion-plan", id: "atlas-choice" },
          { type: "readiness_action", progressionPlanId: "minion-plan", id: "life-regen-boots" },
        ],
      }],
    };
    const input = {
      ...VALID_PACK,
      progressionPlans: [{
        id: "minion-plan",
        name: "Minion plan",
        match: { className: "Templar", mainSkillName: "Summon Raging Spirit" },
        checkpoints: [{ id: "level-90", level: 90, title: "Level 90", objective: "Synthetic checkpoint.", steps: ["Review the synthetic checkpoint."], sourceIds: ["wiki"] }],
        atlasStrategies: [{
          id: "atlas-choice",
          title: "Synthetic Atlas route",
          stage: "atlas",
          appliesWhen: "Synthetic fixture only.",
          objective: "Synthetic fixture only.",
          farmFocus: ["Synthetic focus."],
          prerequisites: [],
          milestones: [{ atlasPoints: 10, steps: ["Review synthetic milestone."] }],
          cautions: [],
          stopCondition: "Stop after reviewing the fixture.",
          sourceIds: ["wiki"],
        }],
        readinessActions: [{
          id: "life-regen-boots",
          type: "farm_and_craft",
          title: "Farm and craft a life boot",
          stage: "atlas",
          objective: "Review an SSF boot route.",
          appliesWhen: "The selected ACTIVE profile is below the cited reference.",
          farmFocus: ["Essence encounters"],
          prerequisites: ["Find a suitable base."],
          steps: ["Use the cited essence on the base."],
          stopCondition: "Stop when the changed PoB is reviewed.",
          sourceIds: ["wiki"],
        }],
        readinessProfiles: [profile],
      }],
    };

    const pack = parsePoe1RouteKnowledgePack(serialize(input));
    expect(pack.progressionPlans[0]?.readinessProfiles?.[0]?.checks[0]?.guidanceRole).toBe("build_requirement");
    expect(pack.progressionPlans[0]?.readinessProfiles?.[0]?.checks[0]?.routeReferences).toEqual(profile.checks[0]?.routeReferences);
    expect(pack.progressionPlans[0]?.readinessActions?.[0]).toMatchObject({ id: "life-regen-boots", type: "farm_and_craft" });

    const invalidActionType = structuredClone(input);
    invalidActionType.progressionPlans[0]!.readinessActions![0]!.type = "unknown";
    expect(() => parsePoe1RouteKnowledgePack(serialize(invalidActionType))).toThrow(/type must be farm, craft, farm_and_craft, or setup/);

    const invalidActionSource = structuredClone(input);
    invalidActionSource.progressionPlans[0]!.readinessActions![0]!.sourceIds = ["missing-source"];
    expect(() => parsePoe1RouteKnowledgePack(serialize(invalidActionSource))).toThrow(/not declared in sources/);

    const invalidRoleInput = structuredClone(input);
    invalidRoleInput.progressionPlans[0]!.readinessProfiles![0]!.checks[0]!.guidanceRole = "unstated";
    expect(() => parsePoe1RouteKnowledgePack(serialize(invalidRoleInput))).toThrow(/guidanceRole is not supported/);

    const invalidInput = structuredClone(input);
    const invalidProfile = invalidInput.progressionPlans[0]!.readinessProfiles![0]!;
    invalidProfile.checks[0]!.routeReferences![0] = { type: "acquisition_route", id: "missing-route" };
    expect(() => parsePoe1RouteKnowledgePack(serialize(invalidInput))).toThrow(/references an acquisition route that is not declared/);

    const missingActivityAction = structuredClone(input);
    missingActivityAction.progressionPlans[0]!.readinessProfiles![0]!.checks[0]!.routeReferences![4] = {
      type: "readiness_action",
      progressionPlanId: "minion-plan",
      id: "missing-action",
    };
    expect(() => parsePoe1RouteKnowledgePack(serialize(missingActivityAction))).toThrow(/references a readiness action that is not declared/);

    const crossPlanActivityAction = structuredClone(input);
    crossPlanActivityAction.progressionPlans[0]!.readinessProfiles![0]!.checks[0]!.routeReferences![4] = {
      type: "readiness_action",
      progressionPlanId: "another-plan",
      id: "life-regen-boots",
    };
    expect(() => parsePoe1RouteKnowledgePack(serialize(crossPlanActivityAction))).toThrow(/must reference an action in its own progression plan/);

    const playerCheckInput = structuredClone(input);
    playerCheckInput.progressionPlans[0]!.readinessProfiles![0]!.checks[0]!.type = "player_check";
    Reflect.deleteProperty(playerCheckInput.progressionPlans[0]!.readinessProfiles![0]!.checks[0], "minimum");
    expect(parsePoe1RouteKnowledgePack(serialize(playerCheckInput)).progressionPlans[0]?.readinessProfiles?.[0]?.checks[0]).toMatchObject({
      type: "player_check",
      routeReferences: profile.checks[0]?.routeReferences,
    });
  });

  it("loads the SRS guide's cited T16.5 and Nightmare map search string as copyable source text", () => {
    const source = readFileSync(new URL("../../data/packs/thy-srs-guardian-3.29.json", import.meta.url), "utf8");
    const pack = parsePoe1RouteKnowledgePack(source);

    const plan = pack.progressionPlans[0];
    expect(plan).toBeDefined();
    if (!plan) throw new Error("Expected the bundled SRS guide to include its progression plan.");
    expect(plan.readinessProfiles).toBeDefined();
    if (!plan.readinessProfiles) throw new Error("Expected the bundled SRS guide plan to include activity profiles.");
    const profile = plan.readinessProfiles.find((item) => item.id === "t16-5-nightmare-map-search");
    expect(profile).toBeDefined();
    if (!profile) throw new Error("Expected the bundled SRS guide to include its Nightmare map profile.");
    expect(profile).toMatchObject({
      id: "t16-5-nightmare-map-search",
      activity: "nightmare_maps",
      searchSnippets: [{
        id: "t16-5-nightmare-map-regex",
        label: "T16.5 / Nightmare map search string",
        surface: "in_game_search",
        content: '!tanc|ce c|efl|fe a|r at|ur$|efe|vola|r li|tiles$|acl|non|gen|get" "y: r" !tified',
        sourceIds: ["thy-srs-guardian"],
      }],
    });
  });

  it("connects the SRS six-link guide check to its exact post-2-Voidstone Atlas strategy", () => {
    const source = readFileSync(new URL("../../data/packs/thy-srs-guardian-3.29.json", import.meta.url), "utf8");
    const pack = parsePoe1RouteKnowledgePack(source);
    const plan = pack.progressionPlans[0];
    const profile = plan?.readinessProfiles?.find((item) => item.id === "four-voidstone-setup");
    const sixLinkCheck = profile?.checks.find((check) => check.id === "six-link-main-skill");
    const qualityCheck = profile?.checks.find((check) => check.id === "quality-main-supports");
    const spectreCheck = profile?.checks.find((check) => check.id === "decent-spectres");
    const mavenInvitationCheck = profile?.checks.find((check) => check.id === "maven-invitation-progress");
    const qualityAction = plan?.readinessActions?.find((action) => action.id === "quality-main-support-route");
    const spectreAction = plan?.readinessActions?.find((action) => action.id === "core-spectre-setup");

    expect(plan?.atlasStrategies).toHaveLength(4);
    const strategies = plan?.atlasStrategies ?? [];
    const earlySustain = strategies.find((strategy) => strategy.id === "early-map-sustain-and-ritual");
    const abyss = strategies.find((strategy) => strategy.id === "ritual-abyss-darkness-enthroned");
    const strongboxes = strategies.find((strategy) => strategy.id === "strongboxes-for-four-voidstone-six-link");
    const maven = strategies.find((strategy) => strategy.id === "maven-boss-rush-four-voidstones");

    expect(earlySustain).toMatchObject({
      stage: "early_mapping",
      title: "Early map sustain and Ritual",
      milestones: [{ atlasPoints: 53 }],
      sourceIds: ["thy-srs-guardian", "thy-srs-guardian-map-sustain-tree"],
    });
    expect(earlySustain?.milestones[0]?.steps).toContainEqual(expect.stringContaining("Forest Warrior"));
    expect(abyss).toMatchObject({
      stage: "atlas",
      milestones: [{ atlasPoints: 100 }],
      sourceIds: ["thy-srs-guardian", "thy-srs-guardian-abyss-tree"],
    });
    expect(abyss?.milestones[0]?.steps).toContainEqual(expect.stringContaining("Abyssal Depth"));
    expect(strongboxes).toMatchObject({
      stage: "atlas",
      milestones: [{ atlasPoints: 117 }],
      sourceIds: ["thy-srs-guardian", "thy-srs-guardian-strongbox-tree"],
    });
    expect(maven).toMatchObject({
      stage: "atlas",
      milestones: [{ atlasPoints: 103 }],
      sourceIds: ["thy-srs-guardian", "thy-srs-guardian-maven-tree"],
    });
    expect(maven?.milestones[0]?.steps).toContainEqual(expect.stringContaining("invitations"));
    expect(sixLinkCheck?.routeReferences).toEqual([{
      type: "atlas_strategy",
      progressionPlanId: "thy-srs-guardian-3.29",
      id: "strongboxes-for-four-voidstone-six-link",
    }]);
    expect(qualityCheck).toMatchObject({
      type: "main_skill_support_quality_at_least",
      minimum: 20,
      mechanicsStatementId: "layered-minion-scaling",
      routeReferences: [{
        type: "readiness_action",
        progressionPlanId: "thy-srs-guardian-3.29",
        id: "quality-main-support-route",
      }],
    });
    expect(qualityAction).toMatchObject({
      type: "farm_and_craft",
      stage: "endgame",
      title: "Raise main-skill supports to 20% quality",
      objective: expect.stringContaining("known lower-bound shortfall"),
      steps: expect.arrayContaining([
        expect.stringContaining("one Gemcutter's Prism raises gem quality by 1%"),
        expect.stringContaining("combined quality is at least 40%"),
        expect.stringContaining("known lower-bound shortfall when support data is incomplete"),
      ]),
      cautions: [
        expect.stringContaining("cannot inspect live gems or stash contents"),
        expect.stringContaining("no Gemcutter's Prism farm rate"),
      ],
      sourceIds: ["thy-srs-guardian", "poe1-gemcutter-prism"],
    });
    expect(mavenInvitationCheck).toMatchObject({
      type: "player_check",
      guidanceRole: "target_gate",
      routeReferences: [{
        type: "atlas_strategy",
        progressionPlanId: "thy-srs-guardian-3.29",
        id: "maven-boss-rush-four-voidstones",
      }],
      sourceIds: ["thy-srs-guardian", "thy-srs-guardian-maven-tree"],
    });
    expect(spectreCheck).toMatchObject({
      type: "player_check",
      label: "Review the guide's core spectres in game",
      guidanceRole: "build_requirement",
      mechanicsStatement: {
        id: "core-spectre-roles",
        title: "Core spectres add charge and speed support",
        sourceIds: ["thy-srs-guardian"],
      },
      routeReferences: [{
        type: "readiness_action",
        progressionPlanId: "thy-srs-guardian-3.29",
        id: "core-spectre-setup",
      }],
    });
    expect(spectreAction).toMatchObject({
      type: "setup",
      stage: "early_mapping",
      title: "Set up the guide's core spectres",
      steps: expect.arrayContaining([
        expect.stringContaining("Carnage Chieftain"),
        expect.stringContaining("Host Chieftain"),
        expect.stringContaining("Forest Warrior"),
        expect.stringContaining("replacing Host Chieftain first"),
      ]),
      cautions: [expect.stringContaining("does not give an exact zone"), expect.stringContaining("does not inspect")],
      sourceIds: ["thy-srs-guardian"],
    });
    expect(sixLinkCheck?.mechanicsStatement).toMatchObject({
      id: "layered-minion-scaling",
      title: "Several scaling layers multiply together",
      sourceIds: ["thy-srs-guardian"],
    });
    expect(pack.sources.find((item) => item.id === "thy-srs-guardian-strongbox-tree")?.url)
      .toBe("https://poeplanner.com/a/6ZtF");
    expect(pack.sources.find((item) => item.id === "thy-srs-guardian-map-sustain-tree")?.url)
      .toBe("https://poeplanner.com/a/6Ztu");
    expect(pack.sources.find((item) => item.id === "thy-srs-guardian-abyss-tree")?.url)
      .toBe("https://poeplanner.com/a/6Ztx");
    expect(pack.sources.find((item) => item.id === "thy-srs-guardian-maven-tree")?.url)
      .toBe("https://poeplanner.com/a/6Ztw");
    expect(pack.sources.find((item) => item.id === "poe1-gemcutter-prism")?.url)
      .toBe("https://www.poewiki.net/wiki/Gemcutter%27s_Prism");
  });

  it("links the SRS optional helmet reference to its source-reported Harvest reroll route", () => {
    const source = readFileSync(new URL("../../data/packs/thy-srs-guardian-3.29.json", import.meta.url), "utf8");
    const pack = parsePoe1RouteKnowledgePack(source);
    const plan = pack.progressionPlans[0];
    const profile = plan?.readinessProfiles?.find((item) => item.id === "optional-plus-two-minion-helmet");
    const check = profile?.checks[0];
    const action = plan?.readinessActions?.find((item) => item.id === "optional-plus-two-minion-helmet-route");

    expect(profile).toMatchObject({
      activity: "itemization_target",
      claimType: "guide_reference",
      summary: expect.stringContaining("not a 2- or 4-Voidstone condition"),
    });
    expect(check).toMatchObject({
      type: "pob_equipment_modifier_present",
      slotName: "Helmet",
      modifierText: "+2 to Level of all Minion Skill Gems",
      mechanicsStatement: { id: "minion-levels-and-flat-damage" },
      routeReferences: [{
        type: "readiness_action",
        progressionPlanId: "thy-srs-guardian-3.29",
        id: "optional-plus-two-minion-helmet-route",
      }],
    });
    expect(action).toMatchObject({
      type: "farm_and_craft",
      materials: [{ name: "Crystallized Rancour", quantity: 3 }],
      estimate: {
        method: "source_reported",
        targetOutcome: "+2 to Level of all Minion Skill Gems on a helmet",
        attemptDefinition: "One Harvest minion reroll using 3 Crystallized Rancours",
        sourceIds: ["thy-srs-guardian"],
      },
    });
    expect(action?.estimate?.probability).toBeCloseTo(1 / 11);
    expect(action?.cautions).toContainEqual(expect.stringContaining("no sample size"));
  });

  it("bundles a cited SRS guide mechanics model instead of implying the ACTIVE PoB was analyzed", () => {
    const source = readFileSync(new URL("../../data/packs/thy-srs-guardian-3.29.json", import.meta.url), "utf8");
    const pack = parsePoe1RouteKnowledgePack(source);
    const profile = pack.progressionPlans[0]?.mechanicsProfile;

    expect(profile).toMatchObject({
      id: "srs-guardian-build-model",
      sourceIds: ["thy-srs-guardian"],
      offense: [
        { id: "core-spectre-roles", sourceIds: ["thy-srs-guardian"] },
        { id: "minion-levels-and-flat-damage", sourceIds: ["thy-srs-guardian"] },
        { id: "layered-minion-scaling", sourceIds: ["thy-srs-guardian"] },
      ],
      defense: [{ id: "layered-defenses-and-upkeep" }, { id: "late-energy-shield-package" }],
      execution: [{ id: "summon-and-dispatch" }, { id: "trigger-wand-operation" }],
    });
    expect(profile?.summary).toContain("not inferred from the imported ACTIVE character");
  });

  it("loads Tatiantel2's 3.29 Storm Burst SSF transitions, mechanics, and activity-specific actions", () => {
    const source = readFileSync(new URL("../../data/packs/tati-storm-burst-hierophant-3.29.json", import.meta.url), "utf8");
    const pack = parsePoe1RouteKnowledgePack(source);
    const plan = pack.progressionPlans[0];

    expect(plan).toMatchObject({
      id: "tati-storm-burst-of-repulsion-hierophant",
      match: {
        className: "Templar",
        ascendancy: "Hierophant",
        mainSkillName: "Storm Burst of Repulsion",
      },
      checkpoints: [
        { id: "switch-to-storm-burst-totems", level: 32 },
        { id: "mind-over-matter-after-second-lab", level: 57 },
        { id: "storm-burst-of-repulsion-after-campaign", level: 68 },
      ],
      readinessProfiles: [
        {
          id: "tati-storm-burst-juiced-t16",
          activity: "t16_farming",
          checks: [
            {
              id: "juiced-t16-spell-suppression",
              type: "pob_metric_at_least",
              metric: "spellSuppressionChance",
              minimum: 100,
              mechanicsStatement: { id: "mana-and-suppression-variant" },
            },
            {
              id: "blue-t16-map-damage-rolls",
              type: "player_check",
              mechanicsStatement: { id: "mana-and-suppression-variant" },
            },
          ],
        },
        {
          id: "tati-storm-burst-pinnacle-setup",
          activity: "pinnacle_boss",
          checks: [{
            id: "prepare-normal-storm-burst",
            type: "player_check",
            mechanicsStatement: { id: "repulsion-mapping-and-boss-setup" },
            routeReferences: [{
              type: "readiness_action",
              progressionPlanId: "tati-storm-burst-of-repulsion-hierophant",
              id: "normal-storm-burst-pinnacle-setup",
            }],
          }],
        },
        {
          id: "tati-storm-burst-shaper-shield-target",
          activity: "itemization_target",
          claimType: "guide_reference",
          checks: [{
            id: "shaper-shield-plus-one-totem-modifier",
            type: "pob_equipment_modifier_present",
            slotName: "Weapon 2",
            modifierText: "+1 to maximum number of Summoned Totems",
            mechanicsStatement: { id: "shaper-shield-totem-scaling" },
            routeReferences: [{
              type: "readiness_action",
              progressionPlanId: "tati-storm-burst-of-repulsion-hierophant",
              id: "shaper-exalt-plus-one-totem-shield",
            }],
          }],
        },
      ],
      mechanicsProfile: {
        offense: [
          { id: "duration-adds-storm-burst-hits" },
          { id: "shaper-shield-totem-scaling" },
        ],
        defense: [{ id: "mana-and-suppression-variant" }],
        execution: [{ id: "repulsion-mapping-and-boss-setup" }],
      },
      readinessActions: [
        { id: "review-medium-ssf-loadout-for-juiced-t16", type: "setup" },
        { id: "normal-storm-burst-pinnacle-setup", type: "setup" },
        {
          id: "shaper-exalt-plus-one-totem-shield",
          type: "farm_and_craft",
          materials: [{ name: "Shaper's Exalted Orb", quantity: 1 }],
          estimate: {
            method: "source_reported",
            probability: 1,
            targetOutcome: "+1 to maximum number of Summoned Totems on the shield",
          },
        },
      ],
    });
    expect(plan?.coverage.find((claim) => claim.id === "atlas-route-reference")?.support).toBe("source_reference");
    expect(plan?.coverage).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: "shaper-exalted-orb-farm-route", domain: "farming", support: "in_app_steps" }),
      expect.objectContaining({ id: "shaper-totem-shield-craft-route", domain: "crafting", support: "in_app_steps" }),
    ]));
    expect(plan?.readinessProfiles?.[0]?.checks[0]?.sourceIds).toEqual(["tati-storm-burst-3.29-pob"]);
  });

  it("loads Path of Evening's 3.29 Toxic Rain AoE and map-risk checks with inline mechanics and linked review actions", () => {
    const source = readFileSync(new URL("../../data/packs/path-of-evening-toxic-rain-3.29.json", import.meta.url), "utf8");
    const pack = parsePoe1RouteKnowledgePack(source);
    const plan = pack.progressionPlans[0];

    expect(plan).toMatchObject({
      id: "path-of-evening-toxic-rain-pathfinder-3.29",
      match: { className: "Ranger", ascendancy: "Pathfinder", mainSkillName: "Toxic Rain" },
      readinessProfiles: [
        {
          id: "toxic-rain-t16-mapping-reference",
          activity: "t16_farming",
          claimType: "guide_reference",
          checks: [
            {
              id: "toxic-rain-area-of-effect-target",
              type: "pob_metric_in_range",
              metric: "mainSkillAreaOfEffectIncRed",
              minimum: 37,
              maximum: 43,
              missingDataBehavior: "player_check",
              mechanicsStatement: { id: "toxic-rain-pod-overlap" },
              routeReferences: [{ type: "readiness_action", id: "toxic-rain-area-of-effect-route" }],
            },
            {
              id: "toxic-rain-map-roll-review",
              type: "player_check",
              mechanicsStatement: { id: "flask-and-recovery-map-dependencies" },
              routeReferences: [{ type: "readiness_action", id: "toxic-rain-map-modifier-review" }],
            },
            { id: "toxic-rain-life-reference", type: "pob_metric_at_least", metric: "life", minimum: 5000 },
            { id: "toxic-rain-life-recovery-reference", type: "pob_metric_at_least", metric: "lifeRegen", minimum: 3000, mechanicsStatement: { id: "tides-of-time-recovery-loop" } },
            { id: "toxic-rain-suppression-reference", type: "pob_metric_at_least", metric: "spellSuppressionChance", minimum: 100 },
          ],
        },
        {
          id: "toxic-rain-uber-investment-reference",
          activity: "uber_boss",
          claimType: "guide_reference",
          summary: expect.stringContaining("leaves Uber readiness unassessed"),
        },
      ],
      readinessActions: [
        { id: "toxic-rain-area-of-effect-route", type: "farm_and_craft", farmFocus: ["Bramble Valley (T13) Area of Effect craft location"] },
        { id: "toxic-rain-map-modifier-review", type: "setup" },
      ],
      mechanicsProfile: {
        offense: [{ id: "toxic-rain-pod-overlap" }],
        defense: [{ id: "tides-of-time-recovery-loop" }, { id: "flask-and-recovery-map-dependencies" }],
        execution: [{ id: "toxic-rain-and-caustic-arrow-map-loop" }],
      },
    });
    expect(plan?.coverage).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: "aoe-craft-route", domain: "crafting", support: "in_app_steps" }),
      expect.objectContaining({ id: "boss-readiness-coverage", domain: "boss_readiness", support: "source_reference" }),
    ]));
    expect(plan?.readinessProfiles?.[0]?.checks[0]?.mechanicsStatement?.explanation).toContain("37–43%");
  });

  it("loads Smokie's partial 3.29 Boneshatter route with inline mechanics and source-reported Heist odds", () => {
    const source = readFileSync(new URL("../../data/packs/smokie-boneshatter-berserker-3.29.json", import.meta.url), "utf8");
    const pack = parsePoe1RouteKnowledgePack(source);
    const build: BuildManifest = {
      schemaVersion: 1,
      game: "poe1",
      id: "boneshatter-fixture",
      name: "Boneshatter Hydrosphere Berserker fixture",
      className: "Marauder",
      ascendancy: "Berserker",
      level: 90,
      role: "ACTIVE",
      progressionStage: "endgame",
      source: { kind: "pob_code", importState: "complete" },
      skills: {
        mainSkillName: "Boneshatter of Complex Trauma",
        gemRoleMethod: "name_suffix_heuristic",
        supportGemNames: [],
        groups: [
          {
            index: 1,
            isMainSkillGroup: true,
            mainSkillName: "Boneshatter of Complex Trauma",
            supportGemNames: [],
            gems: [{ name: "Boneshatter of Complex Trauma", role: "other", enabled: true }],
          },
          {
            index: 2,
            isMainSkillGroup: false,
            mainSkillName: "Hydrosphere",
            supportGemNames: [],
            gems: [{ name: "Hydrosphere", role: "other", enabled: true }],
          },
        ],
      },
      itemGoals: [],
    };
    const plan = pack.progressionPlans[0];

    expect(plan?.id).toBe("smokie-boneshatter-hydrosphere-3.29");
    expect(plan?.match).toMatchObject({
      className: "Marauder",
      ascendancy: "Berserker",
      mainSkillName: "Boneshatter of Complex Trauma",
      requiredSkillNames: expect.arrayContaining(["Hydrosphere"]),
    });
    expect(plan?.checkpoints).toEqual([]);
    expect(plan?.coverage).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: "campaign-to-boneshatter-transition", domain: "leveling", support: "in_app_steps" }),
      expect.objectContaining({ id: "complex-trauma-setup-reference", domain: "defense", support: "in_app_steps" }),
      expect.objectContaining({ id: "boss-readiness-not-covered", domain: "boss_readiness", support: "source_reference" }),
    ]));
    const profileById = (id: string) => plan?.readinessProfiles?.find((profile) => profile.id === id);
    const checkById = (profileId: string, checkId: string) => profileById(profileId)?.checks.find((check) => check.id === checkId);
    expect(profileById("smokie-boneshatter-second-lab-transition")?.activity).toBe("campaign_transition");
    expect(checkById("smokie-boneshatter-second-lab-transition", "second-lab-before-boneshatter")).toMatchObject({
      type: "player_check",
      mechanicsStatement: { id: "sunder-to-boneshatter-sequence" },
      routeReferences: [expect.objectContaining({ type: "readiness_action", id: "sunder-to-boneshatter-switch" })],
    });
    expect(profileById("smokie-boneshatter-t16-gear-reference")?.claimType).toBe("guide_reference");
    expect(checkById("smokie-boneshatter-t16-gear-reference", "t16-axe-priority")?.mechanicsStatement?.id).toBe("fast-axe-trauma-ramp");
    expect(checkById("smokie-boneshatter-t16-gear-reference", "t16-defensive-passive-review")).toBeDefined();
    expect(checkById("smokie-boneshatter-belt-transition", "supported-endgame-belt")).toMatchObject({
      mechanicsStatement: { id: "blood-magic-and-endgame-belt" },
      routeReferences: expect.arrayContaining([
        expect.objectContaining({ type: "readiness_action", id: "breach-soul-tether-route" }),
        expect.objectContaining({ type: "readiness_action", id: "heist-replica-soul-tether-route" }),
        expect.objectContaining({ type: "readiness_action", id: "sirus-burden-of-truth-route" }),
      ]),
    });
    expect(checkById("smokie-boneshatter-complex-trauma-reference", "complex-trauma-level-reference")).toMatchObject({ type: "character_level_at_least", minimum: 90 });
    expect(checkById("smokie-boneshatter-complex-trauma-reference", "complex-trauma-armour-reference")).toMatchObject({ type: "pob_metric_at_least", metric: "armour", minimum: 15000 });
    expect(checkById("smokie-boneshatter-complex-trauma-reference", "complex-trauma-stack-review")).toMatchObject({ type: "player_check", mechanicsStatement: { id: "complex-trauma-stack-ramp" } });
    expect(plan?.readinessActions?.map((action) => action.id)).toEqual(expect.arrayContaining([
      "sirus-burden-of-truth-route",
      "boneshatter-early-atlas-farm-sequence",
    ]));
    expect(plan?.readinessActions?.find((action) => action.id === "heist-replica-soul-tether-route")).toMatchObject({
      estimate: {
        method: "source_reported",
        probability: 0.01,
        attemptDefinition: "One completed Heist Blueprint wing",
        sourceIds: ["smokie-boneshatter-main-video", "smokie-boneshatter-original-pob", "smokie-boneshatter-notes-archive"],
      },
    });
    expect(plan?.mechanicsProfile?.offense.map((statement) => statement.id)).toEqual(expect.arrayContaining([
      "fast-axe-trauma-ramp",
      "complex-trauma-stack-ramp",
    ]));
    expect(plan?.mechanicsProfile?.defense.map((statement) => statement.id)).toEqual(expect.arrayContaining([
      "blood-magic-and-endgame-belt",
      "trauma-self-damage-and-defense",
    ]));
    expect(plan?.readinessActions?.find((action) => action.id === "heist-replica-soul-tether-route")?.estimate?.assumptions).toEqual(expect.arrayContaining([
      expect.stringContaining("no sample size"),
      expect.stringContaining("independent"),
    ]));
    expect(progressionPlansForBuild(build, pack).map((matched) => matched.id)).toEqual(["smokie-boneshatter-hydrosphere-3.29"]);
    expect(progressionPlansForBuild({
      ...build,
      skills: {
        ...build.skills!,
        mainSkillName: "Sunder",
        groups: [{
          ...build.skills!.groups[0]!,
          mainSkillName: "Sunder",
          gems: [{ name: "Sunder", role: "other", enabled: true }],
        }],
      },
    }, pack)).toEqual([]);
    expect(plan?.readinessProfiles?.find((profile) => profile.id === "smokie-boneshatter-t16-gear-reference")?.summary).toContain("not entry requirements");
  });

  it("records the SRS guide's sparse level variants through its linked level-100 PoB tree", () => {
    const source = readFileSync(new URL("../../data/packs/thy-srs-guardian-3.29.json", import.meta.url), "utf8");
    const pack = parsePoe1RouteKnowledgePack(source);
    const plan = pack.progressionPlans[0];
    const level90 = plan?.checkpoints.find((checkpoint) => checkpoint.level === 90);
    const coverage = plan?.coverage.find((claim) => claim.id === "leveling-variants-4-100");
    const twoStoneProfile = plan?.readinessProfiles?.find((profile) => profile.id === "two-voidstone-checkpoint");

    expect(plan?.checkpoints.map((checkpoint) => checkpoint.level)).toEqual([
      4, 10, 14, 18, 22, 26, 30, 33, 40, 46, 50, 55, 60, 65, 70, 75, 80, 86, 88, 90, 95, 99, 100,
    ]);
    expect(level90?.id).toBe("level-90-two-voidstones");
    expect(level90?.passiveSpecName).toBe("Level 90 - 5-link & 2 voidstones");
    expect(plan?.checkpoints.filter((checkpoint) => checkpoint.level <= 95).map((checkpoint) => checkpoint.passiveSpecName)).toEqual([
      "Level 4 - after mud flats and hailrake",
      "Level 10 - after killing Brutus",
      "Level 14 - after killing Merveil",
      "Level 18 - after killing Piety",
      "Level 22 - after killing Vaal Oversoul",
      "Level 26 - after the crematorium",
      "Level 30 - Library side quest completed",
      "Level 33 - First Ascendancy",
      "Level 40 - After killing Malachai",
      "Level 46 - After killing Kitava",
      "Level 50 - An extra golem",
      "Level 55 - Second Ascendancy",
      "Level 60 - Chaos Res & Minion Damage",
      "Level 65 - Trigger Wand (get craft from Refinery)",
      "Level 70 - Third Ascendancy & Kitava Dead",
      "Level 75 - Passive Tree Swap & More Life",
      "Level 80 - Third Spectre",
      "Level 86 - Max Res & Corrupted Blood Immunity",
      "Level 88 - Fourth Ascendancy",
      "Level 90 - 5-link & 2 voidstones",
      "Level 95 - More sockets, life & anoint",
    ]);
    expect(plan?.checkpoints.find((checkpoint) => checkpoint.level === 100)).toMatchObject({
      id: "level-100-uber-pinnacle-setup",
      passiveSpecName: "Level 100 - MoM / Uber Pinnacle Setup",
      sourceIds: ["thy-srs-guardian-pob"],
    });
    expect(pack.sources.find((source) => source.id === "thy-srs-guardian-pob")?.url)
      .toBe("https://maxroll.gg/poe/pob/kmngcd0x");
    expect(coverage).toMatchObject({
      domain: "leveling",
      scope: { fromLevel: 4, toLevel: 100 },
      support: "source_reference",
    });
    expect(coverage?.summary).toContain("not a continuous in-app route");
    expect(coverage?.summary).toContain("level-100 MoM / Uber Pinnacle passive spec");
    expect(coverage?.summary).toContain("gaps between listed snapshots");
    expect(twoStoneProfile?.checks.find((check) => check.id === "level-90")?.routeReferences).toContainEqual({
      type: "progression_checkpoint",
      progressionPlanId: "thy-srs-guardian-3.29",
      id: "level-90-two-voidstones",
    });
    expect(twoStoneProfile?.checks.find((check) => check.id === "five-link-main-skill")?.mechanicsStatement)
      .toMatchObject({ id: "layered-minion-scaling", sourceIds: ["thy-srs-guardian"] });
  });

  it.each([
    ["unknown source", { id: "orphan", label: "Orphaned string", surface: "in_game_search", content: "text", sourceIds: ["missing"] }],
    ["unsupported surface", { id: "bad-surface", label: "Unsupported string", surface: "shell_command", content: "text", sourceIds: ["wiki"] }],
    ["duplicate ids", { id: "map-roll", label: "Duplicate string", surface: "in_game_search", content: "text", sourceIds: ["wiki"] }],
  ])("rejects guide search snippets with %s", (_reason, snippet) => {
    const invalidSnippet = snippet as Record<string, unknown>;
    const pack = {
      id: "test",
      game: "poe1",
      patch: "3.29",
      contentVersion: "1",
      sources: [{ id: "wiki", title: "Wiki", url: "https://example.com" }],
      progressionPlans: [{
        id: "plan",
        title: "Plan",
        appliesWhen: { ascendancy: "Guardian" },
        readinessProfiles: [{
          id: "profile",
          title: "Profile",
          activity: "nightmare_maps",
          claimType: "guide_requirements",
          summary: "Summary",
          sourceIds: ["wiki"],
          checks: [{ id: "check", type: "player_check", label: "Check", sourceIds: ["wiki"] }],
          searchSnippets: snippet.id === "map-roll" ? [
            { id: "map-roll", label: "Existing", surface: "in_game_search", content: "existing", sourceIds: ["wiki"] },
            invalidSnippet,
          ] : [invalidSnippet],
        }],
      }],
    };

    expect(() => parsePoe1RouteKnowledgePack(JSON.stringify(pack))).toThrow();
  });

  it("accepts allowlisted PoB metric thresholds and rejects unknown metrics or invalid bounds", () => {
    const metricPack = (metric: string, minimum: number) => ({
      ...VALID_PACK,
      progressionPlans: [{
        id: "winter-orb-plan",
        name: "Winter Orb plan",
        match: { className: "Witch", mainSkillName: "Winter Orb" },
        checkpoints: [{ id: "level-90", level: 90, title: "Checkpoint", objective: "Fixture.", steps: ["Review."], sourceIds: ["wiki"] }],
        readinessProfiles: [{
          id: "t16-profile",
          title: "T16 profile",
          activity: "t16_farming",
          claimType: "guide_requirements",
          summary: "Synthetic profile fixture.",
          sourceIds: ["wiki"],
          checks: [{ id: "metric", type: "pob_metric_at_least", metric, minimum, label: "Metric threshold", sourceIds: ["wiki"] }],
        }],
      }],
    });

    const accepted = parsePoe1RouteKnowledgePack(serialize(metricPack("life", 5200)));
    expect(accepted.progressionPlans[0].readinessProfiles?.[0].checks).toMatchObject([{
      type: "pob_metric_at_least",
      metric: "life",
      minimum: 5200,
    }]);
    const recoveryThreshold = parsePoe1RouteKnowledgePack(serialize(metricPack("netLifeRegen", 125.5)));
    expect(recoveryThreshold.progressionPlans[0].readinessProfiles?.[0].checks).toMatchObject([{
      type: "pob_metric_at_least",
      metric: "netLifeRegen",
      minimum: 125.5,
    }]);
    const grossLifeRegenThreshold = parsePoe1RouteKnowledgePack(serialize(metricPack("lifeRegen", 1000)));
    expect(grossLifeRegenThreshold.progressionPlans[0].readinessProfiles?.[0].checks).toMatchObject([{
      type: "pob_metric_at_least",
      metric: "lifeRegen",
      minimum: 1000,
    }]);
    expect(() => parsePoe1RouteKnowledgePack(serialize(metricPack("mainSkillActionRate", 4.25)))).toThrow(/minimum is outside its supported range/);
    expect(() => parsePoe1RouteKnowledgePack(serialize(metricPack("fireResistance", 150)))).not.toThrow();
    expect(() => parsePoe1RouteKnowledgePack(serialize(metricPack("fireResistanceTotal", 120)))).not.toThrow();
    expect(() => parsePoe1RouteKnowledgePack(serialize(metricPack("chaosResistance", -60)))).not.toThrow();
    expect(() => parsePoe1RouteKnowledgePack(serialize(metricPack("liveCharacterLife", 5200)))).toThrow(/metric is not a supported PoB metric/);
    expect(() => parsePoe1RouteKnowledgePack(serialize(metricPack("life", -1)))).toThrow(/minimum is outside its supported range/);
    expect(() => parsePoe1RouteKnowledgePack(serialize(metricPack("fireResistance", 1001)))).toThrow(/minimum is outside its supported range/);
    expect(() => parsePoe1RouteKnowledgePack(serialize(metricPack("fireResistanceTotal", 1001)))).toThrow(/minimum is outside its supported range/);
    expect(() => parsePoe1RouteKnowledgePack(serialize(metricPack("blockChance", 101)))).toThrow(/minimum is outside its supported range/);
    expect(() => parsePoe1RouteKnowledgePack(serialize(metricPack("life", 5200.5)))).toThrow(/minimum is outside its supported range/);
  });

  it("validates bounded PoB metric ranges and their explicit missing-data fallback", () => {
    const rangePack = (check: Record<string, unknown>) => ({
      ...VALID_PACK,
      progressionPlans: [{
        id: "toxic-rain-plan",
        name: "Toxic Rain plan",
        match: { className: "Ranger", ascendancy: "Pathfinder", mainSkillName: "Toxic Rain" },
        checkpoints: [{ id: "mapping", level: 80, title: "Mapping", objective: "Fixture.", steps: ["Review."], sourceIds: ["wiki"] }],
        readinessProfiles: [{
          id: "mapping-profile",
          title: "Mapping reference",
          activity: "t16_farming",
          claimType: "guide_reference",
          summary: "Synthetic profile fixture.",
          sourceIds: ["wiki"],
          checks: [{
            id: "area-of-effect",
            type: "pob_metric_in_range",
            metric: "mainSkillAreaOfEffectIncRed",
            minimum: 37,
            maximum: 43,
            missingDataBehavior: "player_check",
            label: "Area of Effect range",
            sourceIds: ["wiki"],
            ...check,
          }],
        }],
      }],
    });

    const accepted = parsePoe1RouteKnowledgePack(serialize(rangePack({})));
    expect(accepted.progressionPlans[0].readinessProfiles?.[0].checks[0]).toMatchObject({
      type: "pob_metric_in_range",
      metric: "mainSkillAreaOfEffectIncRed",
      minimum: 37,
      maximum: 43,
      missingDataBehavior: "player_check",
    });

    expect(() => parsePoe1RouteKnowledgePack(serialize(rangePack({ metric: "liveCharacterAreaOfEffect" }))))
      .toThrow(/metric is not a supported PoB metric/);
    expect(() => parsePoe1RouteKnowledgePack(serialize(rangePack({ maximum: 36 }))))
      .toThrow(/maximum is outside its supported range/);
    expect(() => parsePoe1RouteKnowledgePack(serialize(rangePack({ maximum: 43.001 }))))
      .toThrow(/maximum is outside its supported range/);
    expect(() => parsePoe1RouteKnowledgePack(serialize(rangePack({ maximum: 1001 }))))
      .toThrow(/maximum is outside its supported range/);
    expect(() => parsePoe1RouteKnowledgePack(serialize(rangePack({ minimum: -1001 }))))
      .toThrow(/minimum is outside its supported range/);
    expect(() => parsePoe1RouteKnowledgePack(serialize(rangePack({ missingDataBehavior: "not_assessed" }))))
      .toThrow(/missingDataBehavior is not supported/);

    const missingMaximum = rangePack({});
    Reflect.deleteProperty(missingMaximum.progressionPlans[0].readinessProfiles[0].checks[0], "maximum");
    expect(() => parsePoe1RouteKnowledgePack(serialize(missingMaximum))).toThrow(/maximum is outside its supported range/);

    expect(() => parsePoe1RouteKnowledgePack(serialize({
      ...rangePack({}),
      progressionPlans: [{
        ...rangePack({}).progressionPlans[0],
        readinessProfiles: [{
          ...rangePack({}).progressionPlans[0].readinessProfiles[0],
          checks: [{
            id: "wrong-fallback-type",
            type: "pob_metric_at_least",
            metric: "life",
            minimum: 5000,
            maximum: 6000,
            missingDataBehavior: "player_check",
            label: "Life threshold",
            sourceIds: ["wiki"],
          }],
        }],
      }],
    }))).toThrow(/only supports maximum and missingDataBehavior on pob_metric_in_range/);
  });

  it("accepts only the explicit PoB block chance and maximum pairs", () => {
    const capacityPack = (metric: string, maximumMetric: string, includeMinimum = false) => ({
      ...VALID_PACK,
      progressionPlans: [{
        id: "winter-orb-plan",
        name: "Winter Orb plan",
        match: { className: "Witch", mainSkillName: "Winter Orb" },
        checkpoints: [{ id: "level-90", level: 90, title: "Checkpoint", objective: "Fixture.", steps: ["Review."], sourceIds: ["wiki"] }],
        readinessProfiles: [{
          id: "t16-profile",
          title: "T16 profile",
          activity: "t16_farming",
          claimType: "guide_requirements",
          summary: "Synthetic profile fixture.",
          sourceIds: ["wiki"],
          checks: [{ id: "capacity", type: "pob_metric_at_capacity", metric, maximumMetric, ...(includeMinimum ? { minimum: 75 } : {}), label: "PoB capacity", sourceIds: ["wiki"] }],
        }],
      }],
    });

    expect(parsePoe1RouteKnowledgePack(serialize(capacityPack("blockChance", "blockChanceMax")))
      .progressionPlans[0].readinessProfiles?.[0].checks).toMatchObject([{
        type: "pob_metric_at_capacity",
        metric: "blockChance",
        maximumMetric: "blockChanceMax",
      }]);
    expect(parsePoe1RouteKnowledgePack(serialize(capacityPack("spellBlockChance", "spellBlockChanceMax")))
      .progressionPlans[0].readinessProfiles?.[0].checks).toMatchObject([{
        type: "pob_metric_at_capacity",
        metric: "spellBlockChance",
        maximumMetric: "spellBlockChanceMax",
      }]);
    expect(() => parsePoe1RouteKnowledgePack(serialize(capacityPack("blockChance", "spellBlockChanceMax"))))
      .toThrow(/supported PoB capacity metric pair/);
    expect(() => parsePoe1RouteKnowledgePack(serialize(capacityPack("life", "blockChanceMax"))))
      .toThrow(/supported PoB capacity metric pair/);
    expect(() => parsePoe1RouteKnowledgePack(serialize(capacityPack("blockChance", "blockChanceMax", true))))
      .toThrow(/must omit minimum/);
  });

  it("accepts named PoB damage-entry thresholds only with an exact entry and supported basis", () => {
    const damagePack = (check: Record<string, unknown>) => ({
      ...VALID_PACK,
      progressionPlans: [{
        id: "winter-orb-plan",
        name: "Winter Orb plan",
        match: { className: "Witch", mainSkillName: "Winter Orb" },
        checkpoints: [{ id: "level-90", level: 90, title: "Checkpoint", objective: "Fixture.", steps: ["Review."], sourceIds: ["wiki"] }],
        readinessProfiles: [{
          id: "t16-profile",
          title: "T16 profile",
          activity: "t16_farming",
          claimType: "guide_requirements",
          summary: "Synthetic profile fixture.",
          sourceIds: ["wiki"],
          checks: [{ id: "damage", label: "Damage threshold", sourceIds: ["wiki"], ...check }],
        }],
      }],
    });
    const validCheck = {
      type: "pob_damage_entry_at_least",
      entryName: "Winter Orb",
      skillPart: "Hit",
      basis: "count_adjusted",
      minimum: 0,
    };

    const accepted = parsePoe1RouteKnowledgePack(serialize(damagePack(validCheck)));
    expect(accepted.progressionPlans[0].readinessProfiles?.[0].checks).toMatchObject([{
      type: "pob_damage_entry_at_least",
      entryName: "Winter Orb",
      skillPart: "Hit",
      basis: "count_adjusted",
      minimum: 0,
    }]);
    expect(() => parsePoe1RouteKnowledgePack(serialize(damagePack({ ...validCheck, entryName: undefined })))).toThrow(/entryName is required/);
    expect(() => parsePoe1RouteKnowledgePack(serialize(damagePack({ ...validCheck, basis: "total_build_dps" })))).toThrow(/basis must be per_instance or count_adjusted/);
    expect(() => parsePoe1RouteKnowledgePack(serialize(damagePack({ ...validCheck, minimum: -1 })))).toThrow(/minimum is outside its supported range/);
    expect(() => parsePoe1RouteKnowledgePack(serialize(damagePack({ ...validCheck, minimum: 0.25 })))).toThrow(/minimum is outside its supported range/);
  });

  it("matches the bundled Luminary route only when Flame Link is in the active skill set", () => {
    const source = readFileSync(new URL("../../data/packs/path-of-chores-luminary-3.29.json", import.meta.url), "utf8");
    const pack = parsePoe1RouteKnowledgePack(source);
    const build: BuildManifest = {
      schemaVersion: 1,
      game: "poe1",
      id: "luminary-fixture",
      name: "Luminary fixture",
      className: "Scion",
      ascendancy: "Luminary",
      role: "NEXT",
      progressionStage: "campaign",
      source: { kind: "pob_code", importState: "complete" },
      skills: {
        mainSkillName: "Animate Guardian of Smiting",
        gemRoleMethod: "name_suffix_heuristic",
        supportGemNames: [],
        groups: [{
          index: 1,
          isMainSkillGroup: true,
          mainSkillName: "Animate Guardian of Smiting",
          supportGemNames: [],
          gems: [
            { name: "Animate Guardian of Smiting", role: "other", enabled: true },
            { name: "Flame Link", role: "other", enabled: true },
          ],
        }],
      },
      itemGoals: [],
    };

    expect(pack.progressionPlans[0]).toMatchObject({
      id: "luminary-flame-link-route",
      match: { className: "Scion", ascendancy: "Luminary", requiredSkillNames: ["Flame Link"] },
      checkpoints: [{ level: 41, id: "nyctas-lantern-level-41" }],
    });
    expect(progressionPlansForBuild(build, pack).map((plan) => plan.id)).toEqual(["luminary-flame-link-route"]);
    expect(progressionPlansForBuild({
      ...build,
      skills: { ...build.skills!, groups: [{ ...build.skills!.groups[0], gems: build.skills!.groups[0].gems.map((gem) => ({ ...gem, enabled: false })) }] },
    }, pack)).toEqual([]);

    const enmityGoal: ItemGoal = { id: "enmity-goal", kind: "equip", priority: 5, match: { itemNames: ["Enmity’s Embrace"] } };
    expect(acquisitionRoutesForGoal(enmityGoal, pack)).toMatchObject([{
      id: "enmitys-embrace-incarnation-of-fear",
      estimate: { method: "source_reported", probability: 0.08, sourceIds: ["pathofchores-luminary-guide"] },
    }]);
  });

  it("loads Baby Exile's transition-focused Assassin plan without inventing a character level checkpoint", () => {
    const source = readFileSync(new URL("../../data/packs/baby-exile-pconc-assassin-3.29.json", import.meta.url), "utf8");
    const pack = parsePoe1RouteKnowledgePack(source);
    const build: BuildManifest = {
      schemaVersion: 1,
      game: "poe1",
      id: "assassin-fixture",
      name: "PConC Assassin fixture",
      className: "Shadow",
      ascendancy: "Assassin",
      role: "ACTIVE",
      progressionStage: "early_mapping",
      source: { kind: "pob_code", importState: "complete" },
      skills: {
        mainSkillName: "Poisonous Concoction of Bouncing",
        gemRoleMethod: "name_suffix_heuristic",
        supportGemNames: [],
        groups: [{
          index: 1,
          isMainSkillGroup: true,
          mainSkillName: "Poisonous Concoction of Bouncing",
          supportGemNames: [],
          gems: [{ name: "Poisonous Concoction of Bouncing", role: "other", enabled: true }],
        }],
      },
      itemGoals: [],
    };
    const plan = pack.progressionPlans[0];

    expect(plan).toMatchObject({
      id: "baby-exile-pconc-assassin-3.29",
      match: { className: "Shadow", ascendancy: "Assassin", requiredSkillNames: ["Poisonous Concoction of Bouncing"] },
      checkpoints: [],
      atlasStrategies: [{ id: "jun-mercenaries-sustain-opener" }, { id: "essence-sustain-opener" }, { id: "jun-mercenaries-shrines-midgame" }],
      readinessProfiles: [{ id: "pconc-to-lightning-strike-transition" }],
      mechanicsProfile: { id: "baby-exile-pconc-assassin-model" },
    });
    const transitionChecks = plan.readinessProfiles?.[0]?.checks ?? [];
    expect(transitionChecks.find((check) => check.id === "vaal-lightning-strike-level-20")).toMatchObject({
      mechanicsStatement: {
        id: "vaal-and-tincture-boss-burst",
        sourceIds: ["baby-exile-assassin-transition-thread"],
      },
    });
    expect(transitionChecks.find((check) => check.id === "vaal-lightning-strike-quality-20")).toMatchObject({
      mechanicsStatement: { id: "vaal-and-tincture-boss-burst" },
    });
    expect(transitionChecks.find((check) => check.id === "elemental-claw")).toMatchObject({
      type: "pob_weapon_elemental_dps_at_least",
      slotName: "Weapon 1",
      itemClass: "Claws",
      minimum: 400,
      mechanicsStatement: { id: "lightning-strike-transition-investment" },
    });
    expect(transitionChecks.find((check) => check.id === "prismatic-tincture")).toMatchObject({
      mechanicsStatement: { id: "vaal-and-tincture-boss-burst" },
    });
    expect(transitionChecks.find((check) => check.id === "pierce-count")).not.toHaveProperty("mechanicsStatement");
    expect(transitionChecks.find((check) => check.id === "non-vaal-strike-target")).not.toHaveProperty("mechanicsStatement");
    expect(progressionPlansForBuild(build, pack).map((matched) => matched.id)).toEqual(["baby-exile-pconc-assassin-3.29"]);
    expect(progressionPlansForBuild({ ...build, ascendancy: "Trickster" }, pack)).toEqual([]);
    expect(progressionPlansForBuild({
      ...build,
      skills: {
        ...build.skills!,
        mainSkillName: "Lightning Strike",
        groups: [{
          ...build.skills!.groups[0]!,
          mainSkillName: "Lightning Strike",
          gems: [{ name: "Lightning Strike", role: "other", enabled: true }],
        }],
      },
    }, pack)).toEqual([]);
    const targetBuild: BuildManifest = {
      ...build,
      id: "assassin-lightning-strike-target",
      name: "Lightning Strike target",
      role: "NEXT",
      skills: {
        ...build.skills!,
        mainSkillName: "Lightning Strike",
        groups: [{
          ...build.skills!.groups[0]!,
          mainSkillName: "Lightning Strike",
          gems: [{ name: "Vaal Lightning Strike", role: "other", enabled: true }],
        }],
      },
    };
    expect(progressionPlansForBuildPair(targetBuild, build, pack).map((matched) => matched.id)).toEqual(["baby-exile-pconc-assassin-3.29"]);
    expect(progressionPlansForBuildPair({ ...targetBuild, ascendancy: "Trickster" }, build, pack)).toEqual([]);
  });

  it("rejects readiness profiles with unsupported activities, thresholds, or unknown source IDs", () => {
    const plan = {
      id: "minion-plan",
      name: "Minion plan",
      match: { className: "Templar" },
      checkpoints: [{ id: "level-90", level: 90, title: "Checkpoint", objective: "Guide report.", steps: ["Compare."], sourceIds: ["wiki"] }],
      readinessProfiles: [{
        id: "profile",
        title: "Boss setup",
        activity: "unsupported",
        claimType: "guide_requirements",
        summary: "Fixture.",
        sourceIds: ["wiki"],
        checks: [{ id: "level", type: "character_level_at_least", minimum: 101, label: "Level", sourceIds: ["wiki"] }],
      }],
    };
    expect(() => parsePoe1RouteKnowledgePack(serialize({ ...VALID_PACK, progressionPlans: [plan] }))).toThrow(/not a supported activity/);
    const invalidThreshold = structuredClone(plan);
    invalidThreshold.readinessProfiles[0].activity = "pinnacle_boss";
    expect(() => parsePoe1RouteKnowledgePack(serialize({ ...VALID_PACK, progressionPlans: [invalidThreshold] }))).toThrow(/minimum is outside its supported range/);
    const invalidSource = structuredClone(plan);
    invalidSource.readinessProfiles[0].activity = "pinnacle_boss";
    invalidSource.readinessProfiles[0].checks[0].minimum = 90;
    invalidSource.readinessProfiles[0].checks[0].sourceIds = ["missing"];
    expect(() => parsePoe1RouteKnowledgePack(serialize({ ...VALID_PACK, progressionPlans: [invalidSource] }))).toThrow(/not declared in sources/);
    const missingGemName = structuredClone(plan);
    missingGemName.readinessProfiles[0].activity = "red_maps";
    Object.assign(missingGemName.readinessProfiles[0].checks[0], { type: "gem_level_at_least" });
    expect(() => parsePoe1RouteKnowledgePack(serialize({ ...VALID_PACK, progressionPlans: [missingGemName] }))).toThrow(/gemName is required/);
    const invalidGemLevel = structuredClone(plan);
    invalidGemLevel.readinessProfiles[0].activity = "red_maps";
    Object.assign(invalidGemLevel.readinessProfiles[0].checks[0], { type: "gem_level_at_least", gemName: "Vaal Lightning Strike", minimum: 41 });
    expect(() => parsePoe1RouteKnowledgePack(serialize({ ...VALID_PACK, progressionPlans: [invalidGemLevel] }))).toThrow(/minimum is outside its supported range/);
  });

  it("prefers the most specific matching plan and exposes equally specific alternatives for explicit choice", () => {
    const makePlan = (id: string, match: Record<string, string>) => ({
      id,
      name: id,
      match,
      checkpoints: [{
        id: `${id}-level-30`,
        level: 30,
        title: id,
        objective: "Fixture only.",
        steps: ["Fixture only."],
        sourceIds: ["wiki"],
      }],
    });
    const specificPack = parsePoe1RouteKnowledgePack(serialize({
      ...VALID_PACK,
      progressionPlans: [
        makePlan("marauder-plan", { className: "Marauder" }),
        makePlan("rf-chief-plan", { className: "Marauder", ascendancy: "Chieftain", mainSkillName: "Righteous Fire" }),
      ],
    }));
    const rfBuild: BuildManifest = {
      schemaVersion: 1,
      game: "poe1",
      id: "rf-chief",
      name: "RF Chief",
      className: "Marauder",
      ascendancy: "Chieftain",
      progressionStage: "campaign",
      role: "NEXT",
      source: { kind: "manual", importState: "complete" },
      skills: { mainSkillName: "Righteous Fire", gemRoleMethod: "name_suffix_heuristic", supportGemNames: [], groups: [] },
      itemGoals: [],
    };

    expect(progressionPlansForBuild(rfBuild, specificPack).map((plan) => plan.id)).toEqual(["rf-chief-plan"]);
    const alternativePack = parsePoe1RouteKnowledgePack(serialize({
      ...VALID_PACK,
      progressionPlans: [
        makePlan("class-and-ascendancy", { className: "Marauder", ascendancy: "Chieftain" }),
        makePlan("class-and-skill", { className: "Marauder", mainSkillName: "Righteous Fire" }),
      ],
    }));

    expect(progressionPlansForBuild(rfBuild, alternativePack).map((plan) => plan.id)).toEqual([
      "class-and-ascendancy",
      "class-and-skill",
    ]);
    expect(progressionPlanCandidatesForBuildPair(rfBuild, undefined, alternativePack).map((plan) => plan.id)).toEqual([
      "class-and-ascendancy",
      "class-and-skill",
    ]);
    expect(selectedProgressionPlansForBuild(rfBuild, alternativePack)).toEqual([]);
    expect(selectedProgressionPlansForBuild(rfBuild, alternativePack, "class-and-skill").map((plan) => plan.id))
      .toEqual(["class-and-skill"]);
  });

  it("matches exact PoB skill IDs against the selected main gem and enabled gems in the active skill set", () => {
    const makePlan = (id: string, match: Record<string, unknown>) => ({
      id,
      name: id,
      match,
      checkpoints: [{
        id: `${id}-level-30`,
        level: 30,
        title: id,
        objective: "Fixture only.",
        steps: ["Fixture only."],
        sourceIds: ["wiki"],
      }],
    });
    const pack = parsePoe1RouteKnowledgePack(serialize({
      ...VALID_PACK,
      progressionPlans: [
        makePlan("main-id", { mainSkillId: "LightningStrike" }),
        makePlan("required-id", { requiredSkillIds: ["SupportMeleePhysicalDamage"] }),
        makePlan("wrong-case-id", { mainSkillId: "lightningStrike" }),
        makePlan("disabled-gem-id", { requiredSkillIds: ["SupportMultistrike"] }),
        makePlan("disabled-group-id", { requiredSkillIds: ["SupportDisabledGroup"] }),
      ],
    }));
    const build: BuildManifest = {
      schemaVersion: 1,
      game: "poe1",
      id: "lightning-strike-fixture",
      name: "Lightning Strike fixture",
      className: "Shadow",
      ascendancy: "Assassin",
      role: "ACTIVE",
      progressionStage: "early_mapping",
      source: { kind: "pob_code", importState: "complete" },
      skills: {
        mainSkillName: "Lightning Strike",
        gemRoleMethod: "name_suffix_heuristic",
        supportGemNames: [],
        groups: [
          {
            index: 1,
            isMainSkillGroup: true,
            mainSkillName: "Lightning Strike",
            mainActiveSkillIndex: 2,
            supportGemNames: [],
            gems: [
              { name: "Vaal Lightning Strike", role: "other", skillId: "VaalLightningStrike", enabled: true },
              { name: "Melee Physical Damage Support", role: "support", skillId: "SupportMeleePhysicalDamage", enabled: true },
              { name: "Lightning Strike", role: "other", skillId: "LightningStrike", enabled: true },
              { name: "Multistrike Support", role: "support", skillId: "SupportMultistrike", enabled: false },
            ],
          },
          {
            index: 2,
            enabled: false,
            isMainSkillGroup: false,
            supportGemNames: [],
            gems: [{ name: "Disabled Skill", role: "other", skillId: "SupportDisabledGroup", enabled: true }],
          },
        ],
      },
      itemGoals: [],
    };

    expect(pack.progressionPlans.map((plan) => plan.match)).toEqual([
      { mainSkillId: "LightningStrike" },
      { requiredSkillIds: ["SupportMeleePhysicalDamage"] },
      { mainSkillId: "lightningStrike" },
      { requiredSkillIds: ["SupportMultistrike"] },
      { requiredSkillIds: ["SupportDisabledGroup"] },
    ]);
    expect(progressionPlansForBuild(build, pack).map((plan) => plan.id)).toEqual(["main-id", "required-id"]);
    expect(selectedProgressionPlansForBuild(build, pack)).toEqual([]);
    expect(selectedProgressionPlansForBuild(build, pack, "required-id").map((plan) => plan.id)).toEqual(["required-id"]);

    const disabledMainGroup = {
      ...build,
      skills: {
        ...build.skills!,
        groups: build.skills!.groups.map((group) => group.isMainSkillGroup ? { ...group, enabled: false } : group),
      },
    };
    expect(progressionPlansForBuild(disabledMainGroup, pack)).toEqual([]);

    const disabledMainGem = {
      ...build,
      skills: {
        ...build.skills!,
        groups: build.skills!.groups.map((group) => group.isMainSkillGroup
          ? { ...group, gems: group.gems.map((gem) => gem.skillId === "LightningStrike" ? { ...gem, enabled: false } : gem) }
          : group),
      },
    };
    expect(progressionPlansForBuild(disabledMainGem, pack).map((plan) => plan.id)).toEqual(["required-id"]);
  });

  it("rejects empty or duplicate opaque skill-ID selectors", () => {
    const checkpoint = {
      id: "level-40",
      level: 40,
      title: "Fixture checkpoint",
      objective: "Synthetic only.",
      steps: ["Synthetic only."],
      sourceIds: ["wiki"],
    };
    const plan = {
      id: "fixture-progression",
      name: "Fixture route",
      match: { mainSkillId: "LightningStrike" },
      checkpoints: [checkpoint],
    };

    expect(() => parsePoe1RouteKnowledgePack(serialize({
      ...VALID_PACK,
      progressionPlans: [{ ...plan, match: { mainSkillId: "" } }],
    }))).toThrow(/exact non-empty skill ID/);
    expect(() => parsePoe1RouteKnowledgePack(serialize({
      ...VALID_PACK,
      progressionPlans: [{ ...plan, match: { requiredSkillIds: ["SupportAddedColdDamage", "SupportAddedColdDamage"] } }],
    }))).toThrow(/must not contain duplicate entries/);
  });

  it("requires scoped, source-backed coverage claims without overlapping same-domain ranges", () => {
    const plan = {
      id: "coverage-fixture",
      name: "Coverage fixture",
      match: { mainSkillName: "Winter Orb" },
      checkpoints: [{
        id: "level-30",
        level: 30,
        title: "Fixture",
        objective: "Fixture only.",
        steps: ["Fixture only."],
        sourceIds: ["wiki"],
      }],
    };
    const claim = {
      id: "leveling-1-30",
      domain: "leveling",
      scope: { fromLevel: 1, toLevel: 30 },
      support: "in_app_steps",
      summary: "Fixture instructions.",
      sourceIds: ["wiki"],
    };

    const pack = parsePoe1RouteKnowledgePack(serialize({
      ...VALID_PACK,
      progressionPlans: [{ ...plan, coverage: [claim] }],
    }));
    expect(pack.progressionPlans[0].coverage[0]).toMatchObject({
      domain: "leveling",
      scope: { fromLevel: 1, toLevel: 30 },
      support: "in_app_steps",
    });

    for (const invalid of [
      { ...claim, scope: { fromLevel: 1, toLevel: 30, stages: ["campaign"] } },
      { ...claim, scope: { fromLevel: 1, toLevel: 30 }, sourceIds: ["missing"] },
      { ...claim, domain: "success" },
    ]) {
      expect(() => parsePoe1RouteKnowledgePack(serialize({
        ...VALID_PACK,
        progressionPlans: [{ ...plan, coverage: [invalid] }],
      }))).toThrow();
    }

    expect(() => parsePoe1RouteKnowledgePack(serialize({
      ...VALID_PACK,
      progressionPlans: [{ ...plan, coverage: [claim, { ...claim, id: "overlap", scope: { fromLevel: 30, toLevel: 40 } }] }],
    }))).toThrow(/overlapping level ranges/);
  });

  it("rejects ambiguous build selectors, unsorted levels, missing evidence, and unsupported Atlas links", () => {
    const checkpoint = {
      id: "level-40",
      level: 40,
      title: "Fixture checkpoint",
      objective: "Synthetic only.",
      steps: ["Synthetic only."],
      sourceIds: ["wiki"],
    };
    const progressionPlan = {
      id: "fixture-progression",
      name: "Fixture route",
      match: { className: "Witch" },
      checkpoints: [checkpoint],
    };
    expect(() => parsePoe1RouteKnowledgePack(serialize({
      ...VALID_PACK,
      progressionPlans: [{ ...progressionPlan, match: {} }],
    }))).toThrow(/needs a className, ascendancy, mainSkillName, mainSkillId/);
    expect(() => parsePoe1RouteKnowledgePack(serialize({
      ...VALID_PACK,
      progressionPlans: [{ ...progressionPlan, checkpoints: [checkpoint, { ...checkpoint, id: "level-35", level: 35 }] }],
    }))).toThrow(/strictly increasing level/);
    expect(() => parsePoe1RouteKnowledgePack(serialize({
      ...VALID_PACK,
      progressionPlans: [{ ...progressionPlan, checkpoints: [{ ...checkpoint, sourceIds: ["missing"] }] }],
    }))).toThrow(/not declared in sources/);
    expect(() => parsePoe1RouteKnowledgePack(serialize({
      ...VALID_PACK,
      progressionPlans: [{ ...progressionPlan, checkpoints: [{ ...checkpoint, atlasTreeName: "Unsupported" }] }],
    }))).toThrow(/validated GGG Atlas share URL/);
  });

  it("rejects non-HTTPS and credential-bearing source URLs", () => {
    for (const url of ["http://example.org/guide", "https://user:pass@example.org/guide"]) {
      expect(() => parsePoe1RouteKnowledgePack(serialize({ ...VALID_PACK, sources: [{ ...SOURCE, url }] })))
        .toThrow(/HTTPS URL/);
    }
  });

  it("requires each route to cite a declared source", () => {
    const value = structuredClone(VALID_PACK);
    value.acquisitionRoutes[0].sourceIds = ["missing"];
    expect(() => parsePoe1RouteKnowledgePack(serialize(value))).toThrow(/not declared in sources/);
  });

  it("validates a source-reported acquisition chance and its evidence", () => {
    const routeEstimate = {
      method: "source_reported",
      targetOutcome: "Fixture unique",
      attemptDefinition: "One synthetic encounter.",
      probability: 0.08,
      assumptions: ["Synthetic fixture only."],
      sourceIds: ["wiki"],
    };
    const valid = structuredClone(VALID_PACK);
    valid.acquisitionRoutes[0].method = "gambling";
    valid.acquisitionRoutes[0].estimate = routeEstimate;
    expect(parsePoe1RouteKnowledgePack(serialize(valid)).acquisitionRoutes[0]).toMatchObject({
      method: "gambling",
      estimate: routeEstimate,
    });

    for (const invalidEstimate of [
      { ...routeEstimate, method: "calculated" },
      { ...routeEstimate, probability: 1.01 },
      { ...routeEstimate, assumptions: [] },
      { ...routeEstimate, sourceIds: ["missing"] },
    ]) {
      const invalid = structuredClone(VALID_PACK);
      invalid.acquisitionRoutes[0].estimate = invalidEstimate;
      expect(() => parsePoe1RouteKnowledgePack(serialize(invalid))).toThrow();
    }
  });

  it("preserves patch-scoped farm samples and craft calculations or simulations", () => {
    const value = structuredClone(VALID_PACK);
    value.acquisitionRoutes[0].yieldSamples = [{
      id: "sample-1",
      outcome: "Fixture item",
      aggregation: "total",
      value: 2,
      unit: "items",
      sampleSize: 80,
      sampleUnit: "maps",
      league: "Fixture league",
      mode: "ssf",
      patchVersion: "3.29.3b",
      strategy: "Synthetic route only.",
      collectionMethod: "Synthetic fixture tally.",
      conditions: ["Fixture condition."],
      observedOn: "2026-10-13",
      sourceIds: ["wiki"],
    }];
    value.acquisitionRoutes[0].estimate = {
      method: "source_reported",
      targetOutcome: "Fixture unique",
      attemptDefinition: "One synthetic encounter.",
      probability: 0.08,
      assumptions: ["Synthetic assumption.", "Treat attempts as independent."],
      sourceIds: ["wiki"],
    };
    value.craftPlans[0].estimate = {
      method: "simulation",
      targetOutcome: "Fixture craft result",
      attemptDefinition: "One synthetic attempt.",
      successes: 8,
      trials: 1_000,
      engine: "Synthetic simulator",
      engineVersion: "fixture-1",
      assumptions: ["Fixture assumption."],
      sourceIds: ["wiki"],
    };

    const pack = parsePoe1RouteKnowledgePack(serialize(value));
    expect(pack.acquisitionRoutes[0].yieldSamples?.[0]).toMatchObject({
      value: 2,
      sampleSize: 80,
      mode: "ssf",
      patchVersion: "3.29.3b",
    });
    expect(pack.acquisitionRoutes[0].estimate).toMatchObject({
      method: "source_reported",
      probability: 0.08,
      assumptions: ["Synthetic assumption.", "Treat attempts as independent."],
    });
    expect(pack.craftPlans[0].estimate).toMatchObject({ method: "simulation", successes: 8, trials: 1_000 });

    value.craftPlans[0].estimate = {
      method: "calculated",
      targetOutcome: "Fixture craft result",
      attemptDefinition: "One synthetic attempt.",
      probability: 0.125,
      engine: "Synthetic calculator",
      assumptions: ["Fixture assumption."],
      sourceIds: ["wiki"],
    };
    expect(parsePoe1RouteKnowledgePack(serialize(value)).craftPlans[0].estimate)
      .toMatchObject({ method: "calculated", probability: 0.125 });
  });

  it("rejects invalid quantitative sample context, source references, and bounds", () => {
    const invalidYield = structuredClone(VALID_PACK);
    invalidYield.acquisitionRoutes[0].yieldSamples = [{
      id: "sample-1",
      outcome: "Fixture item",
      aggregation: "total",
      value: 1.5,
      unit: "items",
      sampleSize: 0,
      sampleUnit: "maps",
      league: "Fixture league",
      mode: "unknown",
      patchVersion: "3.29",
      strategy: "Synthetic only.",
      collectionMethod: "Synthetic only.",
      conditions: [],
      sourceIds: ["missing"],
    }];
    expect(() => parsePoe1RouteKnowledgePack(serialize(invalidYield))).toThrow(/integer when aggregation is total/);

    const invalidSourceReference = structuredClone(VALID_PACK);
    invalidSourceReference.acquisitionRoutes[0].yieldSamples = [{
      id: "sample-1",
      outcome: "Fixture item",
      aggregation: "total",
      value: 1,
      unit: "items",
      sampleSize: 10,
      sampleUnit: "maps",
      league: "Fixture league",
      mode: "unknown",
      patchVersion: "3.29",
      strategy: "Synthetic only.",
      collectionMethod: "Synthetic only.",
      conditions: [],
      sourceIds: ["missing"],
    }];
    expect(() => parsePoe1RouteKnowledgePack(serialize(invalidSourceReference)))
      .toThrow(/yieldSamples\[0\]\.sourceIds references a source that is not declared/);

    const invalidSimulation = structuredClone(VALID_PACK);
    invalidSimulation.craftPlans[0].estimate = {
      method: "simulation",
      targetOutcome: "Fixture outcome",
      attemptDefinition: "One synthetic attempt.",
      successes: 4,
      trials: 3,
      engine: "Synthetic simulator",
      assumptions: ["Fixture only."],
      sourceIds: ["wiki"],
    };
    expect(() => parsePoe1RouteKnowledgePack(serialize(invalidSimulation))).toThrow(/successes must be an integer from 0 through trials/);
  });

  it("accepts source-backed mechanic playbooks linked to exact league-mechanic routes", () => {
    const value = structuredClone(VALID_PACK);
    value.acquisitionRoutes.push({
      id: "taming-syndicate-route",
      match: { itemNames: ["The Taming"] },
      stage: "atlas",
      method: "league_mechanic",
      title: "Run the Betrayal reward route",
      steps: ["Complete the cited route."],
      mechanicPlanId: "betrayal-taming",
      sourceIds: ["wiki"],
    });
    value.mechanicPlans.push({
      id: "betrayal-taming",
      mechanicId: "betrayal",
      name: "Betrayal Taming plan",
      match: { itemNames: ["the taming"] },
      stage: "atlas",
      objective: "Use the selected Betrayal reward route to pursue the target.",
      prerequisites: ["Reach maps."],
      setupSteps: ["Check the cited reward table."],
      executionSteps: ["Run encounters until the source-backed reward condition is met."],
      decisionRules: [{ when: "The target reward is not available.", do: "Follow the cited fallback route." }],
      stopCondition: "Stop when the target is acquired or the source-backed condition changes.",
      sourceIds: ["wiki"],
    });

    const pack = parsePoe1RouteKnowledgePack(serialize(value));
    expect(pack.mechanicPlans).toMatchObject([{ mechanicId: "betrayal", name: "Betrayal Taming plan" }]);
    expect(pack.acquisitionRoutes[1].mechanicPlanId).toBe("betrayal-taming");
  });

  it("rejects playbook links with the wrong acquisition method, stage, target, or missing plan", () => {
    const base = structuredClone(VALID_PACK);
    base.mechanicPlans.push({
      id: "betrayal-taming",
      mechanicId: "betrayal",
      name: "Betrayal Taming plan",
      match: { itemNames: ["The Taming"] },
      stage: "atlas",
      objective: "Pursue the item.",
      prerequisites: [],
      setupSteps: [],
      executionSteps: [],
      decisionRules: [],
      stopCondition: "Stop when done.",
      sourceIds: ["wiki"],
    });
    const route = {
      id: "taming-mechanic-route",
      match: { itemNames: ["The Taming"] },
      stage: "atlas",
      method: "league_mechanic",
      title: "Taming route",
      steps: ["Run the mechanic."],
      mechanicPlanId: "betrayal-taming",
      sourceIds: ["wiki"],
    };

    const wrongMethod = structuredClone(base);
    wrongMethod.acquisitionRoutes.push({ ...route, method: "drop" });
    expect(() => parsePoe1RouteKnowledgePack(serialize(wrongMethod))).toThrow(/only when method is league_mechanic/);

    const wrongStage = structuredClone(base);
    wrongStage.acquisitionRoutes.push({ ...route, stage: "endgame" });
    expect(() => parsePoe1RouteKnowledgePack(serialize(wrongStage))).toThrow(/same progression stage/);

    const wrongTarget = structuredClone(base);
    wrongTarget.acquisitionRoutes.push({ ...route, match: { itemNames: ["The Squire"] } });
    expect(() => parsePoe1RouteKnowledgePack(serialize(wrongTarget))).toThrow(/share an exact item or base target/);

    const missingPlan = structuredClone(VALID_PACK);
    missingPlan.acquisitionRoutes.push(route);
    expect(() => parsePoe1RouteKnowledgePack(serialize(missingPlan))).toThrow(/not declared in mechanicPlans/);
  });

  it("continues to import legacy route packs without the optional mechanicPlans field", () => {
    const legacy = structuredClone(VALID_PACK) as Record<string, unknown>;
    delete legacy.mechanicPlans;
    expect(parsePoe1RouteKnowledgePack(serialize(legacy)).mechanicPlans).toEqual([]);
  });

  it("rejects trade routes and non-exact tag-only route matches", () => {
    const trade = structuredClone(VALID_PACK);
    trade.acquisitionRoutes[0].method = "trade";
    expect(() => parsePoe1RouteKnowledgePack(serialize(trade))).toThrow(/not supported by the SSF route planner/);

    const tagOnly = JSON.parse(serialize(VALID_PACK)) as { acquisitionRoutes: Array<{ match: unknown }> };
    tagOnly.acquisitionRoutes[0].match = { anyTags: ["unique-ring"] };
    expect(() => parsePoe1RouteKnowledgePack(serialize(tagOnly))).toThrow(/exact item name, base type, or gem name/);
  });

  it("requires a valid official Atlas share URL when an Atlas setup is named", () => {
    const invalidAtlas = structuredClone(VALID_PACK);
    invalidAtlas.acquisitionRoutes[0].atlasShareUrl = "https://example.org/atlas-tree";
    expect(() => parsePoe1RouteKnowledgePack(serialize(invalidAtlas))).toThrow(/pathofexile.com/);

    const missingAtlas = structuredClone(VALID_PACK);
    delete (missingAtlas.acquisitionRoutes[0] as { atlasShareUrl?: string }).atlasShareUrl;
    expect(() => parsePoe1RouteKnowledgePack(serialize(missingAtlas))).toThrow(/must include a validated GGG Atlas share URL/);
  });

  it("rejects duplicate route IDs, duplicate materials, and invalid material quantities", () => {
    const duplicateRoutes = structuredClone(VALID_PACK);
    duplicateRoutes.acquisitionRoutes.push({ ...duplicateRoutes.acquisitionRoutes[0] });
    expect(() => parsePoe1RouteKnowledgePack(serialize(duplicateRoutes))).toThrow(/invalid or duplicated/);

    const duplicateMaterials = structuredClone(VALID_PACK);
    duplicateMaterials.craftPlans[0].materials.push({ name: "Orb of Alteration", quantity: 1 });
    expect(() => parsePoe1RouteKnowledgePack(serialize(duplicateMaterials))).toThrow(/duplicate names/);

    const badQuantity = structuredClone(VALID_PACK);
    badQuantity.craftPlans[0].materials[0].quantity = 0;
    expect(() => parsePoe1RouteKnowledgePack(serialize(badQuantity))).toThrow(/positive integer/);
  });

  it("rejects unsupported patches, oversized packs, and invalid JSON", () => {
    expect(parsePoe1RouteKnowledgePack(serialize({ ...VALID_PACK, contentVersion: "3.29.3b" })).contentVersion)
      .toBe("3.29.3b");
    expect(() => parsePoe1RouteKnowledgePack(serialize({ ...VALID_PACK, contentVersion: "current" })))
      .toThrow(/identify a PoE patch/);
    expect(() => parsePoe1RouteKnowledgePack("x".repeat(1_500_001))).toThrow(/1.5 MB import limit/);
    expect(() => parsePoe1RouteKnowledgePack("😀".repeat(400_001))).toThrow(/1.5 MB import limit/);
    expect(() => parsePoe1RouteKnowledgePack("not JSON")).toThrow(/valid JSON/);
  });

  it("matches routes only by normalized exact item names or base types", () => {
    const pack = parsePoe1RouteKnowledgePack(serialize(VALID_PACK));
    const uniqueGoal: ItemGoal = {
      id: "unique-ring",
      kind: "equip",
      priority: 4,
      match: { itemNames: ["the-taming"] },
    };
    const baseGoal: ItemGoal = {
      id: "helmet-base",
      kind: "crafting",
      priority: 3,
      match: { baseTypes: ["Torturer's Mask"] },
    };
    const tagGoal: ItemGoal = {
      id: "tag-goal",
      kind: "equip",
      priority: 3,
      match: { anyTags: ["unique-ring"] },
    };

    expect(acquisitionRoutesForGoal(uniqueGoal, pack)).toHaveLength(1);
    expect(craftPlanForGoal(baseGoal, pack)?.id).toBe("mask-craft");
    expect(acquisitionRoutesForGoal(tagGoal, pack)).toEqual([]);
    expect(craftPlanForGoal(tagGoal, pack)).toBeUndefined();
  });
});
