import { describe, expect, it } from "vitest";
import type { BuildManifest } from "./types";
import type { Poe1ReadinessCheck, Poe1ReadinessProfile } from "./poe1-route-pack";
import { evaluateReadinessProfiles } from "./readiness-profile";

const PROFILES: readonly Poe1ReadinessProfile[] = [
  {
    id: "checkpoint",
    title: "Creator checkpoint",
    activity: "pinnacle_boss",
    claimType: "creator_checkpoint",
    summary: "A creator-reported checkpoint.",
    sourceIds: ["guide"],
    checks: [
      { id: "level", type: "character_level_at_least", minimum: 90, label: "Level 90", sourceIds: ["guide"] },
      { id: "five-link", type: "main_skill_support_count_at_least", minimum: 4, label: "Five-link", sourceIds: ["guide"] },
      { id: "voidstones", type: "player_check", label: "Confirm Voidstones", sourceIds: ["guide"] },
    ],
  },
  {
    id: "requirements",
    title: "Guide requirements",
    activity: "pinnacle_boss",
    claimType: "guide_requirements",
    summary: "Guide-authored setup conditions.",
    sourceIds: ["guide"],
    checks: [
      { id: "six-link", type: "main_skill_support_count_at_least", minimum: 5, label: "Six-link", sourceIds: ["guide"] },
      { id: "quality", type: "main_skill_support_quality_at_least", minimum: 20, label: "20% quality", sourceIds: ["guide"] },
      { id: "spectres", type: "player_check", label: "Review spectres", sourceIds: ["guide"] },
    ],
  },
];

const METRIC_PROFILE: Poe1ReadinessProfile = {
  id: "metric-requirement",
  title: "Synthetic PoB threshold",
  activity: "pinnacle_boss",
  claimType: "guide_requirements",
  summary: "Synthetic profile used to verify a cited, profile-specific metric comparison.",
  sourceIds: ["guide"],
  checks: [
    { id: "life", type: "pob_metric_at_least", metric: "life", minimum: 5200, label: "Life threshold", sourceIds: ["guide"] },
  ],
};

const RESISTANCE_PROFILE: Poe1ReadinessProfile = {
  ...METRIC_PROFILE,
  id: "overcap-resistance-requirement",
  checks: [
    { id: "fire-resistance", type: "pob_metric_at_least", metric: "fireResistance", minimum: 150.5, label: "Fire resistance threshold", sourceIds: ["guide"] },
  ],
};

const TOTAL_FIRE_RESISTANCE_PROFILE: Poe1ReadinessProfile = {
  ...METRIC_PROFILE,
  id: "uncapped-fire-resistance-requirement",
  activity: "campaign_transition",
  checks: [
    { id: "uncapped-fire-resistance", type: "pob_metric_at_least", metric: "fireResistanceTotal", minimum: 120, label: "120% uncapped Fire Resistance", sourceIds: ["guide"] },
  ],
};

const AREA_OF_EFFECT_RANGE_PROFILE: Poe1ReadinessProfile = {
  ...METRIC_PROFILE,
  id: "toxic-rain-area-of-effect-range",
  title: "Toxic Rain guide Area of Effect range",
  activity: "t16_farming",
  claimType: "guide_reference",
  checks: [{
    id: "area-of-effect",
    type: "pob_metric_in_range",
    metric: "mainSkillAreaOfEffectIncRed",
    minimum: 37,
    maximum: 43,
    missingDataBehavior: "player_check",
    label: "37–43% increased Area of Effect",
    sourceIds: ["guide"],
  }],
};

const RECOVERY_PROFILE: Poe1ReadinessProfile = {
  ...METRIC_PROFILE,
  id: "recovery-requirement",
  title: "Synthetic recovery threshold",
  activity: "red_maps",
  checks: [
    { id: "net-life-regen", type: "pob_metric_at_least", metric: "netLifeRegen", minimum: 300, label: "Net life regeneration threshold", sourceIds: ["guide"] },
  ],
};

const T16_DEFENSE_REFERENCE_PROFILE: Poe1ReadinessProfile = {
  id: "t16-defense-reference",
  title: "RF Chieftain defense and T16 map-mod reference",
  activity: "t16_farming",
  claimType: "guide_reference",
  summary: "Guide reference values only; this is not an overall readiness assessment.",
  sourceIds: ["guide"],
  checks: [
    { id: "life", type: "pob_metric_at_least", metric: "life", minimum: 7000, label: "7,000+ Life guide reference", sourceIds: ["guide"] },
    { id: "life-regen", type: "pob_metric_at_least", metric: "lifeRegen", minimum: 1000, label: "1,000+ Life Regeneration guide reference", sourceIds: ["guide"] },
    { id: "attack-block", type: "pob_metric_at_capacity", metric: "blockChance", maximumMetric: "blockChanceMax", label: "Attack block chance at the PoB-reported cap", sourceIds: ["guide"] },
    { id: "spell-block", type: "pob_metric_at_capacity", metric: "spellBlockChance", maximumMetric: "spellBlockChanceMax", label: "Spell block chance at the PoB-reported cap", sourceIds: ["guide"] },
  ],
};

const DAMAGE_CHECK = {
  id: "srs-normal-damage",
  type: "pob_damage_entry_at_least",
  entryName: "Summon Raging Spirit",
  skillPart: "Normal",
  basis: "count_adjusted",
  minimum: 250_000,
  label: "SRS damage threshold",
  sourceIds: ["guide"],
} satisfies Extract<Poe1ReadinessCheck, { readonly type: "pob_damage_entry_at_least" }>;

const DAMAGE_PROFILE: Poe1ReadinessProfile = {
  id: "damage-entry-requirement",
  title: "Synthetic PoB damage entry threshold",
  activity: "pinnacle_boss",
  claimType: "guide_requirements",
  summary: "Synthetic profile used to verify a named, source-backed PoB output comparison.",
  sourceIds: ["guide"],
  checks: [DAMAGE_CHECK],
};

const NAMED_GEM_PROFILE: Poe1ReadinessProfile = {
  id: "named-gem-transition",
  title: "Transition gem requirements",
  activity: "red_maps",
  claimType: "guide_requirements",
  summary: "Guide-specific exact-gem facts for a selected transition.",
  sourceIds: ["guide"],
  checks: [
    { id: "vaal-ls-level", type: "gem_level_at_least", gemName: "Vaal Lightning Strike", minimum: 20, label: "Vaal Lightning Strike level 20", sourceIds: ["guide"] },
    { id: "vaal-ls-quality", type: "gem_quality_at_least", gemName: "Vaal Lightning Strike", minimum: 20, label: "Vaal Lightning Strike 20% quality", sourceIds: ["guide"] },
  ],
};

const CLAW_ELEMENTAL_DPS_PROFILE: Poe1ReadinessProfile = {
  id: "claw-elemental-dps-reference",
  title: "Synthetic claw property comparison",
  activity: "red_maps",
  claimType: "guide_reference",
  summary: "Synthetic calculation fixture only; it is not PoE advice.",
  sourceIds: ["guide"],
  checks: [{
    id: "claw-elemental-dps",
    type: "pob_weapon_elemental_dps_at_least",
    slotName: "Weapon 1",
    itemClass: "Claws",
    minimum: 400,
    label: "Synthetic claw elemental-DPS reference",
    sourceIds: ["guide"],
  }],
};

function clawBuild(elementalDamage: string, attacksPerSecond: string, overrides: Partial<BuildManifest> = {}): BuildManifest {
  return build({
    equippedItems: [{
      slotName: "Weapon 1",
      itemId: "claw",
      itemClass: "Claws",
      detailTextComplete: true,
      itemProperties: [
        { name: "Elemental Damage", value: elementalDamage },
        { name: "Attacks per Second", value: attacksPerSecond },
      ],
    }],
    ...overrides,
  });
}

function build(overrides: Partial<BuildManifest> = {}): BuildManifest {
  return {
    schemaVersion: 1,
    game: "poe1",
    id: "active-build",
    name: "Active build",
    level: 90,
    role: "ACTIVE",
    progressionStage: "endgame",
    source: { kind: "pob_code", importState: "complete" },
    skills: {
      mainSkillName: "Test skill",
      gemRoleMethod: "name_suffix_heuristic",
      supportGemNames: ["A", "B", "C", "D", "E"],
      groups: [{
        index: 1,
        isMainSkillGroup: true,
        mainSkillName: "Test skill",
        supportGemNames: ["A", "B", "C", "D", "E"],
        gems: [
          { name: "A", role: "support", quality: 20 },
          { name: "B", role: "support", quality: 20 },
          { name: "C", role: "support", quality: 20 },
          { name: "D", role: "support", quality: 10, enabled: false },
          { name: "E", role: "support", quality: 20 },
        ],
      }],
    },
    itemGoals: [],
    ...overrides,
  };
}

describe("evaluateReadinessProfiles", () => {
  it.each([
    ["100-200", "1.50", 225],
    ["10-20 (augmented), 30-40", "2.00 (augmented)", 100],
    ["10-20, 30-50, 60-100", "1.20", 162],
  ])("sums the averages of each displayed elemental range and applies the saved attack rate", (ranges, attacksPerSecond, expectedDps) => {
    const [assessment] = evaluateReadinessProfiles(
      [CLAW_ELEMENTAL_DPS_PROFILE],
      clawBuild(ranges, attacksPerSecond),
    );

    expect(assessment?.checks[0]).toMatchObject({
      status: "below",
      observedText: expect.stringContaining(`= ${expectedDps} weapon elemental DPS`),
    });
  });

  it("matches the lower reference at its exact boundary and compares target PoB properties separately", () => {
    const active = clawBuild("100-200", "2.50");
    const target = clawBuild("100-300", "2.00", {
      id: "target-build",
      name: "Lightning Strike target",
      role: "NEXT",
    });
    const [assessment] = evaluateReadinessProfiles([CLAW_ELEMENTAL_DPS_PROFILE], active, target);

    expect(assessment?.checks[0]).toMatchObject({
      status: "below",
      observedText: expect.stringContaining("Saved ACTIVE PoB Weapon 1 (Claws)"),
      targetComparison: {
        role: "NEXT",
        status: "matches",
        observedText: expect.stringContaining("Saved NEXT target PoB Weapon 1 (Claws)"),
      },
    });
  });

  it("shows a missing target claw as not assessed without changing the ACTIVE result", () => {
    const target = build({ id: "target-build", name: "Lightning Strike target", role: "NEXT" });
    const [assessment] = evaluateReadinessProfiles([CLAW_ELEMENTAL_DPS_PROFILE], clawBuild("100-200", "2.50"), target);

    expect(assessment?.checks[0]).toMatchObject({
      status: "below",
      targetComparison: {
        role: "NEXT",
        status: "not_assessed",
        observedText: expect.stringContaining("no item details are recorded"),
      },
    });
  });

  it.each([
    ["missing elemental property", [{ name: "Attacks per Second", value: "1.60" }], true],
    ["duplicate elemental property", [
      { name: "Elemental Damage", value: "100-300" },
      { name: "Elemental Damage", value: "100-300" },
      { name: "Attacks per Second", value: "2.00" },
    ], true],
    ["malformed range", [
      { name: "Elemental Damage", value: "100-" },
      { name: "Attacks per Second", value: "2.00" },
    ], true],
    ["missing attack rate", [{ name: "Elemental Damage", value: "100-300" }], true],
    ["duplicate attack rate", [
      { name: "Elemental Damage", value: "100-300" },
      { name: "Attacks per Second", value: "2.00" },
      { name: "Attacks per Second", value: "2.00" },
    ], true],
  ])("keeps %s as an in-game review", (_case, itemProperties, complete) => {
    const [assessment] = evaluateReadinessProfiles([CLAW_ELEMENTAL_DPS_PROFILE], build({
      equippedItems: [{ slotName: "Weapon 1", itemId: "claw", itemClass: "Claws", detailTextComplete: complete, itemProperties }],
    }));

    expect(assessment?.checks[0]).toMatchObject({
      status: "player_check",
      observedText: expect.stringContaining("Path of Building or in game"),
    });
  });

  it("keeps missing, duplicate-slot, incomplete, and non-claw equipment facts in the manual fallback", () => {
    const [withoutBuild] = evaluateReadinessProfiles([CLAW_ELEMENTAL_DPS_PROFILE]);
    const [withoutWeapon] = evaluateReadinessProfiles([CLAW_ELEMENTAL_DPS_PROFILE], build());
    const [wrongSlot] = evaluateReadinessProfiles([CLAW_ELEMENTAL_DPS_PROFILE], build({
      equippedItems: [{
        slotName: "Weapon 2",
        itemId: "claw-offhand",
        itemClass: "Claws",
        detailTextComplete: true,
        itemProperties: [
          { name: "Elemental Damage", value: "100-300" },
          { name: "Attacks per Second", value: "2.00" },
        ],
      }],
    }));
    const [duplicateSlot] = evaluateReadinessProfiles([CLAW_ELEMENTAL_DPS_PROFILE], clawBuild("100-300", "2.00", {
      equippedItems: [
        { slotName: "Weapon 1", itemId: "first", itemClass: "Claws", detailTextComplete: true, itemProperties: [] },
        { slotName: "Weapon 1", itemId: "second", itemClass: "Claws", detailTextComplete: true, itemProperties: [] },
      ],
    }));
    const [incomplete] = evaluateReadinessProfiles([CLAW_ELEMENTAL_DPS_PROFILE], clawBuild("100-300", "2.00", {
      equippedItems: [{ slotName: "Weapon 1", itemId: "claw", itemClass: "Claws", detailTextComplete: false, itemProperties: [] }],
    }));
    const [otherClass] = evaluateReadinessProfiles([CLAW_ELEMENTAL_DPS_PROFILE], clawBuild("100-300", "2.00", {
      equippedItems: [{ slotName: "Weapon 1", itemId: "sword", itemClass: "Swords", detailTextComplete: true, itemProperties: [] }],
    }));

    expect(withoutBuild?.checks[0]).toMatchObject({ status: "player_check", observedText: expect.stringContaining("No saved ACTIVE PoB") });
    expect(withoutWeapon?.checks[0]).toMatchObject({ status: "player_check", observedText: expect.stringContaining("no item details") });
    expect(wrongSlot?.checks[0]).toMatchObject({ status: "player_check", observedText: expect.stringContaining("no item details") });
    expect(duplicateSlot?.checks[0]).toMatchObject({ status: "player_check", observedText: expect.stringContaining("multiple items") });
    expect(incomplete?.checks[0]).toMatchObject({ status: "player_check", observedText: expect.stringContaining("details are incomplete") });
    expect(otherClass?.checks[0]).toMatchObject({ status: "player_check", observedText: expect.stringContaining("not identified as Claws") });
  });

  it("keeps creator checkpoints separate and compares supported fields from the ACTIVE build snapshot", () => {
    const [checkpoint, requirements] = evaluateReadinessProfiles(PROFILES, build());

    expect(checkpoint).toMatchObject({
      claimType: "creator_checkpoint",
      comparedWith: "active_build_snapshot",
      checks: [
        { id: "level", status: "matches", observedText: "ACTIVE build level 90 · guide checkpoint 90" },
        { id: "five-link", status: "matches", observedText: "ACTIVE build: 5 main-skill supports · guide lists 4" },
        { id: "voidstones", status: "player_check" },
      ],
    });
    expect(requirements).toMatchObject({
      claimType: "guide_requirements",
      checks: [
        { id: "six-link", status: "matches" },
        { id: "quality", status: "below", observedText: "ACTIVE build: 4/5 supports meet 20% quality · Estimated need from saved ACTIVE PoB: 10 Gemcutter's Prisms (D 10% → 20%); stash unknown." },
        { id: "spectres", status: "player_check" },
      ],
    });
  });

  it("calculates separate estimated Prism needs for ACTIVE and target PoBs", () => {
    const activeBuild = build();
    const targetBuild = build({
      id: "target-build",
      name: "Target build",
      role: "NEXT",
      skills: {
        mainSkillName: "Test skill",
        gemRoleMethod: "name_suffix_heuristic",
        supportGemNames: ["A", "B", "C", "D", "E"],
        groups: [{
          index: 1,
          isMainSkillGroup: true,
          mainSkillName: "Test skill",
          supportGemNames: ["A", "B", "C", "D", "E"],
          gems: [
            { name: "A", role: "support", quality: 20 },
            { name: "B", role: "support", quality: 20 },
            { name: "C", role: "support", quality: 20 },
            { name: "D", role: "support", quality: 16 },
            { name: "E", role: "support", quality: 20 },
          ],
        }],
      },
    });

    const [profile] = evaluateReadinessProfiles([PROFILES[1]!], activeBuild, targetBuild);

    expect(profile?.checks[1]).toMatchObject({
      status: "below",
      observedText: expect.stringContaining("Estimated need from saved ACTIVE PoB: 10 Gemcutter's Prisms"),
      targetComparison: {
        status: "below",
        observedText: expect.stringContaining("Estimated need from saved NEXT target PoB: 4 Gemcutter's Prisms (D 16% → 20%)"),
      },
    });
  });

  it("leaves absent or partial gem facts unassessed instead of treating them as failed requirements", () => {
    const partialBuild = build({
      level: undefined,
      skills: {
        mainSkillName: "Test skill",
        gemRoleMethod: "name_suffix_heuristic",
        supportGemNames: ["A", "B"],
        groups: [{
          index: 1,
          isMainSkillGroup: true,
          mainSkillName: "Test skill",
          supportGemNames: ["A", "B"],
          gems: [
            { name: "A", role: "support", quality: 20 },
            { name: "B", role: "support" },
          ],
        }],
      },
    });

    const [checkpoint, requirements] = evaluateReadinessProfiles(PROFILES, partialBuild);
    expect(checkpoint.checks[0].status).toBe("not_assessed");
    expect(requirements.checks[0].status).toBe("below");
    expect(requirements.checks[1]).toMatchObject({
      status: "not_assessed",
      observedText: expect.stringContaining("ACTIVE build: 1/2 identified supports meet 20% quality · gem quality or role data is incomplete · No total Prism estimate"),
    });
  });

  it("keeps a known quality gap below while withholding the total Prism budget when other support data is missing", () => {
    const partiallyKnownBuild = build({
      skills: {
        mainSkillName: "Test skill",
        gemRoleMethod: "name_suffix_heuristic",
        supportGemNames: ["A", "B"],
        groups: [{
          index: 1,
          isMainSkillGroup: true,
          mainSkillName: "Test skill",
          supportGemNames: ["A", "B"],
          gems: [
            { name: "A", role: "support", quality: 15 },
            { name: "B", role: "support" },
          ],
        }],
      },
    });

    const [, requirements] = evaluateReadinessProfiles(PROFILES, partiallyKnownBuild);

    expect(requirements.checks[1]).toMatchObject({
      status: "below",
      observedText: expect.stringContaining("Known lower bound from saved ACTIVE PoB: at least 5 quality points (A 15% → 20%); total Prism need unavailable because support role or quality data is incomplete."),
    });
  });

  it("counts socketed support gem facts rather than a skill summary that may include an imbued support", () => {
    const source = build();
    const mainGroup = source.skills!.groups[0];
    const fourSocketedSupports = build({
      skills: {
        ...source.skills!,
        groups: [{
          ...mainGroup,
          supportGemNames: [...mainGroup.supportGemNames, "Imbued Support"],
          gems: mainGroup.gems.slice(0, 4),
        }],
      },
    });
    const [, requirements] = evaluateReadinessProfiles(PROFILES, fourSocketedSupports);

    expect(requirements.checks[0]).toMatchObject({
      status: "below",
      observedText: "ACTIVE build: 4 main-skill supports · guide lists 5",
    });
  });

  it("compares a profile-specific metric threshold with the saved ACTIVE PoB calculation snapshot", () => {
    const snapshot = {
      schemaVersion: 1 as const,
      engine: "Path of Building Community" as const,
      engineVersion: "2.67.2",
      treeDataVersion: "3.29.0",
      calculatedAt: "2026-10-13T12:00:00.000Z",
      scope: "imported_pob_configuration" as const,
      metrics: { life: 5400 },
    };
    const [matching] = evaluateReadinessProfiles([METRIC_PROFILE], build({ calculationSnapshot: snapshot }));
    const [below] = evaluateReadinessProfiles([METRIC_PROFILE], build({
      calculationSnapshot: { ...snapshot, metrics: { life: 4800 } },
    }));

    expect(matching.checks[0]).toMatchObject({
      status: "matches",
      observedText: "Saved ACTIVE PoB v2.67.2: Life 5,400 · guide threshold 5,200",
    });
    expect(below.checks[0]).toMatchObject({
      status: "below",
      observedText: "Saved ACTIVE PoB v2.67.2: Life 4,800 · guide threshold 5,200",
    });
  });

  it("assesses an inclusive source-backed range from the selected main skill's saved PoB snapshot", () => {
    const snapshot = {
      schemaVersion: 1 as const,
      engine: "Path of Building Community" as const,
      engineVersion: "2.67.2",
      calculatedAt: "2026-10-13T12:00:00.000Z",
      scope: "imported_pob_configuration" as const,
      metrics: { mainSkillAreaOfEffectIncRed: 37 },
    };
    const [minimum] = evaluateReadinessProfiles([AREA_OF_EFFECT_RANGE_PROFILE], build({ calculationSnapshot: snapshot }));
    const [maximum] = evaluateReadinessProfiles([AREA_OF_EFFECT_RANGE_PROFILE], build({
      calculationSnapshot: { ...snapshot, metrics: { mainSkillAreaOfEffectIncRed: 43 } },
    }));
    const [below] = evaluateReadinessProfiles([AREA_OF_EFFECT_RANGE_PROFILE], build({
      calculationSnapshot: { ...snapshot, metrics: { mainSkillAreaOfEffectIncRed: 36.99 } },
    }));
    const [above] = evaluateReadinessProfiles([AREA_OF_EFFECT_RANGE_PROFILE], build({
      calculationSnapshot: { ...snapshot, metrics: { mainSkillAreaOfEffectIncRed: 43.01 } },
    }));

    expect(minimum.checks[0]).toMatchObject({
      status: "matches",
      observedText: "Saved ACTIVE PoB v2.67.2: Main-skill increased/reduced Area of Effect 37% · guide range 37%–43%",
    });
    expect(maximum.checks[0]).toMatchObject({ status: "matches" });
    expect(below.checks[0]).toMatchObject({ status: "below", observedText: expect.stringContaining("36.99%") });
    expect(above.checks[0]).toMatchObject({ status: "below", observedText: expect.stringContaining("43.01%") });
  });

  it("uses the source-declared player review only when the optional range metric is missing", () => {
    const snapshot = {
      schemaVersion: 1 as const,
      engine: "Path of Building Community" as const,
      engineVersion: "2.67.2",
      calculatedAt: "2026-10-13T12:00:00.000Z",
      scope: "imported_pob_configuration" as const,
      metrics: {},
    };
    const [noBuild] = evaluateReadinessProfiles([AREA_OF_EFFECT_RANGE_PROFILE]);
    const [noSnapshot] = evaluateReadinessProfiles([AREA_OF_EFFECT_RANGE_PROFILE], build());
    const [noMetric] = evaluateReadinessProfiles([AREA_OF_EFFECT_RANGE_PROFILE], build({ calculationSnapshot: snapshot }));
    const noFallbackProfile: Poe1ReadinessProfile = {
      ...AREA_OF_EFFECT_RANGE_PROFILE,
      checks: [{
        id: "area-of-effect",
        type: "pob_metric_in_range",
        metric: "mainSkillAreaOfEffectIncRed",
        minimum: 37,
        maximum: 43,
        label: "37–43% increased Area of Effect",
        sourceIds: ["guide"],
      }],
    };
    const [notFallback] = evaluateReadinessProfiles([noFallbackProfile], build());

    expect(noBuild.checks[0]).toMatchObject({ status: "player_check", observedText: expect.stringContaining("Path of Building or in game") });
    expect(noSnapshot.checks[0]).toMatchObject({ status: "player_check", observedText: expect.stringContaining("Path of Building or in game") });
    expect(noMetric.checks[0]).toMatchObject({ status: "player_check", observedText: expect.stringContaining("Path of Building or in game") });
    expect(notFallback.checks[0]).toMatchObject({ status: "not_assessed" });
  });

  it("keeps a target PoB's range comparison separate from the ACTIVE result", () => {
    const snapshot = {
      schemaVersion: 1 as const,
      engine: "Path of Building Community" as const,
      engineVersion: "2.67.2",
      calculatedAt: "2026-10-13T12:00:00.000Z",
      scope: "imported_pob_configuration" as const,
      metrics: { mainSkillAreaOfEffectIncRed: 36 },
    };
    const active = build({ calculationSnapshot: snapshot });
    const target = build({
      id: "next-build",
      name: "Next build",
      role: "NEXT",
      calculationSnapshot: { ...snapshot, metrics: { mainSkillAreaOfEffectIncRed: 40 } },
    });
    const [assessment] = evaluateReadinessProfiles([AREA_OF_EFFECT_RANGE_PROFILE], active, target);

    expect(assessment.checks[0]).toMatchObject({
      status: "below",
      targetComparison: {
        role: "NEXT",
        buildName: "Next build",
        status: "matches",
      },
    });
  });

  it("shows a separate source-check comparison for a selected NEXT setup without changing ACTIVE diagnosis", () => {
    const activeSnapshot = {
      schemaVersion: 1 as const,
      engine: "Path of Building Community" as const,
      engineVersion: "2.67.2",
      calculatedAt: "2026-10-13T12:00:00.000Z",
      scope: "imported_pob_configuration" as const,
      metrics: { life: 4800 },
    };
    const activeBuild = build({ calculationSnapshot: activeSnapshot });
    const targetBuild = build({
      id: "next-build",
      name: "Next build",
      role: "NEXT",
      calculationSnapshot: { ...activeSnapshot, metrics: { life: 5400 } },
    });
    const [assessment] = evaluateReadinessProfiles([METRIC_PROFILE], activeBuild, targetBuild);

    expect(assessment).toMatchObject({
      comparedWith: "active_build_snapshot",
      targetBuild: { role: "NEXT", name: "Next build" },
      checks: [{
        status: "below",
        observedText: "Saved ACTIVE PoB v2.67.2: Life 4,800 · guide threshold 5,200",
        targetComparison: {
          role: "NEXT",
          buildName: "Next build",
          status: "matches",
          observedText: "Saved NEXT target PoB v2.67.2: Life 5,400 · guide threshold 5,200",
        },
      }],
    });

    const [sameSetup] = evaluateReadinessProfiles([METRIC_PROFILE], activeBuild, activeBuild);
    expect(sameSetup.targetBuild).toBeUndefined();
    expect(sameSetup.checks[0].targetComparison).toBeUndefined();
  });

  it("keeps the T16 guide references separate and compares only supported PoB values", () => {
    const snapshot = {
      schemaVersion: 1 as const,
      engine: "Path of Building Community" as const,
      engineVersion: "2.67.2",
      calculatedAt: "2026-10-13T12:00:00.000Z",
      scope: "imported_pob_configuration" as const,
      metrics: { life: 6800, lifeRegen: 850, netLifeRegen: -120, blockChance: 72, blockChanceMax: 75, spellBlockChance: 75, spellBlockChanceMax: 75 },
    };
    const [below] = evaluateReadinessProfiles([T16_DEFENSE_REFERENCE_PROFILE], build({ calculationSnapshot: snapshot }));
    const [matches] = evaluateReadinessProfiles([T16_DEFENSE_REFERENCE_PROFILE], build({
      calculationSnapshot: { ...snapshot, metrics: { life: 7100, lifeRegen: 1100, blockChance: 75, blockChanceMax: 75, spellBlockChance: 75, spellBlockChanceMax: 75 } },
    }));
    const [notAssessed] = evaluateReadinessProfiles([T16_DEFENSE_REFERENCE_PROFILE], build());

    expect(below).toMatchObject({
      claimType: "guide_reference",
      activity: "t16_farming",
      checks: [
        { status: "below", observedText: "Saved ACTIVE PoB v2.67.2: Life 6,800 · guide threshold 7,000" },
        { status: "below", observedText: "Saved ACTIVE PoB v2.67.2: Life regeneration 850/s · guide threshold 1,000/s" },
        { status: "below", observedText: "Saved ACTIVE PoB v2.67.2: Attack block chance 72% / 75% maximum · guide reference asks for the reported maximum" },
        { status: "matches", observedText: "Saved ACTIVE PoB v2.67.2: Spell block chance 75% / 75% maximum · guide reference asks for the reported maximum" },
      ],
    });
    expect(matches.checks[0]).toMatchObject({ status: "matches" });
    expect(matches.checks.slice(1)).toMatchObject([
      { status: "matches" },
      { status: "matches" },
      { status: "matches" },
    ]);
    expect(notAssessed.checks[0]).toMatchObject({
      status: "not_assessed",
      observedText: "No saved ACTIVE PoB calculation snapshot is available; this metric was not assessed.",
    });
  });

  it("does not count a zero block maximum as a capped guide defense and keeps missing fields unassessed", () => {
    const snapshot = {
      schemaVersion: 1 as const,
      engine: "Path of Building Community" as const,
      engineVersion: "2.67.2",
      calculatedAt: "2026-10-13T12:00:00.000Z",
      scope: "imported_pob_configuration" as const,
      metrics: { blockChance: 0, blockChanceMax: 0 },
    };
    const [zeroCap] = evaluateReadinessProfiles([T16_DEFENSE_REFERENCE_PROFILE], build({ calculationSnapshot: snapshot }));
    const [missingCap] = evaluateReadinessProfiles([T16_DEFENSE_REFERENCE_PROFILE], build({
      calculationSnapshot: { ...snapshot, metrics: { blockChance: 50 } },
    }));

    expect(zeroCap.checks[2]).toMatchObject({
      status: "below",
      observedText: "Saved ACTIVE PoB v2.67.2: Attack block chance 0% / 0% maximum · no positive block maximum is reported for this guide reference.",
    });
    expect(missingCap.checks[2]).toMatchObject({
      status: "not_assessed",
      observedText: "Saved ACTIVE PoB v2.67.2 snapshot does not report both block chance and its maximum; this comparison was not assessed.",
    });
  });

  it("compares a target PoB's block cap without changing the ACTIVE result", () => {
    const activeSnapshot = {
      schemaVersion: 1 as const,
      engine: "Path of Building Community" as const,
      engineVersion: "2.67.2",
      calculatedAt: "2026-10-13T12:00:00.000Z",
      scope: "imported_pob_configuration" as const,
      metrics: { blockChance: 70, blockChanceMax: 75 },
    };
    const active = build({ calculationSnapshot: activeSnapshot });
    const target = build({
      id: "next-build",
      name: "Next build",
      role: "NEXT",
      calculationSnapshot: { ...activeSnapshot, metrics: { blockChance: 75, blockChanceMax: 75 } },
    });
    const [assessment] = evaluateReadinessProfiles([T16_DEFENSE_REFERENCE_PROFILE], active, target);

    expect(assessment.checks[2]).toMatchObject({
      status: "below",
      observedText: "Saved ACTIVE PoB v2.67.2: Attack block chance 70% / 75% maximum · guide reference asks for the reported maximum",
      targetComparison: {
        role: "NEXT",
        buildName: "Next build",
        status: "matches",
        observedText: "Saved NEXT target PoB v2.67.2: Attack block chance 75% / 75% maximum · guide reference asks for the reported maximum",
      },
    });
  });

  it("leaves a missing calculation snapshot or metric unassessed", () => {
    const snapshot = {
      schemaVersion: 1 as const,
      engine: "Path of Building Community" as const,
      engineVersion: "2.67.2",
      calculatedAt: "2026-10-13T12:00:00.000Z",
      scope: "imported_pob_configuration" as const,
      metrics: {},
    };
    const [withoutSnapshot] = evaluateReadinessProfiles([METRIC_PROFILE], build());
    const [withoutMetric] = evaluateReadinessProfiles([METRIC_PROFILE], build({ calculationSnapshot: snapshot }));

    expect(withoutSnapshot.checks[0]).toMatchObject({
      status: "not_assessed",
      observedText: "No saved ACTIVE PoB calculation snapshot is available; this metric was not assessed.",
    });
    expect(withoutMetric.checks[0]).toMatchObject({
      status: "not_assessed",
      observedText: "Saved ACTIVE PoB v2.67.2 snapshot does not report this metric; it was not assessed.",
    });
  });

  it("shows fractional resistance thresholds and allows source-backed overcap comparisons", () => {
    const [assessment] = evaluateReadinessProfiles([RESISTANCE_PROFILE], build({
      calculationSnapshot: {
        schemaVersion: 1,
        engine: "Path of Building Community",
        engineVersion: "2.67.2",
        calculatedAt: "2026-10-13T12:00:00.000Z",
        scope: "imported_pob_configuration",
        metrics: { fireResistance: 148.25 },
      },
    }));

    expect(assessment.checks[0]).toMatchObject({
      status: "below",
      observedText: "Saved ACTIVE PoB v2.67.2: Fire resistance 148.25% · guide threshold 150.5%",
    });
  });

  it("formats PoB net recovery per second when evaluating a source-backed threshold", () => {
    const [below] = evaluateReadinessProfiles([RECOVERY_PROFILE], build({
      calculationSnapshot: {
        schemaVersion: 1,
        engine: "Path of Building Community",
        engineVersion: "2.67.2",
        calculatedAt: "2026-10-13T12:00:00.000Z",
        scope: "imported_pob_configuration",
        metrics: { netLifeRegen: 275.4 },
      },
    }));

    expect(below.checks[0]).toMatchObject({
      status: "below",
      observedText: "Saved ACTIVE PoB v2.67.2: Net life regeneration 275.4/s · guide threshold 300/s",
    });
  });

  it("compares uncapped fire resistance separately from capped resistance", () => {
    const snapshot = {
      schemaVersion: 1 as const,
      engine: "Path of Building Community" as const,
      engineVersion: "2.67.2",
      calculatedAt: "2026-10-13T12:00:00.000Z",
      scope: "imported_pob_configuration" as const,
      metrics: { fireResistance: 75, fireResistanceTotal: 120 },
    };
    const [matching] = evaluateReadinessProfiles([TOTAL_FIRE_RESISTANCE_PROFILE], build({ calculationSnapshot: snapshot }));
    const [below] = evaluateReadinessProfiles([TOTAL_FIRE_RESISTANCE_PROFILE], build({
      calculationSnapshot: { ...snapshot, metrics: { fireResistance: 75, fireResistanceTotal: 119 } },
    }));

    expect(matching.checks[0]).toMatchObject({
      status: "matches",
      observedText: "Saved ACTIVE PoB v2.67.2: Uncapped fire resistance 120% · guide threshold 120%",
    });
    expect(below.checks[0]).toMatchObject({
      status: "below",
      observedText: "Saved ACTIVE PoB v2.67.2: Uncapped fire resistance 119% · guide threshold 120%",
    });
  });

  it("compares an exact PoB damage entry using the profile's declared basis", () => {
    const snapshot = {
      schemaVersion: 2 as const,
      engine: "Path of Building Community" as const,
      engineVersion: "2.67.2",
      treeDataVersion: "3.29.0",
      calculatedAt: "2026-10-13T12:00:00.000Z",
      scope: "imported_pob_configuration" as const,
      metrics: { hitDps: 500_000 },
      damageBreakdown: {
        entries: [
          { name: "Summon Raging Spirit", skillPart: "Normal", dps: 12_500, count: 20 },
          { name: "Best Ignite DPS", dps: 2_100, count: 1, source: "Summon Raging Spirit" },
        ],
        truncated: false,
      },
    };
    const [matching] = evaluateReadinessProfiles([DAMAGE_PROFILE], build({ calculationSnapshot: snapshot }));
    const [below] = evaluateReadinessProfiles([{
      ...DAMAGE_PROFILE,
      checks: [{ ...DAMAGE_CHECK, minimum: 250_001 }],
    }], build({ calculationSnapshot: snapshot }));
    const [perInstance] = evaluateReadinessProfiles([{
      ...DAMAGE_PROFILE,
      checks: [{ ...DAMAGE_CHECK, basis: "per_instance", minimum: 12_500 }],
    }], build({ calculationSnapshot: snapshot }));

    expect(matching.checks[0]).toMatchObject({
      status: "matches",
      observedText: "Saved ACTIVE PoB v2.67.2: “Summon Raging Spirit” · Normal · count-adjusted 12,500 DPS × PoB count 20 = 250,000 DPS · guide threshold 250,000 DPS",
    });
    expect(below.checks[0]).toMatchObject({
      status: "below",
      observedText: expect.stringContaining("guide threshold 250,001 DPS"),
    });
    expect(perInstance.checks[0]).toMatchObject({
      status: "matches",
      observedText: expect.stringContaining("per-instance 12,500 DPS · guide threshold 12,500 DPS"),
    });
  });

  it("assesses exact named gem level and quality and compares a separate target setup", () => {
    const activeBuild = build({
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
    });
    const targetBuild = build({
      id: "next-lightning-strike",
      name: "Lightning Strike target",
      role: "NEXT",
      skills: {
        mainSkillName: "Lightning Strike",
        gemRoleMethod: "name_suffix_heuristic",
        supportGemNames: [],
        groups: [{
          index: 1,
          isMainSkillGroup: true,
          mainSkillName: "Lightning Strike",
          supportGemNames: [],
          gems: [{ name: "Vaal Lightning Strike", role: "other", level: 20, quality: 20, enabled: true }],
        }],
      },
    });
    const [assessment] = evaluateReadinessProfiles([NAMED_GEM_PROFILE], activeBuild, targetBuild);

    expect(assessment.checks).toMatchObject([
      {
        status: "not_assessed",
        observedText: "ACTIVE build: the selected active skill groups do not list “Vaal Lightning Strike”; its level was not assessed.",
        targetComparison: {
          role: "NEXT",
          status: "matches",
          observedText: "NEXT target build: “Vaal Lightning Strike” level 20 · guide lists 20",
        },
      },
      {
        status: "not_assessed",
        targetComparison: {
          role: "NEXT",
          status: "matches",
          observedText: "NEXT target build: “Vaal Lightning Strike” quality 20 · guide lists 20",
        },
      },
    ]);
  });

  it("leaves named gem checks unassessed when the exact gem is missing, ambiguous, disabled, or lacks the requested fact", () => {
    const withGem = build({
      skills: {
        mainSkillName: "Lightning Strike",
        gemRoleMethod: "name_suffix_heuristic",
        supportGemNames: [],
        groups: [{
          index: 1,
          isMainSkillGroup: true,
          mainSkillName: "Lightning Strike",
          supportGemNames: [],
          gems: [{ name: "Vaal Lightning Strike", role: "other", level: 19, enabled: true }],
        }],
      },
    });
    const [belowLevel] = evaluateReadinessProfiles([NAMED_GEM_PROFILE], withGem);
    expect(belowLevel.checks[0]).toMatchObject({ status: "below", observedText: "ACTIVE build: “Vaal Lightning Strike” level 19 · guide lists 20" });
    expect(belowLevel.checks[1]).toMatchObject({ status: "not_assessed", observedText: "ACTIVE build: “Vaal Lightning Strike” is listed, but its quality was not imported." });

    const duplicatedGem = build({
      skills: {
        ...withGem.skills!,
        groups: [
          withGem.skills!.groups[0]!,
          { ...withGem.skills!.groups[0]!, index: 2, isMainSkillGroup: false },
        ],
      },
    });
    const [ambiguous] = evaluateReadinessProfiles([NAMED_GEM_PROFILE], duplicatedGem);
    expect(ambiguous.checks[0]).toMatchObject({ status: "not_assessed", observedText: expect.stringContaining("multiple active skill groups") });

    const disabledGem = build({
      skills: {
        ...withGem.skills!,
        groups: [{ ...withGem.skills!.groups[0]!, gems: [{ name: "Vaal Lightning Strike", role: "other", level: 20, quality: 20, enabled: false }] }],
      },
    });
    const [disabled] = evaluateReadinessProfiles([NAMED_GEM_PROFILE], disabledGem);
    expect(disabled.checks[0]).toMatchObject({ status: "not_assessed", observedText: expect.stringContaining("do not list") });
  });

  it("leaves ambiguous, missing, and truncated damage entries unassessed", () => {
    const snapshot = {
      schemaVersion: 2 as const,
      engine: "Path of Building Community" as const,
      engineVersion: "2.67.2",
      calculatedAt: "2026-10-13T12:00:00.000Z",
      scope: "imported_pob_configuration" as const,
      metrics: {},
      damageBreakdown: {
        entries: [
          { name: "Summon Raging Spirit", skillPart: "Normal", dps: 12_500, count: 20 },
          { name: "Summon Raging Spirit", skillPart: "Vaal", dps: 25_000, count: 1 },
        ],
        truncated: true,
      },
    };
    const noPartSelector: Poe1ReadinessProfile = {
      ...DAMAGE_PROFILE,
      checks: [{
        id: DAMAGE_CHECK.id,
        type: DAMAGE_CHECK.type,
        entryName: DAMAGE_CHECK.entryName,
        basis: DAMAGE_CHECK.basis,
        minimum: DAMAGE_CHECK.minimum,
        label: DAMAGE_CHECK.label,
        sourceIds: DAMAGE_CHECK.sourceIds,
      }],
    };
    const [ambiguous] = evaluateReadinessProfiles([noPartSelector], build({ calculationSnapshot: snapshot }));
    const [truncated] = evaluateReadinessProfiles([{
      ...DAMAGE_PROFILE,
      checks: [{ ...DAMAGE_CHECK, entryName: "Missing entry" }],
    }], build({ calculationSnapshot: snapshot }));

    expect(ambiguous.checks[0]).toMatchObject({
      status: "not_assessed",
      observedText: expect.stringContaining("reports multiple"),
    });
    expect(truncated.checks[0]).toMatchObject({
      status: "not_assessed",
      observedText: expect.stringContaining("list is truncated"),
    });
  });

  it("leaves absent and legacy damage breakdowns unassessed", () => {
    const legacySnapshot = {
      schemaVersion: 1 as const,
      engine: "Path of Building Community" as const,
      engineVersion: "2.67.2",
      calculatedAt: "2026-10-13T12:00:00.000Z",
      scope: "imported_pob_configuration" as const,
      metrics: {},
    };
    const [withoutSnapshot] = evaluateReadinessProfiles([DAMAGE_PROFILE], build());
    const [withoutBreakdown] = evaluateReadinessProfiles([DAMAGE_PROFILE], build({ calculationSnapshot: legacySnapshot }));

    expect(withoutSnapshot.checks[0]).toMatchObject({
      status: "not_assessed",
      observedText: "No saved ACTIVE PoB calculation snapshot is available; this damage entry was not assessed.",
    });
    expect(withoutBreakdown.checks[0]).toMatchObject({
      status: "not_assessed",
      observedText: "Saved ACTIVE PoB v2.67.2 snapshot predates damage-entry detail; this check was not assessed.",
    });
  });

  it("matches only a complete exact modifier line in the named saved PoB equipment slot", () => {
    const profile: Poe1ReadinessProfile = {
      id: "helmet-reference",
      title: "Optional helmet reference",
      activity: "farm_strategy",
      claimType: "guide_reference",
      summary: "Optional guide gear target.",
      sourceIds: ["guide"],
      checks: [{
        id: "plus-two-minion-helmet",
        type: "pob_equipment_modifier_present",
        slotName: "Helmet",
        modifierText: "+2 to Level of all Minion Skill Gems",
        label: "Saved helmet has +2 minion levels",
        sourceIds: ["guide"],
      }],
    };
    const belowBuild = build({
      equippedItems: [{
        slotName: "Helmet",
        itemId: "helmet",
        detailTextComplete: true,
        modifierLines: ["+1 to Level of all Minion Skill Gems"],
      }],
    });
    const matchingTarget = build({
      id: "target-build",
      name: "Target build",
      role: "NEXT",
      equippedItems: [{
        slotName: "helmet",
        itemId: "target-helmet",
        detailTextComplete: true,
        modifierLines: ["+2  to Level of All Minion Skill Gems"],
      }],
    });
    const [assessment] = evaluateReadinessProfiles([profile], belowBuild, matchingTarget);
    expect(assessment.checks[0]).toMatchObject({
      status: "below",
      observedText: "Saved ACTIVE PoB item: does not list “+2 to Level of all Minion Skill Gems”.",
      targetComparison: { role: "NEXT", status: "matches" },
    });

    const [withoutSlot] = evaluateReadinessProfiles([profile], build());
    const [truncatedItem] = evaluateReadinessProfiles([profile], build({
      equippedItems: [{ slotName: "Helmet", itemId: "helmet", detailTextComplete: false, modifierLines: [] }],
    }));
    expect(withoutSlot.checks[0]).toMatchObject({ status: "not_assessed", observedText: expect.stringContaining("no item text is recorded") });
    expect(truncatedItem.checks[0]).toMatchObject({ status: "not_assessed", observedText: expect.stringContaining("item text is incomplete") });
  });

  it("does not compare planned or absent builds as ACTIVE character evidence", () => {
    const planned = build({
      role: "NEXT",
      calculationSnapshot: {
        schemaVersion: 1,
        engine: "Path of Building Community",
        engineVersion: "2.67.2",
        calculatedAt: "2026-10-13T12:00:00.000Z",
        scope: "imported_pob_configuration",
        metrics: { life: 9000 },
      },
    });
    const [withPlannedBuild] = evaluateReadinessProfiles(PROFILES.slice(0, 1), planned);
    const [plannedMetric] = evaluateReadinessProfiles([METRIC_PROFILE], planned);
    const [withoutBuild] = evaluateReadinessProfiles(PROFILES.slice(0, 1));

    expect(withPlannedBuild.comparedWith).toBe("no_active_build");
    expect(withPlannedBuild.checks.map((check) => check.status)).toEqual(["not_assessed", "not_assessed", "player_check"]);
    expect(plannedMetric.checks[0].status).toBe("not_assessed");
    expect(withoutBuild.comparedWith).toBe("no_active_build");
  });
});
