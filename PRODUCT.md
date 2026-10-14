# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Path of Exile 1 Solo Self-Found players who want to organize a build and their available character or stash context into a practical progression plan.

## Product Purpose

SSF Companion is a downloadable, local-first desktop companion for planning and recording PoE 1 SSF progression. The product goal is a source-backed route for any SSF build from a fresh character (level 1) through level 100, including build milestones, target farms, crafts, Atlas choices, content-specific readiness, and recommendations. Route planning is the primary experience. Readiness should be evaluated against the selected build and activity, including map tiers, pinnacle and Uber bosses, Valdo's maps, and demanding farm strategies; there is no universal level or defense threshold for every build. The current app and bundled knowledge pack do not yet provide complete all-build coverage; uncovered builds, levels, and game systems must remain explicit instead of being filled with guesses.

## Positioning

The app combines player-provided build and progression data with explicit, inspectable rules to form an explainable route. It is a planning tool, not an automated gameplay guide, game-process monitor, or game-file editor.

## Operating Context

Players use the Windows Electron application alongside Path of Exile 1. They can import Path of Building builds and supported share links, organize data by league and character, review route steps, and optionally import local snapshots or patch-versioned route packs. League context precedes Character because stash and Atlas data are league-scoped.

## Capabilities and Constraints

- Delivery is a downloadable Windows Electron desktop app, implemented with React and Vite. The `web` platform value describes its DOM-based interface for Impeccable; this is not a hosted browser product.
- The current release provides build import, local league and character organization, an explainable route foundation, local snapshot and route-pack imports, local route-progress history, and loot-priority/FilterBlade handoffs. A local PoB headless-calculation adapter can save selected summary metrics and up to 32 sanitized PoB damage rows when an engine bundle is configured, but the current Windows preview does not bundle that engine. A player may enter a current route level without creating a character profile; that starting point is session-only and is not verified against the game. It does not ship a complete patch-versioned progression guide or full endgame route.
- When the selected ACTIVE build already records an exact target item or base, the route marks that acquisition objective aligned between the saved builds. This does not establish live character equipment or judge modifier value.
- When saved ACTIVE and target PoBs contain item text for a slot, compare their raw modifier-like lines. An optional local, patch-pinned modifier snapshot can resolve exact text templates to sourced candidate IDs after the player confirms that both PoBs match its patch. Ambiguous, unmatched, missing-context, and not-cleared candidates stay explicit. This does not identify tiers, estimate build value, prescribe crafts, or verify live gear; it does not change route ranking.
- Between saved ACTIVE and target PoB selected skill sets, the route compares parsed level and quality for exactly named main/support gems and surfaces exact named gems in changed non-main groups, with parsed group/gem enabled states, support classification, socket slot, and unclassified gem names where available. Group reordering or display-label-only changes do not create a transition. These are saved setup differences, not upgrade ratings, inferred gameplay roles, or live character state. Exact target-only gems can receive conditional source-backed acquisition steps from a selected route pack; the separate bundled reference currently covers Spark only. These routes appear alongside item goals in the ranked build-gap list; multiple exact routes for one gem are grouped without assigning a player priority. The route never treats a saved PoB as current gem inventory or quest progress. Unmatched gems and higher target level/quality remain visible as reviewed PoE 1 progression-data gaps.
- Imported target gear keeps repeated copies of the same unique or base across equipment slots as one goal with its required quantity. Exact copies from the stash and saved ACTIVE PoB count toward that target, with each source shown separately; the saved PoB is not a live gear check. Per-attempt estimates do not calculate the chance of obtaining every required copy.
- Route packs can provide sourced per-attempt craft probabilities or simulation counts. The route inspector calculates the chance across a player-entered attempt budget and can prefill that budget from a complete local stash snapshot; the app does not yet derive per-attempt odds from game data. Players can select one guide-backed activity profile for the current build and route variant; that choice is remembered locally and focuses route diagnosis on its verified-below ACTIVE checks. The diagnosis ranks checks with an open cited SSF action first, linked routes needing input next, and checks without an available action last; guide order breaks ties. Target-PoB results remain a separate comparison and do not affect ranking. This order reflects route availability, not build impact or farming efficiency. A bundled 3.29 SRS Guardian profile compares a guide's 2- and 4-Voidstone checkpoint conditions with level and main-skill gem facts in the saved ACTIVE build. Its below six-link check opens the guide's post-2-Voidstone, 117-point strongbox Atlas strategy; the player must confirm Voidstone progress, and the source supplies no farm odds or map-count estimate. Spectre setup remains a player check. The Pohx RF Chieftain plan separately checks the guide's optional level-17 RF start against total uncapped Fire Resistance from a saved ACTIVE PoB; a below check opens source-backed Ruby Ring and starting bench-craft options. The pack has no deterministic SSF Ruby Ring farm or drop odds. Fire Mastery allocation and in-game sustain remain player checks, while the standard guide route starts RF around level 30. The SRS and Pohx RF Chieftain plans carry source-linked guide explanations of their damage models, defenses, and execution patterns; these are guide-authored claims, not inferred ACTIVE character analysis. The RF explanation calls out its density-driven clear, single-target limitation, sustain and map-mod cautions, and skill use without evaluating the player's current setup. An exact-build profile may compare a named PoB metric, damage row, or exact gem's level/quality with its own cited requirement; duplicate or missing gem facts remain unassessed. The Baby Exile 3.29 Assassin plan demonstrates a partial PConC-to-Lightning Strike transition with exact Vaal Lightning Strike level/quality comparisons, player-confirmed claw/tincture/Pierce/strike-target gates, two alternative early Atlas trees, and one midgame tree. Its creator-reported mapping and bossing descriptions are not readiness thresholds, and its full campaign route, claw farm/craft, and boss checks remain uncovered. When a target lacks a direct guide match, an exact ACTIVE plan can carry forward to a selected target only when class and ascendancy match. These are individual conditions, not a general combat, sustain, comfort, or all-build readiness calculation.
- Matching activity profiles may provide source-linked search strings with a copy action. The bundled SRS example includes its guide's T16.5/Nightmare map string; SSF Companion displays the text but does not interpret matches or judge map safety.
- The Pohx RF Chieftain 3.29 pack includes a T16 guide-reference profile. It compares the guide's 7,000+ Life and 1,000+ Life Regeneration references, plus PoB attack/spell block chance against their reported maxima, with a saved ACTIVE PoB calculation when available. Below block checks link to the guide's level-90 block variant and its cited Shaper shield craft direction; below Life or Life Regeneration references open one optional self-found Essence-of-Greed boot route, without attributing the gap to boots or implying T16 readiness. A separate Beyond farming profile checks the guide's block-based condition, saved PoB block references, manual recovery, and map-mod review. These comparisons do not establish T16 comfort, Beyond safety, or overall readiness.
- When a separate NEXT or INTERESTED PoB is selected, comparable guide activity checks now show the ACTIVE and target saved setups side by side. The ACTIVE result continues to drive the existing route diagnosis; target facts stay explicitly labeled and do not count as current character state or player-confirmed conditions.
- Core workflows work without an account. GGG OAuth account sync is unavailable until an approved OAuth client can be configured.
- A source-backed readiness check can link to an exact acquisition, craft, progression checkpoint, Atlas step, or direct readiness action in the same local route pack. A below check prioritizes its linked step; a linked player check offers its declared review step while keeping the `Check in game` status. Missing inputs, unlinked actions, and unavailable corrections stay explicit. This is pack-authored routing, not an inferred universal fix. The SRS six-link check has a corrective farm route. The RF optional level-17 resistance check opens a campaign checkpoint with source-backed ring-base and bench-craft options; it does not claim how reliably the bases can be found. RF block checks and manual Beyond setup/recovery checks open the level-90 block variant and its cited Shaper shield craft direction. The RF T16 Life and Life Regeneration references now share an optional self-found Essence-of-Greed boot route when either saved ACTIVE PoB value is below its guide reference; other profile gaps remain unlinked until reviewed route content is added.
- The app does not inspect the game process or logs, access or modify the Path of Exile installation, or upload player data as part of local workflows. Exports go to paths selected by the player.
- Game facts and recommendations must be scoped to real sources and patch evidence. Mark unknown, estimated, player-provided, and example data accurately; do not present them as verified facts.
- PoB calculation snapshots are computed from the saved imported setup using a named PoB engine version. When calculation is unavailable, its short failure reason can remain with the build while structural facts stay usable. These values are not live character readings and do not by themselves establish activity readiness, item value, or universal upgrade rankings. A source-backed exact activity profile can compare one selected metric or damage row with its own threshold, or compare one explicitly allowlisted metric with its reported maximum; missing or ambiguous values remain unassessed.
- FilterBlade/NeverSink owns filter presentation. Preserve the player's source filter and its styles; generated copies require review and simulator/in-game validation.
- Current scope is PoE 1. PoE 2 is not part of the present product.
- The existing visual design and interaction behavior may be redesigned or changed when UX work calls for it. They are evidence about the current product, not immutable constraints.

## Brand Commitments

The product name is SSF Companion. No particular visual aesthetic is a permanent brand constraint; the user has explicitly allowed the current appearance and behavior to change through Impeccable-led work.

## Evidence on Hand

- Product description, current feature set, delivery, and privacy boundaries: `README.md`.
- Product requirements and technical/data contracts: `docs/product-technical-spec.md`.
- Current application and scripts: `package.json`, `src/App.tsx`, and `src/styles/app.css`.
- Current visual reference: `DESIGN.md`; treat it as a revisable description of the incumbent implementation, not a binding brand brief.

## Product Principles

1. Put an explainable progression route at the center of the experience.
2. Keep local workflows useful without account access or cloud services.
3. Show a useful estimate first, with its source, patch, method, and assumptions available beside it; avoid repeating generic RNG warnings.
4. Leave decisions and file changes under the player's control; protect imported originals.
5. Keep PoE-specific functionality accurate to the confirmed game data and current PoE 1 scope.
6. Measure route completeness across exact build variants, levels 1–100, content targets, and progression domains; a guide's existence is not evidence that every part of its route is covered.
