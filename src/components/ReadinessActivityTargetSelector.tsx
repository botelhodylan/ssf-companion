import type { ReadinessProfileAssessment } from "../core/readiness-profile";

interface ReadinessActivityTargetSelectorProps {
  readonly assessments: readonly ReadinessProfileAssessment[];
  readonly selectedProfileId?: string;
  readonly onSelectProfile: (profileId: string) => void;
}

export function ReadinessActivityTargetSelector({ assessments, selectedProfileId, onSelectProfile }: ReadinessActivityTargetSelectorProps) {
  if (!assessments.length) return null;

  const selectedProfile = assessments.find((profile) => profile.id === selectedProfileId);
  return (
    <section className="route-activity-target" aria-labelledby="route-activity-target-heading">
      <div className="route-activity-target-heading">
        <h2 id="route-activity-target-heading">What are you preparing this build for?</h2>
      </div>
      <div className="route-activity-target-field">
        <label htmlFor="route-activity-target-select">Build this route toward</label>
        <select
          id="route-activity-target-select"
          value={selectedProfile?.id ?? ""}
          aria-describedby="route-activity-target-help"
          onChange={(event) => onSelectProfile(event.currentTarget.value)}
        >
          <option value="">General progression · all guide profiles</option>
          {assessments.map((profile) => (
            <option key={profile.id} value={profile.id}>{profile.title}</option>
          ))}
        </select>
        <p id="route-activity-target-help">
          {selectedProfile
            ? "Saved on this device for this build and guide variant. The diagnosis below prioritizes this guide’s unmet checks and exact linked SSF route steps."
            : "Choose an activity to focus the diagnosis. Your choice is saved on this device for this build and guide variant; choose general progression to clear it."}
        </p>
      </div>
    </section>
  );
}
