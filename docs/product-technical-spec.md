# SSF Companion — Product and Technical Specification

**Status:** V1 implementation baseline plus progression-route target
**Last checked:** 2026-10-10 (GGG OAuth and API references)
**Initial target:** downloadable Windows desktop application; local-first, with cross-platform packaging as a later release task
**Game scope:** Path of Exile 1 only. PoE 2 is a future provider, not a V1 UI mode.

## 1. Product direction

SSF Companion helps a Solo Self-Found player answer: **“What should I do next to progress this build?”** The destination is a deterministic, inspectable route from a current character/build and league stash to the next gear, crafting, farming, passive-tree, Atlas-tree, and loot-filter actions. Loot priorities are one part of that route. FilterBlade/NeverSink remains the presentation layer; SSF Companion should preserve the player's chosen colors, sounds, styles, and strictness.

### Product principles

- No account wall for importing a build, inspecting its manifest, or exporting a priority plan.
- League context comes before character context because league stash data is shared while equipment and passive data are character-specific.
- Keep every important hierarchy explicit: **Account → Game → League → Character → Build → Goals**.
- V1 is PoE 1 only. No PoE 2 controls or PoE 2 data appear in the shipped UI.
- Recommendations are deterministic and include their inputs, factors, confidence, and plain-language reasons.
- A recommendation must carry the game-data version and the evidence/rule that produced it. Unknown or stale data is shown as a gap; the engine must not invent a drop source, recipe, passive path, or Atlas strategy.
- Farming plans must match the target item to an acquisition route and a versioned Atlas passive profile; crafting plans must show inputs, ordered operations, unlocks, and risk.
- Current-character data and planned-build data are separate snapshots. League stash and Atlas-tree state are league-scoped; equipment, inventory, and character passives are character-scoped.
- FilterBlade/NeverSink continues to own presentation: colors, sounds, styles, strictness, and the final filter file.
- No game-process, log-file, or installation-folder access. Imports/exports happen through an explicit picker or a supported public build URL.
- AI is not in the relevance-scoring path. It may later help extract messy guide text or summarize deterministic explanations, with the source and rule result still inspectable.

## 2. V1 user journeys

### A. Import and inspect a build without connecting an account

1. Open the Windows desktop app; no sign-in is requested.
2. Set a local league, then select or create a local character.
3. Import one or more Path of Building codes, `.pob`/XML exports, supported `pobb.in` URLs, or Maxroll Path of Building share URLs; the Builds workspace keeps import available after the first setup.
4. Review the normalized Build Manifest and any fields the parser could not confidently infer.
5. Assign the build `ACTIVE`, `NEXT`, or `INTERESTED` for that character.
6. Select a progression stage and inspect the generated priority list.
7. Open “Why am I seeing this?” for each recommendation and export JSON/CSV priority data or a Markdown FilterBlade review guide.

When a saved ACTIVE setup and a selected target setup have PoB calculation snapshots, the route compares reported metrics and shows arithmetic changes. Version 2 snapshots also retain up to 32 bounded rows from PoB's Full DPS output. These values describe saved PoB configurations, not live character state or build readiness. An exact-build activity profile may compare one reported metric or an exact named damage entry with its own cited threshold; a damage entry declares whether it uses per-instance DPS or PoB-count-adjusted DPS. When a separate NEXT or INTERESTED target is selected, comparable guide checks display results for the ACTIVE and target snapshots independently; only verified-below ACTIVE checks enter activity diagnosis. Those checks are ordered first by source-reviewed guide role (target gate, build requirement, comfort support, reference), then by linked-route status and guide order within each role; unclassified checks follow the classified roles by route availability and guide order. Target results remain separately visible and never change that order or route focus. Missing or ambiguous outputs remain unassessed, and a single comparison does not assess overall activity readiness or comfort.

### B. Prepare optional PoE account sync

The shared profile controls present **Game → League → Character** in that order, with PoE 1 fixed for V1. The Account page presents **Connect PoE Account** and the configurable Pobb.in request contact. GGG's current docs accept public-client registration requests by email but say review can take time and reject low-effort or AI-written requests. This project has not submitted a human-authored request or received an approved client, so Sync Character / Sync Stash / Sync All remain disabled. The screen must not simulate a successful connection or accept a session cookie. Basic build import stays usable.

After this app receives approval for a public OAuth client and configures it, account sync uses only documented OAuth resources and only the scopes necessary for each button. Character equipment/passives map to Character; stash tabs are stored beneath the selected League. Sync All is a visible convenience action that invokes the same separately auditable operations. Until then, connection and sync remain unavailable; local build import and manual snapshots work without login.

## 3. Scope boundaries

### Current downloadable slice

- PoE 1 local data model and desktop UI.
- Import raw Path of Building share code and `.pob`/XML/text file.
- Fetch `pobb.in` raw builds and Maxroll saved PoB build links through strict host/path allowlists. Generic Maxroll guide pages are not assumed to expose a stable build payload; explain how to copy a PoB code instead.
- Parse a useful Build Manifest: build name, class/ascendancy where present, active and alternate named PoB skill/equipment sets, main skills/supports, gear/base/unique requirements, bounded item-class/item-level/quality/socket/property/modifier-text facts, item and crafting references, passive allocation metadata where available, source, parse warnings, and confidence. Group repeated exact target uniques or bases across equipped slots into one goal with its planned copy count and slot rationale.
- Compare saved ACTIVE and target PoB item modifier-like lines by equipment slot when both bounded item records are complete. Count exact matching copies recorded in the saved ACTIVE setup and league stash toward the target quantity, while showing those source counts separately. Craft materials are authored per target output and the route shows totals for all requested copies. The deterministic text multiset comparison trims and normalizes case/whitespace while preserving imported wording and values; neither supplied snapshot nor line comparison proves live gear or build value. Per-attempt estimates do not calculate the chance of obtaining all target copies.
- Compare the parsed level and quality of exactly named main-skill and support gems between saved ACTIVE and target main-skill groups when the corresponding values exist in both imports. Missing fields do not count as matches. Source-backed acquisition routes for target-only gems can appear as conditional review steps from a route pack; the bundled reference has an exact Spark/Siosa route and a generic Lilly Roth stock check. Rank gem route options alongside item goals, grouping options for the same gem without assigning a player priority; a generic check must not claim the exact gem is sold. Surface unmatched gems and higher target level/quality as a distinct gem-progression data gap. Do not infer live gem ownership, quest state, or which setup is better.
- Store local accounts, PoE 1 leagues, characters, builds, and goals with stable IDs. Keep role and league boundaries explicit.
- Create an editable local character snapshot from an explicitly ACTIVE PoB import after selecting its league. The linked build manifest retains imported gear sets, skill sets, and passive specs; this is player-supplied data, not live GGG character sync.
- Import a bounded, player-authored stash snapshot under the selected league. Exact supplied counts can update route gear/craft checks and loot relevance; partial coverage leaves unlisted items unknown. The snapshot schema is local SSF Companion JSON, not GGG API data.
- Deterministic relevance breakdown for current build, immediate upgrade opportunity, crafting use, scarcity, future build demand, progression stage, and clutter cost.
- Manual progression stage and manual league/character contexts while this app has no approved OAuth client.
- Explainability panel and exportable JSON/CSV priority plan.
- Windows portable `.exe` packaging.

This slice is a foundation for the full route planner, not yet a complete end-to-end progression guide. It can import a PoB build, preserve its saved passive specs, rank known item goals and target-only gem routes, group same-gem routes, surface missing gem-progression evidence, and explain why. It accepts an optional local, patch-versioned knowledge pack for exact item/base/gem acquisition routes, craft plans, linked mechanic playbooks, cited farm yield samples, calculated or simulated craft estimates, and an optional guide-authored offense/defense/execution explanation for an exact matched progression plan, with required HTTPS citations and validated GGG Atlas share links. Progression-plan selectors may use normalized skill names or optional exact, case-sensitive PoB `skillId` values for selected/required active gems. These IDs improve route identity matching but remain opaque; they do not infer the build's scaling, defense, or play requirements. Target-only gem routes are conditional actions; the bundled reference pairs an exact Spark/Siosa route with a generic Lilly Roth stock check that requires in-game eligibility confirmation. The bundled SRS explanation describes that guide's build model; the app does not infer a general mechanics profile from every imported PoB. When a pack supplies a per-attempt chance, the route inspector computes cumulative odds for a player-entered attempt budget and carries a simulation interval through. A player-imported modifier snapshot may also derive one standard Exalted Orb add chance from a complete, reviewed normal affix pool for the exact saved ACTIVE item state. No complete quantitative gameplay dataset is bundled, and no game data is fetched; recommendations remain limited to curated and reviewed records. See the [route pack format](route-knowledge-packs.md) and [modifier snapshot format](modifier-reference-snapshots.md).

The route workspace also selects one next supported step from the deterministic route: a matching cited progression checkpoint takes precedence, followed by cited conditional gem routes and craft/farm actions ordered by the target goal's effective priority, with the selected goal and whether its priority is a build default or local player choice named in the rationale. Players can include or set aside goals per target build, change priorities from 1 to 5, and add pinned loot goals to route generation. These choices are saved locally without changing imported manifests. If no action is ready, the summary surfaces a missing input or an uncovered target, with confidence and any available guide provenance, and opens the existing step details. This is a route-focus rule, not a build-value or farming-efficiency optimizer; PoB differences remain observations, imported citations are not independently verified, and unresolved coverage stays explicit.

Saved ACTIVE/target gear comparison is an observation layer: it can identify modifier-like item detail lines present in one imported PoB record but not the other when both records are complete. Changed and target-only item records appear beneath a matching open item-goal row, without affecting rank, or as unranked review prompts when no open item goal matches. Each links to the full comparison; these observations are not upgrade judgments or live-gear checks. An exact target item/base recorded in ACTIVE is marked aligned for acquisition planning, while its stash count and live-equipped state remain separate. Text comparison trims and case/whitespace-normalizes while retaining original lines. A pure local adapter defines a patch-pinned reference format and exact-template resolver with matched, ambiguous, unmatched, missing-context, needs-review, and patch-mismatch outcomes. It uses parsed item class, base type, unique name, and item level when those facts are available and requires source provenance plus approved local-use status before returning a reviewed match. Optional source-provided tier labels, roll ranges, modifier groups, and exact base-tag spawn weights can be displayed. The normal-pool weight alone is not a craft chance. A separate estimate applies generation multipliers, current tags, occupied groups, and open affix slots when exact local pools support one standard Exalted Orb add. If the target item maps to one unique gear goal, this supported operation appears as a review option in that goal's ranked diagnosis; the route retains the existing goal priority and ordering and does not compare farm/craft efficiency or infer build impact. Other crafting methods, build value, and upgrade ranking remain unsupported. The local dataset is player-imported; no game-derived modifier snapshot is bundled or fetched. See [the snapshot format](modifier-reference-snapshots.md) and [farming and crafting evidence sources](research/ssf-farming-crafting-data-sources.md).

Quantitative route-pack evidence is player-selected local data. Acquisition routes can display observed farm samples with league mode, patch, strategy, collection method, conditions, and sample size. Craft plans can display a cited calculated chance or simulation successes/trials with an approximate Wilson 95% interval. The app calculates cumulative odds from that per-attempt value; a separate modifier estimator handles one standard Exalted Orb add from complete source-reviewed local data. It does not collect samples or fetch patch data. A complete local stash snapshot can prefill a repeatable-attempt budget from the listed materials.

### V1 completion target: build-aware SSF route

- Import a current character snapshot and/or one or more target PoB builds. Account data uses GGG's official OAuth API only after a public client is approved and configured; until then, PoB import and explicit local character state remain usable.
- Build a staged plan from current state to target: campaign checkpoints, yellow/red map and T16 readiness/sustain, target gear, crafting steps, Atlas specialization, and named pinnacle/Uber/Valdo/Nightmare profiles.
- Evaluate each activity against the selected build variant's damage, uptime, defensive layers, recovery, map-mod constraints, access cost, and sustain route. “Comfortable” must be a scoped profile with reasons, not a level-only or universal-stat label.
- For every requested item, show known SSF sources, the mechanic/maps to target, required Atlas passives, expected prerequisites, and confidence. When the versioned data pack has no validated route, say so.
- Convert a target PoB tree into named, ordered passive milestones when the export provides those specs and versions; allow curated milestone plans when source data supports them. Compare imported character passives to a target tree only when the tree versions match.
- Generate a semantic loot-filter plan from route priorities. Add FilterBlade/NeverSink styling and filters only through a validated adapter that preserves custom presentation and previews all changes.
- Keep the route inspectable: “Why am I seeing this?” must show the build goal, current gap, acquisition/crafting rule, source/data version, and any missing inputs.

### Deferred until corresponding integration/data gates pass

- Real GGG OAuth connection and account data sync, until a client registration can be obtained.
- Direct write-back to FilterBlade or automatic modification of a filter file.
- Complete patch-versioned acquisition/crafting database, Atlas-tree recommendations, skill-tree milestone authoring, and loot-filter simulator.
- Arbitrary guide-site scraping, build-site account sync, AI extraction, community voting/reporting, and public hosted services.
- PoE 2 provider and UI.
- macOS/Linux installers, auto-updater, code signing, and public release publishing.

## 4. Domain model

```text
LocalAccount
└── GameContext: Path of Exile 1
    └── LeagueProfile
        ├── SharedStashSnapshot (future OAuth scope: account:stashes)
        ├── SavedAtlasTrees (future OAuth scope: account:league_accounts)
        ├── LeagueGoals
        └── CharacterProfile[]
            ├── CharacterSnapshot (equipment, inventory, passive tree)
            ├── Build[]
            │   ├── BuildManifest
            │   ├── Role: ACTIVE | NEXT | INTERESTED
            │   └── Goal[]
            └── ProgressionSnapshot
```

`BuildManifest` is the adapter boundary between sources and features. It contains normalized identity, version/game, active skill/equipment summaries, all named PoB skill and equipment sets with active flags, item slots/bases, bounded item level/quality/socket layout/display properties/modifier-like text/item flags, required/chase uniques, craft targets/materials, named passive specs with tree versions and allocated node IDs when present, progression needs, source provenance, missing fields, and confidence. The selected active sets feed current summaries; alternate sets remain available for future build-transition planning without an inferred order. Repeated target item/base identities are grouped while preserving their equipped-slot context and total copy requirement. Only the active PoB skill set is assigned the build-global main skill group because inactive sets do not carry an independently selected main group. Item text lines are evidence only: the importer does not resolve affix IDs or tiers, calculate build value, or prescribe crafts. An importer must never silently convert an unknown field into a definitive requirement.

V1 stores versioned records in Electron's local renderer storage under the user's local app profile. The current slice names each league, character, build, goal, and selected-context key with a `v1` schema marker; schema migration and backup/restore are a Phase 2 hardening task. The profile root is the local account context, so no separate account record or sign-in is needed. A later migration can move to a main-process JSON store or SQLite without changing the core manifest. OAuth tokens, if ever added, belong in OS-protected storage and never in renderer localStorage or exported manifests.

## 5. Build source handling

| Input | V1 behavior | Evidence and limits |
|---|---|---|
| Path of Building code | Decode URL-safe Base64 + zlib payload, parse XML, normalize all named skill/item sets and passive specs, retain bounded item text facts, and surface parser warnings. | The selected sets are marked active; alternate sets are retained as source facts and aren't treated as a progression sequence. Item display lines do not identify affix tiers or item value. |
| `.pob`, XML, or text file | User selects a local file; content is size-limited and parsed locally. | No game directory is read. The same all-set and item-text preservation applies. |
| `pobb.in` link | Normalize only supported public-link shapes and fetch the documented raw endpoint. Attach a configurable maintainer contact to the User-Agent. | Pobb.in documents `/<id>/raw` and `/u/<username>/<id>/raw`, and asks integrations to identify the app and provide contact information. |
| Maxroll PoB share URL | Support `/poe/pob/<id>` by requesting Maxroll's current raw build endpoint used by Path of Building. | A generic guide URL is not treated as equivalent to a saved PoB link; fallback is paste/import the code. |

Remote URL handling is in Electron's main process. The renderer cannot supply an arbitrary fetch URL: the main process validates HTTPS, host, route, ID, redirects, timeout, and maximum response size. Only Pobb.in and Maxroll are allowlisted for import.

## 6. Explainable relevance engine

For each rule/item target, return a stable record with a priority tier, numeric score (for sorting only), confidence, applied factors, source references, and a short explanation. Keep scoring deterministic and versioned.

Conceptual score:

```text
current build match
+ immediate upgrade value
+ crafting value
+ scarcity / acquisition friction
+ future-build value (weighted by role)
+ progression-stage value
− clutter and pickup cost
```

V1 starts with a small documented rule set and category/base/skill signals from the manifest. It must not claim to calculate true item DPS or compare every generated rare from incomplete data. Unknown data lowers confidence and creates a review prompt rather than hidden certainty. Thresholds and rule data live separately from UI strings so community balance review can happen later.

“Why am I seeing this?” lists the positive and negative factors, the matched build/goals, any manual progression choice, and missing data. `NEXT` receives meaningful but lower weight than `ACTIVE`; `INTERESTED` is opt-in/low weight and never outranks a direct ACTIVE upgrade without an explicit reason.

## 7. Progression route engine

The route planner is a deterministic core package between imported snapshots, versioned game data, and the UI. It must not call an LLM to choose recipes, drop sources, passive nodes, or Atlas nodes.

### Inputs

- `CharacterSnapshot`: current level/stage, equipped items, current passives, and progression flags; source and timestamp are retained.
- `BuildManifest[]`: ACTIVE target plus optional NEXT and INTERESTED builds. Preserve imported PoB specs as facts, including each spec's name, tree version, and allocated node IDs.
- Optional `calculationSnapshot`: a bounded set of metrics computed from the imported PoB configuration by the pinned local Path of Building Community engine. Retain its engine version, calculation time, and latest available tree-data version; never persist the raw PoB code/XML as part of this result. When calculation fails, retain only a typed `calculationUnavailableReason` so the route can explain the missing snapshot without discarding imported build facts.
- Optional player-selected local tree export: resolve node labels only after the player selects the exact PoB tree version. Never compare IDs or labels across versions.
- `LeagueSnapshot`: stash inventory, saved Atlas passive trees, and explicitly selected farming goals when available.
- `RouteContext`: game version, league/content version, current progression stage, and player constraints (for example, SSF league type).

### Atlas tree imports

The local Atlas adapter accepts HTTPS share URLs from GGG's official `pathofexile.com/atlas-skill-tree` viewer and local text files containing such a URL. It validates PoE 1's documented URL encoding, requires the Atlas class/ascendancy bytes and extended/mastery hash lists to be empty, and stores the selected 16-bit node skill hashes plus Standard/Ruthless ruleset with the selected league. It also exports a small SSF Companion JSON snapshot that can be re-imported offline; the snapshot is checked against its original GGG share URL before acceptance. Importing a share link does not make a network request. A player may separately select GGG's `atlastree-export` `data.json`; the app reduces it to local node names, stats, and links for hash lookup and does not bundle the source file.

GGG's [developer reference](https://www.pathofexile.com/developer/docs/reference#extra-definitions) documents the base64url URL payload and Atlas-specific constraints. GGG's [Atlas export repository](https://github.com/grindinggear/atlastree-export) describes `data.json` as exported Atlas data. That file does not declare its PoE patch, so names/stats shown from it are unverified references; the app does not make patch-sensitive acquisition recommendations from them. The separate league-account API can provide saved Atlas trees under `account:league_accounts` once an approved OAuth client is available.

Players may also paste the English summary from PoE 1's `/atlaspassives` chat command, which GGG introduced to detail Atlas passive point sources and points still missing from quests ([official 3.17.2 patch notes](https://www.pathofexile.com/forum/view-thread/3251063)). The importer requires a supported total/allocated-count line, previews the result, then persists only normalized totals and generic source labels with the selected league; it discards the pasted report. This summary does not expose selected node hashes or identify which farming strategy to use. The parser reports unsupported formats instead of guessing when the game output changes.

Each snapshot can be absent. The planner must still work from a PoB alone, but must label its result “build target only” and must not claim to know the player's missing gear, stash, current passive allocations, or Atlas allocations.

The Electron main process can pass imported PoB XML over stdin to the pinned Path of Building Community headless wrapper. The adapter runs locally, bounds input/output/process time, and returns allowlisted summary metrics plus up to 32 sanitized Full DPS entries. Alongside damage, defense, and resistance metrics, the snapshot may include the selected main skill's hit/critical chance and action rate, net life/ES/mana regeneration, life/ES/mana leech rates, and ES recharge when exposed by PoB v2.67.2. These values describe a saved PoB configuration; they do not reveal which inputs are accurate for the live character or prove activity comfort. The engine is optional in the current Windows preview, so a missing or unsupported engine does not block build import. The UI compares calculated values from saved PoB setups without turning them into an upgrade score. An exact-build profile can compare one metric or an exact named damage entry against a cited profile threshold; the latter must declare per-instance or count-adjusted interpretation and is not a sum across entries. The result is a narrow check and cannot stand in for the profile's other requirements. Missing, legacy, ambiguous, or truncated-away entries remain unassessed. Upstream licensing/runtime packaging must be completed before bundling the engine into a public download.

### Route step contract

Every step has a stable id, stage, type (`checkpoint`, `progression_checkpoint`, `gear`, `craft`, `farm`, `character_tree`, `atlas_tree`, or `filter`), target, ordered actions/prerequisites, completion evidence, and references to the exact build goals and data records used. It carries a rule/data-pack version and confidence (`verified`, `partial`, `unknown`). Use dependency links to produce a sensible order; sort ties deterministically. User completion and “not relevant” feedback are local profile data and never rewrite the game-data rules. A local patch-versioned route pack may define level checkpoints matched by exact class, ascendancy, and/or main-skill selectors. The planner marks the first checkpoint above the selected current level as next; if the level is unknown it asks for that personal data. A checkpoint may reference a named passive spec in the target PoB or a validated official Atlas share URL. A passive-spec title that begins with an explicit `Level N` or `Lvl N` label also creates a medium-confidence review checkpoint, linked to that imported spec. The imported title text is not the current character's level or verified game state; a player-assigned local level may override it. Do not infer timing from PoB spec order, node IDs, or tree traversal. A matching source-reviewed pack checkpoint takes precedence and is not duplicated. Authored route-pack checkpoints remain low-confidence until a separately reviewed data release exists. When ACTIVE and target PoB imports both include equipment, the planner can surface changed names, bases, item levels, quality, sockets, display properties, flags, and modifier-like text. For complete records, it matches exact lines first and pairs only one unambiguous same-wording numeric pattern per side with matching signs, units, and value count, preserving both original lines and leaving ambiguous patterns unmatched. These observations are not affix IDs or tiers and must not be called upgrades without confirmed current-character gear and reviewed item/build-value rules. When both imports include main skill groups, it may compare saved main-skill and support-gem names; this does not confirm live links, colors, levels, gem ownership, or acquisition timing. A skill change that needs acquisition guidance stays incomplete until reviewed patch-versioned quest/vendor gem data exists.

### Content readiness and activity profiles

The 1.0 route should resolve readiness for a named activity and exact build variant. A profile may represent a map tier/strategy, individual pinnacle or Uber encounter, Valdo's map with its explicit modifiers, Nightmare map, or another farm. It declares patch scope; criteria for damage and uptime, defenses/recovery, mechanics and map modifiers, required gear/gems/passives; access costs; Atlas setup; material/map sustain; and a stop/pivot condition. A check may compare the level or quality of one exact named gem in the selected active skill groups; absent, duplicate, disabled, or unimported gem facts remain not assessed. It may also carry source-linked search snippets for the player to copy; SSF Companion displays those strings as authored and does not evaluate them. A failed check may link to exact pack actions (acquisition, craft, checkpoint, or Atlas strategy). The first bundled example connects the SRS Guardian's below six-link check to the guide's post-2-Voidstone strongbox tree; its Voidstone prerequisite remains player-confirmed, and the guide provides no farm yield estimate. The Baby Exile Assassin profile adds exact Vaal Lightning Strike level/quality checks to a source-backed PConC transition; the claw condition compares displayed saved-PoB properties with a guide-specific reference, while tincture, Pierce, and strike-target conditions remain player checks. Its claw check links an optional farm-and-craft action using the guide’s separate 43-point Essence Atlas opener and a Wrath essence; complete saved PoB Weapon 1 claw properties produce an inline weapon elemental-DPS comparison at 400, the lower point of the guide's rough range; incomplete or ambiguous data remains a manual review. This is not skill DPS, live equipment, or a universal transition threshold, and no farm/craft odds or attempt estimate are supplied. If a target has no direct guide match, its exact ACTIVE plan may supply guide context only when both saved builds share class and ascendancy. These checks and fallback do not claim live character state or prove readiness. The importer verifies route references, and the UI opens only a route step generated for the selected build pair and route state; missing links remain explicit coverage gaps. Separate source-authored requirements from computed PoB statistics, current-player inputs, simulation estimates, and local observations. Return the fulfilled gates, largest gaps, and recommended next SSF action rather than one universal score. The source catalog and design handoff are in [`research/ssf-guide-catalog-3.29.md`](research/ssf-guide-catalog-3.29.md) and [`design/build-brain-progression.md`](design/build-brain-progression.md).

The Pohx RF Chieftain 3.29 T16 example is intentionally only a `guide_reference`: saved PoB Life and gross Life Regeneration can be compared to cited values, and current attack/spell block chance can be compared with the saved setup's reported maxima. Recovery from blocked hits, maximum elemental resistance, other defense layers, and rolled map modifiers remain manual checks. The profile has no complete comfort rule or correction route for these references.

When multiple progression plans tie at the highest selector specificity, the pack is valid but the player must choose one. A single highest-specificity plan applies automatically. The renderer stores an explicit choice locally under target build ID, pack ID, and `contentVersion`; another build or pack version cannot inherit it. Without a valid choice, candidate-specific checkpoints, Atlas strategies, and coverage are suppressed while generic build facts and independent exact item-goal routes continue. Route output records the selected plan ID/name and never merges alternatives.

Acquisition data separates *where an item comes from* from *what to allocate on the Atlas tree*. The local pack importer can express exact item/base routes, source links, Atlas share URLs, material counts, craft prerequisites, ordered actions, and stop conditions; it does not validate game facts or determine that a pack is current. The planned reviewed data releases must treat crafting data as an explicit recipe graph with inputs, unlocks, operations, expected risks, and outcomes. Tree data is versioned by PoE patch and stored as source node IDs/hashes plus human-readable names. If the current game version does not match a route/tree record, mark it stale and suppress prescriptive output until reviewed.

Imported PoB trees retain their source version and node IDs. Players can optionally select a local GGG passive-tree JSON export to resolve node names/stats and graph links for their imported build nodes. The export does not declare its PoE patch version, so the player must confirm the version from the imported PoB spec. The app stores only relevant node facts, adjacency links, and class-start IDs locally; it does not bundle the tree export. The GGG export repository currently has no explicit license, so SSF Companion does not redistribute its tree data. When topology is complete and versions match, the planner can produce a deterministic breadth-first traversal from same-version retained nodes or the class start. This is an inspectable way to order nodes in the saved spec, not a PoB-authored, performance-optimized, or validated leveling guide, and it does not calculate refund costs. Missing or disconnected links suppress a complete-order claim.

### Release gates

1. Route foundation: typed plan, deterministic ordering, evidence display, and honest unknown-data states.
2. Character/build comparison: import the target's named PoB specs and compare with current official character passives only when versions line up.
3. Curated PoE 1 data packs: patch-pinned item acquisition, recipes, quest/vendor progression, skill-tree milestones, and Atlas strategies, each reviewed and tested by data release.
4. Filter handoff: map route priorities into an inspectable FilterBlade-compatible workflow or game-ready copy, preserve existing presentation, and preview changes.

## 8. FilterBlade / NeverSink integration

### Current contract

SSF Companion exports semantic priorities and leaves the user's selected FilterBlade/NeverSink source file unchanged. Players can optionally select an exported `.filter` and run a bounded local audit of candidate `BaseType` mentions, rule order/line, `$type`/`$tier` IDs, other rule lines, recognized presentation directives, `Continue`, and `Import` counts. The app may load current public PoE 1 `CustomizerDefault.options` labels on request, or read a local copy for offline/version-specific analysis. A bounded parser indexes literal `QuickUI` entries and matches exact rule IDs to names/titles; it does not execute the `.options` DSL, read saved user settings, or name function-generated controls. The Markdown handoff pairs priorities with candidate rule references and labels while preserving the limits of the audit.

The optional prioritized-copy adapter only generates a copy from a **complete, exact, single-value `BaseType ==` Show rule** with at least one recognized presentation directive and no `Continue`. It copies the entire bounded, comment-free rule body, including its other conditions and presentation commands, into a new leading Show block. It includes only Keep and Consider targets, deduplicates repeated base types, and withholds broad, excluded, Hide, Continue, truncated, and styleless rules. It changes which matching items reach that copied Show rule first, while reusing its existing style/audio commands. Since PoE filters match base types plus conditions, an exact item name may not be isolated from other items of the same base. The original source text is retained unchanged after the inserted blocks; the app never overwrites it and does not upload or persist the source. It is held in memory only while the audit or generated-copy preview is open.

### Verified integration surface

FilterBlade's [public option-file documentation](https://github.com/NeverSinkDev/FilterBlade-Public-Assets/blob/main/README_OptionFile.md) describes `.options` files as a domain language for defining its overview/customizer interface. It says rule name IDs connect those options to the save/load system and warns that changing an ID can invalidate existing customizations. The PoE 1 `CustomizerDefault.options` asset provides literal rule labels that can be matched to `$type`/`$tier` tags in a player's exported filter; the public asset is fetched only when the player requests it, and the local index is a one-way display aid rather than an importer for user settings. `.options` remains a maintainer-oriented format, not a documented public runtime API for editing an individual player's saved customizer state. FilterBlade's [PoE 1 customizer](https://www.filterblade.xyz/?game=Poe1) presents My Modules as reusable changes managed inside the customizer; an external per-player priority import API has not been verified. GGG separately documents account item-filter endpoints under `account:item_filter`, including create/update and validation against the current game version. These can publish a game filter after OAuth approval but are not a FilterBlade save-state API.

The official [PoE item-filter syntax](https://www.pathofexile.com/item-filter/about) defines first-match behavior and says `Continue` permits later rules to run. The current adapter avoids `Continue` rules and copies the source rule body without changing its style/audio directives; imported filter files are not followed. This conservative copy generator has unit fixtures but has not been validated by GGG or against the full range of live FilterBlade exports. The MIT-licensed [FilterBlade public assets](https://github.com/NeverSinkDev/FilterBlade-Public-Assets) include hover descriptions and item tags; they are not a per-player rule map or saved-filter API.

### Future integration gate

V1 exports a Markdown review guide and JSON/CSV semantic priorities, audits a player-selected filter, and can create the narrow style-matched copy described above. The Markdown guide includes bounded candidate references, nearby conditions, presentation directives, import counts, and exact loaded Customizer labels. The copy generator reports every included and skipped target; “Lower priority” never means hide or disable. It is not a FilterBlade module, does not change saved customizer settings, does not follow imported files, and has no GGG engine validation result. The `Import`/`Continue` semantics and omitted rule stack can affect other matches, so the app does not claim to predict the final behavior of the entire filter. The player's original filter remains unchanged and the generated copy requires simulator/in-game review. Recheck the upstream option-file documentation and customizer before changing this boundary.

Before broadening the adapter beyond complete exact-base Show rules, validate versioned user exports and improve coverage for every GGG action/condition, then obtain game-version validation. Any future writer must show a diff, preserve unrelated directives/comments, write a new file, and use a user-selected export path. Never overwrite the source filter. An importable FilterBlade module or online filter upload/update remains separate and must not be represented as this local copy operation.

## 9. Account/API constraints

GGG's official API documents OAuth-protected account profile, account leagues, character listing/details, PoE 1 stash listing/content, and account item-filter read/create/update routes. Character details include equipment, inventory, and passive information. Stash endpoints are league-scoped. These resources map directly to the product hierarchy.

As rechecked 2026-10-12 against [GGG's developer documentation](https://www.pathofexile.com/developer/docs), application registration requests go to `oauth@grindinggear.com`, are low priority, and low-effort or LLM-generated requests will be rejected. This project has not sent a human-authored request or received approval. A downloadable app that calls GGG APIs must use an approved public OAuth client. Until this app has one, V1 displays the unconfigured status and uses local/imported contexts. Do not scrape private pages, request POESESSID cookies, reverse-engineer unsupported endpoints, or claim that OAuth is active.

After approval for this app's public OAuth client, request only the scopes needed for selected actions: `account:leagues` + `account:characters` for character selection; `account:stashes` for league stash snapshots; `account:league_accounts` for league Atlas-tree snapshots; and `account:item_filter` only if the player chooses official filter upload/update. The documented character response includes equipment, inventory, and passives; PoE 1 stash endpoints are league-scoped; the league-account response includes saved Atlas passive trees; the account item-filter API can create and update online filters. The item-filter API is not a FilterBlade save/customizer API. Keep uploaded filters private by default; GGG says a public filter cannot be made private again. Honor API rate-limit headers, User-Agent format, third-party notice, and token revocation. Verify scopes again at implementation time.

GGG permits independently running executable apps when they use a public OAuth client, but forbids executables that interact with the game or game files. The desktop app therefore uses explicit imports and official API calls only; it does not read game files or automate the game.

## 10. Desktop and security architecture

- Electron main process: window lifecycle, strict source allowlist fetch, file dialogs, export writes, and future OAuth callback/token boundary.
- Preload bridge: a short, typed API with explicit methods; no raw filesystem, shell, or generic IPC exposed to the renderer.
- Renderer: React/Vite, local UI state, manifest display, and deterministic rules.
- Security settings: local packaged UI only; `contextIsolation: true`, `nodeIntegration: false`, sandbox on, restrictive Content Security Policy, sender validation for IPC, no arbitrary navigation or embedded remote pages.
- Data handling: local only unless the user explicitly submits a supported public build URL or authorizes a future official account connection. Imports are bounded; exports require an explicit save location.
- No updater or background collection in V1.

## 11. Quality gates

- Automated tests currently cover PoB envelope decode/invalid inputs, supported-link recognition, XML normalization/warnings, role weighting, deterministic score/reason generation, stash/clutter signals, passive-tree topology/order, route-pack validation and build-matched level checkpoints, local FilterBlade audit, Markdown/JSON/CSV exports, and spreadsheet-formula guards. Electron IPC/fetch-route security still needs focused adapter tests.
- Manual desktop QA covers launch, resizing, league-before-character behavior, build import errors/success, role changes, explanation updates, export, and offline startup.
- UI QA covers the full desktop workspace at 1440×1000 and one narrow window, keyboard labels/focus, and Electron console errors.
- Packaging QA launches the generated portable Windows executable and verifies its source build metadata.
- Public-release gates include OAuth client approval, current game-data review, and FilterBlade permission/mapping review. The public repository and GitHub Issues contact are established; trusted Windows signing remains disabled until a signing service and its release prerequisites are authorized and configured.

### V1 verification record (2026-10-05)

- Passed: 110 unit tests across 15 files, HTTP cache and `sprintf-js` regression checks, TypeScript check, Vite production build, and all 4 Playwright workflows. The current workflow separates Playwright into its own Windows CI job.
- The [0.2.4 unsigned Windows preview](https://github.com/botelhodylan/ssf-companion/releases/tag/preview-v0.2.4) is public. The 101,388,104-byte portable executable passed product/version and Authenticode `NotSigned` checks; its published SHA-256 is `342944742ca7f11f38cbc128e6afa4fa2c3239dfb5bebb0fefe4b01d842ac577`. Main CI and the dedicated Playwright job passed in [run 37405216281](https://github.com/botelhodylan/ssf-companion/actions/runs/37405216281); release packaging and publication passed in [run 37405392279](https://github.com/botelhodylan/ssf-companion/actions/runs/37405392279). `source-map-js` is pinned to 1.2.2; the registry audit still lists the locally patched `sprintf-js` 1.1.3 build dependency because no fixed package version is published. OAuth sync is not configured because this project has not received a public client approval. A reviewed, bundled progression guide and verified farming/crafting data are still outstanding.

## 12. External references

- [GGG developer API and OAuth docs](https://www.pathofexile.com/developer/docs)
- [GGG API reference: account characters, league-scoped stash, and item filters](https://www.pathofexile.com/developer/docs/reference)
- [Path of Building's current build-site endpoints](https://github.com/PathOfBuildingCommunity/PathOfBuilding/blob/dev/src/Modules/BuildSiteTools.lua)
- [Path of Building's passive-tree version and allocation handling](https://github.com/PathOfBuildingCommunity/PathOfBuilding/blob/dev/src/Classes/TreeTab.lua)
- [GGG's public PoE 1 passive-tree export](https://github.com/grindinggear/skilltree-export) (not bundled because no redistribution license is published)
- [Pobb.in public integration guidance](https://github.com/Dav1dde/pasteofexile/blob/master/README.md)
- [FilterBlade customizer option-file reference](https://github.com/NeverSinkDev/FilterBlade-Public-Assets/blob/main/README_OptionFile.md)
- [FilterBlade PoE 1 CustomizerDefault.options](https://github.com/NeverSinkDev/FilterBlade-Public-Assets/blob/main/FbPoe1Configs/CustomizerDefault.options)
- [PoE item-filter syntax](https://www.pathofexile.com/item-filter/about)
- [FilterBlade upload, modules, style, and export guidance](https://www.filterblade.xyz/)
- [Electron security checklist](https://www.electronjs.org/docs/latest/tutorial/security)
- [electron-builder Windows targets](https://www.electron.build/docs/win/)
- [Farming and crafting evidence-source review](research/ssf-farming-crafting-data-sources.md)
