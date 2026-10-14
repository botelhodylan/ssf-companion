import { useState } from "react";
import { Copy, ExternalLink } from "lucide-react";
import type { Poe1GuideSearchSnippet, Poe1RoutePackSource } from "../core/poe1-route-pack";
import type { ReadinessCheckStatus, ReadinessProfileAssessment } from "../core/readiness-profile";
import { relatedRouteStepsForCheck } from "../core/readiness-profile";
import type { ProgressionRouteStep } from "../core/progression-route";

const STATUS_LABELS: Readonly<Record<ReadinessCheckStatus, string>> = {
  matches: "Matches guide check",
  below: "Below guide check",
  not_assessed: "Not assessed",
  player_check: "Check in game",
};

function readinessStatusLabel(
  status: ReadinessCheckStatus,
  claimType: ReadinessProfileAssessment["claimType"],
  checkType?: ReadinessProfileAssessment["checks"][number]["type"],
): string {
  if (checkType === "pob_equipment_modifier_present") {
    if (status === "matches") return "Listed in saved PoB";
    if (status === "below") return "Not listed in saved PoB";
    if (status === "not_assessed") return "PoB details unavailable";
  }
  if (claimType === "guide_reference" && status === "matches") return "Matches guide reference";
  if (claimType === "guide_reference" && status === "below") return "Below guide reference";
  return STATUS_LABELS[status];
}

const ACTIVITY_LABELS: Readonly<Record<ReadinessProfileAssessment["activity"], string>> = {
  campaign_transition: "Campaign transition",
  yellow_maps: "Yellow maps",
  red_maps: "Red maps",
  t16_farming: "Tier 16 farming",
  pinnacle_boss: "Pinnacle bosses",
  uber_boss: "Uber bosses",
  valdo_maps: "Valdo's maps",
  nightmare_maps: "Nightmare maps",
  itemization_target: "Optional gear target",
  farm_strategy: "Farm strategy",
  other: "Activity profile",
};

const SEARCH_SURFACE_LABELS: Readonly<Record<Poe1GuideSearchSnippet["surface"], string>> = {
  in_game_search: "In-game search",
  awakened_poe_trade_search: "Awakened PoE Trade search",
};

interface ReadinessProfilePanelProps {
  readonly assessments: readonly ReadinessProfileAssessment[];
  readonly selectedProfileId?: string;
  readonly packVersion: string;
  readonly sources: readonly Poe1RoutePackSource[];
  readonly routeSteps: readonly Pick<ProgressionRouteStep, "id" | "title" | "routeKnowledgeRef" | "kind" | "status" | "goalId">[];
  readonly onOpenSource: (url: string) => void;
  readonly onOpenRouteStep: (stepId: string) => void;
}

export function ReadinessProfilePanel({ assessments, selectedProfileId, packVersion, sources, routeSteps, onOpenSource, onOpenRouteStep }: ReadinessProfilePanelProps) {
  const [copyFeedback, setCopyFeedback] = useState<{ readonly id: string; readonly message: string; readonly failed: boolean } | null>(null);
  if (!assessments.length) return null;

  const selectedProfile = assessments.find((profile) => profile.id === selectedProfileId);
  const visibleAssessments = selectedProfile ? [selectedProfile] : assessments;
  const sourcesById = new Map(sources.map((source) => [source.id, source]));
  async function copySearchSnippet(snippet: Poe1GuideSearchSnippet, feedbackKey: string) {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard is unavailable");
      await navigator.clipboard.writeText(snippet.content);
      setCopyFeedback({ id: feedbackKey, message: "Copied to clipboard", failed: false });
    } catch {
      setCopyFeedback({ id: feedbackKey, message: "Clipboard unavailable. Select and copy the text.", failed: true });
    }
  }

  return (
    <section className="route-readiness-panel" aria-labelledby="route-readiness-heading">
      <div className="route-readiness-heading">
        <div>
          <span className="section-kicker">BUILD-SPECIFIC ACTIVITY CHECKS</span>
          <h2 id="route-readiness-heading">Guide activity checks</h2>
        </div>
        <span className="route-readiness-version">PoE {packVersion}</span>
      </div>
      <p className="route-readiness-intro">
        {selectedProfile
          ? `Showing only “${selectedProfile.title}” from this guide pack.`
          : "Showing every activity profile in this guide pack."} These source-backed checks are not a universal readiness score.
      </p>
      <div className="route-readiness-profiles">
        {visibleAssessments.map((profile) => {
          const snippetSourceIds = new Set((profile.searchSnippets ?? []).flatMap((snippet) => snippet.sourceIds));
          const inlineMechanicSourceIds = new Set(profile.checks.flatMap((check) => check.mechanicsStatement?.sourceIds ?? []));
          const citedSources = profile.sourceIds.flatMap((id) => {
            if (snippetSourceIds.has(id) || inlineMechanicSourceIds.has(id)) return [];
            const source = sourcesById.get(id);
            return source ? [source] : [];
          });
          return (
            <article className={`route-readiness-profile${profile.id === selectedProfile?.id ? " is-selected-target" : ""}`} key={profile.id}>
              <div className="route-readiness-profile-heading">
                <div>
                  <span className="route-readiness-claim-kind">
                    {profile.claimType === "creator_checkpoint"
                      ? "Creator-reported checkpoint"
                      : profile.claimType === "guide_requirements"
                        ? "Guide-stated requirements"
                        : "Guide reference"}
                    <span aria-hidden="true"> · </span>{ACTIVITY_LABELS[profile.activity]}
                  </span>
                  <h3>{profile.title}</h3>
                </div>
                <span className="route-readiness-comparison">
                  {profile.comparedWith === "active_build_snapshot"
                    ? profile.targetBuild
                      ? `Comparing ACTIVE and ${profile.targetBuild.role} target`
                      : "Compared with ACTIVE build"
                    : profile.targetBuild
                      ? `No ACTIVE build · comparing ${profile.targetBuild.role} target`
                      : "No ACTIVE build to compare"}
                </span>
              </div>
              <p className="route-readiness-summary">{profile.summary}</p>
              <ul className="route-readiness-checks">
                {profile.checks.map((check) => {
                  const showObservedText = Boolean(check.observedText)
                    && (check.type === "pob_weapon_elemental_dps_at_least"
                      ? false
                      : check.type !== "pob_equipment_modifier_present" || check.status === "not_assessed");
                  const canOpenLinkedRoute = check.status === "below"
                    || (check.status === "player_check" && (check.routeReferences?.length ?? 0) > 0);
                  const linkedSteps = canOpenLinkedRoute ? relatedRouteStepsForCheck(check, routeSteps) : [];
                  return (
                    <li className={`route-readiness-check route-readiness-check-${check.status}`} key={check.id}>
                      <div className="route-readiness-check-statuses">
                        <div className="route-readiness-check-status-row">
                          {check.status !== "player_check" && <span className="route-readiness-check-subject">ACTIVE build</span>}
                          <span className={`route-readiness-check-status route-readiness-check-status-${check.status}`}>
                            {readinessStatusLabel(check.status, profile.claimType, check.type)}
                          </span>
                        </div>
                        {check.targetComparison && (
                          <div className="route-readiness-check-status-row">
                            <span className="route-readiness-check-subject">Target {check.targetComparison.role} · {check.targetComparison.buildName}</span>
                            <span className={`route-readiness-check-status route-readiness-check-status-${check.targetComparison.status}`}>
                              {readinessStatusLabel(check.targetComparison.status, profile.claimType, check.type)}
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="route-readiness-check-copy">
                        <strong>{check.label}</strong>
                        {showObservedText && <span>{check.observedText}</span>}
                        {check.type === "pob_weapon_elemental_dps_at_least" && check.observedText && (
                          <div className="route-readiness-calculation" role="group" aria-label={`Saved PoB calculation for ${check.label}`}>
                            <strong>Saved PoB property calculation</strong>
                            <span>{check.observedText}</span>
                          </div>
                        )}
                        {check.targetComparison?.observedText && (
                          check.type === "pob_weapon_elemental_dps_at_least" ? (
                            <div className="route-readiness-calculation" role="group" aria-label={`Saved target PoB calculation for ${check.label}`}>
                              <strong>Target {check.targetComparison.role} PoB property calculation</strong>
                              <span>{check.targetComparison.observedText}</span>
                            </div>
                          ) : (
                            <span className="route-readiness-target-comparison-text">{check.targetComparison.observedText}</span>
                          )
                        )}
                        {check.rationale && <small>{check.rationale}</small>}
                        {check.mechanicsStatement && (
                          <div className="route-readiness-mechanics" role="group" aria-label={`Build explanation for ${check.label}`}>
                            <strong>Why this matters to this build</strong>
                            <span className="route-readiness-mechanics-title">{check.mechanicsStatement.title}</span>
                            <p>{check.mechanicsStatement.explanation}</p>
                          </div>
                        )}
                        {canOpenLinkedRoute && (
                          <div className="route-readiness-gap-routes">
                            <strong>
                              {check.type === "main_skill_support_quality_at_least" && check.status === "below"
                                ? "Route for ACTIVE build"
                                : "Related SSF route"}
                            </strong>
                            {linkedSteps.length > 0 ? linkedSteps.map((step) => (
                              <span className="route-readiness-linked-step" key={step.id}>
                                <span className="route-readiness-linked-step-title">{step.title}</span>
                                <button className="button button-outline route-readiness-route-link" type="button" aria-label={`View route details: ${step.title}`} onClick={() => onOpenRouteStep(step.id)}>
                                  View route details
                                </button>
                              </span>
                            )) : (
                              <small>{check.routeReferences?.length
                                ? "The linked route is not available for the current build goals or route stage."
                                : "No source-backed route step is linked to this gap in the loaded pack yet."}</small>
                            )}
                          </div>
                        )}
                        {check.mechanicsStatement && (
                          <div className="route-readiness-mechanics-sources" role="group" aria-label={`Sources for ${check.mechanicsStatement.title}`}>
                            {check.mechanicsStatement.sourceIds.flatMap((id) => {
                              const source = sourcesById.get(id);
                              return source ? [source] : [];
                            }).map((source) => (
                              <button className="text-link route-readiness-evidence-link" type="button" key={source.id} onClick={() => onOpenSource(source.url)}>
                                {source.title}{source.checkedOn ? ` · checked ${source.checkedOn}` : ""} <ExternalLink size={12} />
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
              {profile.searchSnippets && profile.searchSnippets.length > 0 && (
                <div className="route-readiness-search-snippets" role="group" aria-label={`Guide search snippets for ${profile.title}`}>
                  <h4>Guide search snippets</h4>
                  {profile.searchSnippets.map((snippet) => {
                    const feedbackKey = `${profile.id}:${snippet.id}`;
                    const snippetSources = snippet.sourceIds.flatMap((id) => {
                      const source = sourcesById.get(id);
                      return source ? [source] : [];
                    });
                    const feedback = copyFeedback?.id === feedbackKey ? copyFeedback.message : undefined;
                    return (
                      <article className="route-readiness-search-snippet" key={snippet.id}>
                        <div className="route-readiness-search-snippet-heading">
                          <div>
                            <strong>{snippet.label}</strong>
                            <span>{SEARCH_SURFACE_LABELS[snippet.surface]}</span>
                          </div>
                          <button className="text-link route-readiness-search-copy" type="button" aria-label={`Copy ${snippet.label}`} onClick={() => void copySearchSnippet(snippet, feedbackKey)}>
                            <Copy size={13} /> {feedback === "Copied to clipboard" ? "Copied" : "Copy"}
                          </button>
                        </div>
                        {snippet.instructions && <p>{snippet.instructions}</p>}
                        <textarea className="route-readiness-search-content" aria-label={snippet.label} rows={3} readOnly spellCheck={false} value={snippet.content} />
                        {feedback && <span className={`route-readiness-search-feedback${copyFeedback?.failed ? " is-error" : ""}`} role="status">{feedback}</span>}
                        {snippetSources.length > 0 && (
                          <div className="route-readiness-search-sources" aria-label={`Sources for ${snippet.label}`}>
                            {snippetSources.map((source) => (
                              <button className="text-link route-readiness-evidence-link" type="button" key={source.id} onClick={() => onOpenSource(source.url)}>
                                {source.title}{source.checkedOn ? ` · checked ${source.checkedOn}` : ""} <ExternalLink size={12} />
                              </button>
                            ))}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
              {citedSources.length > 0 && (
                <div className="route-readiness-sources" aria-label={`Sources for ${profile.title}`}>
                  {citedSources.map((source) => (
                    <button className="text-link route-readiness-source route-readiness-evidence-link" type="button" key={source.id} onClick={() => onOpenSource(source.url)}>
                      {source.title}{source.checkedOn ? ` · checked ${source.checkedOn}` : ""} <ExternalLink size={12} />
                    </button>
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
