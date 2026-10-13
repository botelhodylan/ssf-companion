import { describe, expect, it } from "vitest";
import type { BuildManifest } from "./types";
import type { Poe1ReadinessProfile } from "./poe1-route-pack";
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
        { id: "quality", status: "below", observedText: "ACTIVE build: 4/5 main-skill supports at 20% quality or higher" },
        { id: "spectres", status: "player_check" },
      ],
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
    expect(requirements.checks[1]).toMatchObject({ status: "not_assessed", observedText: "ACTIVE build: 1/2 identified supports meet 20% quality · gem quality or role data is incomplete" });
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

  it("does not compare planned or absent builds as ACTIVE character evidence", () => {
    const planned = build({ role: "NEXT" });
    const [withPlannedBuild] = evaluateReadinessProfiles(PROFILES.slice(0, 1), planned);
    const [withoutBuild] = evaluateReadinessProfiles(PROFILES.slice(0, 1));

    expect(withPlannedBuild.comparedWith).toBe("no_active_build");
    expect(withPlannedBuild.checks.map((check) => check.status)).toEqual(["not_assessed", "not_assessed", "player_check"]);
    expect(withoutBuild.comparedWith).toBe("no_active_build");
  });
});
