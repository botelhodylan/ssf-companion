import type { EquipmentSlotComparison } from "../core/progression-route";
import type { Poe1ModifierLineResolution, Poe1ModifierReferenceSource } from "../core/poe1-modifier-reference";
import type { Poe1ExaltedEstimateUnavailableReason, Poe1ExaltedTargetModifierEstimate } from "../core/poe1-craft-estimate";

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

function baseSpawnPoolLabel(candidate: Poe1ModifierLineResolution["candidates"][number]): string {
  const pool = candidate.baseSpawnPool;
  if (pool.status === "normal_pool") {
    return `Normal base pool: relative weight ${pool.weight} on tag “${pool.tag}”.`;
  }
  if (pool.status === "excluded_from_normal_pool") {
    return `Excluded from the normal base pool by tag “${pool.tag}”.`;
  }
  switch (pool.reason) {
    case "ambiguous_base": return "Normal base pool not evaluated: this base name matches multiple imported base records.";
    case "base_not_in_snapshot": return "Normal base pool not evaluated: this base is not in the imported base data.";
    case "spawn_weights_unavailable": return "Normal base pool not evaluated: this candidate has no spawn-weight data.";
    case "generation_weights_require_item_state": return `Base-tag weight ${pool.weight} on “${pool.tag}” found; generation-weight rules need complete item state.`;
    case "base_tags_do_not_resolve_pool": return "Normal base pool not evaluated: no spawn-weight tag matched the imported base tags.";
    default: return "Normal base pool not evaluated.";
  }
}

const ESTIMATE_REASON_LABELS: Record<Poe1ExaltedEstimateUnavailableReason, string> = {
  patch_not_confirmed: "Confirm the snapshot's PoE patch for both saved builds.",
  target_has_no_exact_missing_modifier: "The target has no exact modifier absent from ACTIVE.",
  different_item_base: "ACTIVE and target use different item bases or classes.",
  active_item_context_missing: "ACTIVE needs an exact base, item class, and item level.",
  active_item_not_rare: "ACTIVE is not a rare item.",
  unsupported_item_state: "This item state is outside the standard Exalted Orb model.",
  item_affix_layout_invalid: "The imported ACTIVE modifiers exceed rare-item affix limits.",
  item_text_incomplete: "Complete modifier text is needed for both saved items.",
  modifier_lines_unresolved: "A modifier line does not resolve to one exact reviewed record.",
  no_open_affix_slot: "ACTIVE has no open prefix or suffix slot.",
  base_data_missing: "The snapshot has no unique record for this base.",
  complete_pool_missing: "A complete normal pool is missing for this base, item level, or open affix type.",
  pool_data_unreviewed: "Pool entries, groups, or source permissions need review.",
  pool_entry_mismatch: "A pool entry does not match the declared base, affix type, or item level.",
  modifier_tag_data_missing: "ACTIVE modifier tags are incomplete for the conditional weights in this pool.",
  empty_eligible_pool: "No modifier in the supplied pool can spawn on this item state.",
};

function ExaltedTargetEstimate({
  estimate,
  sources,
  onOpenSource,
}: {
  estimate: Poe1ExaltedTargetModifierEstimate;
  sources: readonly Poe1ModifierReferenceSource[];
  onOpenSource?: (url: string) => void;
}) {
  if (estimate.status === "not_applicable") return null;
  const sourceById = new Map(sources.map((source) => [source.id, source]));
  const eligibleTargetNames = new Set(estimate.eligibleTargetModifierNames);
  const excludedTargetModifierNames = [...new Set(estimate.targetModifierNames.filter((name) => !eligibleTargetNames.has(name)))];
  return (
    <section className="exalted-target-estimate" aria-label="Single Exalted Orb target modifier estimate">
      <strong>One Exalted Orb</strong>
      {estimate.status === "estimated" ? (
        <>
          <p>
            <b className="exalted-target-estimate-value">
              {new Intl.NumberFormat(undefined, { style: "percent", maximumFractionDigits: 1 }).format(estimate.probability ?? 0)}
            </b>{" "}
            chance to add one exact target-only modifier to this imported ACTIVE item.
          </p>
          {estimate.eligibleTargetModifierNames.length ? (
            <p className="equipment-modifier-diff-note">
              Eligible target modifiers: {estimate.eligibleTargetModifierNames.join(", ")}.
            </p>
          ) : (
            <p className="equipment-modifier-diff-note">No exact target-only modifier can spawn from the eligible pool for this item state.</p>
          )}
          {excludedTargetModifierNames.length > 0 && (
            <p className="equipment-modifier-diff-note">
              Not in this add's eligible pool: {excludedTargetModifierNames.join(", ")}.
            </p>
          )}
          <small>One add · {estimate.baseType}, item level {estimate.itemLevel} · PoE {estimate.patchVersion}</small>
          <small>Open affix types: {estimate.openAffixTypes?.join(", ") ?? "unknown"}</small>
          <small>
            Relative weight: {new Intl.NumberFormat().format(BigInt(estimate.targetWeight ?? "0"))} of {new Intl.NumberFormat().format(BigInt(estimate.totalEligibleWeight ?? "0"))} across {estimate.eligibleModifierCount} eligible modifiers.
          </small>
        </>
      ) : (
        <p className="equipment-modifier-diff-note">
          Estimate unavailable: {ESTIMATE_REASON_LABELS[estimate.reason ?? "pool_entry_mismatch"]}
        </p>
      )}
      {estimate.sourceIds.length > 0 && (
        <ul className="modifier-reference-sources exalted-estimate-sources" aria-label="Craft estimate sources">
          {estimate.sourceIds.map((sourceId) => {
            const source = sourceById.get(sourceId);
            if (!source) return <li key={sourceId}><span>{sourceId}</span><small>Source record unavailable</small></li>;
            return (
              <li key={sourceId}>
                {onOpenSource ? (
                  <button className="text-link modifier-reference-source-link" type="button" onClick={() => onOpenSource(source.url)}>{source.title}</button>
                ) : <span>{source.title}</span>}
                <small>{source.checkedOn} · {SOURCE_REUSE_LABELS[source.reuseStatus]}</small>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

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
                            {candidate.tierLabel ? ` · source tier ${candidate.tierLabel}` : ""}
                            {candidate.generationType ? ` · ${candidate.generationType}` : ""}
                            {candidate.minimumItemLevel !== undefined ? ` · minimum item level ${candidate.minimumItemLevel}` : ""}
                            {candidate.maximumItemLevel !== undefined ? ` · maximum item level ${candidate.maximumItemLevel}` : ""}
                          </small>
                          {candidate.values.length > 0 && (
                            <small>
                              Values: {candidate.values.map((value, valueIndex) => {
                                const range = candidate.valueRanges?.[valueIndex];
                                return range
                                  ? `${value} (source range ${range.minimum}–${range.maximum})`
                                  : String(value);
                              }).join(", ")}
                            </small>
                          )}
                          {candidate.groups?.length ? <small>Modifier groups: {candidate.groups.join(", ")}</small> : null}
                          <small>{baseSpawnPoolLabel(candidate)}</small>
                          {candidate.baseSpawnPool.sourceIds?.length ? (
                            <ul className="modifier-reference-sources" aria-label="Base-tag sources and reuse status">
                              {candidate.baseSpawnPool.sourceIds.map((sourceId) => {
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
                          ) : null}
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
            {modifierReference.datasetId} · source-backed affix pools can support a one-orb estimate for an exact ACTIVE item state when the declared data is complete.
          </p>
          {modifierReference.exaltedTargetModifierEstimate && (
            <ExaltedTargetEstimate
              estimate={modifierReference.exaltedTargetModifierEstimate}
              sources={modifierReference.sources}
              onOpenSource={onOpenSource}
            />
          )}
          <div className="modifier-reference-grid">
            <ModifierReferenceLines title="ACTIVE PoB" resolutions={modifierReference.active} itemTextComplete={modifierReference.activeItemTextComplete} sources={modifierReference.sources} onOpenSource={onOpenSource} />
            <ModifierReferenceLines title="Target PoB" resolutions={modifierReference.target} itemTextComplete={modifierReference.targetItemTextComplete} sources={modifierReference.sources} onOpenSource={onOpenSource} />
          </div>
        </div>
      )}
    </section>
  );
}
