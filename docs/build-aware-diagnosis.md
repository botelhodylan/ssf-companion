# Build-aware route diagnosis

**Status:** Diagnosis foundation is in `main`; current/target exact item or base alignment now suppresses duplicate acquisition goals while keeping live gear and affix value unresolved.

**Audience:** PoE 1 SSF players comparing a current PoB setup with a chosen target build
**Product promise:** Make the next supported route step easy to find, explain why it is surfaced, and show what prevents stronger guidance.

## Problem

The route page already shows build goals, route steps, evidence, confidence, and missing data. The player still has to infer which step is the useful next move. A numbered route order alone does not say which recommendation is currently supported, and differences between two saved PoB setups do not prove that the target item or setup is an upgrade.

This slice adds a concise diagnosis focus above the route. It prioritizes only guidance already present in the deterministic route. When the selected ACTIVE build already records a target item or base, or a complete stash snapshot records the target quantity, the route marks that acquisition objective covered and suppresses matching farming recommendations rather than asking for another copy. A sourced craft plan for an acquired base remains open because owning a base does not mean it has the target modifiers. ACTIVE-build alignment is between saved setups; it does not confirm live gear. It does not calculate DPS or defenses, estimate farming time or drop odds, or turn an imported PoB into a live character snapshot.

The separate PoB calculation panel can display selected PoB Community metrics for imported setups when a local engine is configured. The route diagnosis does not currently use those values to rank goals or claim content readiness. The panel keeps source setup, engine version, and live-character limitations visible.

## User context and inputs

The target build is the player's chosen PoB. An `ACTIVE` PoB, when supplied, is a saved setup for comparison and is not a live game read. The route may also use a player-provided level and stage, local league stash and Atlas snapshots, and a local patch-versioned route pack. Each input retains the provenance and limitations already defined by the route engine.

## Journey

1. The player selects a target build and optionally supplies current character, stash, Atlas, and route-guide context.
2. SSF Companion builds the deterministic route from those facts.
3. A central **Next route step** panel selects the next available cited action. A matching route-pack checkpoint marked next takes precedence; otherwise, cited crafting or farming steps are ordered by the target's effective goal priority, with route order as the stable tie-breaker. The rationale names the selected goal and its build-default or player-set priority.
4. If no cited action is ready, the panel identifies the highest-priority unresolved goal and says whether personal data, guide data, or both are needed. If a goal has no matching cited route, it says so directly.
5. The player opens the selected step to review its full instructions, sources, patch scope, confidence, and prerequisites in the existing route details.

## Selection rules and trust

- “Actionable” means the route step has no required data and contains a cited craft/farm plan, or is the next checkpoint from a matching route pack.
- A source citation means the pack points to a source; the app's pack importer does not establish that the source is accurate or current. Preserve the existing low-confidence label and source-review warning.
- Never rank an `equipment_comparison` as an upgrade. It compares saved PoB facts only.
- If an exact item name or base type in a target gear goal is already present in a sufficiently complete ACTIVE build record, mark that acquisition goal already aligned. A base match only removes the base-acquisition request; separate modifier differences remain unresolved.
- Suppress farming route steps for a gear goal when its corresponding `gear_gap` is complete from stash quantity or already aligned with the ACTIVE setup. Keep a sourced craft plan for an acquired base, modifier differences, and unrelated open goals eligible for diagnosis.
- Keep ACTIVE-build alignment separate from stash quantities and live equipment. An ACTIVE build record is evidence about a saved setup, not proof of what the character currently wears.
- Never rank a `skill_transition` as ready to execute without current socket/gem facts and reviewed acquisition data.
- Do not present an unavailable route as zero progress, a completed build, or a farming recommendation.
- Do not estimate build value, expected outcome, probability, or time. This is route focus, not an optimizer.
- Selection must be deterministic: next cited progression checkpoint first; then goal priority descending; then existing route order; stable step ID as final tie-breaker.
- Goal priority and relevance can be overridden per build as local player annotations. Excluded goals do not create route steps or contribute loot relevance for that build; they do not affect another build.
- Player-pinned loot goals join the same route goal set. They receive only exact matching knowledge-pack facts; otherwise the existing uncovered state remains.
- Imported manifests stay unchanged, and a target PoB item still does not prove the player's current gear or that the item is an upgrade.

## Screen behavior

The panel sits between route context and the route list. It has one clear title, the selected step, its route confidence, a short ranking reason, available guide source and declared PoE patch, a text status, and an **Open route step** action. Diagnosis changes and step selection use separate polite announcements; the selection message does not repeat the diagnosis title or status. The action selects the corresponding existing route step. The panel uses the active TypeUI tokens and does not add another navigation surface.

States:

- **Action ready:** Show the selected cited route step, its confidence, and why this step is next.
- **Needs data:** Show the highest-priority relevant step, its first missing requirement, confidence, and guide provenance when available; do not label it actionable.
- **No route coverage:** Name the target and state that no cited in-app acquisition/craft guidance matches it.
- **No open steps:** Say that no open route steps remain based on supplied data; do not claim the character or build is complete in game.
- **Empty route:** Explain that the imported build has not produced route steps yet.

## Acceptance criteria

- A player can identify the next available cited step without scanning the full route list.
- If there is no ready cited step, the panel names the relevant missing input or explicitly identifies the uncovered target.
- Current/target PoB differences remain observations, not upgrade claims.
- A target item/base already present in the ACTIVE build is not recommended for duplicate acquisition; its source build and the live-equipment limitation are visible.
- A cited farming route for a gear goal marked complete or already aligned is not surfaced as an open recommendation; a craft plan for an acquired base and other goals remain eligible.
- Source, declared patch, confidence, and missing-data detail are visible in the diagnosis or existing inspector before the player acts.
- Keyboard selection and screen-reader announcement work; the layout remains usable at the 900px minimum window width.
- The selection is reproducible for identical route facts and does not depend on hidden account or game data.

## Evidence limits and follow-up research

The route model and current screen provide evidence about what the app can know, but no PoE SSF player session has validated whether this ranking matches player judgment. The next research check should ask SSF players to complete an import → current/target comparison → next-step task and explain whether the selected action and its rationale are trustworthy. Broader build-value calculations remain a later milestone requiring a reviewed PoB calculation/data integration decision.
