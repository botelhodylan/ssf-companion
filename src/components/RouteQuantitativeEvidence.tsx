import { ExternalLink } from "lucide-react";
import type { Poe1CraftEstimate, Poe1FarmYieldSample } from "../core/poe1-route-pack";
import { wilsonScoreInterval } from "../core/statistical-estimates";

export interface QuantitativeEvidenceSource {
  readonly id: string;
  readonly title: string;
  readonly url: string;
}

interface RouteQuantitativeEvidenceProps {
  readonly farmYieldSamples?: readonly Poe1FarmYieldSample[];
  readonly craftEstimate?: Poe1CraftEstimate;
  readonly packContentVersion?: string;
  readonly sources: readonly QuantitativeEvidenceSource[];
  readonly onOpenSource: (url: string) => void;
}

function numberText(value: number): string {
  return value.toLocaleString("en-US", { maximumFractionDigits: 4 });
}

function percentText(value: number): string {
  const percent = value * 100;
  if (value > 0 && percent < 0.01) return "<0.01%";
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
      <p className="route-quantitative-note">This is a sample, not a predicted drop rate or a guarantee.</p>
      {sourceLinks(sample.sourceIds, sources, onOpenSource)}
    </article>
  );
}

function CraftEstimateCard({
  estimate,
  packContentVersion,
  sources,
  onOpenSource,
}: {
  readonly estimate: Poe1CraftEstimate;
  readonly packContentVersion?: string;
  readonly sources: readonly QuantitativeEvidenceSource[];
  readonly onOpenSource: (url: string) => void;
}) {
  const simulationInterval = estimate.method === "simulation"
    ? wilsonScoreInterval(estimate.successes, estimate.trials)
    : undefined;

  return (
    <article className="route-quantitative-card" aria-label="Craft probability estimate">
      <span className="route-quantitative-kind">{estimate.method === "calculated" ? "Calculated model" : "Simulation result"}</span>
      <h4>{estimate.targetOutcome}</h4>
      <p><b>Attempt:</b> {estimate.attemptDefinition}</p>
      {estimate.method === "calculated" ? (
        <p><b>Model estimate:</b> {percentText(estimate.probability)} chance per attempt</p>
      ) : (
        <>
          <p><b>Simulation result:</b> {numberText(estimate.successes)} successes in {numberText(estimate.trials)} attempts ({percentText(estimate.successes / estimate.trials)} observed)</p>
          <p><b>Approx. 95% Wilson interval:</b> {percentText(simulationInterval!.lower)}–{percentText(simulationInterval!.upper)}</p>
        </>
      )}
      <p><b>Engine:</b> {estimate.engine}{estimate.engineVersion ? ` · ${estimate.engineVersion}` : " · version not supplied"}</p>
      {packContentVersion && <p><b>Pack patch:</b> PoE {packContentVersion}</p>}
      <div>
        <b>Assumptions</b>
        <ul>{estimate.assumptions.map((assumption, index) => <li key={`${assumption}-${index}`}>{assumption}</li>)}</ul>
      </div>
      <p className="route-quantitative-note">This is a model or simulation result for the stated attempt and assumptions, not a guaranteed in-game outcome.</p>
      {sourceLinks(estimate.sourceIds, sources, onOpenSource)}
    </article>
  );
}

export function RouteQuantitativeEvidence({
  farmYieldSamples = [],
  craftEstimate,
  packContentVersion,
  sources,
  onOpenSource,
}: RouteQuantitativeEvidenceProps) {
  if (!farmYieldSamples.length && !craftEstimate) return null;

  return (
    <section className="route-quantitative-evidence" aria-label="Quantitative route evidence">
      <h3>Quantitative evidence</h3>
      {craftEstimate && (
        <CraftEstimateCard
          estimate={craftEstimate}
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
