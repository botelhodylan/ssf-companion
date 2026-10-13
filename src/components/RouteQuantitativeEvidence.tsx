import { useState } from "react";
import { ExternalLink } from "lucide-react";
import type { Poe1CraftEstimate, Poe1FarmYieldSample, Poe1RouteEstimate } from "../core/poe1-route-pack";
import { averageAttemptsPerSuccess, probabilityAtLeastOne, wilsonScoreInterval } from "../core/statistical-estimates";

export interface QuantitativeEvidenceSource {
  readonly id: string;
  readonly title: string;
  readonly url: string;
}

interface RouteQuantitativeEvidenceProps {
  readonly farmYieldSamples?: readonly Poe1FarmYieldSample[];
  readonly craftEstimate?: Poe1CraftEstimate;
  readonly routeEstimate?: Poe1RouteEstimate;
  readonly targetQuantity?: number;
  /** Exact attempt count derived only from a complete saved stash snapshot. */
  readonly ownedAttemptBudget?: number;
  readonly packContentVersion?: string;
  readonly sources: readonly QuantitativeEvidenceSource[];
  readonly onOpenSource: (url: string) => void;
}

function numberText(value: number): string {
  return value.toLocaleString("en-US", { maximumFractionDigits: 4 });
}

function percentText(value: number): string {
  const percent = value * 100;
  if (value > 0 && percent < 0.01) {
    const inverse = 1 / value;
    const oneIn = Number.isFinite(inverse)
      ? new Intl.NumberFormat("en-US", { maximumSignificantDigits: 3 }).format(inverse)
      : "a very large number";
    return `<0.01% (about 1 in ${oneIn})`;
  }
  return `${percent.toLocaleString("en-US", { maximumFractionDigits: 2 })}%`;
}

function sourceLinks(
  sourceIds: readonly string[],
  sources: readonly QuantitativeEvidenceSource[],
  onOpenSource: (url: string) => void,
) {
  const selected = sources.filter((source) => sourceIds.includes(source.id));
  return selected.length ? (
    <div className="route-quantitative-sources">
      <b>Evidence sources</b>
      <div>{selected.map((source) => (
        <button className="text-link route-evidence-link" type="button" key={source.id} onClick={() => onOpenSource(source.url)}>
          {source.title} <ExternalLink size={12} />
        </button>
      ))}</div>
    </div>
  ) : <p className="route-quantitative-note">Source links are listed in the route evidence below.</p>;
}

function FarmYieldSampleCard({
  sample,
  sources,
  onOpenSource,
}: {
  readonly sample: Poe1FarmYieldSample;
  readonly sources: readonly QuantitativeEvidenceSource[];
  readonly onOpenSource: (url: string) => void;
}) {
  const modeLabel = sample.mode === "ssf" ? "SSF" : sample.mode === "trade" ? "Trade" : "Mode unknown";
  const measureLabel = sample.aggregation === "total"
    ? `${numberText(sample.value)} ${sample.unit} across ${numberText(sample.sampleSize)} ${sample.sampleUnit}`
    : `Mean ${numberText(sample.value)} ${sample.unit} per ${sample.sampleUnit} across ${numberText(sample.sampleSize)} ${sample.sampleUnit}`;

  return (
    <article className="route-quantitative-card" aria-label={`Observed farm sample: ${sample.outcome}`}>
      <span className="route-quantitative-kind">Observed farm sample</span>
      <h4>{sample.outcome}</h4>
      <p><b>Sample result:</b> {measureLabel}</p>
      <p><b>Context:</b> {sample.league} · {modeLabel} · PoE {sample.patchVersion}</p>
      <p><b>Strategy:</b> {sample.strategy}</p>
      <p><b>Collection method:</b> {sample.collectionMethod}</p>
      <p><b>Conditions:</b> {sample.conditions.length ? sample.conditions.join("; ") : "Not reported."}</p>
      <p><b>Observed:</b> {sample.observedOn ?? "Date not supplied."}</p>
      <p className="route-quantitative-note">Observed under the strategy and conditions listed above.</p>
      {sourceLinks(sample.sourceIds, sources, onOpenSource)}
    </article>
  );
}

function CraftEstimateCard({
  estimate,
  ownedAttemptBudget,
  packContentVersion,
  sources,
  onOpenSource,
}: {
  readonly estimate: Poe1CraftEstimate;
  readonly ownedAttemptBudget?: number;
  readonly packContentVersion?: string;
  readonly sources: readonly QuantitativeEvidenceSource[];
  readonly onOpenSource: (url: string) => void;
}) {
  const [attemptBudgetInput, setAttemptBudgetInput] = useState<string>();
  const attemptBudgetText = attemptBudgetInput ?? String(ownedAttemptBudget ?? 1);
  const attemptBudget = Number(attemptBudgetText);
  const validAttemptBudget = Number.isSafeInteger(attemptBudget) && attemptBudget >= 0;
  const successProbability = estimate.method === "calculated"
    ? estimate.probability
    : estimate.successes / estimate.trials;
  const simulationInterval = estimate.method === "simulation"
    ? wilsonScoreInterval(estimate.successes, estimate.trials)
    : undefined;
  const chanceWithinBudget = validAttemptBudget ? probabilityAtLeastOne(successProbability, attemptBudget) : undefined;
  const chanceIntervalWithinBudget = validAttemptBudget && simulationInterval && attemptBudget > 0
    ? {
      lower: probabilityAtLeastOne(simulationInterval.lower, attemptBudget),
      upper: probabilityAtLeastOne(simulationInterval.upper, attemptBudget),
    }
    : undefined;
  const averageAttempts = averageAttemptsPerSuccess(successProbability);

  return (
    <article className="route-quantitative-card" aria-label="Craft probability estimate">
      <span className="route-quantitative-kind">{estimate.method === "calculated" ? "Calculated model" : "Simulation result"}</span>
      <h4>{estimate.targetOutcome}</h4>
      <p><b>Attempt:</b> {estimate.attemptDefinition}</p>
      {estimate.method === "calculated" ? (
        <p><b>Chance per attempt:</b> {percentText(successProbability)}</p>
      ) : (
        <p><b>Observed:</b> {numberText(estimate.successes)} successes in {numberText(estimate.trials)} attempts · {percentText(successProbability)} per attempt</p>
      )}
      <div className="route-attempt-calculator">
        <label htmlFor="route-craft-attempt-budget">Attempts in your scenario</label>
        <input
          id="route-craft-attempt-budget"
          aria-describedby="route-craft-attempt-help"
          aria-invalid={!validAttemptBudget}
          type="number"
          min={0}
          step={1}
          value={attemptBudgetText}
          onChange={(event) => setAttemptBudgetInput(event.currentTarget.value)}
        />
        <p id="route-craft-attempt-help" className="route-quantitative-note">
          {ownedAttemptBudget !== undefined
            ? `Prefilled from your complete stash snapshot: ${ownedAttemptBudget} ${ownedAttemptBudget === 1 ? "attempt" : "attempts"}. You can change it.`
            : "Enter how many equivalent attempts you can fund."}
        </p>
      </div>
      {!validAttemptBudget ? (
        <p className="route-attempt-error" role="alert">Enter a non-negative whole number.</p>
      ) : (
        <div className="route-attempt-result" aria-live="polite">
          <p>
            <b>{estimate.method === "calculated" ? "Modeled chance" : "Estimated chance"} in {attemptBudget} {attemptBudget === 1 ? "attempt" : "attempts"}:</b>{" "}
            {percentText(chanceWithinBudget!)}
            {chanceIntervalWithinBudget && ` · approx. 95% range ${percentText(chanceIntervalWithinBudget.lower)}–${percentText(chanceIntervalWithinBudget.upper)}`}
          </p>
          {averageAttempts !== undefined && (
            <p><b>{estimate.method === "calculated" ? "Average attempts per success" : "Estimated average attempts per success"}:</b> {numberText(averageAttempts)}</p>
          )}
        </div>
      )}
      <p><b>Engine:</b> {estimate.engine}{estimate.engineVersion ? ` · ${estimate.engineVersion}` : " · version not supplied"}</p>
      {packContentVersion && <p><b>Pack patch:</b> PoE {packContentVersion}</p>}
      <div>
        <b>Assumptions</b>
        <ul>{estimate.assumptions.map((assumption, index) => <li key={`${assumption}-${index}`}>{assumption}</li>)}</ul>
      </div>
      <p className="route-quantitative-note">The multi-attempt estimate assumes each attempt starts from the same item state.</p>
      {sourceLinks(estimate.sourceIds, sources, onOpenSource)}
    </article>
  );
}

function SourceReportedRouteEstimateCard({
  estimate,
  packContentVersion,
  sources,
  onOpenSource,
}: {
  readonly estimate: Poe1RouteEstimate;
  readonly packContentVersion?: string;
  readonly sources: readonly QuantitativeEvidenceSource[];
  readonly onOpenSource: (url: string) => void;
}) {
  const [attemptBudgetInput, setAttemptBudgetInput] = useState<string>();
  const attemptBudgetText = attemptBudgetInput ?? "1";
  const attemptBudget = Number(attemptBudgetText);
  const validAttemptBudget = Number.isSafeInteger(attemptBudget) && attemptBudget >= 0;
  const chanceWithinBudget = validAttemptBudget ? probabilityAtLeastOne(estimate.probability, attemptBudget) : undefined;
  const averageAttempts = averageAttemptsPerSuccess(estimate.probability);

  return (
    <article className="route-quantitative-card" aria-label="Source-reported route estimate">
      <span className="route-quantitative-kind">Source-reported rate</span>
      <h4>{estimate.targetOutcome}</h4>
      <p><b>Chance per attempt:</b> {percentText(estimate.probability)}</p>
      <p><b>Attempt:</b> {estimate.attemptDefinition}</p>
      <div className="route-attempt-calculator">
        <label htmlFor="route-source-estimate-attempt-budget">Attempts in your scenario</label>
        <input
          id="route-source-estimate-attempt-budget"
          aria-describedby="route-source-estimate-attempt-help"
          aria-invalid={!validAttemptBudget}
          type="number"
          min={0}
          step={1}
          value={attemptBudgetText}
          onChange={(event) => setAttemptBudgetInput(event.currentTarget.value)}
        />
        <p id="route-source-estimate-attempt-help" className="route-quantitative-note">
          Enter how many equivalent encounters you want to estimate.
        </p>
      </div>
      {!validAttemptBudget ? (
        <p className="route-attempt-error" role="alert">Enter a non-negative whole number.</p>
      ) : (
        <div className="route-attempt-result" aria-live="polite">
          <p><b>Estimated chance in {attemptBudget} {attemptBudget === 1 ? "attempt" : "attempts"}:</b> {percentText(chanceWithinBudget!)}</p>
          {averageAttempts !== undefined && (
            <p><b>Estimated average attempts per success:</b> {numberText(averageAttempts)}</p>
          )}
        </div>
      )}
      {packContentVersion && <p><b>Pack patch:</b> PoE {packContentVersion}</p>}
      <div>
        <b>Assumptions</b>
        <ul>{estimate.assumptions.map((assumption, index) => <li key={`${assumption}-${index}`}>{assumption}</li>)}</ul>
      </div>
      {sourceLinks(estimate.sourceIds, sources, onOpenSource)}
    </article>
  );
}

export function RouteQuantitativeEvidence({
  farmYieldSamples = [],
  craftEstimate,
  routeEstimate,
  targetQuantity,
  ownedAttemptBudget,
  packContentVersion,
  sources,
  onOpenSource,
}: RouteQuantitativeEvidenceProps) {
  if (!farmYieldSamples.length && !craftEstimate && !routeEstimate) return null;

  return (
    <section className="route-quantitative-evidence" aria-label="Quantitative route evidence">
      <h3>Quantitative evidence</h3>
      {targetQuantity !== undefined && targetQuantity > 1 && (craftEstimate || routeEstimate) && (
        <p className="route-quantity-note">
          The target build uses {targetQuantity} copies. This estimate covers only its stated outcome and attempt; it does not calculate the chance of obtaining every copy.
        </p>
      )}
      {craftEstimate && (
        <CraftEstimateCard
          estimate={craftEstimate}
          ownedAttemptBudget={ownedAttemptBudget}
          packContentVersion={packContentVersion}
          sources={sources}
          onOpenSource={onOpenSource}
        />
      )}
      {routeEstimate && (
        <SourceReportedRouteEstimateCard
          estimate={routeEstimate}
          packContentVersion={packContentVersion}
          sources={sources}
          onOpenSource={onOpenSource}
        />
      )}
      {farmYieldSamples.map((sample) => (
        <FarmYieldSampleCard key={sample.id} sample={sample} sources={sources} onOpenSource={onOpenSource} />
      ))}
    </section>
  );
}
