import { buildProgressionRoute } from "./progression-route";
import { SAMPLE_BUILD_MANIFEST } from "./sample-build";

/** A deterministic, read-only route preview that never includes local player data. */
export const SAMPLE_PROGRESSION_ROUTE = buildProgressionRoute({
  build: SAMPLE_BUILD_MANIFEST,
  currentBuild: SAMPLE_BUILD_MANIFEST,
  progression: {
    stage: SAMPLE_BUILD_MANIFEST.progressionStage,
    source: "demo",
    version: "example-route-preview",
  },
});
