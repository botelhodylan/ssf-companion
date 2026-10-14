import type { ProgressionRouteStep, RouteEvidenceSource } from "../core/progression-route";

export const ROUTE_EVIDENCE_SOURCE_LABELS: Record<RouteEvidenceSource, string> = {
  route_rules: "Route rules",
  build_manifest: "Imported build",
  progression_snapshot: "Character snapshot",
  player_annotation: "Player note",
  stash_snapshot: "League stash snapshot",
  local_tree_export: "GGG passive-tree export",
  route_knowledge_pack: "Reviewed guide",
  modifier_reference: "Local modifier reference",
};

export const ROUTE_STEP_LABELS: Record<ProgressionRouteStep["kind"], string> = {
  gear_gap: "Gear goal",
  equipment_comparison: "Gear transition",
  skill_transition: "Skill transition",
  skill_gem_acquisition: "Gem route",
  progression_checkpoint: "Build progression",
  readiness_action: "Activity action",
  crafting_plan: "Crafting",
  farming_atlas: "Farm & Atlas",
  passive_tree: "Character tree",
  loot_filter_priority: "Loot filter",
};

export const ROUTE_STATUS_LABELS: Record<ProgressionRouteStep["status"], string> = {
  ready: "Ready to do",
  complete: "Covered by stash",
  already_aligned: "Already aligned",
  needs_personal_data: "Needs your data",
  needs_curated_data: "Needs reviewed guide",
  needs_personal_and_curated_data: "Needs details + guide",
};

export const ROUTE_STATUS_EXPLANATIONS: Record<ProgressionRouteStep["status"], string> = {
  ready: "Your supplied data supports this next action.",
  complete: "Found in a local stash snapshot; this does not confirm it is equipped.",
  already_aligned: "The selected build data already matches this step.",
  needs_personal_data: "Add character or stash details to make this step specific.",
  needs_curated_data: "This step needs a reviewed guide.",
  needs_personal_and_curated_data: "This step needs player data and a reviewed guide.",
};
