import type { EquipmentSlotComparison } from "../core/progression-route";

interface EquipmentModifierLineDiffProps {
  comparison?: EquipmentSlotComparison["modifierLineComparison"];
}

export function EquipmentModifierLineDiff({ comparison }: EquipmentModifierLineDiffProps) {
  if (!comparison || comparison.status === "unavailable") return null;
  const hasDifferences = comparison.sameWordingValueChanges.length > 0
    || comparison.targetOnly.length > 0
    || comparison.activeOnly.length > 0;

  return (
    <section className="equipment-modifier-diff" aria-label="Imported item detail line comparison">
      <strong>Imported modifier-like line differences</strong>
      {comparison.status === "partial" ? (
        <p className="equipment-modifier-diff-note">
          A full line comparison is unavailable because one or both imported item records are missing or incomplete.
          Review the item text below; missing lines are not inferred.
        </p>
      ) : (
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
            Ambiguous lines remain separate below. These are saved PoB text observations, not affix IDs or tiers; they
            are not evaluated for this build and do not prove an upgrade.
          </p>
        </>
      )}
    </section>
  );
}
