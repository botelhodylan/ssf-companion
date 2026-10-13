import { ExternalLink } from "lucide-react";
import type { Poe1RoutePackSource } from "../core/poe1-route-pack";
import type { ReadinessCheckStatus, ReadinessProfileAssessment } from "../core/readiness-profile";

const STATUS_LABELS: Readonly<Record<ReadinessCheckStatus, string>> = {
  matches: "Matches guide check",
  below: "Below guide check",
  not_assessed: "Not assessed",
  player_check: "Check in game",
};

const ACTIVITY_LABELS: Readonly<Record<ReadinessProfileAssessment["activity"], string>> = {
  yellow_maps: "Yellow maps",
  red_maps: "Red maps",
  t16_farming: "Tier 16 farming",
  pinnacle_boss: "Pinnacle bosses",
  uber_boss: "Uber bosses",
  valdo_maps: "Valdo's maps",
  nightmare_maps: "Nightmare maps",
  farm_strategy: "Farm strategy",
  other: "Activity profile",
};

interface ReadinessProfilePanelProps {
  readonly assessments: readonly ReadinessProfileAssessment[];
  readonly packVersion: string;
  readonly sources: readonly Poe1RoutePackSource[];
  readonly onOpenSource: (url: string) => void;
}

export function ReadinessProfilePanel({ assessments, packVersion, sources, onOpenSource }: ReadinessProfilePanelProps) {
  if (!assessments.length) return null;

  const sourcesById = new Map(sources.map((source) => [source.id, source]));
  return (
    <section className="route-readiness-panel" aria-labelledby="route-readiness-heading">
      <div className="route-readiness-heading">
        <div>
          <span className="section-kicker">BUILD-SPECIFIC ACTIVITY CHECKS</span>
          <h2 id="route-readiness-heading">Guide checkpoints and requirements</h2>
        </div>
        <span className="route-readiness-version">PoE {packVersion}</span>
      </div>
      <p className="route-readiness-intro">
        Compare source-backed guide checks with available facts in the saved ACTIVE build. Missing imports or PoB calculations stay unassessed; in-game-only conditions remain for player review.
      </p>
      <div className="route-readiness-profiles">
        {assessments.map((profile) => {
          const citedSources = profile.sourceIds.flatMap((id) => {
            const source = sourcesById.get(id);
            return source ? [source] : [];
          });
          return (
            <article className="route-readiness-profile" key={profile.id}>
              <div className="route-readiness-profile-heading">
                <div>
                  <span className="route-readiness-claim-kind">
                    {profile.claimType === "creator_checkpoint" ? "Creator-reported checkpoint" : "Guide-stated requirements"}
                    <span aria-hidden="true"> · </span>{ACTIVITY_LABELS[profile.activity]}
                  </span>
                  <h3>{profile.title}</h3>
                </div>
                <span className="route-readiness-comparison">
                  {profile.comparedWith === "active_build_snapshot" ? "Compared with ACTIVE build" : "No ACTIVE build to compare"}
                </span>
              </div>
              <p className="route-readiness-summary">{profile.summary}</p>
              <ul className="route-readiness-checks">
                {profile.checks.map((check) => (
                  <li className={`route-readiness-check route-readiness-check-${check.status}`} key={check.id}>
                    <span className="route-readiness-check-status">{STATUS_LABELS[check.status]}</span>
                    <div className="route-readiness-check-copy">
                      <strong>{check.label}</strong>
                      {check.observedText && <span>{check.observedText}</span>}
                      {check.rationale && <small>{check.rationale}</small>}
                    </div>
                  </li>
                ))}
              </ul>
              {citedSources.length > 0 && (
                <div className="route-readiness-sources" aria-label={`Sources for ${profile.title}`}>
                  {citedSources.map((source) => (
                    <button className="text-link route-readiness-source" type="button" key={source.id} onClick={() => onOpenSource(source.url)}>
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
