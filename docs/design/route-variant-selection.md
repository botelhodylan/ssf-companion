# Route variant selection

**Status:** Implemented; local verification passed, with required pull-request checks pending<br>
**Date:** 2026-10-13<br>
**Evidence:** Confirmed product goal in `PRODUCT.md`, the existing route-foundation brief, route-pack matching/validation code, and the 1.0 requirement to support distinct build variants. No player study has validated the labels or flow.

## User need

A player can bring a build that has more than one valid progression path. SSF Companion must preserve the player's intended variant and avoid blending checkpoints or Atlas advice from separate paths.

## Starting gap

Before this increment, `progressionPlansForBuild` kept all equally specific plans that matched a build and the route engine consumed them as a group, while route-pack parsing rejected equally specific overlapping selectors and told pack authors to represent variants inside one plan. That left no player choice for alternatives with the same build identity and prevented a pack from expressing them as separate reviewed paths.

## Decision

- Preserve current selector matching and specificity. A single highest-specificity match is applied automatically.
- When multiple highest-specificity plans match, show a named path choice. Until the player chooses, do not include those candidates' checkpoints or Atlas strategies in the route. Keep independent build facts and exact item-goal routes available.
- Apply only the selected plan. Never combine candidate checkpoints, coverage claims, or Atlas strategies.
- Save the choice locally under the target build ID and route-pack ID/content version. A different pack content version requires a fresh choice; a selected plan that no longer matches is not applied.
- Show coverage for the selected path only. Before selection, identify each candidate by name and its declared build selectors so the player can distinguish them.
- Keep route matching deterministic. The app does not infer an unencoded variant from item names, damage calculations, guide prose, or an AI guess.

## Journey

```mermaid
flowchart TD
    A[Open route for selected target build] --> B{Matching progression paths?}
    B -->|None| C[Show build facts and explicit guide coverage gap]
    B -->|One best match| D[Use that path automatically]
    B -->|Several equally specific matches| E[Show named path choices and exact selectors]
    E --> F{Player selects a path?}
    F -->|No| G[Keep generic route data; withhold path-specific checkpoints and Atlas plans]
    F -->|Yes| H[Save choice locally for this build and pack version]
    H --> I[Build route and coverage from selected path only]
    I --> J{Pack content version changes?}
    J -->|No| I
    J -->|Yes| E
```

## States and recovery

| State | Expected behavior |
|---|---|
| No selected build or no pack | Keep current first-run route and import prompts. |
| No matching path | Preserve build-derived steps and state that no exact guide path matches. |
| One highest-specificity match | Use it without an unnecessary decision. |
| Several matches, no saved choice | Identify the ambiguity, expose all matching names/selectors, and suppress their path-specific advice. |
| Saved choice still matches current build and pack version | Apply only that path and show its coverage. |
| Pack version changed, selected path removed, or selectors changed | Ask for a new choice before applying path-specific content; leave independent facts available. |
| Player switches to another target build | Resolve the choice using that build's own saved local selection, if still valid. |

## Acceptance criteria

1. A valid pack can contain multiple highest-specificity plans that match the same build.
2. With one best match, the route uses it automatically and current single-plan flows remain unchanged.
3. With multiple best matches, no candidate-specific checkpoint or Atlas strategy appears before selection.
4. Selecting one path produces only its checkpoints, coverage, and Atlas strategies; other exact item-goal data remains independent.
5. The selected-path preference is saved locally by build and pack ID/content version and is not synced. An explicit route export contains only the active path's output and identity, never the competing variants or saved choice collection.
6. A new content version or invalid saved selection returns to an explicit choice state.
7. The choice works with keyboard and assistive technology, is understandable at the 900px minimum window width, and announces the resulting route update without losing the user's focus.

## Scope boundaries

This increment chooses among authored paths that match the selected PoB. It does not auto-classify PoB variants, compare calculated damage or defenses, verify external guide accuracy, fill missing route data, or claim a path is objectively better. Player testing remains necessary to validate how alternative path names should describe their trade-offs.
