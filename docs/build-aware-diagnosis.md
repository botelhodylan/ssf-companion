# Build-aware route diagnosis

**Status:** The route supports an optional, locally remembered activity target scoped to the selected build, knowledge pack, and guide variant. Verified-below ACTIVE checks are ranked by exact cited route availability, linked-route input needs, and missing coverage; the first ready route becomes the activity diagnosis focus. The general ranked build-gap list now includes item goals, exact target-only gem routes, and gem-progression data gaps. Target-PoB results for activity thresholds remain separate from activity-gap ranking.

**Audience:** PoE 1 SSF players comparing a current PoB setup with a chosen target build
**Product promise:** Make the next supported route step easy to find, explain why it is surfaced, and show what prevents stronger guidance.

## Problem

The route page already shows build goals, route steps, evidence, confidence, and missing data. The single-focus diagnosis selects one useful next move, but the player still has to scan the route to compare the other open goals. A numbered route order alone does not say which recommendations are currently supported, and differences between two saved PoB setups do not prove that the target item or setup is an upgrade.

This slice adds a concise diagnosis focus and ranked open build-gap list above the route. It prioritizes only guidance already present in the deterministic route. When the selected ACTIVE build already records a target item or base, or a complete stash snapshot records the target quantity, the route marks that acquisition objective covered and suppresses matching farming recommendations rather than asking for another copy. A sourced craft plan for an acquired base remains open because owning a base does not mean it has the target modifiers. ACTIVE-build alignment is between saved setups; it does not confirm live gear. The route does not calculate its own DPS or defenses, rank goals from those values, or derive farming time and drop odds; local PoB output and exact source-backed checks are described below. Source-backed estimates can still appear in the existing route details. It does not turn an imported PoB into a live character snapshot.

The separate PoB calculation panel can display selected PoB Community metrics and up to 32 named Full DPS rows per imported setup when a local engine is configured. An exact activity profile may compare one exact damage entry using its declared per-instance or count-adjusted basis and cited threshold. With an activity target selected, a below check can focus the route diagnosis only through an exact linked action; it does not rank build goals from those values or create a universal readiness judgment. Missing, ambiguous, or truncated-away entries stay unassessed. The panel keeps source setup, engine version, and live-character limitations visible.

## Activity target selection

When a matched local route pack includes activity profiles, the player can choose one content goal such as a map, boss, or farm profile. The app remembers that choice per build, pack version, and progression variant in local storage. Selecting a target narrows the visible checks and lets a below check take priority in the route diagnosis only through its exact pack-authored route reference. A linked action that needs input becomes a data request; an unlinked gap is reported as uncovered instead of being displaced by an unrelated generic route step. Manual checks and unavailable ACTIVE-build facts remain unresolved. Clearing the selection restores the general route focus and all profile checks.

This makes one specific content goal the question being answered; it does not turn the profile into an aggregate readiness score or claim that matching checks guarantee comfort or success. A selected profile only covers checks that the loaded guide supplies, and readiness breadth remains limited by reviewed guide data.

### Compare the current build with the selected target

When the route is showing a separate NEXT or INTERESTED PoB, the activity profile shows each comparable check for both saved setups. The ACTIVE result remains the current-build input to route diagnosis; the target result shows whether that imported setup meets the same source check. Each side names its role and snapshot evidence, and missing fields remain unassessed. Player checks do not get duplicated as if the target PoB could answer them. This comparison does not rate the target as an upgrade or replace the existing route-action rules.

The Pohx RF Chieftain 3.29 pack adds a T16 guide-reference profile, not a T16 readiness verdict. It compares the guide's 7,000+ Life and 1,000+ Life Regeneration references plus current attack/spell block chance against their saved PoB-reported maxima. Below block checks open the exact level-90 block-variant checkpoint, which includes the guide's cited Shaper shield craft direction; below Life or Life Regeneration references open one optional self-found Essence-of-Greed boot route when the saved ACTIVE PoB is below either guide reference; the route does not establish a T16 readiness threshold or explain what caused the gap. Recovery from blocked hits, maximum elemental resistance, other listed defense layers, and map modifiers still require player review. A separate Beyond farming profile uses Pohx's explicit block-based condition, compares saved PoB block values with the guide's capped-block reference, and keeps life-on-block recovery and map review as manual checks. It is not a Beyond safety or comfort verdict.

### Confirmed issue: repeated target gear

The import path previously created goals from equipped items and then deduplicated by item identity. If a planned setup used the same unique or base in both ring slots, the manifest retained only one copy requirement. Since route goals default to one copy, a stash or saved ACTIVE PoB containing one matching copy could incorrectly appear to cover the target. The importer now groups repeated identities, keeps the planned slots in the rationale, and sets the complete target quantity. Exact copies recorded in the stash and saved ACTIVE setup count toward that quantity, with their counts and evidence kept separate; a saved ACTIVE remains a setup snapshot, not live gear. Craft material quantities are per output and the route displays total materials for all requested copies. Probability estimates continue to describe their stated outcome and attempt; they do not combine odds across multiple required copies.

This follow-up closes one gap between activity checks and the progression route. A route pack may declare exact farm, craft, progression-checkpoint, Atlas-step, or standalone readiness-action references on a readiness check. The importer verifies that each reference exists, route steps retain stable pack-entry identities, and a below check or a linked player check can open the matching materialized step while preserving its current status. The first bundled example links the SRS Guardian 4-Voidstone six-link check to its guide's 117-point Buffs & Blasting Strongboxes Atlas tree, which the guide places after two Voidstones. The player must confirm those boss milestones; the saved PoB does not. The route links to the guide and tree, but it does not estimate map count or drop rate. RF block references and manual Beyond gates now link to the level-90 block variant and its Shaper shield craft direction. Other gaps remain explicit: for SRS, support quality has no linked farm/craft action and spectre availability stays player-confirmed; RF Life and regeneration references now share an optional SSF Essence-of-Greed boot route when the ACTIVE PoB is below either value; it remains an option, not a causal diagnosis or T16 readiness threshold. If no action is linked or the referenced plan cannot produce its step for the selected build, the panel says so instead of fabricating a route.

## User context and inputs

The target build is the player's chosen PoB. An `ACTIVE` PoB, when supplied, is a saved setup for comparison and is not a live game read. The route may also use a player-provided level and stage, local league stash and Atlas snapshots, and a local patch-versioned route pack. Each input retains the provenance and limitations already defined by the route engine.

For changed skill setups, the route compares the saved ACTIVE and target selected skill sets. It compares the selected main group and parsed level/quality for exact matching main/support gem names, then summarizes exact named gems in changed non-main groups with group/gem enabled state, support classification, unclassified type when applicable, and socket slot where available. Reordering groups or changing their display labels alone does not create a transition. Missing values are not treated as equal. A higher target gem level or quality, or a newly named target gem, adds a reviewed gem-progression data requirement; the route does not invent gem reward timings or SSF leveling steps. This is a saved-PoB comparison, not a live socket check, a role/importance inference, or a judgment that the target setup is better.

When exact source-backed acquisition routes exist for a target-only named gem, the ranked build-gap list adds one conditional row for that gem and groups its available routes together. The row says that the saved PoB does not prove the gem is missing. Unmatched target gems and higher level/quality differences appear as a separate gem-progression data gap; they do not become executable recommendations.

For complete ACTIVE and target item records, exact modifier-like lines are matched first after case and repeated-whitespace normalization. A remaining line pair is shown as the same wording with different values only when the numeric-masked text pattern, signs, units, and value count match and there is exactly one candidate on each side. The panel preserves both original lines; ambiguous duplicate patterns and unmatched lines stay in their separate ACTIVE/target lists. This saves manual matching without mapping text to affixes, interpreting stat value, or declaring an upgrade.

A local modifier-reference snapshot can be imported and connected to this comparison. The player confirms its patch for the selected ACTIVE/target pair; the UI shows exact candidate IDs, numeric values, source links, and review/reuse state. When supplied, tier labels, value bands, modifier groups, and normal base-tag spawn weights are shown as source facts. A complete source-reviewed normal affix pool for the exact ACTIVE base and item level supports an estimate for one standard Exalted Orb add toward exact target-only modifier IDs. It applies current groups, prefix/suffix capacity, base and modifier-added tags, ordered spawn weights, and generation-weight percentages. Incomplete pools, tags, item state, or exact text produce one specific unavailable reason. When the target item maps to one exact gear goal, the estimate appears as a review option under that ranked goal; existing goal priority and route order remain unchanged, and the app does not compare farm/craft efficiency or build impact. The estimate describes one add from the saved item state, not a finished target item or a build upgrade. No game-derived snapshot is bundled or fetched. See the [snapshot format](modifier-reference-snapshots.md).

## Journey

1. The player selects a target build and optionally supplies current character, stash, Atlas, and route-guide context.
2. SSF Companion builds the deterministic route from those facts and compares each target goal with the supplied ACTIVE build and stash state.
3. A central **Next route step** panel selects the next supported action. A matching route-pack checkpoint marked next takes precedence; otherwise, the highest-priority actionable goal comes first, with route order as the stable tie-breaker.
4. A **Ranked open build gaps** list groups item goals, exact target-only gem routes, and explicit gem-progression data gaps. A complete source-reviewed one-Exalted estimate can appear as a review option under its uniquely matched target-item goal. The list separates supported options from gaps waiting on inputs or guide coverage; only item goals use the player's 1–5 priority, and same-goal options are not efficiency-ranked.
5. The player opens a goal's route step to review its full instructions, sources, patch scope, confidence, prerequisites, and any supported estimate in the existing route details.
6. When a saved ACTIVE build is below a guide check, the player can open a route step explicitly linked to that check, or see that the loaded pack does not provide one.

## Selection rules and trust

- “Actionable” means a source-backed route step, exact target-gem route, matching guide checkpoint, or complete source-reviewed one-Exalted estimate is ready to review. It does not prove that a target is absent from the player's stash or that a saved ACTIVE item matches current equipment.
- A cited farming route remains available to review when stash ownership is unknown; show the gear-gap input beside it so route availability is not mistaken for proof that the target is missing. Suppress duplicate acquisition when exact supplied state marks the goal complete or aligned.
- Group exact source-backed routes for the same target-only gem into one ranked build gap. Keep the row conditional on in-game ownership, route applicability, and unlocks; do not assign an item-goal priority to a gem gap.
- Surface `poe1_gem_unlock_and_progression` as a `needs_data` build gap when an unmatched target gem or higher target gem level/quality prevents an SSF recommendation. Do not label the saved skill transition itself ready to execute.
- Show each open goal once. Rank actionable goals first, then goals needing data, then uncovered goals. Within each group, sort by effective build-goal priority descending, then route order and stable goal ID. This is an explicit route-availability and player-priority order, not an optimizer score.
- Group same-goal cited steps together. Keep their route order visible, but do not claim one has better efficiency unless a supported comparison exists.
- A source citation means the pack points to a source; the app's pack importer does not establish that the source is accurate or current. Preserve the existing low-confidence label and source-review warning.
- Never rank an `equipment_comparison` as an upgrade. It compares saved PoB facts only.
- If an exact item name or base type in a target gear goal is already present in a sufficiently complete ACTIVE build record, mark that acquisition goal already aligned. A base match only removes the base-acquisition request; separate modifier differences remain unresolved.
- Suppress farming route steps for a gear goal when its corresponding `gear_gap` is complete from stash quantity or already aligned with the ACTIVE setup. Keep a sourced craft plan for an acquired base, modifier differences, and unrelated open goals eligible for diagnosis.
- Keep ACTIVE-build alignment separate from stash quantities and live equipment. An ACTIVE build record is evidence about a saved setup, not proof of what the character currently wears.
- Never rank a `skill_transition` as ready to execute without current socket/gem facts and reviewed acquisition data.
- Do not present an unavailable route as zero progress, a completed build, or a farming recommendation.
- Do not infer build value or route efficiency from generic PoB metrics. If a route already contains a supported probability, yield, or time estimate, show it with its source, patch, method, and assumptions in the existing route details. Do not repeat generic RNG caveats.
- Selection must be deterministic: next cited progression checkpoint first; then goal priority descending; then existing route order; stable step ID as final tie-breaker.
- Goal priority and relevance can be overridden per build as local player annotations. Excluded goals do not create route steps or contribute loot relevance for that build; they do not affect another build.
- Player-pinned loot goals join the same route goal set. They receive only exact matching knowledge-pack facts; otherwise the existing uncovered state remains.
- Imported manifests stay unchanged, and a target PoB item still does not prove the player's current gear or that the item is an upgrade.

## Screen behavior

The panel sits between route context and the route list. It has one clear title, the selected step, its route confidence, a short ranking reason, the available source and declared PoE patch, a text status, and an **Open route step** action. The panel also shows an ordered **Ranked open build gaps** list: the first three entries are visible, additional entries are disclosed on demand, and rows identify item priority or gap type, evidence state, reason, missing input when relevant, and route-detail action unless that step is already available through the primary action. A target-gem route can be ready for conditional review while making clear that saved PoB data does not confirm current ownership. Item-goal priority is not copied to gem gaps. A cited item route or source-backed modifier estimate can remain reviewable while the row shows that stash, current-equipment, or guide data is needed to confirm the item gap. The status uses text as well as color. Diagnosis changes and step selection use separate polite announcements; the ranked list does not generate a separate announcement for every row. The panel uses the active TypeUI tokens and does not add another navigation surface.

When an activity target is selected, the summary also ranks its ACTIVE build checks whose result is **Below guide check**. Order checks with an open exact cited route first, linked routes that need input next, and checks without an available cited action last; keep the guide-authored order within each group. Each row keeps a separately labeled target-PoB result when present. Target data does not change the order or the ACTIVE-based route focus. Not-assessed and player checks stay in the full activity profile and are not presented as confirmed gaps. This is an action-availability order, not a measure of build impact, farming efficiency, or comfort.

States:

- **Action ready:** Show the selected cited route step, its confidence, and why this step is next.
- **Needs data:** Show the highest-priority relevant step, its first missing requirement, confidence, and guide provenance when available; do not label it actionable.
- **No route coverage:** Name the target and state that no cited in-app acquisition/craft guidance matches it.
- **No open steps:** Say that no open route steps remain based on supplied data; do not claim the character or build is complete in game.
- **Empty route:** Explain that the imported build has not produced route steps yet.

## Acceptance criteria

- A player can identify the next available cited step without scanning the full route list.
- The player can see open item goals and target-only skill gaps in deterministic order, with same-goal item routes and same-gem routes grouped separately.
- A target-only gem row states that the saved PoB does not confirm missing ownership; unmatched gems and higher target gem level/quality remain explicit data gaps.
- Goals needing data and goals without matching route coverage remain visible after actionable goals, with their state and reason stated in text.
- When a cited farm route is available but the exact gear gap still needs stash or build data, keep the route reviewable and show that unresolved input on the ranked goal.
- If there is no ready cited step, the panel names the relevant missing input or explicitly identifies the uncovered target.
- Current/target PoB differences remain observations, not upgrade claims.
- Complete item records pair only one unambiguous same-wording numeric line on each side; preserve original values, leave ambiguous patterns unmatched, and show the limitation in text.
- A target item/base already present in the ACTIVE build is not recommended for duplicate acquisition; its source build and the live-equipment limitation are visible.
- A cited farming route for a gear goal marked complete or already aligned is not surfaced as an open recommendation; a craft plan for an acquired base and other goals remain eligible.
- Repeated exact target identities across equipped slots produce one goal with the full target quantity and listed slots; one copy cannot satisfy a multi-copy goal.
- Multi-copy craft goals show per-output material quantities and the total for all target copies; per-attempt estimates do not claim the probability of obtaining all copies.
- Source, declared patch, confidence, and missing-data detail are visible in the diagnosis or existing inspector before the player acts.
- A below ACTIVE or player-check activity result opens only an exact, importer-validated route-pack reference. Direct readiness actions materialize only for those states, are plan-scoped and deduplicated, and do not appear from target-only or unassessed results; an unlinked or unavailable route remains an explicit coverage gap.
- Keyboard selection and screen-reader announcement work; the layout remains usable at the 900px minimum window width.
- The selection is reproducible for identical route facts and does not depend on hidden account or game data.

## Evidence limits and follow-up research

The route model and current screen provide evidence about what the app can know, but no PoE SSF player session has validated whether this ranking matches player judgment. The next research check should ask SSF players to complete an import → current/target comparison → next-step task and explain whether the selected action and its rationale are trustworthy. Broader build-value calculations remain a later milestone requiring a reviewed PoB calculation/data integration decision.
