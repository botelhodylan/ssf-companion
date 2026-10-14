# Local PoE 1 route knowledge packs

SSF Companion can read an optional local JSON file to add source-backed level checkpoints, build-matched Atlas strategies, farming, crafting, and mechanic-operation steps to a progression route. A partial Pohx RF Chieftain 3.29 pack is bundled. Its in-app Act 1–3 checkpoint records sourced melee, skill, movement, weapon-swap, and bandit transitions plus the guide's named six-node level 1–30 passive order; passive IDs, level timing, and quest-point mapping remain uncovered. A separate RF sustain gate precedes a level 31–40 RF setup that remains source-only. Later build variants also remain source references. The pack includes a Breach-and-Shrines early Atlas strategy, and a Harvest alternative that conditionally farms Elder/Shaper influenced bases, Maven-witnessed maps, and Lifeforce. Five additional exact-goal alternatives cover Cloak of Flame: Faustus body-armour gambling, a conditional body-armour card/Ancient Orb path, Nameless Seer map farming, Betrayal, and a 3.29 Genesis Tree focus. Other bundled 3.29 examples are also partial: Thy SRS Guardian compares several guide-stated build gates and links its 4-Voidstone six-link check to the guide's post-2-Voidstone strongbox tree; Path of Chores Luminary contributes one level-41 checkpoint and exact routes for two items; Baby Exile Assassin adds a PConC-to-Lightning Strike transition profile and three Atlas references. The SRS farm link contains no estimated map count or drop rate; the guide's Voidstone prerequisite remains player-confirmed. These packs do not form an all-build route; drops, influence rolls, and variant-specific crafts are not guaranteed or fully encoded. Imported packs stay on the player's computer, and the importer validates structure and citations, not factual accuracy. Review the sources before acting.

Import it from **Progression route → Import route data** under **Path of Exile 1 route guide data**. Files are limited to 1.5 MB. The app shows the pack's content version and uses only exact normalized item-name, base-type, or gem-name matches; abstract tags do not trigger a route. The bundled [PoE 1 gem reference](../data/packs/poe1-gem-routes-3.29.json) contains one conditional Spark vendor route, not comprehensive gem coverage.

## Required top-level fields

| Field | Meaning |
| --- | --- |
| `schemaVersion` | Must be `1`. |
| `game` | Must be `poe1`. |
| `id` | Stable letters/numbers/dot/underscore/hyphen ID. |
| `name` | Human-readable pack name. |
| `contentVersion` | Explicit PoE patch identifier such as `3.28.1` or lettered hotfix `3.29.3b`; the app displays it but does not determine whether it is current. |
| `sources` | One or more HTTPS source records with unique IDs, title, URL, and optional `checkedOn` date (`YYYY-MM-DD`). |
| `acquisitionRoutes` | Optional exact-match item/base/gem campaign, vendor, gambling, drop, divination card, league mechanic, boss, or Atlas acquisition entries. Exact gem routes can appear as conditional steps when an ACTIVE-versus-target PoB comparison names a target-only gem, then appear together under one ranked build gap per gem. Trade methods are rejected for SSF. A route may include cited yield samples or a source-reported attempt chance, each with its evidence attached. |
| `craftPlans` | Optional exact-match, ordered craft instructions. A plan may include a cited calculated chance or simulation result for a clearly defined attempt. |
| `mechanicPlans` | Optional reusable, source-backed playbooks for league-mechanic setup, encounter loops, decision rules, and stop conditions. |
| `progressionPlans` | Optional exact-build plans with level checkpoints, explicit coverage claims, build-matched Atlas strategies, source-backed activity readiness profiles, and guide-authored mechanics explanations. A plan may omit level checkpoints when a level would be invented, if it contains another useful content type; an otherwise empty plan is rejected. |

Each acquisition route, craft plan, mechanic plan, and progression checkpoint must reference one or more IDs from `sources`. URLs must use HTTPS and may not include embedded credentials. Atlas tree names or node labels require an official `pathofexile.com` Atlas share URL; the app validates that URL and offers to open it.

## Build progression plans

A progression plan has `id`, `name`, a `match` with at least one of `className`, `ascendancy`, `mainSkillName`, `mainSkillId`, `requiredSkillNames`, or `requiredSkillIds`, and one or more useful content sections. Class, ascendancy, and name selectors use case and punctuation normalization. `mainSkillId` is an optional exact, case-sensitive PoB `skillId` for the selected main active gem; the selected gem must be in the enabled main group. Each `requiredSkillIds` entry is also an exact, case-sensitive PoB `skillId`, and must occur on an enabled gem inside an enabled group in the active imported skill set. These IDs are opaque identifiers: the app does not decode them into skill behavior, and a missing ID does not match. `requiredSkillNames` keeps its existing name-based behavior. Plans with a different class, ascendancy, main skill, or required gem are ignored. If a broad and a more specific plan both match, the most specific plan wins. One best match is applied automatically. If multiple equally specific plans match, the app asks the player to choose by path name and selectors; it never combines their checkpoints, coverage claims, or Atlas strategies. Until a choice is made, those path-specific steps are withheld while independent build facts and exact item-goal routes remain available. When a selected NEXT/INTERESTED build has no direct guide match, an exact plan for the ACTIVE build may be used only if both saved setups have the same class and ascendancy. This supports reviewed transitions between skills in one archetype; it does not generalize the plan to a different class or ascendancy. The selection is stored locally for the selected build and this pack ID/content version, so a changed content version requires a new choice.

Each supplied checkpoint has a unique `id`, an integer `level` from 1 to 100, `title`, `objective`, ordered `steps`, and `sourceIds`. Levels must be strictly increasing. Optional `passiveSpecName` links the checkpoint to a named passive spec in the imported target PoB. Optional Atlas tree names or node labels must include a validated official `atlasShareUrl`. A focused plan may contain only activity checks, coverage claims, Atlas strategies, or a mechanics profile when its guide gives no defensible character-level timing; it must not invent a placeholder level.

### Coverage claims

The optional `coverage` array declares what the plan supplies. A claim has `id`, `domain`, `scope`, `support`, `summary`, and `sourceIds`:

- `domain` is one of `leveling`, `skill_setup`, `character_tree`, `gear`, `farming`, `crafting`, `atlas`, `boss_readiness`, or `loot_filter`.
- `scope` is either an inclusive `fromLevel`/`toLevel` range from 1 to 100, or one or more progression `stages` (`campaign`, `early_mapping`, `atlas`, `endgame`). Use one scope form, not both.
- `support` is `in_app_steps` when the pack contains instructions for that scope, or `source_reference` when it only points to an external guide/variant. The importer rejects overlapping claims for the same domain and scope type.
- Each claim must cite declared sources. A checkpoint does not imply complete coverage of its surrounding level range or other domains. Omitted ranges and domains remain uncovered.

Plans without `coverage` remain importable for compatibility. Their coverage is unknown; do not treat their checkpoint list as a complete route.

### Activity readiness profiles

The optional `readinessProfiles` array belongs to an exact-build progression plan. A profile has a unique `id`, `title`, `activity`, `claimType`, `summary`, `sourceIds`, and one or more `checks`. `activity` is one of `yellow_maps`, `red_maps`, `t16_farming`, `pinnacle_boss`, `uber_boss`, `valdo_maps`, `nightmare_maps`, `farm_strategy`, or `other`. `claimType` separates a `creator_checkpoint` (an outcome or setup the guide reports), `guide_requirements` (conditions the author recommends for that setup), and `guide_reference` (values or cautions the author gives as useful context without presenting them as a complete readiness rule).

Each check has a unique `id`, `label`, `sourceIds`, optional `rationale`, and one supported `type`. Optional `guidanceRole` is curator-reviewed from the cited guide and may be `target_gate`, `build_requirement`, `comfort_support`, or `reference`. It orders only checks within the selected profile; it is not a universal readiness score or an app-inferred estimate of build value. Within a role, route availability is the next ordering signal. Leave the field out when the source does not support a clear role; unclassified checks follow the classified groups and retain route-availability and guide order among themselves.

- `character_level_at_least` compares `minimum` with the level field in the ACTIVE build snapshot.
- `main_skill_support_count_at_least` compares `minimum` with the support gems in the ACTIVE build's main skill group.
- `main_skill_support_quality_at_least` compares `minimum` with imported quality values for that main skill group's support gems. Missing quality stays unassessed.
- `gem_level_at_least` and `gem_quality_at_least` compare `minimum` with the fact for one exact `gemName` in the selected active skill groups. If the gem is absent, duplicated, disabled, or its requested value was not imported, the result stays unassessed rather than treating that fact as zero.
- `pob_metric_at_least` compares `minimum` with one allowlisted metric in the saved ACTIVE PoB calculation snapshot. The exact-build profile supplies the cited, profile-specific threshold; the snapshot engine version and observed value are shown. A missing snapshot or metric stays unassessed.
- `pob_metric_at_capacity` compares current and maximum values for one supported PoB pair: `blockChance` with `blockChanceMax`, or `spellBlockChance` with `spellBlockChanceMax`. Both values must be present and the maximum must be positive for a match. A zero maximum is below the guide's capped-block reference; a missing value stays unassessed.
- `player_check` records a source-backed condition the import cannot observe, such as a boss milestone or an in-game spectre setup.

The route displays the guide claim and the ACTIVE snapshot result side by side, with a separate selected target result when available. These checks do not read live character state, determine whether a boss was killed, or combine into a universal readiness score. A PoB metric or exact gem comparison covers only that cited threshold; it does not establish overall activity comfort or readiness. Missing inputs stay unassessed, and `player_check` remains a player action. Profile and check sources must refer to declared `sources` entries. The bundled [Thy SRS Guardian profile](../data/packs/thy-srs-guardian-3.29.json) is a narrow 3.29 example: it distinguishes the guide's level-90/five-link 2-Voidstone checkpoint from its stated 4-Voidstone setup conditions. The [Pohx RF Chieftain pack](../data/packs/pohx-rf-chief-3.29.json) also includes a T16 guide-reference profile: it compares the 7,000+ Life and 1,000+ Life Regeneration references plus attack/spell block chance against their reported maxima when saved ACTIVE PoB metrics are available. Block recovery, maximum elemental resistance, other defense layers, and rolled map modifiers remain player-reviewed, with no T16 comfort verdict. The [Baby Exile Assassin pack](../data/packs/baby-exile-pconc-assassin-3.29.json) compares exact Vaal Lightning Strike level and quality as two transition gates; its claw, tincture, Pierce, and strike-target gates remain player checks.

### Guide-authored build mechanics profiles

The optional `mechanicsProfile` belongs to one exact-build progression plan. It has a unique `id`, `title`, `summary`, profile-level `sourceIds`, and `offense`, `defense`, and `execution` lists. Each statement has a unique `id`, `title`, plain-language `explanation`, and one or more `sourceIds`. All referenced sources must exist in the pack; a profile must contain at least one statement. These statements are reviewed guide explanations, not facts inferred from the imported ACTIVE build. The panel displays them only for the selected matching progression plan, so equally specific unselected variants cannot leak into the route.

A readiness check may include an optional `mechanicsStatementId`. It must exactly reference a statement in the same progression plan's `mechanicsProfile`; malformed and unresolved references are rejected during import. The readiness panel then shows that statement's guide-authored explanation and cited source links directly under the check. This adds context at the decision point without changing status, ordering, or route recommendations. Older packs and checks without the field remain valid.

The bundled Thy SRS Guardian plan is the first example. Its guide-sourced statements explain minion damage scaling, layered defense and upkeep, and the guide's summon/trigger-wand play pattern. The Baby Exile Assassin profile adds creator-authored comments about the PConC-to-Lightning Strike transition, mapping/boss defense tradeoffs, and the role of Vaal Lightning Strike with a tincture. The source and check date appear with each statement. These are qualitative guide explanations; they do not compare the mechanics to ACTIVE facts, rank upgrades, or calculate general build readiness.

A check may optionally provide up to 10 `routeReferences` for source-backed responses to a below-threshold result. Each reference is an exact typed pack identity: `{ "type": "acquisition_route", "id": "..." }`, `{ "type": "craft_plan", "id": "..." }`, `{ "type": "progression_checkpoint", "progressionPlanId": "...", "id": "..." }`, or `{ "type": "atlas_strategy", "progressionPlanId": "...", "id": "..." }`. The importer rejects references that do not resolve to an entry in the same pack. When the matching route step is materialized for the selected build, the readiness panel opens it directly; if the referenced plan cannot produce a step for the current build goals or route stage, that absence is stated. The SRS 3.29 pack demonstrates this for its six-link check: the exact linked Atlas strategy uses the guide's post-2-Voidstone strongbox recommendation and requires the player to confirm Voidstone progress. The guide supplies no map-count or drop-rate sample, so the route does not estimate yield. Checks without a reference say the pack has no linked route step for that gap. These links are curator-authored; the app does not invent corrective actions from a failed check.

A profile may also include up to 10 `searchSnippets`. Each snippet has a unique `id`, `label`, `surface` (`in_game_search` or `awakened_poe_trade_search`), exact `content`, optional `instructions`, and source IDs. The route shows the text and offers an explicit copy action. The app treats snippets as source-provided text: it does not run a regular expression, interpret map modifiers, or decide whether a result is safe for the player's character. The bundled SRS profile includes the creator's T16.5/Nightmare search string; the guide's separate T16 string is marked WIP and is not included.

### Atlas strategy plans

The optional `atlasStrategies` array contains build-specific strategies independent of an exact item goal. Each strategy has `id`, `title`, `stage` (`early_mapping` or `atlas`), `appliesWhen`, `objective`, `farmFocus`, `prerequisites`, ordered `milestones`, `cautions`, `stopCondition`, and `sourceIds`. Each milestone has an increasing `atlasPoints` threshold and one or more steps. The planner only surfaces a strategy when its build plan matches; it asks for the current stage if that is unknown. Strategy steps are not official Atlas shares. To name a validated GGG tree share, use the existing Atlas tree URL fields on a checkpoint, acquisition route, or mechanic plan.

The bundled 3.29 RF Harvest alternative demonstrates conditional target farming: use the guide's Atlas strategy to reach maps, target Elder/Shaper maps with Destructive Play, witness and complete them for Maven invitations when ready, and consider Harvest Reforge Influence only when a suitable influenced base and 1,000 blue Lifeforce are available. The Baby Exile Assassin pack provides two separate early Atlas options (Jun/mercenaries/sustain or Essence/sustain) and one 75-point midgame variation. The trees and the author's short notes are references; current Atlas state, yield, and character-specific suitability are not assessed. The RF FAQ also lists Synthesis, Ritual, and scarab alternatives, but their drops are luck-dependent. The pack does not claim a specific influenced base will drop, and its Elder RF helmet craft reference is explicitly unsuitable for the standard RF + Fire Trap setup; verify the selected build variant before using a craft.

The route marks the first checkpoint above the current level as **Next checkpoint**. A saved local character supplies its profile level; when no character profile is selected, the player can enter a whole-number level from 1 to 100 for the current app session. Enter level 1 for a fresh character. Session level and stage inputs are player-provided, not game-verified, and are not saved to a character profile; the app clears the level when the selected league or character changes and when it reloads. An invalid or missing level leaves the next checkpoint unresolved. A named passive spec remains missing until the target PoB includes it. The imported pack supplies the level association and actions: the app does not infer leveling order or timing from PoB node IDs. Checkpoint steps remain low-confidence, cited local content for the player to review. The route's coverage summary distinguishes instructions from source-only references and says “Not covered” for omitted domains.

Players can also assign a level directly to an imported PoB passive spec from its route inspector. This creates a local review checkpoint without a route pack and is useful when a guide's PoB contains separately named leveling trees. The level annotation is stored on this device, appears in route evidence as a player assignment, and is not inferred from PoB spec order or tree nodes. A matching named spec already linked by the imported pack is not duplicated.

## Acquisition route fields

An acquisition route has `id`, `match`, `stage`, `method`, `title`, `steps`, and `sourceIds`. `match` must contain at least one of `itemNames`, `baseTypes`, or `gemNames`; each field is normalized and matched exactly. Gem names stay separate from equipment goals, so an exact gem route cannot accidentally satisfy an item/base goal. When a selected ACTIVE-versus-target PoB comparison finds a target-only named gem, each exact matching route becomes its own conditional route step and routes for that gem are grouped in one ranked build gap. The gap remains conditional because the app does not infer current gem ownership. Optional `appliesWhen` records mode limits, eligibility, or prerequisites the app cannot verify. The app does not infer quest completion, class access, or that the target setup should be adopted. `stage` is `campaign`, `early_mapping`, `atlas`, or `endgame`. `method` can be `campaign`, `vendor`, `gambling`, `drop`, `divination_card`, `league_mechanic`, `boss`, or `atlas`. Optional Atlas fields are `atlasTreeName`, `atlasNodeNames`, and the validated `atlasShareUrl`.

The bundled [PoE 1 gem reference](../data/packs/poe1-gem-routes-3.29.json) demonstrates this contract for Spark: a source-linked Siosa vendor path after A Fixture of Fate. It explicitly limits the route to non-Ruthless mode; Ruthless uses Uncarved Gemstones and is not covered by the example. Higher target gem level/quality differences still require separate reviewed progression rules, and unmatched gems remain explicitly uncovered. This example does not establish general gem coverage.

An optional `estimate` can record a source-reported chance for one defined acquisition attempt. It has `method: "source_reported"`, `targetOutcome`, `attemptDefinition`, a numeric `probability` from 0 to 1, one or more `assumptions`, and `sourceIds`. The route inspector labels this as source-reported and lets the player enter an attempt budget to calculate `1 - (1 - p)^n`. That cumulative estimate assumes equivalent, independent attempts at the same rate. It is not a sample-backed interval or an in-game verified drop table; preserve the source's wording and state when it supplies no sample size or method. The bundled [Path of Chores Luminary 3.29 pack](../data/packs/path-of-chores-luminary-3.29.json) uses this for the guide's reported Enmity's Embrace rate.

### Farm yield samples

An optional `yieldSamples` array records cited samples; it does not estimate an item's universal drop chance. Each sample requires a unique `id`, `outcome`, `aggregation` (`total` or `mean`), numeric `value`, `unit`, positive `sampleSize`, `sampleUnit`, `league`, `mode` (`ssf`, `trade`, or `unknown`), `patchVersion`, `strategy`, `collectionMethod`, and `sourceIds`. Optional `conditions` and `observedOn` capture further context. A `total` must be a whole-number count; a `mean` can be fractional. The route inspector shows the result and sample context and labels missing conditions or dates. Trade samples remain explicitly labeled as trade data and must not be presented as SSF acquisition rates.

Example structure only; these values are synthetic and are not game data:

```json
{
  "id": "sample-id",
  "outcome": "Synthetic outcome; not game data.",
  "aggregation": "total",
  "value": 2,
  "unit": "fixture drops",
  "sampleSize": 40,
  "sampleUnit": "fixture runs",
  "league": "Synthetic league",
  "mode": "unknown",
  "patchVersion": "3.29",
  "strategy": "Synthetic strategy; not game advice.",
  "collectionMethod": "Synthetic fixture tally.",
  "conditions": ["Synthetic condition."],
  "sourceIds": ["sample-source"]
}
```

An acquisition route with `method: "league_mechanic"` may name a `mechanicPlanId`. The linked playbook must use the same stage and overlap on an exact item or base target. When the route matches a Build Manifest goal, the route inspector shows the playbook objective, prerequisites, Atlas setup, setup steps, encounter loop, conditional decision rules, stop condition, and evidence links.

The bundled RF pack's Cloak of Flame routes match only an exact Cloak of Flame item goal. They preserve the FAQ's low-level gamble, card/Ancient Orb, map, Betrayal, and Genesis Tree alternatives, while stating where card identity, odds, setups, or target drops are unknown. The pack does not claim any one option is the best or deterministic.

## Craft plan fields

A craft plan has `id`, exact `match`, `stage`, `title`, `baseType`, optional `requiredItemLevel`, `prerequisites`, `materials`, ordered `steps`, `stopCondition`, and `sourceIds`. Each material is `{ "name": "...", "quantity": 1 }`, with quantity defined per finished target copy. If an imported target build needs the same base more than once, the route repeats the one-copy plan and reports total materials for all requested copies. When a selected league stash snapshot is available, it compares exact material names and shows owned and remaining total counts. It does not infer affix tiers, odds, or outcomes that are absent from the pack. A craft estimate still applies to its declared attempt/outcome and does not calculate the chance of producing all target copies.

An optional `estimate` identifies `method` (`calculated` or `simulation`), `targetOutcome`, `attemptDefinition`, `engine`, `assumptions`, and its own `sourceIds`. `calculated` records a `probability` fraction from 0 to 1. `simulation` records integer `successes` and `trials`; the inspector derives the observed per-attempt rate and transforms its approximate Wilson 95% interval for the player's attempt budget. The cumulative calculation assumes equivalent independent attempts. `engineVersion` is optional and its absence is shown. The pack's `contentVersion` supplies the declared game patch. The app does not run either source model or validate its rules against the game. Calculations and simulations should be cross-checked against current patch data and their assumptions before use.

A mechanic plan has `id`, stable `mechanicId` slug, display `name`, exact `match`, `stage`, `objective`, `prerequisites`, `setupSteps`, `executionSteps`, `decisionRules` (`{ "when": "...", "do": "..." }`), `stopCondition`, and `sourceIds`. Optional Atlas fields follow the same verified-share-URL rule as acquisition routes. A playbook does not become a recommendation by itself: a source-backed `league_mechanic` acquisition route must link it to an exact build item/base goal.

## Template

[`data/poe1-route-pack-template.json`](../data/poe1-route-pack-template.json) is an importable empty template, not usable game advice. Replace its example version and source, then add routes only after checking their patch validity, source support, and reuse terms. The app does not fetch or update pack data automatically.

Every step made from a local pack remains low confidence until its facts are independently reviewed. Its route inspector shows the cited source links and the pack version so a player can check them before crafting, farming, or following a mechanic playbook.
