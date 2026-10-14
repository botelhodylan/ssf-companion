import { ArrowRight } from "lucide-react";
import type { RouteDiagnosis, RouteDiagnosisStatus } from "../core/route-diagnosis";
import type { RouteDataRequirement } from "../core/progression-route";
import { POE1_READINESS_GUIDANCE_ROLE_LABELS } from "../core/poe1-route-pack";

interface RouteDiagnosisSummaryProps {
  diagnosis: RouteDiagnosis;
  onOpenStep: (stepId: string) => void;
}

const HEADING_BY_STATUS: Record<RouteDiagnosisStatus, string> = {
  actionable: "Current route focus",
  needs_data: "What this route needs",
  uncovered: "Guide coverage needed",
  caught_up: "No open route steps",
  empty: "No route steps yet",
};

export const ROUTE_DIAGNOSIS_STATUS_LABELS: Record<RouteDiagnosisStatus, string> = {
  actionable: "Ready to review",
  needs_data: "Needs more data",
  uncovered: "No cited action",
  caught_up: "Caught up in supplied data",
  empty: "Waiting for route data",
};

const REASON_LABEL: Record<RouteDiagnosisStatus, string> = {
  actionable: "Why this route is focused",
  needs_data: "Why it needs input",
  uncovered: "Why no action is cited",
  caught_up: "Route status",
  empty: "Route status",
};

const GAP_STATUS_LABEL = {
  actionable: "Supported action available",
  needs_data: "Needs input",
  uncovered: "No cited route",
} as const;

const TARGET_SKILL_ROLE_LABEL = {
  main_skill: "Main skill",
  main_support: "Main-skill support",
  other_skill: "Other configured gem",
  unknown: "PoB role unavailable",
} as const;

const RANKED_GAP_KIND_LABEL = {
  target_skill: "Target gem route",
  skill_progression: "Gem progression data",
  passive_tree: "Passive tree review",
} as const;

const ACTIVITY_GAP_STATUS_LABEL = GAP_STATUS_LABEL;

const READINESS_STATUS_LABEL = {
  matches: "Meets guide check",
  below: "Below guide check",
  not_assessed: "Not assessed",
  player_check: "Check in game",
} as const;

const INITIAL_GAP_COUNT = 3;

export const EVIDENCE_COMPLETENESS_LABEL = {
  high: "well supported",
  medium: "partial",
  low: "limited",
} as const;

function MissingRequirements({
  requirements,
  className,
}: {
  requirements: readonly RouteDataRequirement[];
  className: string;
}) {
  if (requirements.length === 0) return null;

  return (
    <div className={className}>
      <strong>Still needed</strong>
      <span>{requirements[0]!.description}</span>
      {requirements.length > 1 && (
        <details className="route-diagnosis-missing-details">
          <summary>Show all {requirements.length} inputs</summary>
          <ul>
            {requirements.map((requirement, index) => (
              <li key={`${requirement.category}:${requirement.key}:${index}`}>{requirement.description}</li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function RankedBuildGapRow({
  gap,
  rank,
  focusedStepId,
  targetItemDifferences,
  onOpenStep,
}: {
  gap: RouteDiagnosis["rankedGaps"][number];
  rank: number;
  focusedStepId?: string;
  targetItemDifferences: RouteDiagnosis["targetItemDifferences"];
  onOpenStep: (stepId: string) => void;
}) {
  const hasSeparateFocus = gap.step.id !== focusedStepId;
  return (
    <li className={`route-diagnosis-gap route-diagnosis-gap-${gap.status}`}>
      <div className="route-diagnosis-gap-copy">
        <div className="route-diagnosis-gap-heading">
          <span className="route-diagnosis-gap-rank">Position {rank}</span>
          <strong>{gap.title}</strong>
          {gap.step.targetQuantity !== undefined && gap.step.targetQuantity > 1 && (
            <span className="route-diagnosis-copy-count">{gap.step.targetQuantity} target copies</span>
          )}
          {gap.kind === "item_goal" ? (
            <span className="route-diagnosis-goal-priority">
              {gap.priority === undefined ? "Your goal priority: unavailable" : `Your goal priority: ${gap.priority}/5`}
            </span>
          ) : (
            <>
              {gap.targetSkillRole && (
                <span className="route-diagnosis-guidance-role">
                  {TARGET_SKILL_ROLE_LABEL[gap.targetSkillRole]}
                </span>
              )}
              <span className="route-diagnosis-gap-kind">{RANKED_GAP_KIND_LABEL[gap.kind]}</span>
            </>
          )}
          <span className={`route-diagnosis-gap-state route-diagnosis-gap-state-${gap.status}`}>
            {GAP_STATUS_LABEL[gap.status]}
          </span>
        </div>
        {gap.kind !== "passive_tree" && (
          <span className="route-diagnosis-gap-step-title">{gap.step.title}</span>
        )}
        <p className="route-diagnosis-gap-reason">{gap.reason}</p>
        {targetItemDifferences.map((difference) => (
          <div className="route-diagnosis-item-difference-inline" key={difference.id}>
            <div className="route-diagnosis-item-difference-heading">
              <strong>Saved PoB item difference</strong>
              <span>{difference.targetLabel} · {difference.slotName}</span>
              <span className="route-diagnosis-gap-state route-diagnosis-gap-state-uncovered">Review only</span>
            </div>
            <p className="route-diagnosis-gap-reason">{difference.summary}</p>
            <p className="route-diagnosis-gap-options">Saved PoB comparison only; not verified live gear or an upgrade judgment.</p>
            {difference.details.length > 0 && (
              <ul className="route-diagnosis-item-difference-details">
                {difference.details.map((detail) => <li key={detail}>{detail}</li>)}
              </ul>
            )}
            {difference.additionalDetailCount > 0 && (
              <p className="route-diagnosis-gap-options">+{difference.additionalDetailCount} more imported modifier-line differences</p>
            )}
            <button
              className="button button-quiet route-diagnosis-item-difference-open"
              type="button"
              aria-label={"Open item comparison for " + difference.slotName}
              onClick={() => onOpenStep(difference.step.id)}
            >
              Open comparison <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        ))}
        {gap.routeOptions.length > 1 && (
          <p className="route-diagnosis-gap-options">
            {gap.routeOptions.length} supported options are grouped for this goal; they are not compared for efficiency.
          </p>
        )}
        {gap.status === "needs_data" && gap.routeOptions.length === 1 && (
          <p className="route-diagnosis-gap-options">One supported option remains available to review while you check the missing input.</p>
        )}
        <MissingRequirements requirements={gap.missingRequirements} className="route-diagnosis-gap-missing" />
      </div>
      {hasSeparateFocus && (
        <button
          className="button button-quiet route-diagnosis-gap-open"
          type="button"
          aria-label={`Open route step for ${gap.title}`}
          onClick={() => onOpenStep(gap.step.id)}
        >
          Open route step <ArrowRight size={14} aria-hidden="true" />
        </button>
      )}
    </li>
  );
}

function RankedActivityGapRow({
  gap,
  rank,
  focusedStepId,
  onOpenStep,
}: {
  gap: RouteDiagnosis["rankedActivityGaps"][number];
  rank: number;
  focusedStepId?: string;
  onOpenStep: (stepId: string) => void;
}) {
  const routeOptions = gap.routeOptions.filter((step) => step.id !== focusedStepId);
  const target = gap.check.targetComparison;

  return (
    <li className={`route-diagnosis-gap route-diagnosis-gap-${gap.status} route-diagnosis-activity-gap`}>
      <div className="route-diagnosis-gap-copy">
        <div className="route-diagnosis-gap-heading">
          <span className="route-diagnosis-gap-rank">Position {rank}</span>
          <strong>{gap.check.label}</strong>
          {gap.check.guidanceRole && (
            <span className="route-diagnosis-guidance-role">
              {POE1_READINESS_GUIDANCE_ROLE_LABELS[gap.check.guidanceRole]}
            </span>
          )}
          <span className={`route-diagnosis-gap-state route-diagnosis-gap-state-${gap.status}`}>
            {ACTIVITY_GAP_STATUS_LABEL[gap.status]}
          </span>
        </div>
        <p className="route-diagnosis-activity-result">
          <strong>Saved ACTIVE result:</strong> Below guide check
          {gap.check.observedText ? <span>{` · ${gap.check.observedText}`}</span> : null}
        </p>
        {target && (
          <p className="route-diagnosis-activity-result">
            <strong>{`${target.role} target “${target.buildName}”: `}</strong>
            {READINESS_STATUS_LABEL[target.status]}
            {target.observedText ? <span>{` · ${target.observedText}`}</span> : null}
          </p>
        )}
        <p className="route-diagnosis-gap-reason">{gap.reason}</p>
        {gap.routeOptions.length > 1 && (
          <p className="route-diagnosis-gap-options">
            {gap.routeOptions.length} exact guide-linked route options are listed; the order does not compare efficiency.
          </p>
        )}
        <MissingRequirements requirements={gap.missingRequirements} className="route-diagnosis-gap-missing" />
      </div>
      {routeOptions.length > 0 && (
        <div className="route-diagnosis-activity-actions">
          {routeOptions.map((step) => (
            <button
              className="button button-quiet route-diagnosis-gap-open"
              type="button"
              key={step.id}
              onClick={() => onOpenStep(step.id)}
            >
              Open: {step.title} <ArrowRight size={14} aria-hidden="true" />
            </button>
          ))}
          {gap.routeOptions.some((step) => step.id === focusedStepId) && (
            <span className="route-diagnosis-gap-options">Main route step is open above.</span>
          )}
        </div>
      )}
    </li>
  );
}

export function RouteDiagnosisSummary({ diagnosis, onOpenStep }: RouteDiagnosisSummaryProps) {
  const focusStep = diagnosis.focusStep;
  const guideEvidence = focusStep?.evidence.find((evidence) => evidence.source === "route_knowledge_pack");
  const modifierEvidence = focusStep?.evidence.find((evidence) => evidence.source === "modifier_reference");
  const patchSeparator = guideEvidence?.version.lastIndexOf("@");
  const modifierPatchSeparator = modifierEvidence?.version.lastIndexOf("@");
  const declaredPatch = guideEvidence && patchSeparator !== undefined && patchSeparator >= 0
    ? guideEvidence.version.slice(patchSeparator + 1)
    : undefined;
  const modifierPatch = modifierEvidence && modifierPatchSeparator !== undefined && modifierPatchSeparator >= 0
    ? modifierEvidence.version.slice(modifierPatchSeparator + 1)
    : undefined;
  const visibleGaps = diagnosis.rankedGaps.slice(0, INITIAL_GAP_COUNT);
  const additionalGaps = diagnosis.rankedGaps.slice(INITIAL_GAP_COUNT);
  const visibleActivityGaps = diagnosis.rankedActivityGaps.slice(0, INITIAL_GAP_COUNT);
  const additionalActivityGaps = diagnosis.rankedActivityGaps.slice(INITIAL_GAP_COUNT);
  const ungroupedTargetItemDifferences = diagnosis.targetItemDifferences.filter((difference) =>
    !difference.goalId || !diagnosis.rankedGaps.some((gap) =>
      gap.kind === "item_goal" && gap.goalId === difference.goalId,
    ),
  );

  return (
    <section
      className={`route-diagnosis-summary route-diagnosis-${diagnosis.status}`}
      aria-labelledby="route-diagnosis-heading"
    >
      <div className="route-diagnosis-copy">
        <h2 id="route-diagnosis-heading">{HEADING_BY_STATUS[diagnosis.status]}</h2>
        {(diagnosis.rankedGaps.length > 0 || diagnosis.rankedActivityGaps.length > 0) && (
          <p className="route-diagnosis-focus-context">
            This is the route action. The gap lists below use separate rankings.
          </p>
        )}
        {diagnosis.focusStep && <strong className="route-diagnosis-step-title">{diagnosis.focusStep.title}</strong>}
        {diagnosis.status === "actionable" && diagnosis.focusStep && (
          <p className="route-diagnosis-action">{diagnosis.focusStep.action}</p>
        )}
        <MissingRequirements requirements={diagnosis.missingRequirements} className="route-diagnosis-requirements" />
        <p className="route-diagnosis-reason"><strong>{REASON_LABEL[diagnosis.status]}:</strong> {diagnosis.reason}</p>
        {focusStep && (
          <p className="route-diagnosis-evidence">
            Evidence completeness: {EVIDENCE_COMPLETENESS_LABEL[focusStep.confidence]}
            {guideEvidence && (
              <span>
                {` · Guide: ${guideEvidence.title ?? "Loaded route pack"}`}
                {declaredPatch ? ` · pack patch ${declaredPatch}` : ` · ${guideEvidence.version}`}
              </span>
            )}
            {modifierEvidence && (
              <span>
                {` · Local modifier snapshot ${modifierEvidence.reference ?? modifierEvidence.version}${modifierPatch ? ` · PoE ${modifierPatch}` : ""}`}
              </span>
            )}
          </p>
        )}
      </div>
      <div className="route-diagnosis-controls">
        <span className={`route-diagnosis-state route-diagnosis-state-${diagnosis.status}`}>
          {ROUTE_DIAGNOSIS_STATUS_LABELS[diagnosis.status]}
        </span>
        {diagnosis.focusStep && (
          <button
            className="button button-primary route-diagnosis-open"
            type="button"
            aria-label={`Open route step: ${diagnosis.focusStep.title}`}
            onClick={() => onOpenStep(diagnosis.focusStep!.id)}
          >
            Open route step <ArrowRight size={14} aria-hidden="true" />
          </button>
        )}
      </div>
      {diagnosis.rankedActivityGaps.length > 0 && (
        <div className="route-diagnosis-ranked" aria-labelledby="route-diagnosis-activity-heading">
          <div className="route-diagnosis-ranked-heading">
            <h3 id="route-diagnosis-activity-heading">Ranked activity gaps</h3>
            <p>Only guide checks confirmed below the saved ACTIVE build appear here. Guide role and cited-route availability shape the order; target-build results do not change it, and it is not a build-impact score.</p>
            <details className="route-diagnosis-order-details">
              <summary>How guide checks are ordered</summary>
              <p>Roles appear in this order: target gate, build requirement, comfort support, then reference. Within each role, ready routes precede routes needing input or lacking a cited action; guide order breaks ties. Unclassified checks follow by route availability, then guide order.</p>
            </details>
          </div>
          <ol className="route-diagnosis-gap-list">
            {visibleActivityGaps.map((gap, index) => (
              <RankedActivityGapRow
                key={gap.id}
                gap={gap}
                rank={index + 1}
                focusedStepId={focusStep?.id}
                onOpenStep={onOpenStep}
              />
            ))}
          </ol>
          {additionalActivityGaps.length > 0 && (
            <details className="route-diagnosis-more-gaps">
              <summary>Show {additionalActivityGaps.length} more activity {additionalActivityGaps.length === 1 ? "gap" : "gaps"}</summary>
              <ol className="route-diagnosis-gap-list" start={INITIAL_GAP_COUNT + 1}>
                {additionalActivityGaps.map((gap, index) => (
                  <RankedActivityGapRow
                    key={gap.id}
                    gap={gap}
                    rank={INITIAL_GAP_COUNT + index + 1}
                    focusedStepId={focusStep?.id}
                    onOpenStep={onOpenStep}
                  />
                ))}
              </ol>
            </details>
          )}
        </div>
      )}
      {diagnosis.rankedGaps.length > 0 && (
        <div className="route-diagnosis-ranked" aria-labelledby="route-diagnosis-ranked-heading">
          <div className="route-diagnosis-ranked-heading">
            <h3 id="route-diagnosis-ranked-heading">Open route gaps</h3>
            <p>Supported actions come first, then data needs and uncovered gaps. Item goals use saved priority; gem ties use PoB role. This order does not score build impact.</p>
          </div>
          <ol className="route-diagnosis-gap-list">
            {visibleGaps.map((gap, index) => (
              <RankedBuildGapRow
                key={gap.id}
                gap={gap}
                rank={index + 1}
                focusedStepId={focusStep?.id}
                targetItemDifferences={gap.kind === "item_goal" && gap.goalId
                  ? diagnosis.targetItemDifferences.filter((difference) => difference.goalId === gap.goalId)
                  : []}
                onOpenStep={onOpenStep}
              />
            ))}
          </ol>
          {additionalGaps.length > 0 && (
            <details className="route-diagnosis-more-gaps">
              <summary>Show {additionalGaps.length} more route {additionalGaps.length === 1 ? "gap" : "gaps"}</summary>
              <ol className="route-diagnosis-gap-list" start={INITIAL_GAP_COUNT + 1}>
                {additionalGaps.map((gap, index) => (
                  <RankedBuildGapRow
                    key={gap.id}
                    gap={gap}
                    rank={INITIAL_GAP_COUNT + index + 1}
                    focusedStepId={focusStep?.id}
                    targetItemDifferences={gap.kind === "item_goal" && gap.goalId
                      ? diagnosis.targetItemDifferences.filter((difference) => difference.goalId === gap.goalId)
                      : []}
                    onOpenStep={onOpenStep}
                  />
                ))}
              </ol>
            </details>
          )}
        </div>
      )}
      {ungroupedTargetItemDifferences.length > 0 && (
        <div className="route-diagnosis-ranked route-diagnosis-item-differences" aria-labelledby="route-diagnosis-item-differences-heading">
          <div className="route-diagnosis-ranked-heading">
            <h3 id="route-diagnosis-item-differences-heading">Saved target PoB item differences</h3>
            <p>These are differences between imported ACTIVE and target PoB records. They are not verified live gear gaps or confirmed upgrades.</p>
          </div>
          <ul className="route-diagnosis-gap-list">
            {ungroupedTargetItemDifferences.map((difference) => (
              <li className="route-diagnosis-gap route-diagnosis-item-difference" key={difference.id}>
                <div className="route-diagnosis-gap-copy">
                  <div className="route-diagnosis-gap-heading">
                    <strong>{difference.targetLabel}</strong>
                    <span className="route-diagnosis-gap-kind">{difference.slotName}</span>
                    <span className="route-diagnosis-gap-state route-diagnosis-gap-state-uncovered">Review only</span>
                  </div>
                  <p className="route-diagnosis-gap-reason">{difference.summary}</p>
                  {difference.details.length > 0 && (
                    <ul className="route-diagnosis-item-difference-details">
                      {difference.details.map((detail) => <li key={detail}>{detail}</li>)}
                    </ul>
                  )}
                  {difference.additionalDetailCount > 0 && (
                    <p className="route-diagnosis-gap-options">+{difference.additionalDetailCount} more imported modifier-line differences</p>
                  )}
                </div>
                <button
                  className="button button-quiet route-diagnosis-gap-open"
                  type="button"
                  aria-label={"Open item comparison for " + difference.slotName}
                  onClick={() => onOpenStep(difference.step.id)}
                >
                  Open comparison <ArrowRight size={14} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
