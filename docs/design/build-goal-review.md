# Build goal review

**Status:** Approved implementation slice for the 1.0 progression goal
**Surface:** Progression route
**Audience:** PoE 1 SSF players using imported or personally added build targets

## Evidence and problem

Path of Building equipment creates initial item goals with default priorities. The route diagnosis uses those values to order cited farm and craft actions. Players can add a personal loot goal, but the route builder currently receives only the imported manifest's goals. There is no route control for correcting an inferred priority or setting aside an item that is not part of the player's plan.

These are visible limitations in the current code and data flow, not findings from player research. No player study has validated the default priorities or the proposed controls.

## Journey

1. Import or select a target build and review the next supported route step.
2. Open the collapsed **Build target goals** disclosure when a target or its order needs correction.
3. Include a goal in the route and loot priorities, set a per-build priority from 1 to 5, or mark it not relevant.
4. See the route and diagnosis update immediately; reopen the disclosure to restore a goal or return its priority to the build default.

## Decisions and trust boundaries

- Keep imported build manifests unchanged. Store goal choices as local player annotations keyed by target build ID and goal ID.
- Include the imported goal priorities by default. A player's override controls both route ordering and that build's contribution to loot relevance.
- A goal marked not relevant is omitted from that build's route and relevance scoring. The same item may remain relevant to another build.
- Add player-pinned loot goals to route generation. Exact matching curated data may supply a cited route; without it, show the existing uncovered status.
- Do not treat a target PoB item as currently equipped or as proof of an upgrade. Keep existing evidence and data requirements intact.
- Preserve a clear reset path: include the goal again and select **Build default** to remove its overrides.
- Save locally and automatically. Do not transmit goals or preferences.

## Acceptance criteria

- A player can review imported and pinned goals in one place, distinguish each goal's source, change route/loot priority, and set relevance.
- The next-step diagnosis uses the effective priorities and excludes goals marked not relevant.
- Player-pinned goals enter the route and remain explicitly uncovered until exact cited data matches.
- Preferences persist across navigation/reload and remain isolated to the selected build.
- Keyboard and screen-reader labels explain each goal's inclusion and priority controls; the disclosure is closed by default and fits the supported 900px window.
- No game advice, current equipment, or upgrade claim is inferred from these controls.

## Open research

Ask SSF players whether a per-goal 1–5 priority matches their planning language, whether “not relevant” is clear, and whether the diagnosis reacts as they expect. Until then, the labels are reversible local controls, not a claim that the app knows the player's build intent.
