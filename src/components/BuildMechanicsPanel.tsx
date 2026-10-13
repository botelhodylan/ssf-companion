import { ExternalLink } from "lucide-react";
import type { Poe1BuildMechanicsProfile, Poe1RoutePackSource } from "../core/poe1-route-pack";

interface BuildMechanicsPanelProps {
  readonly profiles: readonly Poe1BuildMechanicsProfile[];
  readonly packVersion: string;
  readonly sources: readonly Poe1RoutePackSource[];
  readonly onOpenSource: (url: string) => void;
}

const SECTIONS = [
  { id: "offense", title: "Damage model" },
  { id: "defense", title: "Defense model" },
  { id: "execution", title: "How to play it" },
] as const;

export function BuildMechanicsPanel({ profiles, packVersion, sources, onOpenSource }: BuildMechanicsPanelProps) {
  if (!profiles.length) return null;
  const sourcesById = new Map(sources.map((source) => [source.id, source]));

  return (
    <section className="route-mechanics-panel" aria-labelledby="route-mechanics-heading">
      <details className="route-mechanics-details">
        <summary className="route-mechanics-summary">
          <span className="route-mechanics-summary-copy">
            <span className="section-kicker">SOURCE-BACKED BUILD MODEL</span>
            <span className="route-mechanics-title" id="route-mechanics-heading">How this build works</span>
          </span>
          <span className="route-mechanics-scope">Guide model · PoE {packVersion}</span>
        </summary>
        <div className="route-mechanics-content">
          <p className="route-mechanics-boundary">These are the selected guide author’s explanations of the matched build. They are not inferred from the saved ACTIVE character.</p>
          {profiles.map((profile) => (
            <article className="route-mechanics-profile" key={profile.id}>
              <div className="route-mechanics-profile-heading">
                <div>
                  <h3>{profile.title}</h3>
                  <p>{profile.summary}</p>
                </div>
              </div>
              <div className="route-mechanics-sections">
                {SECTIONS.map((section) => {
                  const statements = profile[section.id];
                  if (statements.length === 0) return null;
                  return (
                    <section className="route-mechanics-group" key={section.id} aria-labelledby={`route-mechanics-${profile.id}-${section.id}`}>
                      <h4 id={`route-mechanics-${profile.id}-${section.id}`}>{section.title}</h4>
                      <ul>
                        {statements.map((statement) => (
                          <li className="route-mechanics-statement" key={statement.id}>
                            <div className="route-mechanics-statement-copy">
                              <strong>{statement.title}</strong>
                              <p>{statement.explanation}</p>
                              <div className="route-mechanics-sources" aria-label={`Sources for ${statement.title}`}>
                                {statement.sourceIds.map((sourceId) => {
                                  const source = sourcesById.get(sourceId);
                                  if (!source) return null;
                                  return (
                                    <button
                                      className="text-link route-mechanics-source"
                                      key={source.id}
                                      type="button"
                                      aria-label={`Open source: ${source.title}`}
                                      onClick={() => onOpenSource(source.url)}
                                    >
                                      <ExternalLink size={12} aria-hidden="true" />
                                      {source.title}{source.checkedOn ? ` · checked ${source.checkedOn}` : ""}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </section>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      </details>
    </section>
  );
}
