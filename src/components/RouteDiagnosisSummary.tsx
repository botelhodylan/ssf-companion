import { ArrowRight } from "lucide-react";
import type { RouteDiagnosis, RouteDiagnosisStatus } from "../core/route-diagnosis";

interface RouteDiagnosisSummaryProps {
  diagnosis: RouteDiagnosis;
  onOpenStep: (stepId: string) => void;
}

const HEADING_BY_STATUS: Record<RouteDiagnosisStatus, string> = {
  actionable: "Next route step",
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
  actionable: "Why this is next",
  needs_data: "Why it needs input",
  uncovered: "Why no action is cited",
  caught_up: "Route status",
  empty: "Route status",
};

export function RouteDiagnosisSummary({ diagnosis, onOpenStep }: RouteDiagnosisSummaryProps) {
  const focusStep = diagnosis.focusStep;
  const guideEvidence = focusStep?.evidence.find((evidence) => evidence.source === "route_knowledge_pack");
  const patchSeparator = guideEvidence?.version.lastIndexOf("@");
  const declaredPatch = guideEvidence && patchSeparator !== undefined && patchSeparator >= 0
    ? guideEvidence.version.slice(patchSeparator + 1)
    : undefined;

  return (
    <section
      className={`route-diagnosis-summary route-diagnosis-${diagnosis.status}`}
      aria-labelledby="route-diagnosis-heading"
    >
      <div className="route-diagnosis-copy">
        <h2 id="route-diagnosis-heading">{HEADING_BY_STATUS[diagnosis.status]}</h2>
        {diagnosis.focusStep && <strong className="route-diagnosis-step-title">{diagnosis.focusStep.title}</strong>}
        {diagnosis.status === "actionable" && diagnosis.focusStep && (
          <p className="route-diagnosis-action">{diagnosis.focusStep.action}</p>
        )}
        {diagnosis.missingRequirements.length > 0 && (
          <p className="route-diagnosis-requirements">
            <strong>Still needed</strong>
            <span>{diagnosis.missingRequirements[0]!.description}</span>
            {diagnosis.missingRequirements.length > 1 && (
              <span className="route-diagnosis-more-requirements">+{diagnosis.missingRequirements.length - 1} more</span>
            )}
          </p>
        )}
        <p className="route-diagnosis-reason"><strong>{REASON_LABEL[diagnosis.status]}:</strong> {diagnosis.reason}</p>
        {focusStep && (
          <p className="route-diagnosis-evidence">
            Route confidence: {focusStep.confidence}
            {guideEvidence && (
              <span>
                {` · Guide source: ${guideEvidence.title ?? "Loaded route pack"}`}
                {declaredPatch ? ` · declared PoE patch ${declaredPatch}` : ` · pack ${guideEvidence.version}`}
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
          <button className="button button-primary route-diagnosis-open" type="button" onClick={() => onOpenStep(diagnosis.focusStep!.id)}>
            Open route step <ArrowRight size={14} aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
}
