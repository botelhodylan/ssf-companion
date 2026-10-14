import type { BuildManifest } from "../core/types";
import { describePobCalculationUnavailable, formatPobMetric, POB_METRIC_DEFINITIONS } from "../core/pob-calculation";

interface PobCalculationPanelProps {
  readonly build: BuildManifest;
  readonly activeBuild?: BuildManifest;
}

function snapshotVersion(snapshot: NonNullable<BuildManifest["calculationSnapshot"]>): string {
  return `PoB ${snapshot.engineVersion}${snapshot.treeDataVersion ? ` · tree ${snapshot.treeDataVersion.replaceAll("_", ".")}` : ""}`;
}

function snapshotDate(snapshot: NonNullable<BuildManifest["calculationSnapshot"]>): string {
  const timestamp = Date.parse(snapshot.calculatedAt);
  if (!Number.isFinite(timestamp)) return "Calculation date unavailable";
  return `Calculated ${new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(timestamp)}`;
}

function columnContext(build: BuildManifest, snapshot?: BuildManifest["calculationSnapshot"]): readonly string[] {
  const skillSet = build.skills?.activeSkillSetName;
  const mainSkill = build.skills?.mainSkillName;
  return [
    skillSet ? `Skill set · ${skillSet}` : undefined,
    mainSkill ? `Main skill · ${mainSkill}` : "Main skill not identified in this import",
    snapshot ? `${snapshotVersion(snapshot)} · ${snapshotDate(snapshot)}` : undefined,
    !snapshot && build.calculationUnavailableReason
      ? describePobCalculationUnavailable(build.calculationUnavailableReason)
      : !snapshot ? "No calculation snapshot saved" : undefined,
  ].filter((value): value is string => Boolean(value));
}

function missingSnapshotMessage(build: BuildManifest, label: string): string {
  return build.calculationUnavailableReason
    ? describePobCalculationUnavailable(build.calculationUnavailableReason)
    : `${label} has no saved Path of Building calculation snapshot.`;
}

function renderMetric(snapshot: BuildManifest["calculationSnapshot"], key: keyof NonNullable<BuildManifest["calculationSnapshot"]>["metrics"]): string {
  if (!snapshot) return "—";
  const value = snapshot.metrics[key];
  if (value === undefined) return "Not reported";
  const definition = POB_METRIC_DEFINITIONS.find((candidate) => candidate.key === key);
  return definition ? formatPobMetric(value, definition) : "Not reported";
}

function formatMetricChange(activeValue: number, targetValue: number, unit?: "dps" | "percent" | "per_second"): string {
  const difference = targetValue - activeValue;
  const formatted = new Intl.NumberFormat("en", {
    maximumFractionDigits: unit === "dps" || unit === "per_second" ? 1 : unit === "percent" ? 2 : 0,
    signDisplay: "exceptZero",
  }).format(difference);
  if (unit === "percent") return `${formatted} pp`;
  if (unit === "dps") return `${formatted} DPS`;
  return unit === "per_second" ? `${formatted}/s` : formatted;
}

function formatDamageValue(value: number): string {
  return new Intl.NumberFormat("en", { maximumFractionDigits: 1 }).format(value);
}

function formatDamageCount(value: number): string {
  return new Intl.NumberFormat("en", { maximumFractionDigits: 2 }).format(value);
}

function DamageBreakdownColumn({
  heading,
  build,
}: {
  readonly heading: string;
  readonly build: BuildManifest;
}) {
  const breakdown = build.calculationSnapshot?.schemaVersion === 2
    ? build.calculationSnapshot.damageBreakdown
    : undefined;

  return (
    <section className="pob-damage-column" aria-label={heading}>
      <h3>{heading}</h3>
      {!build.calculationSnapshot ? (
        <p className="pob-calculation-empty">{missingSnapshotMessage(build, heading)}</p>
      ) : !breakdown ? (
        <p className="pob-calculation-empty">This saved snapshot predates PoB damage-entry detail.</p>
      ) : breakdown.entries.length === 0 ? (
        <p className="pob-calculation-empty">Path of Building did not report damage entries for this setup.</p>
      ) : (
        <>
          <div className="pob-calculation-table-wrap" role="region" aria-label={`${heading} damage entries`} tabIndex={0}>
            <table className="pob-calculation-table pob-damage-table">
              <caption className="sr-only">PoB damage entries for {heading}</caption>
              <thead>
                <tr>
                  <th scope="col">Damage entry</th>
                  <th scope="col">DPS</th>
                  <th scope="col">PoB count</th>
                </tr>
              </thead>
              <tbody>
                {breakdown.entries.map((entry, index) => {
                  const context = [
                    entry.skillPart ? `Part: ${entry.skillPart}` : undefined,
                    entry.trigger ? `Trigger: ${entry.trigger}` : undefined,
                    entry.source ? `Source: ${entry.source}` : undefined,
                  ].filter((value): value is string => Boolean(value));
                  return (
                    <tr key={`${entry.name}-${entry.skillPart ?? ""}-${entry.trigger ?? ""}-${index}`}>
                      <th scope="row">
                        {entry.name}
                        {context.length > 0 && <span className="pob-damage-entry-context">{context.join(" · ")}</span>}
                      </th>
                      <td>{formatDamageValue(entry.dps)}</td>
                      <td>{formatDamageCount(entry.count)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {breakdown.truncated && <p className="pob-calculation-empty">Showing the first {breakdown.entries.length} entries; Path of Building reported more.</p>}
        </>
      )}
    </section>
  );
}

export function PobCalculationPanel({ build, activeBuild }: PobCalculationPanelProps) {
  const targetSnapshot = build.calculationSnapshot;
  const hasSeparateActive = Boolean(activeBuild && activeBuild.id !== build.id);
  const activeSnapshot = hasSeparateActive ? activeBuild?.calculationSnapshot : undefined;
  const hasAnySnapshot = Boolean(targetSnapshot || activeSnapshot);
  const hasUnavailableState = Boolean(build.calculationUnavailableReason || (hasSeparateActive && activeBuild?.calculationUnavailableReason));
  if (!hasAnySnapshot && !hasUnavailableState) return null;

  const visibleMetrics = POB_METRIC_DEFINITIONS.filter((definition) =>
    targetSnapshot?.metrics[definition.key] !== undefined || activeSnapshot?.metrics[definition.key] !== undefined,
  );
  const differentCalculationVersions = Boolean(
    activeSnapshot && targetSnapshot &&
    (activeSnapshot.engineVersion !== targetSnapshot.engineVersion || activeSnapshot.treeDataVersion !== targetSnapshot.treeDataVersion),
  );

  return (
    <section className="pob-calculation-panel" aria-labelledby="pob-calculation-heading">
      <div className="pob-calculation-heading">
        <h2 id="pob-calculation-heading">Path of Building calculations</h2>
      </div>
      {!hasAnySnapshot ? (
        <div className="pob-calculation-empty" role="status">
          {hasSeparateActive && activeBuild ? (
            <>
              <p><strong>ACTIVE:</strong> {missingSnapshotMessage(activeBuild, "The ACTIVE setup")}</p>
              <p><strong>{build.role}:</strong> {missingSnapshotMessage(build, "This setup")}</p>
            </>
          ) : <p>{missingSnapshotMessage(build, "This setup")}</p>}
        </div>
      ) : visibleMetrics.length ? (
        <>
        {hasSeparateActive && <p className="pob-calculation-scroll-hint" role="note">Scroll horizontally as needed to compare metrics.</p>}
        <div className="pob-calculation-table-wrap" data-comparison={hasSeparateActive ? "true" : undefined} role="region" aria-label="Build calculation metrics" tabIndex={0}>
          <table className="pob-calculation-table">
            <thead>
              <tr>
                <th scope="col">Metric</th>
                {hasSeparateActive && activeBuild && (
                  <th scope="col">
                    <span>ACTIVE PoB</span>
                    {columnContext(activeBuild, activeSnapshot).map((context) => (
                      <span className="pob-calculation-column-context" key={context}>{context}</span>
                    ))}
                  </th>
                )}
                <th scope="col">
                  <span>{hasSeparateActive ? `${build.role} PoB` : "Imported PoB"}</span>
                  {columnContext(build, targetSnapshot).map((context) => (
                    <span className="pob-calculation-column-context" key={context}>{context}</span>
                  ))}
                </th>
              </tr>
            </thead>
            {(["Damage", "Defenses", "Recovery", "Resistances", "Execution"] as const).map((group) => {
              const groupMetrics = visibleMetrics.filter((definition) => definition.group === group);
              if (!groupMetrics.length) return null;
              return (
                <tbody key={group}>
                  <tr className="pob-calculation-group"><th scope="rowgroup" colSpan={hasSeparateActive ? 3 : 2}>{group}</th></tr>
                  {groupMetrics.map((definition) => {
                    const activeValue = activeSnapshot?.metrics[definition.key];
                    const targetValue = targetSnapshot?.metrics[definition.key];
                    return (
                      <tr key={definition.key}>
                        <th scope="row">{definition.label}</th>
                        {hasSeparateActive && <td>{renderMetric(activeSnapshot, definition.key)}</td>}
                        <td>
                          {renderMetric(targetSnapshot, definition.key)}
                          {activeValue !== undefined && targetValue !== undefined && (
                            <span className="pob-calculation-change">Change vs ACTIVE: {formatMetricChange(activeValue, targetValue, definition.unit)}</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              );
            })}
          </table>
        </div>
        </>
      ) : null}
      {hasAnySnapshot && !visibleMetrics.length && (
        <p className="pob-calculation-empty">Path of Building did not report supported summary metrics. Review the damage breakdown below if it is available.</p>
      )}
      {hasAnySnapshot && (
        <details className="pob-damage-breakdown">
          <summary>
            <span>PoB damage breakdown</span>
            <span className="pob-damage-breakdown-hint">Inspect entries for each saved setup</span>
          </summary>
          <p className="pob-calculation-caveat">
            These are Path of Building output rows for the selected skill and configuration. Some rows summarize overlapping damage components, so read each label rather than adding the rows together.
          </p>
          <div className="pob-damage-columns">
            {hasSeparateActive && activeBuild && <DamageBreakdownColumn heading="ACTIVE setup" build={activeBuild} />}
            <DamageBreakdownColumn heading={`${build.role} setup`} build={build} />
          </div>
        </details>
      )}
      {hasAnySnapshot && <p className="pob-calculation-caveat">
        Values reflect each displayed saved PoB setup and its selected skill/configuration. They are not live character readings, upgrade judgments, or an activity-readiness verdict.
      </p>}
      {differentCalculationVersions && (
        <p className="pob-calculation-caveat">The displayed setups use different PoB or passive-tree versions; compare their values with that difference in mind.</p>
      )}
    </section>
  );
}
