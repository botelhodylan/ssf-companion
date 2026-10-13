import type { EquipmentSlotComparison } from "../core/progression-route";

interface EquipmentModifierLineDiffProps {
  comparison?: EquipmentSlotComparison["modifierLineComparison"];
}

export function EquipmentModifierLineDiff({ comparison }: EquipmentModifierLineDiffProps) {
  if (!comparison || comparison.status === "unavailable") return null;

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
          {comparison.targetOnly.length === 0 && comparison.activeOnly.length === 0 ? (
            <p className="equipment-modifier-diff-note">
              The imported modifier-like lines match after ignoring capitalization and repeated whitespace.
            </p>
          ) : (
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
          <p className="equipment-modifier-diff-note">
            Comparison ignores capitalization and repeated whitespace, but preserves value and wording changes.
            These are saved PoB text lines, not affix IDs or tiers; they are not evaluated for this build and do not
            prove an upgrade.
          </p>
        </>
      )}
    </section>
  );
}
