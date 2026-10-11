import { ArrowRight } from "lucide-react";
import type { ProgressionRoute } from "../core/progression-route";
import { ROUTE_STATUS_LABELS, ROUTE_STEP_LABELS } from "./route-labels";

interface RouteExamplePreviewProps {
  route: ProgressionRoute;
  onImportBuild: () => void;
}

export function RouteExamplePreview({ route, onImportBuild }: RouteExamplePreviewProps) {
  return (
    <section className="route-example-preview" aria-label={`Illustrative route preview for ${route.build.name}`}>
      <div className="route-example-header">
        <div className="route-example-copy">
          <div className="route-example-build"><span>Demo build</span><strong>{route.build.name}</strong></div>
          <p>Example only. These steps are not based on your build.</p>
        </div>
        <button className="button button-outline route-example-import-action" type="button" onClick={onImportBuild}>
          Add a build or guide <ArrowRight size={15} />
        </button>
      </div>
      <ol className="route-example-list" aria-label="Example route steps">
        {route.steps.slice(0, 3).map((step, index) => (
          <li key={step.id}>
            <span className="route-example-number">{index + 1}</span>
            <div className="route-example-step-copy">
              <div className="route-example-step-meta">
                <span className="route-example-step-label">{ROUTE_STEP_LABELS[step.kind]}</span>
                <span className={`route-status route-status-${step.status}`}>{ROUTE_STATUS_LABELS[step.status]}</span>
              </div>
              <strong>{step.title}</strong>
              <p>{step.action}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
