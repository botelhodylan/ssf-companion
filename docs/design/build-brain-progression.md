# Build brain: progression, readiness, and evidence

**Status:** Product direction confirmed by the user; cumulative craft-odds display, narrow 3.29 activity profiles, route-action links, the SRS support-quality inline explanation and PoB Prism budget, target gear copy-count diagnosis, source-backed guide mechanics explanations for SRS minion, RF damage-over-time, and Boneshatter melee/Trauma archetypes, PoB-backed T16 references for Life, Life Regeneration, and block caps, separate ACTIVE-versus-target activity-check comparisons, the first local patch-scoped modifier-reference resolver, ranked selected-activity gaps, and conditional target-only gem routes are implemented, including a general Lilly Roth stock check. Recent slices add the Smokie 3.29 Boneshatter Hydrosphere Berserker profile and `defense` as a stage-scoped coverage domain, plus the Baby Exile 3.29 Assassin transition profile, exact named-gem activity checks, same-archetype ACTIVE-plan fallback for an unmatched target, optional exact PoB skill-ID selectors, and broader PoB recovery and skill-performance snapshot facts. The modifier resolver has synthetic fixtures only; no real modifier snapshot is integrated. No player sessions have validated this design yet.
**Audience:** PoE 1 SSF players who want one planning tool that explains their build, identifies its current needs, and connects those needs to a viable self-found route.
**Product anchor:** `PRODUCT.md`; existing route contract: `docs/build-aware-diagnosis.md` and `docs/route-knowledge-packs.md`.

## Ember — frame the problem and research

### Problem

Players currently move between Path of Building, build guides, a wiki, crafting simulators, farm guides, Atlas planners, trade/ladder sites, and loot-filter tools. SSF Companion's route foundation collects some of that context and can estimate one standard Exalted Orb add from a complete local modifier snapshot, but it does not yet explain arbitrary build scaling, compare a build with a named content target, or account for whether the target farm can be sustained.

### Desired outcome

Given a player-provided current build/state and a chosen target build, help the player answer:

1. What does this build need to deal damage and stay alive?
2. What is holding the current setup back from the content I want to run?
3. Which upgrade or practice route fits SSF, and what does that route cost or depend on?
4. At what point is this specific build reasonably comfortable for this specific activity?

### Confirmed direction and evidence limits

- The user wants support for arbitrary player-created builds, not just a preapproved meta list.
- The user explicitly accepts that PoE outcomes involve RNG and wants practical odds/estimates presented without repetitive generic warnings.
- The intended content ladder includes yellow and red maps, T16 farming, pinnacle and Uber bosses, Valdo's maps, Nightmare maps, and the hardest farm strategies. The exact current game terminology and patch scope must come from current sources.
- The 3.29 public source scan in `docs/research/ssf-guide-catalog-3.29.md` found creators separating content goals by build variant, gear/gem gates, Atlas setup, map modifiers, and farm loops. It also found a publicly shared Google Doc that had been superseded by a replacement.
- No player interview or usability study has established population prevalence, an objective meaning for “comfortable,” or universal combat thresholds. Keep those as user-adjustable choices or source-backed profile claims until tested.

### Strategy hypothesis

If SSF Companion combines PoB-derived build facts, player-confirmed current state, patch-pinned game data, and creator-authored progression evidence, then players can replace several routine lookups with one explainable next-step route. The app should return an estimate when its inputs support one; it should not wait for a mathematically perfect model before giving a useful, clearly scoped answer.

### Implementation timing and coverage strategy

Do not wait for a universal build brain before implementing the route experience. Start with narrow vertical slices now, then expand coverage against varied imported builds. PoB import can be broad before recommendations are: parsing a build does not mean the app has enough reviewed knowledge to prescribe a safe or useful SSF route for it.

Each initial slice should connect the same chain: normalize the selected PoB facts; identify the player's confirmed current state and missing inputs; match only applicable, patch-scoped build knowledge; rank a concrete goal; and open an exact sourced farm, craft, or progression action when the pack supplies one. Show the source, assumptions, estimate method, and unsupported gaps beside the recommendation. Where the route pack lacks evidence, say what is unknown and keep the imported build usable. Grow this chain by mechanics family and content target, using representative PoB fixtures to expose parser and coverage gaps before calling the feature broadly supported.

The first broad milestone is therefore reliable import plus an explainable, source-backed route for selected build profiles, not automatic expert guidance for every possible build. A future general model can improve match coverage and mechanics interpretation, but must preserve provenance, user confirmation for live state, and explicit unknowns.

### Implemented slice — connect a build explanation to its assessed gate

- **Context:** SSF Companion combines imported PoB facts, guide-authored mechanics statements, and activity checks that compare saved ACTIVE/target setups and may link to an SSF route.
- **Change:** PR #62 added an optional exact `mechanicsStatementId` reference scoped to the same progression plan. The activity panel shows the linked title, explanation, and citations beneath the check without changing the result, target comparison, ranking, or route behavior.
- **Current evidence:** Parser tests reject missing, malformed, and cross-plan references. The bundled SRS six-link check and RF sustain/map-mod checks use explicit same-plan relationships. The link provides source-authored context only; there is no player-study evidence yet that it improves comprehension.
- **Constraints:** Do not infer relationships from matching words or metrics. Missing/unsupported values stay `Not assessed`; player checks remain player checks. Preserve the local-only data boundary and do not introduce an aggregate readiness score.

### Current implementation slice — Boneshatter route evidence and Trauma gates

- **Context:** The build-brain foundation needs evidence across distinct mechanics families and usable next actions, while avoiding a claim that an imported PoB explains every build by itself.
- **Change:** Add an exact 3.29 Marauder/Berserker/Boneshatter of Complex Trauma + Hydrosphere profile. It connects the guide's second-Lab Sunder-to-Boneshatter milestone, early-map/T16 gear references, three optional belt routes (Breach, Heist, Sirus), and guide-authored Trauma explanations to explicit activity checks. The Heist route surfaces the creator's 1-in-100-per-Blueprint-wing report through the existing attempt-budget estimate. Mechanics context is shown inline beneath its linked check.
- **Evidence and limits:** The creator's progression material and 7/24 PoB notes describe the starter path; a 7/28 crit conversion is linked but not transcribed. The accessible PoB Archives mirror labels the guide 3.28 despite its 3.29 title/video links, so it is supplemental evidence only. The same notes differ on when to switch to Complex Trauma; the profile preserves those references, including level 90 and 15,000–20,000 Armour, as manual checks rather than an automatic readiness or safety threshold. The reported Heist rate has no sample or method and does not define whether an occurrence is an offer or item drop. Complete 1–100 progression, T16 readiness, map sustain, and boss-specific gates remain uncovered.
- **Validation:** Route-pack tests check exact selectors, source-backed coverage, inline mechanic links, and the estimate assumptions; the desktop workflow exercises profile selection, route links, missing-data handling, and the 900px viewport. Automated fixtures do not establish that the guide will fit every Boneshatter variant or that the checks improve player outcomes.

### Current implementation slice — SRS guide level snapshots

- **Context:** The SRS Guardian profile had only its level-90/five-link/2-Voidstone creator checkpoint even though the guide names earlier and later PoB variants.
- **Change:** Surface the guide's level 4–95 variants and level-99 character snapshot as ordered, source-linked references. Link the levels 4–95 checkpoints to their exact named trees in the linked Maxroll PoB, and add its level-100 MoM / Uber Pinnacle setup as a separate tree-linked review point. Keep the level-90 activity check connected to its exact checkpoint and the support-scaling explanation under the five-link check.
- **Evidence and limits:** The Mobalytics guide lists levels 4, 10, 14, 18, 22, 26, 30, 33, 40, 46, 50, 55, 60, 65, 70, 75, 80, 86, 88, 90, and 95 plus a level-99 character. Its linked Maxroll PoB has 22 explicitly level-labeled specs total: 21 between levels 4 and 95, plus a separate Level 100 Uber setup. This is sparse external coverage, not a continuous leveling route: levels 1–3 and intervals between variants remain unreconstructed. Quest, Ascendancy, gear, and live spectre state are not verified by PoB import.
- **Validation:** Pack tests assert exact ordered levels, source-reference coverage, and same-plan links; the desktop workflow verifies the next level from a player-entered level 1 and the inline explanation under the check. No player study has validated guide comprehension.

### Current implementation slice — reuse explicit PoB level labels

- **Context:** PoB preserves creator-authored passive spec names, but has no dedicated per-spec character-level field. Requiring manual level entry left useful authored metadata disconnected from the generic route model.
- **Change:** Convert only a leading `Level N` or `Lvl N` label into a medium-confidence review checkpoint for any imported build. Keep the checkpoint linked to that exact saved spec; accept a local player-assigned override; give source-reviewed route-pack links precedence and suppress duplicates.
- **Evidence and limits:** The label is imported PoB text, not live character state or independent proof of guide correctness. No levels are derived from spec order, node IDs, or traversal. Non-level titles and labels outside the supported prefix remain unassigned. The checkpoint only organizes a creator's saved setup; it does not add SSF instructions or infer a build-specific action.
- **Validation:** Parser and route tests cover supported label forms, level bounds, non-level variants, local overrides, next-checkpoint ordering, and pack-link de-duplication. Automated coverage does not establish that every creator uses level titles consistently.

### Current implementation slice — connect the SRS Atlas progression choices

- **Context:** The SRS plan already linked its below six-link check to the post-2-Voidstone strongbox tree, but left the guide's early sustain/Ritual tree and its Maven invitation path toward four Voidstones outside the route.
- **Change:** Add source-linked creator options for the 53-point early mapping tree, the 100-point Ritual/Abyss expansion toward Darkness Enthroned, retain the 117-point strongbox six-link route, and add the 103-point Maven boss-rush tree. Link the manual invitation-progress check to the Maven route.
- **Evidence and limits:** The guide describes the first tree as map sustain plus Ritual for Forest Warrior, the expanded tree as a way to seek an Abyssal Depth for Darkness Enthroned, Tree 2 as a post-2-Voidstone strongbox focus for a six-link, and Tree 3 as a Maven invitation/map route for four Voidstones in SSF. These remain source-authored choices and manual game-state checks. The guide supplies no drop rate, map-count, or time estimate for the listed farms; no tree is treated as a universal best option or a readiness verdict.
- **Validation:** Pack tests assert point thresholds, source URLs, stage labels, and the invitation check's exact route link. The desktop workflow opens the Maven route from that check and verifies its source evidence. This does not validate the guide's strategy in live gameplay.

### Current research plan — validate the explanation-to-route chain

- **Research question:** Can SSF players distinguish a guide claim from a PoB observation, explain why one check applies to the selected build, and find the cited action that addresses a below check?
- **Method:** Formative, moderated task walkthrough after the feature is implemented; this is a validation plan, not a report of completed sessions.
- **Participants:** Recruit 4–6 PoE 1 SSF players with varied familiarity, including newer and experienced players. Use three structurally different source-backed examples and one build with no mechanics link so the uncovered state is exercised. Do not collect account identifiers or private PoB codes.
- **Tasks:** Import/select ACTIVE and target setups; choose an activity; explain one below, matching, and player-confirmed condition; identify whether a source-backed route exists; open the route and state what remains unknown.
- **Signals:** Task completion, time to identify the linked route, whether participants correctly separate guide text from saved PoB facts, and whether they can explain why the check appears. Track false claims of live character verification as a counter-metric.
- **Limit:** Until sessions happen, the user-stated desire for an all-build companion and the existing code contracts justify the direction; they do not prove this inline relationship is easier for players.

## Wren — user journey, information structure, and language

### Current journey — identify an exact target-gem need

1. Import or select the saved ACTIVE and target PoBs and open the progression route.
2. Read the ranked build-gap row for the exact gem, its position in the target PoB, and any observed level/quality difference.
3. If an exact cited acquisition route exists, review it conditionally and confirm current ownership, mode applicability, and unlocks in game. Otherwise, read the gem-specific evidence needed before an SSF step can be supported.
4. Open the saved-skill comparison for details; keep its facts observational and do not interpret the role order as a switch recommendation or impact ranking.

**Information architecture:** Use the existing ranked build-gap summary for recognition, and keep full ACTIVE/target group details in the existing transition inspector. Do not add navigation. A generic legacy gap remains visible only when its source record lacks exact transition facts. Guide-authored mechanics explanations retain their separate placement directly beneath the specific check they explain.

### Current journey and structure — from selected goal to sourced action

1. Select the applicable progression-plan variant for the imported build; never combine claims from unselected alternatives.
2. Select a named content activity and compare its checks with the saved ACTIVE setup; a separate target PoB stays a separately labeled comparison.
3. For a check that explicitly references a mechanics statement, read the guide's explanation beside the observed value and its status.
4. Open the check's exact linked SSF route when one exists; keep missing inputs and absent route coverage visible.
5. If there is no linked explanation, preserve the existing check rationale and source without inventing a mechanic. If a value is missing, show `Not assessed`; if the fact is in-game only, show `Check in game`.

**Information architecture:** Keep the relationship inside the existing activity-check row. Do not add a navigation destination or move the guide's mechanics overview. The mechanics overview remains the source-authored model; a check's optional `mechanicsStatementId` is a local knowledge-pack reference to one statement in the same progression plan. Its check/profile identity already provides the activity context.

**Wireframe (low fidelity, structural review):**

```text
Guide activity check                         ACTIVE: Below guide check
  [check label]
  [ACTIVE observed value] · [guide threshold]
  [optional rationale]
  Why this matters to this build
    [linked guide mechanics statement title]
    [source-authored explanation]
    [source link]
  Related SSF route
    [route title] [Open route step]
```

When the relation is absent, omit the `Why this matters` block. Do not present an empty placeholder. The check status, target comparison, explanation, and route remain distinct pieces of evidence.

**Copy:** Use `Why this matters to this build` only for an explicit same-plan link. Keep the linked statement title and explanation in their source-authored wording; place its source link beside it. Avoid labels such as “AI analysis,” “proof,” “safe,” or “ready.”

### Current implementation slice — broader PoB recovery and skill-performance facts

- **Gap observed:** The pinned local PoB adapter compared damage, defense, and resistance facts, but omitted recovery and action-performance values that can matter differently across build archetypes and content targets.
- **User need:** Inspect the saved setup's reported life/ES/mana recovery and selected main-skill hit/critical chance and action rate in the same evidence panel, then make those facts available to narrowly sourced activity checks.
- **Scope:** Extend the existing allowlist from PoB v2.67.2 with net life/ES/mana regeneration, life/ES/mana leech rates, ES recharge, main-skill hit and crit chance, and skill action rate. Show them as Recovery, Damage, or Execution metrics; permit profile thresholds at the display precision; preserve ACTIVE-versus-target deltas.
- **Interpretation:** These remain values calculated from imported PoB settings, not live-character readings. They are only clues for a mechanic model: one recovery stat does not describe uptime, recovery access, avoidance, mitigation, or comfort in a particular encounter. No universal threshold or correction route is inferred.
- **Acceptance:** Only finite allowlisted PoB outputs are saved; the UI formats percentages, percentage-point changes, and per-second values clearly; exact cited thresholds can compare supported values; missing values remain unassessed; current route-profile checks remain narrow and source-backed.
- **Implementation status:** Implemented in the local calculation adapter, comparison panel, and story/E2E/unit fixtures. Broader mechanic inference, representative build coverage, and activity-specific route data are separate follow-on slices.

### Current implementation slice — the RF Chieftain Beyond block gate

- **Gap observed:** The RF T16 profile compared block values but left those checks unlinked. Pohx's 3.29 Atlas guidance says Beyond is very dangerous for RF and recommends running it only with a block-based setup; the plan had no activity-specific Beyond profile.
- **Evidence:** Pohx's current 3.29 RF Atlas page supplies the Beyond caution. The guide exposes a level-90 block variant. Pohx's FAQ pairs capped attack/spell block with recovery and describes a Shaper shield with 3–5% Life gained on block; the shield-crafting page recommends 4%+ and lists Pristine Fossil or Harvest Reforge Life as options.
- **Change:** Add a Beyond profile with a player-confirmed block-variant gate, saved ACTIVE PoB block comparisons, a player-confirmed life-on-block check, and a map-mod review. Link the applicable block checks to the exact level-90 variant checkpoint, which now includes the cited shield craft direction. A linked `player_check` can open its declared review step while remaining `Check in game`.
- **Interpretation:** PoB block chance/maxima are guide references, not a standalone Beyond threshold or comfort score. The app does not inspect the equipped shield, recoveries, selected map item, or the character in game. No fossil/Harvest roll odds are claimed. The T16 Life and Life Regeneration references now link to an optional boot route when below; the action is non-causal and does not establish T16 readiness.
- **Implementation status:** Source-backed data and route links are implemented. Broader defense-state parsing, exact craft outcome odds, Beyond sustain, and player comprehension remain uncovered.

### Current implementation slice — exact PoB skill identity

- **Gap observed:** Route matching uses class, ascendancy, and normalized gem names even though PoB import already preserves `skillId`. Name variants can weaken the precision of a source-reviewed plan match.
- **User need:** Let route authors match a specific imported main gem or require a specific active gem when their reviewed source applies to that exact skill identity.
- **Scope:** Add optional `mainSkillId` and `requiredSkillIds` selectors. The first resolves only the selected main active gem; the second checks all enabled gems in enabled groups of the active imported skill set. Keep class/name selectors and existing plans compatible.
- **Interpretation:** Treat PoB IDs as opaque, exact, case-sensitive strings. Missing IDs do not match. This increases selector precision; it does not infer mechanics, translate skill IDs into scaling/defense needs, or manufacture a route for an unsupported build.
- **Acceptance:** The importer retains IDs; a main selector resolves using the selected main-gem index; required IDs ignore disabled groups/gems and inactive skill sets; exact case differences do not match; equally specific ID-based variants still require player choice; old name-based plans remain valid.
- **Implementation status:** Implemented as an optional matching foundation. No bundled guide plan uses these selectors until its PoB IDs are verified against the cited build variant.

### Current implementation slice — PoB damage breakdown

- **User need:** When comparing a supplied current setup with a target setup, players need to see which PoB-calculated skills or damage components are represented in the build's damage output. One total DPS figure hides how a build actually deals damage.
- **Task:** Inspect each saved setup's PoB damage entries, with the associated skill part, trigger, source, and count when PoB provides them.
- **Placement:** Keep the breakdown in the existing PoB calculation panel, closed by default so the summary metrics and route remain primary. Show ACTIVE and target entries separately because their skill sets or configurations may differ.
- **Interpretation:** Preserve PoB's labels and values. Do not sum entries, calculate a cross-build winner, or call this activity readiness. Old snapshots without the breakdown remain readable and say that the detail was not saved.
- **Acceptance:** The panel identifies the setup and PoB version for each entry list; long lists remain bounded; empty and older snapshots explain why entries are absent; the detail is keyboard accessible and usable at the 900px minimum width.

### Current implementation slice — main-skill gem comparison

- **User need:** Players comparing a current setup with a target PoB need to see whether the same main skill and supports use different gem levels or quality, without mistaking a planned setup for live character state.
- **Task:** Review exact main-skill/support name differences plus parsed level and quality differences between the saved ACTIVE and target main groups.
- **Placement:** Keep the comparison in the existing route-step inspector beside the active and target skill groups.
- **Interpretation:** Compare a level or quality only when both saved records contain that value for the exactly named gem. Missing values are not matches. This is not an upgrade rating. Higher target levels/quality require reviewed PoE 1 progression data before the planner can give an SSF action.
- **Acceptance:** Level-only and quality-only changes appear, identical or incomplete records do not produce a false difference, multiple same-name gem facts are not paired ambiguously, and the detail remains readable at the 900px minimum window width.

### Current implementation slice — other skill-group comparison

- **Gap observed:** The ACTIVE-to-target comparison currently reads only the selected main skill group. A PoB's other skill groups can contain additional damage, movement, defense, curses, or trigger setup that the route otherwise omits.
- **User need:** See what the two saved setups actually contain across their selected skill sets before deciding whether a transition is needed.
- **Scope:** Compare exact named gems in non-main groups from each selected skill set, including group and gem enabled state, support classification, unclassified gem names, and socketed-in slot when supplied. Show the groups side by side in the existing skill-transition inspector and surface target-only/ACTIVE-only names.
- **Interpretation:** These remain saved-PoB observations. Do not assign a tactical role, call a difference an upgrade, or claim the gems are socketed on the live character. A newly named target gem requires reviewed PoE 1 acquisition/progression data before the route can give steps; group ordering and display-label-only changes do not create a difference.
- **Acceptance:** A non-main-only change creates a review step; the inspector shows exact ACTIVE and target groups, including source enabled-state facts; reordered or relabeled identical groups do not create false differences; unknown skill purpose and missing progression guidance remain explicit; the detail fits at the 900px minimum width.
- **Implementation status:** Implemented. Unit tests cover non-main-only changes, unknown gem classification, new-name data requirements, and label/order-only equality; the Electron workflow checks desktop and 900px inspector layout.

### Current implementation slice — bounded item-roll comparison

- **Gap observed:** Complete ACTIVE and target item text can expose two different raw lines for the same stat pattern, leaving players to match the values manually. An exact-string-only view makes a changed roll look like an unrelated removal and addition.
- **User need:** See which imported item lines have the same wording but different numeric values, without the app pretending it knows an affix tier or whether the target is better.
- **Scope:** Match exact normalized lines first. Pair a remaining numeric-line pattern only when the wording, signs, units, and number count match and there is exactly one candidate on each side. Preserve original text and leave repeated/ambiguous lines in the existing side-only lists.
- **Interpretation:** This is a comparison of saved PoB item text. It does not confirm current character gear, parse affix IDs, evaluate build value, or produce a farm/craft recommendation.
- **Acceptance:** Unique roll changes appear together under explicit ACTIVE/target labels; duplicate patterns, sign/unit differences, partial item text, and unmatched wording stay unresolved or in the raw side-only lists; the result never labels an item an upgrade.
- **Implementation status:** Implemented with deterministic matching and a paired row that stacks at the minimum window width. This is a generic observation step, not broad build-mechanics understanding.

### Current implementation slice — surface target PoB item differences in diagnosis

- **Gap observed:** Equipment comparisons were available in the route inspector, but target-only and changed slots could be absent from the diagnosis unless a separate item goal represented them.
- **User need:** Notice which saved target items differ, see a small amount of exact PoB evidence, and open the full comparison without mistaking it for a recommendation.
- **Scope:** Show changed and target-only item comparisons beneath a matching open item-goal row, or in a separate unranked diagnosis section when no open goal matches. Show the target item, slot, up to two imported modifier-line observations, and an action to open the existing comparison.
- **Interpretation:** These are saved ACTIVE/target PoB observations only. They are not live gear gaps, upgrade judgments, build-value signals, or farm/craft actions. Keep guide mechanics explanations inline under their explicitly linked checks; this item summary does not replace or alter those relationships.
- **Acceptance:** A matching goal provides context without changing its rank; goal-linked comparisons are not duplicated in the separate section; target-only and changed comparisons remain ordered by route step; ACTIVE-only, unresolved, or target-less rows do not appear; evidence is truncated only for display and the inspector retains full details; the observation does not affect route focus.
- **Implementation status:** Implemented with unit, Storybook, and Electron workflow coverage. No player study has validated whether this summary improves comparison discovery.

### Current implementation slice — rank selected target passive-tree differences

- **Gap observed:** The route already computes exact node-ID additions and omissions between saved PoB trees, but the ranked build-gap list did not surface the selected target's tree difference. Target PoBs can also contain alternate tree specs, so ranking every one would imply an unsupported choice.
- **User need:** See whether the intended saved target tree differs from the saved ACTIVE tree and open the exact node list without treating additions as an upgrade recommendation.
- **Decision:** Compare the target spec marked active in PoB, or its sole spec, and name that target PoB spec in the ranked row. State whether it was marked active or was the only spec; call differences target-only and ACTIVE-only node IDs. Preserve alternate specs for route-pack checkpoint references, but keep them out of ranked diagnosis. If multiple target specs have no unique active spec, ask the player to select one in PoB and reimport. The selected tree can be compared from node IDs when its recorded tree version matches ACTIVE; local node names and topology-based traversal remain optional supporting detail. Gap ordering reflects evidence status and available actions, not build impact.
- **Interpretation:** The difference describes two imported PoB snapshots. It does not inspect the live character, value nodes, estimate respec cost, or generate an optimized allocation path. Unknown or mismatched versions and missing ACTIVE tree data stay as data needs.
- **Acceptance:** Same-version selected-tree deltas appear in ranked gaps with added/omitted counts; aligned trees and alternate target specs do not. Optional missing path-order data does not block the exact comparison. Ambiguous target selection produces one clear input request, not arbitrary per-spec comparisons. The gap opens the existing tree detail, and at 900px the row remains readable without horizontal overflow.
- **Validation:** Unit tests cover selected-spec choice, ambiguity, alternate exclusion, alignment, version mismatch, missing ACTIVE data, and optional topology. Storybook shows difference and needs-selection states; the desktop workflow opens the exact node list. These checks validate wiring and presentation, not whether the player considers a particular node allocation better.

### Current implementation slice — turn the SRS spectre gate into an SSF setup route

- **Gap observed:** The SRS four-Voidstone profile repeated the guide's phrase “decent spectres,” but did not name the guide's core spectres, explain their roles, or open an acquisition/setup route.
- **User need:** See which guide lineup to review, why those spectres support this build, and where the guide says to find them without treating imported PoB data as live spectre state.
- **Scope:** Keep one player-confirmed four-Voidstone check. Link its exact source-authored spectre explanation inline and add a same-plan setup action for Carnage Chieftain (Act 2), Host Chieftain (Act 6), and Forest Warrior (Ritual), plus the guide's optional Ritual replacements.
- **Interpretation:** The route describes the guide's named choices and roles. The current active corpses remain unknown to the app; no Ritual yield, exact Act-zone location, or time estimate is inferred. Aspirational replacements remain optional.
- **Acceptance:** The same-plan action appears from the check, preserves `Check in game`, cites the guide, shows the guide-authored effects directly beneath the check, and remains readable at 900px without changing other activity checks.
- **Implementation status:** Implemented in the SRS route pack and four-Voidstone activity workflow. Automated tests cover the source link and responsive check/action flow; no player study has validated comprehension.

### Current implementation slice — connect SRS support quality to its explanation and route

- **Gap observed:** The SRS four-Voidstone guide requires 20%-quality support gems, but the check gave no reason for the requirement or supported way to budget and raise quality.
- **User need:** Understand why the support gate matters and turn a saved-PoB quality difference into a practical SSF action.
- **Decision:** Place the guide's support-multiplier explanation inline under the exact quality check, show separate estimated Prism needs from each saved ACTIVE/target PoB when support roles and quality are complete, state that stash quantity is unknown, and label the same-plan route for ACTIVE.
- **Presentation:** Keep ACTIVE and target labels in the adjacent status column instead of repeating them in each estimate. Use compact summaries while retaining the saved-PoB estimate, affected gem, and unknown-stash note; state the in-game-quality boundary once in the check rationale.
- **Scope:** Apply the PoE 1 1%-per-Prism rule to each below-target support, include the 40%-combined-quality vendor recipe, and require in-game confirmation before spending.
- **Interpretation:** The estimate is a saved-PoB budget, not live gem or stash inventory. If support quality/role facts are incomplete, do not show a total. The sources supply no recipe-feedstock rate, map count, or time estimate; do not imply acquisition speed.
- **Acceptance:** ACTIVE and target budgets remain separate; incomplete support facts withhold the total, while a known low-quality gem can still show a lower bound and open the route; the guide explanation and source appear under the check; route steps cite both sources and retain inventory/rate limits; layout works at 900px.
- **Implementation status:** Implemented in the SRS profile with unit, route-pack, and desktop workflow coverage. No player study has validated the explanation or estimate wording.

### Current implementation slice — guide-authored build mechanics

- **User need:** Players need the reason a guide's setup works, not just a list of required items or a level gate.
- **Task:** Explain a selected guide build's offense, defense, and execution model in plain language, with the relevant source beside each explanation.
- **Placement:** Add a collapsed “How this build works” disclosure to the progression route only when one exact progression plan is selected.
- **Interpretation:** The first Thy SRS Guardian profile describes what its guide says about minion damage scaling, defense layers/upkeep, and the play pattern. It is authored source knowledge, not an inference from the ACTIVE PoB or current character. Equally specific unselected variants must not contribute mechanics claims.
- **Acceptance:** Every statement cites a declared pack source; missing, invalid, or empty profile data is rejected; ambiguous plan selections expose no mechanics profile; links open through the app's trusted-link handling; the detail fits at the 900px minimum width.

### Current implementation slice — mechanics context at activity checks

- **Gap observed:** Guide mechanics and activity checks appeared in separate route sections, so players had to remember which build explanation supported each requirement.
- **User need:** Understand why an activity gate matters to the selected guide build at the moment they review that gate.
- **Decision:** Keep the full mechanics disclosure and place a compact linked explanation inline under only the readiness checks that the same guide plan explicitly associates with it.
- **Interpretation:** `mechanicsStatementId` is optional, exact, and scoped to one progression plan. Import rejects missing or malformed targets; no relation is inferred from labels or shared wording. The UI keeps the guide's title, explanation, and source links together. Existing status, ACTIVE/target comparison, ordering, and route behavior remain independent.
- **Acceptance:** Older packs without links continue to load; linked explanation and citations appear directly under the matching check; unknown or cross-plan IDs fail pack parsing; the content remains readable and keyboard accessible at 900px; no readiness conclusion or remediation is inferred from the explanation.
- **Implementation status:** Implemented for the SRS six-link check and the RF Chieftain's early-sustain and map-mod checks; verified by parser and desktop workflow tests.

### Current implementation slice — selected activity target

- **User need:** A player preparing for one activity needs the route to focus on that goal instead of presenting every guide profile as equally relevant.
- **Task:** Choose one available map, boss, or farm profile for the selected build and progression variant, then review its evidence and next supported correction.
- **Placement:** Put a native activity selector above the build-specific guide checks. Show only the chosen profile while selected; retain the all-profiles view when no target is chosen.
- **Interpretation:** Remember the choice locally per build, guide pack version, and progression variant. A below check steers diagnosis only through an exact linked route-pack action. Missing facts become data needs; an unlinked gap stays uncovered. A target is not an aggregate readiness score or a guarantee of comfort.
- **Acceptance:** Changing the target updates the diagnosis, direct remediation opens the linked route step, clearing the target restores the generic route focus and all profiles, and the choice is isolated from other builds or guide variants.

### Current implementation slice — current and target activity evidence

- **Gap observed:** A selected route plan is matched to the NEXT/INTERESTED PoB, but its activity checks reported only the ACTIVE setup. Players could not tell whether the imported target itself met the guide's same cited criteria.
- **User need:** Compare the current setup with the selected target against one named source check without confusing either with live game state.
- **Scope:** Keep the ACTIVE check as the input to the existing route diagnosis. When a separate NEXT or INTERESTED build is selected, independently evaluate comparable level, gem, and saved PoB check facts for that target and show both role-labeled results together.
- **Interpretation:** Target comparisons are saved setup observations. They do not become current character evidence, fulfill in-game player checks, declare an upgrade, or override the route's ACTIVE-based remediation behavior. Missing or unsupported target facts remain not assessed.
- **Acceptance:** A target that meets a check can be distinguished from an ACTIVE setup below it; the reverse is also clear; no duplicate target result appears when the ACTIVE build itself is selected; player checks remain singular; the extra row fits desktop and the 900px minimum width.
- **Implementation status:** Implemented for guide activity profiles. Broader checks still require patch-scoped evidence, and no player study has validated the wording.

### Current implementation slice — direct corrections for activity references

- **Gap observed:** Readiness checks could link only to acquisition routes, craft plans, checkpoints, and Atlas strategies. A guide reference such as a Life or regeneration value could be compared against ACTIVE PoB data but had no direct route when no named target item caused it.
- **User need:** Give a player a practical, sourced SSF action to review from the exact below-check, even when the action does not start from a target item goal.
- **Scope:** Add a progression-plan `readinessActions` collection and an exact `{ type: "readiness_action", progressionPlanId, id }` reference. Validate the reference against the same plan, materialize the action only when its ACTIVE check is below or requires a player check, and deduplicate one action linked by multiple checks. Keep the check explanation inline beneath the check.
- **Interpretation:** The action is a curator-authored option, not a cause attribution, guaranteed outcome, or universal fix. Target-only and not-assessed results do not create current-character routes. Sources, stage, prerequisites, farm focus, steps, stop condition, and cautions stay inspectable; no probability is inferred when no data supports one.
- **Acceptance:** The Pohx RF T16 Life and Life Regeneration references resolve to one optional self-found Essence-of-Greed boot route. A changed ACTIVE PoB is the basis for the `below` result; matching, missing, or target-only facts do not materialize the action. Exact same-plan validation and direct diagnosis links are covered by regression tests.
- **Implementation status:** Implemented for the two Pohx RF guide references. The source values remain guide references rather than required T16 thresholds, and no player study has validated route suitability.

### Current implementation slice — patch-scoped modifier text resolution

- **Gap observed:** Equipment comparison preserves raw PoB item lines but cannot map a line to a patch-specific modifier candidate. That leaves the planner unable to distinguish a known item requirement from similar-looking or ambiguous text, and blocks sourced craft-method enumeration.
- **User need:** Turn an imported item's exact modifier wording into a reviewable candidate when the patch, base/item class, item level, value range, and provenance support it; keep uncertain lines visible without guessing.
- **Scope:** Add a local, versioned PoE 1 reference schema and a deterministic literal-template resolver. Capture the item class explicitly from PoB item text and accept optional base, exact unique-name, item-level, and numeric-range restrictions. Return matched, ambiguous, unmatched, missing-context, needs-review, or patch-mismatch outcomes with candidate IDs and source references.
- **Interpretation:** The resolver does not fetch data, assign build value, call a candidate an upgrade, or produce a craft route. Only reviewed records with approved local-use provenance can be returned as matched. Similar wording is not a match. Synthetic test fixtures exercise the contract; no unreviewed third-party game data is bundled.
- **Acceptance:** Exact templates resolve only in the matching patch and item context; ambiguous candidates remain multiple; unmatched lines remain raw; item-level/value restrictions and missing context are explicit; invalid source references and unsupported template syntax are rejected; item class is retained from the imported PoB.
- **Implementation status:** Resolver and parser coverage implemented and connected to the saved equipment comparison. The player imports a focused local snapshot and confirms its patch for the ACTIVE/target pair; the app does not fetch or bundle game data.

### Current implementation slice — expose source tier and normal base-pool evidence

- **Gap observed:** Exact modifier IDs and values still do not tell a player which source-declared tier range the line falls in or whether the candidate is present in the normal spawn pool for the imported base.
- **User need:** See exact, source-provided item evidence and distinguish a raw spawn weight from a state-aware craft estimate or better-build judgment.
- **Scope:** Add optional source-provided tier labels, value bands, modifier groups, ordered spawn/generation weights, and exact base tag records to the local snapshot schema. Resolve only the first matching base-tag spawn weight and surface excluded, normal-pool, and unresolved states in the existing candidate inspector.
- **Interpretation:** Tier labels are never inferred from IDs or values. A positive normal base-pool weight alone is not a craft probability; the follow-up Exalted estimate applies conditional weights only when exact ACTIVE tags and complete base/item-level pools are present. Method-specific rules outside that one add remain unsupported. Do not change build-gap ranking or claim an upgrade.
- **Acceptance:** Older snapshots still parse; invalid weights and duplicate bases are rejected; spawn-weight tag order is preserved; zero weight is distinct from missing data; conditional weights stay unresolved in source-only rows and are evaluated only by the complete-pool single-add model; source label, value band, pool evidence, and their limits fit at minimum width.
- **Evidence:** RePoE documents modifier groups, ordered spawn weights, generation-weight multipliers, base tags, and format changes. Its README credits GGG as the owner of game data. We do not fetch or bundle its files; the local schema records user-imported source facts and does not establish rights or accuracy.
- **Implementation status:** Implemented in the local parser, equipment comparison, Storybook, and synthetic Playwright fixture. Real-data tier and pool correctness remains unverified until a reviewed, permitted snapshot is available.

### Current implementation slice — estimate one Exalted Orb add

- **Gap observed:** A source-provided spawn weight did not account for the current item's occupied groups, open prefix/suffix slots, tags contributed by existing modifiers, or conditional generation weights. Players could inspect a candidate but still had no chance estimate for a simple single add.
- **User need:** Compare one practical Exalted Orb add against exact target-only modifier IDs using the player's current saved item state and a source-reviewed normal pool.
- **Scope:** Add optional `affixType` and `addsTags` modifier fields plus `normalAffixPools` keyed by exact base, item class, item level, and prefix/suffix. When both complete saved items resolve exactly, estimate the chance that one standard Exalted Orb adds any target-only modifier still eligible on ACTIVE. Apply ordered spawn weights, generation multipliers, existing modifier groups, and rare-item affix capacity. Show the result, patch, item context, source links, or one specific missing-data reason inside the equipment comparison.
- **Interpretation:** This is a per-single-add estimate from the imported ACTIVE item state, not the odds of finishing the target item, a recommendation to spend the orb, an item-value judgment, or a route-ranking signal. Recalculate after each add because state changes. Do not bundle or fetch modifier data.
- **Acceptance:** A complete synthetic pool produces the expected weighted ratio; occupied groups and full affixes are excluded; current item-added tags affect ordered weights; partial/missing pools, unresolved lines, patch mismatch, unsupported item state, and unreviewed source records do not produce a number; the explanation and source remain readable in the 900px inspector.
- **Evidence:** RePoE documents ordered spawn weights, generation-weight percentages, `adds_tags`, and exclusive modifier groups. Its current data source and format remain community-maintained; local source and completeness fields are declarations and are not independently verified by the app.
- **Implementation status:** Core estimator, route comparison data, component display, and synthetic unit coverage are implemented. Desktop Playwright covers the confirmed and unavailable states at 900px and 1440px. Only synthetic modifier data has been exercised; a permitted, patch-verified real snapshot is still needed before describing estimates as validated against live game data.

### Evaluation finding — selected-activity gaps need a clear order

- **P2, H6 recognition / task success:** The selected activity changes the main route focus to one linked below-check action, while the full check list stays in guide-authored order. When several checks are below, players must scan the profile to find which gaps have a ready route and which lack a correction. This slows the core task of choosing an SSF action.
- **Evidence:** `diagnoseProgressionRoute` selects one exact linked action; `ReadinessProfilePanel` lists every check but does not rank them. Existing checks already distinguish ACTIVE, target, below, missing, and player-confirmed states.
- **What works:** Exact route references, ACTIVE-versus-target comparison, evidence links, and explicit uncovered states are already present; keep these contracts.
- **Decision:** Keep the order explicit and source-bounded. A reviewed pack may classify a check as a target gate, build requirement, comfort support, or reference. Rank by that guide role first, then by route availability and source order within a role. Unclassified checks follow the classified groups and keep the existing availability-first order among themselves. Keep target PoB results informational, and never compare raw distances across unlike units or call the list a universal readiness, build-value, or farming-efficiency score.

### Current implementation slice — rank selected-activity gaps

- **User need:** After choosing an activity, quickly identify each confirmed below-check and whether a reviewed SSF response exists.
- **Scope:** Add a ranked activity-gap list to the route diagnosis summary. Each row carries the guide check, ACTIVE result, optional target result, exact open route options, missing route input, and evidence-coverage state.
- **Ranking:** A curated `guidanceRole` orders target gates, build requirements, comfort support, and references. Within each role, ready exact cited actions precede routes needing data, then uncovered checks; guide order breaks ties. Unclassified checks follow those role groups and retain route-status ordering, then guide order. Not-assessed and player checks are not recast as confirmed gaps.
- **Acceptance:** Multiple below checks sort deterministically; role, ACTIVE result, target result, and route state remain visibly distinct; the focus opens the highest-ranked gap with a ready action, even when a higher-ranked gap has no ready action; target comparison never changes rank or current diagnosis; route alternatives are not scored for efficiency.
- **Implementation status:** Implemented in route diagnosis, the ranked activity summary, bundled guide packs, Storybook, and unit coverage. The role is review metadata for one source-linked profile, not a universal score or a claim that a route is safe or efficient.

### Current implementation slice — rank target skill gaps

- **Gap observed:** Exact source-backed target-only gem routes were materialized in the route, but they had no row in the ranked build-gap summary. If item goals were also present, the unscoped gem route could be omitted from the summary entirely. Unsupported gem acquisition or level/quality progression appeared only in the skill-transition inspector.
- **User need:** In the same current-versus-target route summary, see which target-only gems have an exact SSF route to review and which target gem differences still lack progression data.
- **Scope:** Add one ranked row per exact target-only gem, group its cited acquisition routes, and split missing acquisition/progression evidence into a named `needs_data` row per exact gem. Include the saved ACTIVE→target level/quality delta when present. Keep item goals, target gem rows, and data gaps in one build-gap list.
- **Ranking:** Use the existing status-first ordering and explicit item-goal priority only for item goals. Within equally available gem gaps, order selected main skill, its supports, other configured groups, then unavailable PoB role. This is structural recognition, not a mechanics or build-impact judgment. Activity-check ranking and target-PoB activity results keep their existing separate contract.
- **Interpretation:** A target-only saved gem does not mean the live character lacks it. A cited route remains conditional on ownership, patch/mode applicability, quest state, and any in-game requirements. A `skill_transition` remains an observation, not an instruction to switch setups.
- **Acceptance:** Same-gem routes appear once with their options; target-only routes remain visibly conditional; each exact unmatched gem or higher target level/quality appears as a separate data gap with the gem's PoB role when available; the missing-evidence text names only that gem; no skill gap receives an item-priority score; item-goal ranking is unchanged.
- **Implementation status:** Implemented in deterministic diagnosis, the ranked summary, Storybook, unit tests, and the full Electron workflow; desktop and 900px screenshots verify order, labels, and per-gem missing evidence. The E2E flow keeps mechanics explanations inline beneath their explicitly linked checks. No SSF player study has validated whether structural role order matches player prioritization.

### Evaluation finding — a generic gem-data row hides the affected target

- **P2, H6 recognition / task success:** One “Target gem progression” row makes the player open the transition inspector to discover which named gem needs an acquisition route or reviewed level/quality data.
- **Evidence:** The imported ACTIVE/target PoB comparison already records exact gem names, the selected main-skill/support group, other configured groups, and matched level/quality deltas; diagnosis previously collapsed the curated-data requirement into one generic row.
- **What works:** The status already withholds unsupported progression advice; saved target gems are kept distinct from live ownership; exact cited acquisition routes remain conditional and source-linked.
- **Decision:** Name each data gap by exact gem and show only that gem's missing evidence. Use the imported target PoB group to label main skill, main-skill support, other configured gem, or unavailable role. Sort equal-status gem rows by this structural position after action availability and item-goal priority. Do not infer mechanics or damage importance.
- **Evidence limit:** Automated fixtures demonstrate discoverability and deterministic order; no player session has validated that this cue matches how SSF players prioritize gem changes.

### Evaluation finding — target-only gems lack a general vendor check

- **Scope:** The current/target PoB journey after importing local gem route data; this was a source review and code walkthrough, not a player study.
- **P2, H6 recognition / task success:** The separate gem reference had one exact Spark/Siosa route. A target-only gem from another build showed no acquisition option even when a source described Lilly Roth's broad drop-enabled gem stock, so the player had to leave the app to discover whether a common vendor path existed.
- **What works:** Exact routes remain source-linked and conditional; the app already separates target PoB structure from current gem ownership and exposes unsupported gem data.
- **Decision:** Add a generic `anyGem` selector only for cited vendor-stock checks. The pack must state eligibility, mode, quest, and exclusions. The action must ask the player to verify the exact gem in stock before buying; it cannot imply all target-only gems are sold or supply gem-level/quality progression.
- **Evidence limit:** The linked PoE Wiki pages describe Lilly's stock and exception categories, but this does not verify any player's quest completion, game mode, or exact current vendor inventory.

### Current implementation slice — conditional Lilly Roth stock check

- **User need:** For a target-only gem on an otherwise unsupported build, get a useful in-app next step for checking the widely available Act 6 gem vendor without being told to buy an unavailable variant.
- **Scope:** Extend route-pack acquisition matching with an explicit `match.anyGem: true` selector for vendor checks only. Require `appliesWhen`; reject combined exact and generic selectors; keep generic checks out of item-goal matching. Add a source-linked Lilly Roth check to the 3.29 gem reference beside the earlier exact Spark/Siosa option.
- **Interpretation:** A generic check means “inspect Lilly's stock for this exact gem.” It is not an exact vendor-eligibility match or a gem-leveling route. Drop-only, vendor-recipe-only, Vaal, Transfigured, and Ruthless cases remain outside this candidate's applicability.
- **Acceptance:** The new option appears for an unfamiliar target-only gem; the exact Spark route remains available and precedes the later Act 6 fallback; the selected route displays eligibility and its source; a vendor check never satisfies an item goal; malformed generic selectors fail import validation.
- **Implementation status:** Implemented in the route-pack matcher and 3.29 gem reference. Automated UI coverage verifies an unfamiliar target-only gem opens the cited Lilly check; no player session has measured whether this removes the need for an external gem lookup.

### Current implementation slice — Baby Exile Assassin transition route

- **User need:** A player following a source-backed starter wants to know when its guide author considers a switch to Lightning Strike plausible, and which saved gem facts and in-game gates still need attention.
- **Evidence:** Baby Exile's 3.29 SSF sheet and linked Reddit comments describe a PConC-to-Lightning Strike transition, multiple early/midgame Atlas trees, and the author's build explanation. The sources distinguish requirements from preferences and do not publish a complete campaign route or universal boss thresholds.
- **Scope:** Add one partial Shadow/Assassin profile selected by PConC. Compare exact Vaal Lightning Strike level and quality in the selected active skill groups; calculate the claw's displayed Weapon 1 elemental DPS from complete saved-PoB properties, while tincture, Pierce, and additional strike-target gates remain player-confirmed. Include the source's separate early and midgame Atlas options and mechanics explanation. If a selected target has no direct profile match, allow the exact ACTIVE plan to carry forward only when class and ascendancy match.
- **Interpretation:** The transition gates are guide-authored conditions, not an automatic swap recommendation. Saved PoB gem facts do not establish live ownership or setup readiness. The same-archetype fallback supplies relevant guide context; it does not assert that the target build itself matches every selector.
- **Acceptance:** A PConC ACTIVE build loads the pack, and a same-class/ascendancy Lightning Strike target sees its gem comparisons; exact named-gem checks remain unassessed on duplicate, disabled, absent, or missing-value facts; the player gates remain distinct; unrelated archetypes receive no inherited plan.
- **Implementation status:** Implemented with a bundled partial pack, deterministic matching and readiness checks, a desktop Playwright workflow at desktop and 900px viewports, and route-pack documentation. At that stage, it had no campaign checkpoints, claw acquisition/craft route, farm yield, or boss-readiness claim; the later Essence-to-claw slice below adds one limited action. No player study has validated the wording.

### Current implementation slice — explain linked Assassin transition gates inline

- **User need:** A player reviewing the PConC-to-Lightning Strike gate should see the guide's reason beside the exact condition it supports, instead of opening a separate mechanics overview and trying to remember the relationship.
- **Scope:** Link the rough elemental-DPS claw gate to the guide's minimum-investment explanation. Link the Vaal Lightning Strike level/quality checks and Prismatic Tincture check to the creator's single-target burst explanation. Render these existing same-plan statements inline below their checks.
- **Interpretation:** These remain guide claims and saved-PoB comparisons, not inferred live gear or damage. The claw range is not a universal threshold, and the creator's 20/20 gem condition is not an app-calculated breakpoint. The source lists Pierce and an additional strike target as transition conditions but does not explain their separate effects, so those checks remain unlinked rather than receiving guessed mechanics.
- **Acceptance:** The linked checks show the exact cited explanation directly beneath the check; player-check and ACTIVE/target statuses do not change; the two checks without a supported mechanics explanation remain unlinked; the same-archetype fallback and unrelated-build matching remain unchanged.
- **Validation:** The route-pack parser test verifies exact same-plan links and intentionally unlinked checks. The Baby Exile desktop workflow verifies the inline text, source, player-check status, and layout at 900px and 1440px. This is automated evidence, not a player study.

### Current implementation slice — SSF Essence route for the Assassin claw gate

- **User need:** A player who meets the guide's other early transition checks still needs a practical self-found route toward its rough elemental-DPS claw target.
- **Evidence:** Baby Exile's 3.29 sheet labels a separate 43-point Essence-and-sustain Atlas opener; the linked discussion describes a 400–500+ elemental-DPS claw as a rough transition gate. The PoE Wiki says Essence of Wrath guarantees a flat Lightning Damage weapon prefix, and Lightning Strike uses weapon and added damage.
- **Scope:** Link the claw check to an optional farm-and-craft action that surfaces the creator's separate Essence Atlas choice and one Wrath-essence roll route.
- **Interpretation:** The added Lightning prefix is a craft property, not proof that the resulting claw is better. The property calculation uses complete saved-PoB Weapon 1 claw ranges and attack rate when available; it does not measure skill DPS, evaluate upgrade value, estimate Essence yield, or compare efficiency. The creator's claw range applies to this build transition; other checks and transition timing remain separate.
- **Acceptance:** The linked action appears for a below calculation or manual fallback; its steps and citations name the guide's Essence Atlas option and Wrath prefix. No odds or attempt count are shown.
- **Validation:** Automated pack-parser and desktop workflow checks verify the action link, source-backed instructions, manual fallback, and status preservation. This is not a player study.
### Current implementation slice — calculate the Assassin claw reference from saved PoB properties

- **Gap:** The transition's claw condition is always a manual `Check in game`, even when the imported saved PoB contains complete weapon damage and attack-speed properties. The player must leave the route to perform arithmetic already supported by the import.
- **Task:** Compare the exact saved `Weapon 1` claw's displayed elemental damage ranges and attacks per second with the guide's rough lower reference. Show the observed inputs and arithmetic directly under the check.
- **Decision:** Use 400 elemental DPS as the lower comparison point for the guide's approximate 400–500+ range. Keep the guide attribution and transition context visible; this is not a universal threshold, an overall readiness score, or a claim that switching is correct.
- **Data contract:** Read only one complete `Weapon 1` item explicitly classified as `Claws`, with exactly one `Elemental Damage` property containing one to three parseable min–max ranges and exactly one positive `Attacks per Second` property. Sum the average of each range and multiply by displayed attacks per second. Do not reconstruct modifiers or import PoB source code.
- **Fallback:** Missing, duplicate, malformed, incomplete, or non-claw item data stays `Check in game` and retains the existing Essence action. Never turn missing data into zero. A selected target PoB is assessed independently and never replaces ACTIVE-based diagnosis.
- **Evaluation findings:** P2/H6 recognition: current manual-only state hides usable saved-PoB evidence. P2/H1 status: a calculation must state which saved setup it describes and show its input values and comparison point. Preserve inline mechanics rationale, citations, status text, and route availability.
- **Acceptance:** Unit tests cover valid one-, two-, and three-range inputs, threshold boundary, malformed/duplicate/missing/incomplete properties, wrong slot/class, and separate ACTIVE/target values. The desktop flow verifies the inline formula, unchanged route behavior on a below/manual result, and no horizontal overflow at 900px.
- **Evidence limit:** Path of Building Community's item calculation averages each elemental min–max range, multiplies by weapon attack rate, and sums elemental types. SSF Companion's calculation reproduces that arithmetic from rounded imported property values; it is a saved-item property estimate, not skill DPS or a live character reading. Source: [Path of Building Community `Item.lua`](https://github.com/PathOfBuildingCommunity/PathOfBuilding/blob/dev/src/Classes/Item.lua).
- **Implementation status:** Implemented for the Baby Exile Assassin check with an explicit ACTIVE/target comparison and `Check in game` fallback. Parser, calculation, missing-data, target-separation, desktop route-link, and 900px layout tests cover this slice; this is automated evidence, not a player study.

### Brain implementation strategy

Do not wait for a complete universal model before implementing the build-to-route capability. Build it as testable slices: normalize saved PoB facts; resolve only evidence-backed build mechanics; compare against one named, patch-scoped activity profile; rank only source-reviewed gaps; connect each gap to a farm, craft, setup, or explicit data need; then validate the full loop on more build variants. Unsupported mechanics and missing evidence stay visible instead of being guessed. Broaden guide and build coverage after each slice works end to end.

### Core journey

1. Import or select the player's current/ACTIVE setup and chosen target build. Name which snapshot is planned gear and which is the player's current reference.
2. Choose the goal activity: map tier/strategy, individual pinnacle or Uber boss, Valdo's map, Nightmare map, or another named farm. Let a player choose a comfort preference such as “attempt,” “steady,” or “low-friction” rather than deriving it from level alone.
3. Resolve the build into a mechanic profile: damage delivery, scaling axes, uptime/setup, conversion/ailments, defensive layers, recovery, mobility, utility, gear/gem dependencies, and alternatives.
4. Compare the current snapshot with the selected content profile. Show satisfied gates, likely constraints, and unknown facts in separate rows.
5. Rank self-found routes that address the largest relevant gap: farm inputs, craft the upgrade, change a build variant, improve execution/setup, or select a more sustainable activity.
6. Show the route's requirements, source, patch, attempt budget/odds where modeled, and the point at which the player can reassess. Keep progress local and correctable.

### Route information architecture

Keep this inside the Progression route. Use the selected build and activity as the context. The hierarchy is:

`Build variant → content target → readiness profile → current fit → gaps → SSF route → evidence and update date`.

Each content target can contain independent checks for:

- damage and damage uptime for that activity;
- defenses, recovery, ailment/curse handling, and encounter-specific hazards;
- movement, clear, targeting, and required player actions;
- gear, gems, passives, and build mechanics that the guide treats as required versus optional;
- access cost, map/fragment input, Atlas setup, material/gear farm, sustain loop, and stop/pivot condition;
- explicit map-mod restrictions or encounter variants.

Do not compress these dimensions into a universal readiness score. Prefer a direct summary such as “Meets this guide's 2-Voidstone gates” with the unmet 4-Voidstone gates below it.

### Estimate and copy hierarchy

Lead with the actionable estimate, then its method and source. Examples:

- **About 25% within 3 attempts** · calculated from a 1-in-11 per-attempt source rate.
- **Estimated 3–8 attempts** · simulation sample and approximate interval available in details.
- **Likely comfortable for the selected T16 strategy** · 2 profile requirements met; one gear gate remains.
- **Needs a stronger boss setup** · damage uptime is below the selected guide profile; inspect the build-specific reason.

Put the concise inputs and assumptions directly beside the estimate; full source links and model details remain expandable or in the existing evidence area. Avoid repeated “not guaranteed” statements that add no decision value. Use “estimated,” “observed,” and “calculated” consistently to distinguish the source of a number.

## System and knowledge model

### Knowledge graph

```text
Patch / league rules
  → build archetype and exact variant
    → content target and selected comfort profile
      → sourced requirements and current-build comparison
        → relevant gap
          → SSF acquisition / craft / Atlas / execution route
            → cost, odds, sustain loop, stop condition, reassessment
`

Represent player/build observations separately from official game facts, guide claims, and model output. A content profile is scoped to its patch and exact variant selectors. A new guide does not silently replace the route currently selected by the player.

### Build model

The future build model should capture the mechanics that change the right recommendation: hit vs. damage-over-time, attack/spell/minion/totem/trap/mine delivery, damage scaling and conversion, ailments/penetration/curses, boss vs. clear uptime, reservation/resources, defensive layers and recovery, mobility, mandatory vs. optional uniques, rare-item targets, and viable transition variants. Imported target gear now preserves repeated unique/base copy counts across slots, so its acquisition gap reflects a target that equips two copies. PoB text parsing alone is not enough to infer all build mechanics correctly.

Use Path of Building calculations where practical instead of rebuilding a second general-purpose damage engine. Run a licensing and adapter spike first: PoB advertises detailed offense/defense calculations and support for most, not all, modifiers, while its repository includes third-party license terms. Preserve unsupported-mod signals and compare representative outputs with the same PoB version. Do not imply the app calculates a statistic that PoB marks unsupported.

### Craft odds and useful estimates

- When the patch-scoped base, item level, eligible modifier pool/weights, affix groups, operation transitions, and restrictions are complete, enumerate outcomes for a calculated probability.
- For a larger state space, run a local Monte Carlo simulation with a trial count and approximate interval.
- When the source provides only a per-attempt estimate, show it as source-reported. For `p` success chance per equivalent attempt and budget `n`, compute `1 - (1 - p)^n`; display the long-run average `1/p` only when `p > 0`. This assumes each try starts from the same state.
- If data is incomplete, still show a source-backed range or community estimate with its method and date when available. If no evidence exists, let the player supply an estimate or show “not estimated” for that one calculation; do not bury the whole route in disclaimers.
- The repeat-attempt calculator in `RouteQuantitativeEvidence` transforms an imported probability/simulation into a cumulative chance and can prefill attempts from a complete local stash snapshot. A separate first modifier-derived slice estimates one standard Exalted Orb add toward exact target-only modifier IDs when the player supplies a complete, patch-pinned, source-reviewed normal affix pool and the exact ACTIVE item state resolves. It does not model a multi-craft sequence or derive a build-value ranking.

### First source-profile implementations

The bundled Thy SRS Guardian 3.29 profile distinguishes the guide's reported level-90/five-link 2-Voidstone checkpoint from the guide-stated 4-Voidstone conditions. The route compares saved ACTIVE PoB level and main-skill support facts/quality with those source claims. Its six-link check opens the guide's post-2-Voidstone, 117-point strongbox Atlas strategy; boss progress and selected spectre bodies remain player checks. The guide gives no map-count or drop-rate estimate for that farm. The new mechanics disclosure adds cited explanations of this guide's offense, defense, and execution model, separate from the ACTIVE snapshot. The optional +2 Minion helmet reference checks an exact line in complete ACTIVE PoB Helmet text and links its minion-level explanation inline. When below, it opens one Harvest reroll option with three Crystallized Rancours and the creator's 1-in-11 per-reroll estimate, clearly source-reported because no sample or method is given. The creator also lists Rog crafting, map runners/Ritual, and ground loot, but supplies no comparative odds; the app does not rank these methods. This gear target is not a Voidstone/readiness gate, and incomplete helmet data stays unassessed. Together these are a source claim, explanation, and action foundation; they do not yet compare mechanics with current gear, assess sustain/map-mod safety/comfort, or predict a boss outcome.

The Pohx RF Chieftain 3.29 route now adds a second guide-authored mechanics profile for a different archetype. It explains density-driven Chieftain explosions and Fire Trap's single-target role, the guide's stated bossing limitations, its separate early RF sustain condition and map-mod cautions, and its Shield Charge/Punishment/Fire Trap/Frostblink play pattern. Each statement links to the guide or Pohx's FAQ. This broadens the authored explanation layer across minion and damage-over-time builds; it still does not infer those explanations from arbitrary PoB imports or judge the player's recovery, map safety, or activity comfort.

The RF pack now also carries a `guide_reference` profile for T16 farming. It compares Pohx's 7,000+ Life and 1,000+ Life Regeneration references with a saved ACTIVE PoB snapshot and compares attack/spell block chance with their reported maxima. Block recovery, maximum elemental resistance, remaining guide-cited defense layers, and map modifiers stay player-reviewed. These references have no linked SSF correction and do not establish T16 comfort. This intentionally small profile tests how guide references differ from requirements while later work gathers build-specific access, sustain, uptime, and correction evidence.

The bundled Path of Chores Luminary profile tests a different part of the brain: match on Scion/Luminary and enabled Flame Link, expose one source-backed level-41 gear checkpoint, and connect exact item goals to Nycta's Lantern and Enmity's Embrace SSF routes. For the latter, the app computes a cumulative chance from the guide's source-reported 8% per Incarnation of Fear attempt. The guide supplies no sample size or calculation method, so this remains a source-reported estimate with an explicit equivalent-independent-attempt assumption. The plan does not infer why a player's build is weak, compare comfort, or claim complete Luminary coverage.

### Public guide ingestion

The initial curator workflow is public URL/local-file in, structured claims out. Record creator, canonical and predecessor URL, source type, patch, declared update, checked date, build variant, section/page/timestamp, extraction method, content hash, rights/reuse status, reviewer, and source IDs. Follow a guide's own “outdated; use this one” pointer. A changed source creates a review item; it does not overwrite player-selected knowledge.

For Google Docs, use unauthenticated export only when the owner made the document public; otherwise ask for a local export or pasted material. Do not request broad Drive scopes for guide scraping. The YouTube Data API's caption download requires permission to edit a video, so it cannot serve as a general arbitrary-guide transcript downloader. Use creator-supplied transcripts/notes, player-provided transcript files, or timestamped source links. Do not bypass access controls, scrape private accounts, or vendor full prose/media.

Use AI only as an optional extraction assistant that proposes structured claims with source locations. A reviewer must confirm patch, exact build variant, and meaning before the deterministic route/readiness engine consumes them. AI-generated suggestions are not game facts.

### Patch game data

Official GGG patch notes are the authority for patch changes and league availability. RePoE can supply extracted modifier/base/gem/stat tables for a local adapter, but the upstream project says the game-derived data belongs to GGG; review reuse and distribution terms before bundling raw data. A public fetch may update a local cache only after source/terms review, with the exact commit/hash and patch stored. Never send the player's PoB, stash, or character data to fetch static game rules.

## Vigil — evaluation, resilience, accessibility

### Resolved evaluation finding — causal context is now linked to the gate

- **H6 recognition rather than recall / task success:** Before PR #62, the mechanics overview and activity gate had no explicit relationship. Readiness checks now carry an optional same-plan mechanics statement reference and render the linked explanation and source links under the check. This resolves the structural gap in code; its effect on real player comprehension is not measured.
- **Positive behavior to preserve:** The current interface distinguishes ACTIVE and target results, source and patch scope, `Not assessed`, `Check in game`, and missing route coverage. The new link must not collapse those statuses.
- **Design decision:** Put a compact, cited guide explanation immediately under only the check that explicitly references it. This provides context at the decision point without adding navigation or duplicating the entire mechanics panel.

### Resolved evaluation finding — supported item estimates are linked to ranked gaps

- **Resolution:** A complete source-reviewed one-Exalted estimate is now exposed as a review option under its uniquely matched target-item goal. The option preserves existing goal priority and route ordering and is not ranked by efficiency.
- **Evidence and limits:** Exact imported lines remain separate from live character state; incomplete or unreviewed data withholds estimates; the result is limited to one add and does not claim that the target item or build is better. This was verified by code and synthetic-data tests, not a player study or a real snapshot review.

### Current implementation slice — Tatiantel2 Storm Burst Totem 3.29

- The bundled exact-match profile records approximate creator checkpoints around levels 32, 57, and 68, and source-authored explanations for duration scaling, defensive stages, and activity-specific skill/totem setup.
- The juiced T16 profile compares the saved PoB's spell-suppression chance with the creator's 100% reference. Its separate blue-map check remains manual because rolled map damage modifiers must be reviewed in game. The Pinnacle profile links a manual normal-Storm-Burst setup review to the creator's boss variant.
- The optional itemization profile checks the saved ACTIVE PoB's offhand shield for the exact +1 maximum-totem line, then opens a source-linked Shaper farm and conditional Shaper's Exalted Orb craft action. The 100% estimate covers only the affix outcome on a qualifying prepared base; the source reports no orb drop chance or map-sustain estimate. The creator's roughly 35% damage figure is a guide claim, not a computed impact score.
- These are sourced guide statements and review prompts, not inferred live state or an overall readiness score. No exact suppression farm/craft route, complete leveling or Atlas route, Uber threshold, or all-build coverage is encoded. The source mentions roughly 30 million DPS for Ubers but names no PoB damage field or configuration, so it remains an unscored guide note. The profile makes a route slice testable without implying a universal progression solution.

### Resilience and accessibility checks for this slice

- Reject a relationship to an unknown mechanics statement during route-pack parsing; do not silently render a wrong explanation.
- Keep older packs and checks without a relationship valid and visually unchanged.
- Do not show an ACTIVE value as missing/zero when a calculation is absent; preserve the evaluator's existing `Not assessed` behavior.
- A target result remains labeled as a saved target PoB; it cannot fulfill an in-game player check or replace ACTIVE-based diagnosis.
- Show the status as text. The explanation and source link must remain keyboard reachable, readable at 200% zoom, and within the 900px minimum window. No status depends on color alone.
- If an activity profile is not selected, the existing list of all profiles may still show its own linked explanations; the link never imports content from another progression-plan variant.

### Risks and recovery states

- No current-state import: label the profile as build-plan-only and let the player continue.
- Partial PoB or unsupported modifiers: show which calculations are partial and preserve the source facts.
- Stale/superseded guide: keep it visible as history, link the replacement, and pause only affected claims for review.
- Missing craft/Atlas/sustain data: recommend the covered next step and identify the one missing source or input.
- Conflicting guides or variants: show the conflict and ask the player to choose the applicable build path; do not average incompatible advice.
- Low sample count or no simulated successes: show the observed count and interval so the player can judge usefulness.
- Activity changes: recalculate for that specific map/boss/strategy instead of inheriting a generic “endgame-ready” label.

### Accessibility and usability

- Show readiness as text with reasons, never color alone.
- Keep numbers and units together, use tabular numerals, and make attempt-budget input keyboard-operable with a persistent label.
- Announce a cumulative estimate after the budget changes without moving focus.
- Make missing, partial, and player-entered facts distinguishable through text and source labels.
- Support long skill/guide names, 200% zoom, keyboard-only task completion, and the minimum desktop width.

### Evaluation plan

Use a small formative study with newer and experienced SSF players. Give each participant a different build/target and ask them to (a) identify which guide checks the selected build meets or remains below, (b) find the next farm/craft route and explain which conditions still need player review, and (c) compare an odds estimate with its assumptions. Track task success, time to identify the next action, correct explanation of the reason, false-positive readiness, and estimate comprehension. Do not use one composite design score as proof of game coverage.

## Rune — delivery sequence and gates

### Engineering contract — mechanics statement references on readiness checks

- Add optional `mechanicsStatementId` to a readiness check. Resolve it only against statement IDs parsed from that same progression plan's `mechanicsProfile`; reject malformed or undeclared IDs. Existing packs without the field remain valid.
- Carry the reference unchanged through ACTIVE/target readiness assessment. In the readiness panel, resolve it against the selected route's mechanics profiles and render the statement title, authored explanation, and its declared source links immediately beneath that check.
- Keep the route reference, guidance role, status, observed value, and target comparison as independent fields. The relation adds context; it does not change check results, ranking, or route selection.
- Add direct pack examples for the SRS six-link requirement and the Pohx RF early-switch recovery/resistance gates. Do not add unsupported thresholds or new game claims.
- Tests: parser accepts same-plan statement links and rejects unknown/cross-plan references; old packs parse; ACTIVE and target results remain unchanged; Storybook covers linked and unlinked states; Electron E2E verifies source and route links at desktop and minimum width.
- **Success measure:** In a future player study, participants can correctly explain why the gate applies and identify the cited SSF action. Automated tests prove wiring and state separation, not player understanding.

1. **Estimate UX (implemented):** calculate cumulative odds from a supplied per-attempt probability or simulation, carry the simulation interval through, allow a player budget, and use complete local stash materials to prefill when possible. Deriving the underlying probability from game data remains future work.
2. **First activity profile and route-link foundation (implemented):** keep the SRS Guardian guide's 2-Voidstone checkpoint separate from its 4-Voidstone conditions, compare only supported ACTIVE PoB facts, label unobservable checks for player review, and allow a below check to open an exact, importer-validated farm/craft/checkpoint/Atlas action. The route remembers one selected activity target per build, pack version, and variant, then uses its below checks to focus diagnosis without inventing an unlinked correction or combining checks into a score. The first bundled corrective link connects the SRS six-link check to the guide's post-2-Voidstone strongbox Atlas strategy; the prerequisite remains player-confirmed, and the route makes no yield estimate. Expand links only when a guide gives a relevant route. Target gear goals also retain duplicate unique/base copy counts and the route reports per-copy craft materials versus total copies.
3. **Build understanding and saved setup diagnosis (incremental):** begin with source-authored mechanics profiles for matched guides, then connect parsed PoB facts to structured scaling/defense/execution needs. Compare target and ACTIVE gear text, exact repeated target copies, main/support gem names, and matching gem level/quality facts. Report differences as observations; keep missing state, unsupported mechanics, and unsupported SSF correction data explicit. Expand coverage across distinct build archetypes before claiming broad build understanding.
4. **Expand 3.29 source profiles:** structure additional SSF guides such as gear-transition routes; add map tiers, named boss goals, Atlas/farm loops, mod exclusions, source update history, and explicit links from failed requirements to reviewed SSF routes. Keep each profile's patch and evidence scope explicit. The first Luminary slice establishes active skill-name selectors and source-reported acquisition chances; it is not a full-build diagnosis yet.
5. **Patch-data adapter (first comparison slice implemented):** accept a local, patch-pinned modifier snapshot and resolve exact imported item-line templates to zero/one/multiple sourced candidates. The player confirms the snapshot patch for both saved builds; the UI shows missing context, ambiguity, review, and reuse states. No PoE modifier snapshot is bundled because distribution rights remain unclear. This slice does not identify affix tiers, calculate build value, change route ranking, or prescribe crafts. Next, validate candidate tiers and eligible pools, then connect only supported results to craft-option generation.
6. **PoB calculation adapter and source-backed activity comparisons (increments implemented):** pin Path of Building Community v2.67.2, call its supported headless wrapper locally, pass XML through standard input, and retain versioned summary metrics plus up to 32 sanitized Full DPS rows. A panel compares saved setups without declaring one better. Exact-build activity profiles can compare an allowlisted metric or one exact named damage entry with a cited threshold and an explicit per-instance or count-adjusted basis. Missing, legacy, ambiguous, or truncated-away output remains unassessed; entries are never summed, and no single check establishes overall readiness. The Pohx RF Chieftain route distinguishes total uncapped Fire Resistance from capped resistance for the guide's optional level-17 RF start; a below check opens the guide checkpoint's sourced two-Ruby-Ring and bench-craft options, while Fire Mastery and actual sustain remain player checks. The pack makes no claim about Ruby Ring drop odds, and the standard guide route starts RF around level 30. The bundled profiles do not yet use the new damage-entry check. This official release includes PoE 3.29 support. The RF T16 profile compares Life, gross Life Regeneration, and attack/spell block chance versus their PoB-reported maxima. Below Life or Life Regeneration references now open one optional source-linked SSF Essence-of-Greed boot route; below block references link to the level-90 block variant and cited Shaper shield craft direction. A separate Beyond gate requires player review of the block variant and life-on-block recovery, compares available PoB block references, and keeps map review manual; it is not a safety or comfort verdict. The boot route does not infer causality or set a readiness threshold. The current Windows preview does not bundle the engine; licensing/runtime packaging and comparison against representative GUI builds remain release gates. See the [PoB calculation adapter](../pob-calculation-adapter.md). Next, expand guide-backed activity-specific thresholds and defensive/uptime evidence for other build archetypes, then connect confirmed gaps to reviewed SSF routes.
7. **Craft simulation:** model a small validated set of common SSF recipes against the patch snapshot; compare exact calculation/simulation outputs with Craft of Exile as an independent reference. Expand only after regression examples are reviewed.
8. **Readiness and sustain:** expand per-build, per-activity profiles with damage/defense capability gates plus access and sustain routes; evaluate maps and bosses separately. Keep “attempt,” “steady,” and “low-friction” as distinct player goals, and do not derive them from level alone.
9. **Guide maintenance and release:** add refresh detection, supersession handling, source review, coverage reports, PR checks, and a 3.29-to-next-patch revalidation checklist.

**Release gate:** a readiness claim cannot ship without the exact activity/build variant, patch scope, required inputs, source-backed or locally computed criteria, a route to address the largest gap, and a reproducible verification case. The release should also report what remains uncovered across builds, levels, and content.

### First calculation adapter contract

- Use Path of Building Community `HeadlessWrapper.lua` and `build.calcsTab:BuildOutput()` for calculator output. Pin and display the engine version; record only the engine's latest available passive-tree version as tree-data provenance, not as a claim that every game-data table matches that patch.
- Send imported XML to the local subprocess through stdin. Do not save PoB code/XML to profile storage, logs, or calculation snapshots.
- Bound input and output size, process time, metric keys, and damage-entry count/labels. Preserve build import if the optional engine is absent or fails.
- Do not turn these generic figures into an all-build ranking or an activity-ready label. Compare one named metric or exact damage entry only when an exact activity profile provides a cited threshold and declared interpretation; never sum overlapping PoB rows. Add broader skill/defence interpretation only when its configuration, source patch, unsupported-mod status, and activity profile are available.
- Before packaging this engine in a public download, include the upstream and third-party notices and corresponding source obligations from PoB and the chosen LuaJIT runtime. The current preview intentionally ships without the engine.

### Current implementation slice — Toxic Rain Pathfinder mapping references

- **Context:** The build-brain work needed a ranged damage-over-time example whose guide explains a concrete damage breakpoint, recovery dependencies, map risks, and the limits of its Uber claims.
- **Change:** Add a partial Path of Evening 3.29 Toxic Rain Pathfinder route pack. The T16 guide-reference profile compares the selected saved PoB's Life, Life Regeneration, and Spell Suppression with the guide's late-game figures, while clearly labeling them references rather than entry gates. The source's 37–43% increased Area of Effect target links to its pod-overlap explanation and a same-plan Bramble Valley (T13) review action. Map checks link to an inline explanation and manual map-roll review. An Uber reference states that investment is needed but leaves the threshold unassessed.
- **Evidence:** The Mobalytics guide explains the five-pod overlap target, its Bow Mastery/gear contributions, T16 and Pinnacle scope, defensive references, and Uber caveat. Its companion PoE Vault page overlaps on two map-modifier risk categories but differs in specific values/search text; the pack records only the shared categories and leaves executable regexes out.
- **Constraints:** The optional PoB adapter exports the selected main skill's increased/reduced Area of Effect modifier sum only when PoB identifies an area radius; it does not export the combined `AreaOfEffectMod`, which includes more/less multipliers. The current Windows preview does not bundle the engine, so the check falls back to player review when the calculation is absent. This measures a saved PoB setup, not a live character or complete Toxic Rain damage model. The named craft map's access/sustain, gear eligibility, other unique routes, complete leveling route, and per-boss/Uber thresholds remain uncovered. This is a narrow guide profile, not a generic bow or damage-over-time model.
- **Next evidence target:** Validate the extracted modifier against a representative, pinned PoB engine fixture when that optional runtime is available; synthetic profile tests currently verify inclusive ranges and missing-data behavior, not the upstream Lua calculation itself. Then improve source-backed acquisition and sustain routes across additional archetypes.
