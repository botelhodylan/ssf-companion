import type { Poe1ProgressionPlan } from "../core/poe1-route-pack";

interface ProgressionPlanSelectionProps {
  plans: readonly Poe1ProgressionPlan[];
  selectedPlanId?: string;
  packVersion: string;
  onSelectPlan: (planId: string) => void;
}

function planMatchLabel(plan: Poe1ProgressionPlan): string {
  return [
    plan.match.className ? `Class ${plan.match.className}` : undefined,
    plan.match.ascendancy ? `Ascendancy ${plan.match.ascendancy}` : undefined,
    plan.match.mainSkillName ? `Main skill ${plan.match.mainSkillName}` : undefined,
    plan.match.mainSkillId ? `Main PoB skill ID ${plan.match.mainSkillId}` : undefined,
    plan.match.requiredSkillNames?.length ? `Requires ${plan.match.requiredSkillNames.join(", ")}` : undefined,
    plan.match.requiredSkillIds?.length ? `Requires PoB skill IDs ${plan.match.requiredSkillIds.join(", ")}` : undefined,
  ].filter(Boolean).join(" · ");
}

export function ProgressionPlanSelection({ plans, selectedPlanId, packVersion, onSelectPlan }: ProgressionPlanSelectionProps) {
  const selectedPlan = plans.find((plan) => plan.id === selectedPlanId);

  return (
    <fieldset className="route-plan-choice" aria-describedby="route-plan-choice-help">
      <legend>Choose a guide path</legend>
      <p id="route-plan-choice-help" className="route-plan-choice-help">
        {`Several paths match this build equally in the loaded PoE ${packVersion} guide data. Choose the one that matches your intended variant. Until then, path-specific checkpoints and Atlas strategies stay out of the route.`}
      </p>
      <div className="route-plan-options">
        {plans.map((plan) => (
          <label className={`route-plan-option${selectedPlanId === plan.id ? " is-selected" : ""}`} key={plan.id}>
            <input
              type="radio"
              name="route-progression-plan"
              value={plan.id}
              checked={selectedPlanId === plan.id}
              onChange={() => onSelectPlan(plan.id)}
            />
            <span className="route-plan-option-copy">
              <strong>{plan.name}</strong>
              <span>{planMatchLabel(plan)}</span>
              <small>
                {plan.checkpoints.length} checkpoint{plan.checkpoints.length === 1 ? "" : "s"}
                {` · ${plan.atlasStrategies.length} Atlas strateg${plan.atlasStrategies.length === 1 ? "y" : "ies"}`}
                {` · ${plan.coverage.length} coverage claim${plan.coverage.length === 1 ? "" : "s"}`}
              </small>
            </span>
          </label>
        ))}
      </div>
      <p className="route-plan-choice-status">
        {selectedPlan
          ? `Selected: ${selectedPlan.name}. The route uses only this path's checkpoints, coverage, and Atlas strategies.`
          : "No path is selected. Build facts and independent item-goal routes remain available."}
      </p>
    </fieldset>
  );
}
