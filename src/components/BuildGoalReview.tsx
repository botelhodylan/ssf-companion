import { ChevronDown, Target } from "lucide-react";
import type { BuildGoalPriority, BuildGoalReviewItem } from "../core/build-goal-preferences";

interface BuildGoalReviewProps {
  goals: readonly BuildGoalReviewItem[];
  onIncludeChange: (goalId: string, included: boolean) => void;
  onPriorityChange: (goalId: string, priority: BuildGoalPriority | undefined) => void;
}

const PRIORITY_OPTIONS: readonly { value: BuildGoalPriority; label: string }[] = [
  { value: 5, label: "Focus now · 5" },
  { value: 4, label: "High · 4" },
  { value: 3, label: "Normal · 3" },
  { value: 2, label: "Later · 2" },
  { value: 1, label: "Background · 1" },
];

export function BuildGoalReview({ goals, onIncludeChange, onPriorityChange }: BuildGoalReviewProps) {
  const includedCount = goals.filter((goal) => goal.included).length;
  const setAsideCount = goals.length - includedCount;

  return (
    <details className="route-goal-review">
      <summary>
        <Target size={15} aria-hidden="true" />
        <span>Build target goals</span>
        <span className="route-goal-review-count">
          {includedCount} in route{setAsideCount ? ` · ${setAsideCount} set aside` : ""}
        </span>
        <ChevronDown className="route-goal-review-chevron" size={14} aria-hidden="true" />
      </summary>
      <div className="route-goal-review-content">
        <p className="route-goal-review-note">
          Set what matters for this build. Choices are saved on this device; imported PoB facts stay unchanged.
          A target item does not confirm what is currently equipped or prove an upgrade.
        </p>
        {goals.length ? (
          <ul className="route-goal-review-list">
            {goals.map((entry) => (
              <li className={entry.included ? "route-goal-review-row" : "route-goal-review-row is-set-aside"} key={entry.goal.id}>
                <label className="route-goal-review-include">
                  <input
                    type="checkbox"
                    checked={entry.included}
                    onChange={(event) => onIncludeChange(entry.goal.id, event.target.checked)}
                    aria-label={`Include ${entry.label} in route and loot priorities`}
                  />
                  <span className="route-goal-review-copy">
                    <strong>{entry.label}</strong>
                    <span>{entry.source === "build" ? "Imported from target PoB" : "Pinned as a personal goal"} · {entry.goal.kind}</span>
                    {entry.goal.why && <span className="route-goal-review-why">{entry.goal.why}</span>}
                  </span>
                </label>
                <label className="route-goal-review-priority">
                  <span>Route and loot priority</span>
                  <select
                    value={entry.priorityOverride === undefined ? "default" : String(entry.priorityOverride)}
                    onChange={(event) => onPriorityChange(
                      entry.goal.id,
                      event.target.value === "default" ? undefined : Number(event.target.value) as BuildGoalPriority,
                    )}
                    aria-label={`${entry.label} route and loot priority`}
                  >
                    <option value="default">Build default · {entry.defaultPriority}</option>
                    {PRIORITY_OPTIONS.map((option) => (
                      <option value={option.value} key={option.value}>{option.label}</option>
                    ))}
                  </select>
                </label>
              </li>
            ))}
          </ul>
        ) : (
          <p className="route-goal-review-empty">No item goals are attached to this build yet. Pin a target from Loot filter to add one.</p>
        )}
      </div>
    </details>
  );
}
