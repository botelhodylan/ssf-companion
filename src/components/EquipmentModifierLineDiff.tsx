import type { EquipmentSlotComparison } from "../core/progression-route";
import type { Poe1ModifierLineResolution, Poe1ModifierReferenceSource } from "../core/poe1-modifier-reference";

interface EquipmentModifierLineDiffProps {
  comparison?: EquipmentSlotComparison["modifierLineComparison"];
  modifierReference?: EquipmentSlotComparison["modifierReferenceResolution"];
  onOpenSource?: (url: string) => void;
}

const RESOLUTION_LABELS: Record<Poe1ModifierLineResolution["status"], string> = {
  matched: "Exact text match",
  ambiguous: "Multiple exact candidates",
  unmatched: "No exact reference match",
  needs_context: "More context needed",
  needs_review: "Candidate needs source review",
  patch_mismatch: "Patch mismatch",
};

const CANDIDATE_REVIEW_LABELS = {
  proposed: "Candidate not reviewed",
  reviewed: "Candidate reviewed",
} as const;

const SOURCE_REUSE_LABELS: Record<Poe1ModifierReferenceSource["reuseStatus"], string> = {
  approved_local_use: "Local use allowed",
  approved_redistribution: "Redistribution allowed",
  review_only: "Review only",
  unknown: "Reuse status unknown",
};

function ModifierReferenceLines({
  title,
  resolutions,
  itemTextComplete,
  sources,
  onOpenSource,
}: {
  title: string;
  resolutions: readonly Poe1ModifierLineResolution[];
  itemTextComplete: boolean;
  sources: readonly Poe1ModifierReferenceSource[];
  onOpenSource?: (url: string) => void;
}) {
  const sourceById = new Map(sources.map((source) => [source.id, source]));
  return (
    <div className="modifier-reference-side">
      <b>{title}</b>
      {!resolutions.length ? <p className="equipment-modifier-diff-note">No modifier lines were available to resolve.</p> : (
        <ul>
          {resolutions.map((resolution, index) => (
            <li key={`${resolution.line}-${index}`}>
              <span>{resolution.line}</span>
              <small>{RESOLUTION_LABELS[resolution.status]}{resolution.missingContext?.length ? ` · missing ${resolution.missingContext.join(", ")}` : ""}</small>
              {resolution.candidates.length > 0 && (
                <ul>
                  {resolution.candidates.map((candidate) => (
                    <li key={candidate.modifierId}>
                      <details className="modifier-reference-candidate">
                        <summary>
                          <span>{candidate.name}</span>
                          <small>{CANDIDATE_REVIEW_LABELS[candidate.reviewStatus]}</small>
                        </summary>
                        <div className="modifier-reference-candidate-details">
                          <small>
                            Reference ID: {candidate.modifierId}
                            {candidate.generationType ? ` · ${candidate.generationType}` : ""}
                            {candidate.values.length ? ` · values ${candidate.values.join(", ")}` : ""}
                          </small>
                          {candidate.sourceIds.length > 0 && (
                            <ul className="modifier-reference-sources" aria-label="Candidate sources and reuse status">
                              {candidate.sourceIds.map((sourceId) => {
                                const source = sourceById.get(sourceId);
                                if (!source) return <li key={sourceId}><span>{sourceId}</span><small>Source record unavailable</small></li>;
                                return (
                                  <li key={sourceId}>
                                    {onOpenSource ? (
                                      <button className="text-link modifier-reference-source-link" type="button" onClick={() => onOpenSource(source.url)}>{source.title}</button>
                                    ) : <span>{source.title}</span>}
                                    <small>Reuse: {SOURCE_REUSE_LABELS[source.reuseStatus]}</small>
                                  </li>
                                );
                              })}
                            </ul>
                          )}
                        </div>
                      </details>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
      {!itemTextComplete && <p className="equipment-modifier-diff-note">The saved item text is incomplete; this only resolves lines that were imported.</p>}
    </div>
  );
}

export function EquipmentModifierLineDiff({ comparison, modifierReference, onOpenSource }: EquipmentModifierLineDiffProps) {
  if ((!comparison || comparison.status === "unavailable") && !modifierReference) return null;
  const hasDifferences = (comparison?.sameWordingValueChanges.length ?? 0) > 0
    || (comparison?.targetOnly.length ?? 0) > 0
    || (comparison?.activeOnly.length ?? 0) > 0;

  return (
    <section className="equipment-modifier-diff" aria-label="Imported item detail line comparison">
      {comparison && comparison.status !== "unavailable" && <strong>Imported modifier-like line differences</strong>}
      {comparison?.status === "partial" ? (
        <p className="equipment-modifier-diff-note">
          A full line comparison is unavailable because one or both imported item records are missing or incomplete.
          Review the item text below; missing lines are not inferred.
        </p>
      ) : comparison && comparison.status === "compared" ? (
        <>
          {!hasDifferences ? (
            <p className="equipment-modifier-diff-note">
              The imported modifier-like lines match after ignoring capitalization and repeated whitespace.
            </p>
          ) : (
            <>
              {comparison.sameWordingValueChanges.length > 0 && (
                <div className="equipment-modifier-diff-value-changes">
                  <b>Same wording, different values</b>
                  <ul>
                    {comparison.sameWordingValueChanges.map((change, index) => (
                      <li key={`${change.activeLine}-${change.targetLine}-${index}`}>
                        <dl>
                          <div>
                            <dt>ACTIVE PoB</dt>
                            <dd>{change.activeLine}</dd>
                          </div>
                          <div>
                            <dt>Target PoB</dt>
                            <dd>{change.targetLine}</dd>
                          </div>
                        </dl>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {(comparison.targetOnly.length > 0 || comparison.activeOnly.length > 0) && (
                <div className="equipment-modifier-diff-grid">
                  <div>
                    <b>Shown only in target PoB</b>
                    {comparison.targetOnly.length ? (
                      <ul>{comparison.targetOnly.map((line, index) => <li key={`${line}-${index}`}>{line}</li>)}</ul>
                    ) : <p>None</p>}
                  </div>
                  <div>
                    <b>Shown only in ACTIVE PoB</b>
                    {comparison.activeOnly.length ? (
                      <ul>{comparison.activeOnly.map((line, index) => <li key={`${line}-${index}`}>{line}</li>)}</ul>
                    ) : <p>None</p>}
                  </div>
                </div>
              )}
            </>
          )}
          <p className="equipment-modifier-diff-note">
            Matching is limited to one unmatched line per side with the same wording, sign, units, and number count.
            Ambiguous lines remain separate below. These are raw text comparisons, not affix IDs or tiers; local reference results appear separately.
          </p>
        </>
      ) : null}
      {modifierReference && (
        <div className="modifier-reference-resolution">
          <strong>Modifier reference results · PoE {modifierReference.patchVersion}</strong>
          <p className="equipment-modifier-diff-note">
            {modifierReference.datasetId} · candidates match exact wording and available item context; they do not rate build value.
          </p>
          <div className="modifier-reference-grid">
            <ModifierReferenceLines title="ACTIVE PoB" resolutions={modifierReference.active} itemTextComplete={modifierReference.activeItemTextComplete} sources={modifierReference.sources} onOpenSource={onOpenSource} />
            <ModifierReferenceLines title="Target PoB" resolutions={modifierReference.target} itemTextComplete={modifierReference.targetItemTextComplete} sources={modifierReference.sources} onOpenSource={onOpenSource} />
          </div>
        </div>
      )}
    </section>
  );
}
