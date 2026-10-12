# SSF Companion — Phased Implementation Plan

**Product:** downloadable, local-first PoE 1 desktop app. PoE 2 is planned as a separate future game provider.

## Phase 0 — Product and integration contracts

**Status: complete.** Verified current GGG OAuth/API, Path of Building import/data, and FilterBlade public customizer integration surfaces. Locked the league-before-character hierarchy, no game-file access, deterministic recommendations, and explicit evidence/data versions.

## Phase 1 — Build import and explainable loot priorities

**Status: complete for the first local-first slice.** The Windows desktop app imports PoB code/XML/files and supported pobb.in/Maxroll share links, recognizes Pohx RF guide URLs as source references for the next PoB import, normalizes skills/equipment/goals, supports ACTIVE/NEXT/INTERESTED builds, ranks known goals, explains recommendations, and exports JSON/CSV plus a manual FilterBlade review guide. Guide HTML is not fetched or scraped. It preserves and displays every named PoB skill and equipment set with the active selection marked; alternate sets are not assigned a guessed transition order. An explicitly ACTIVE PoB can seed a reviewed local character snapshot beneath the selected league, with a linked copy of its imported build facts. It packages as an unsigned portable Windows executable. It does not require an account.

## Phase 2 — Progression route foundation

**Status: partially delivered.** The application now opens on a redesigned progression-route workspace, with route status and evidence, task-grouped navigation, responsive layouts, and direct access to supporting tools. A complete, patch-versioned route still depends on more reviewed game data and the remaining route modules below.

- Preserve every named PoB passive spec, its tree version, and numeric node IDs.
- Compare imported target specs against the ACTIVE PoB tree only when both tree versions match; show added/removed node IDs and withhold differences across missing or mismatched versions.
- Optionally load a player-selected local GGG passive-tree JSON export to label same-version differences and retain relevant graph links/class starts. Use a deterministic breadth-first traversal from retained nodes or class start when topology is complete; do not bundle the export.
- **Partially delivered:** Group that traversal into ten-node review checkpoints for large trees. These are display groups only; they do not claim character levels, quest-point timing, respec timing, or an optimized leveling order.
- **Partially delivered:** Import source-backed, patch-versioned level checkpoints matched on exact class, ascendancy, and/or main-skill selectors. The route marks the first level above the selected character as next, links optional named PoB specs and Atlas shares, and requires a source per checkpoint. These authored steps are not inferred from the passive-tree traversal. The only built-in guide so far is the two-checkpoint Pohx RF Chieftain 3.29 campaign-to-RF transition slice; the full progression guide remains incomplete.
- **Partially delivered:** Assign a level locally to any imported PoB passive spec to include it as an ordered review checkpoint without editing route-pack JSON. The user supplies each level; the route never derives it from spec ordering or node IDs. A pack-linked named spec is not shown twice.
- Path of Building's current [passive spec serialization](https://github.com/PathOfBuildingCommunity/PathOfBuilding/blob/dev/src/Classes/PassiveSpec.lua#L2539-L2559) records the spec title, tree version, and node list, but no per-spec character level. Level labels therefore require a separate reviewed progression source.
- Present saved specs as author-provided alternatives. Their XML order is preserved but is not treated as a verified leveling sequence, and no respec cost or passive optimization is inferred.
- **Partially delivered:** Convert an explicitly ACTIVE PoB into an editable local current-character record after league selection. It carries the imported gear/skills/passive specs through a linked build manifest, but it does not prove the live character matches that PoB; GGG OAuth sync remains a separate gated source.
- Define an ordered typed route with stable step IDs, goal links, prerequisites, evidence, confidence, and a game-data version.
- Generate only steps supported by imported state or curated versioned data; show “needs data” for everything else.
- **Delivered:** Add a route view to the desktop navigation showing the next steps by progression stage and a “Why this step?” explanation. The first-run route distinguishes imported build facts, local character/stash/Atlas evidence, curated route-pack facts, and unknowns.
- Keep the character snapshot, league snapshot, and one or more build manifests separate.
- Export route JSON alongside existing priority-plan JSON/CSV.

**Acceptance:** importing a PoB produces a route view that distinguishes known target/build facts from unknown current character, stash, tree, and acquisition facts. A player can explicitly promote an ACTIVE PoB to a local current-character snapshot under the selected league, review its stage, and retain its full imported build facts. Route order and explanations are deterministic.

## Phase 3 — Current character, stash, and Atlas snapshots

- GGG's current developer docs accept public OAuth client registration requests by email, say review is low priority, and reject low-effort or AI-written requests. This project has not submitted a human-authored request or received a client approval; account sync remains gated until then.
- **Partially delivered:** Import a player-authored, league-scoped JSON stash snapshot while OAuth is gated. Validate a bounded SSF Companion schema, preserve complete/partial coverage, use exact supplied counts in gear/craft route checks and loot relevance, and keep the data local. This is not a direct GGG API importer.
- After a registered public OAuth client is approved, request `account:leagues`, `account:characters`, and `account:stashes`; request `account:league_accounts` to read saved Atlas passive trees.
- Implement `Connect PoE Account`, then `Game → League → Character`, followed by separate Sync Character, Sync Stash, and Sync All actions.
- Keep league selection before character selection; stash and Atlas trees belong to league state, gear and character passives belong to character state.
- Store timestamped snapshots locally, rate-limit requests, handle partial failures, support disconnect/revoke/delete, and never place tokens in renderer storage or exports.
- Until OAuth is approved, continue working from PoB imports and local progression checklists. Never ask for a password or session cookie.

## Phase 4 — Patch-versioned PoE 1 knowledge packs

**Partially delivered:** The desktop app imports a bounded local JSON pack for exact item/base acquisition routes, craft plans, linked league-mechanic playbooks (setup, execution loop, conditional decisions, and stop condition), and exact-build-matched level checkpoints. Each entry must cite HTTPS sources; linked playbooks must match their route's exact target and progression stage; Atlas setups must include a valid official GGG share URL. A first built-in Pohx 3.29 RF Chieftain pack covers only the campaign-to-RF transition at levels 30–31 and links the reviewed sources. Atlas trees, farming routes, crafts, passive milestones, and Uber readiness are not included in that pack and remain unavailable until separately curated.

**First reference route: Pohx's Righteous Fire (PoE 1).** Start with the current RF Chieftain league-start path and keep Pohx's named alternatives as separate variants, including the experimental Scorching Ray of Immolation totem and life-stacking variants. The 2026-10-11 source check found current PoE 1 3.29 guidance for build variants, leveling, FAQ, crafts, staged SSF Atlas strategies, and a linked loot filter. The bundled campaign pack records only the shared melee-to-RF transition and low-level RF sustain check; do not extend its selectors or checkpoints to later variants without evidence. Pin every imported fact to its patch and source URL. Adapt acquisition steps for SSF: a recipe that says to buy a fractured base, essence, or other input must become a farm/find prerequisite or be marked unavailable; trade prices must never be presented as SSF costs. Keep the guide's Uber limitation explicit: its starter Chieftain overview warns about low single-target damage and advises against Ubers, while its FAQ says Ubers are a poor fit for standard RF and suggests SRI Totems as a possible alternative. The RF route must therefore distinguish starter readiness from a separately sourced high-investment/Uber variant and must not promise Uber capability from the starter PoB alone.

See [Pohx RF reference route and source map](pohx-rf-reference.md) for the reviewed source set, SSF adaptation rules, and initial acceptance criteria. Store normalized, attributed facts and outbound links; do not bundle guide prose, images, PoB payloads, or filter templates unless their reuse terms permit it.

- Define an auditable source format for items, bases, gems, recipes, vendors, quests, drop sources, divination cards, bosses, league mechanics, Atlas nodes, and skill-tree nodes.
- Pin each pack to a PoE patch/content version, preserve upstream sources/licenses and reviewed timestamps, and make stale data visible.
- Treat GGG's public skill-tree export as player-supplied local data unless GGG provides redistribution terms; the export itself does not declare its patch version.
- Build automated pack validation for unknown IDs, missing prerequisites, invalid recipe cycles, dangling evidence references, and tree/version mismatch.
- Ship reviewed data incrementally. Never publish unsupported farm/drop claims as complete routes.

## Phase 5 — Route modules

- Compare current and target gear to identify slot-level upgrade gaps, stash-owned inputs, and achievable crafts.
- **Partially delivered:** Compare ACTIVE and target PoB equipment by slot and surface item labels plus bounded item-level, quality, sockets, display properties, flags, and modifier-like text. The route does not claim an upgrade until current-character equipment and reviewed patch-versioned affix/build-value rules are available.
- **Partially delivered:** Compare the saved ACTIVE and target PoB main skill/support gem groups and show added/removed supports. Live socket state and reviewed gem quest/vendor progression are still required before recommending a switch or acquisition timing.
- Generate step-by-step deterministic crafts, including base requirements, materials, unlocks, operation order, expected risk, and stop conditions.
- Recommend target-farm methods and the corresponding Atlas passives using item source data and the player's owned maps/trees.
- **Partially delivered:** Import official GGG Atlas share URLs and local SSF Companion snapshots into league-scoped storage. A player-selected GGG Atlas export can provide node labels/stats for matching hashes; the export lacks a patch label, so validated patch mapping, account snapshots, and farm plans still need data/API work.
- **Partially delivered:** Paste an in-game `/atlaspassives` report, preview recognized total/allocated points and generic source counts, and save the normalized summary under the selected league. Route evidence records the snapshot version. It does not identify allocated nodes, map labels to missing encounters, or recommend an Atlas strategy.
- **Partially delivered:** Turn saved PoB specs into an inspectable graph traversal when the player imports matching local tree topology. This ordering is not a PoB-authored or optimized leveling guide. Source-backed level checkpoints can now reference a named target spec, but the app does not derive node levels, quest points, or respec timing; reviewed class/tree guidance remains future data work.
- Model campaign-to-mapping checkpoints, map sustain, resistance/life/defense readiness, boss readiness, and build-transition readiness.
- Make each item/route inspectable with current gap, reason, prerequisites, source, patch, confidence, and “not relevant” feedback.

## Phase 6 — FilterBlade/NeverSink handoff

- **V1 delivered:** Export a manual Markdown review guide and semantic JSON/CSV priorities with target bases, roles, scores, and explanations. The guide is explicit that it is not a FilterBlade-importable module, gives FilterBlade's own module reuse path, and says lower priority is not a hide instruction.
- **V1 delivered:** Optionally audit a selected local `.filter` export read-only. The audit shows candidate `BaseType` mentions with rule order/line, `$type`/`$tier` identifiers, related rule lines, recognized style/sound directives, `Continue`, and un-followed `Import` counts. It does not evaluate all conditions, claim final show/hide behavior, upload, or write filter contents.
- **V1 delivered:** Export the current priority plan with the matching local audit in one Markdown handoff. It includes bounded candidate rule references and their existing conditions/presentation next to target items, while preserving the audit limitations and discarding the raw filter text.
- **Partially delivered:** Optionally load FilterBlade's local `CustomizerDefault.options` file. The app indexes literal `QuickUI` IDs and labels, then annotates exact matching rules in the selected filter audit and Markdown handoff. It skips dynamic/function-built controls, withholds duplicate IDs, does not execute the `.options` DSL, and does not import or change saved customizer settings.
- **V1 delivered:** Preview and save a new local `.filter` copy. It prepends at most 100 rules for Keep/Consider targets when the selected export contains a complete, single-value `BaseType ==` Show rule with recognized presentation and no `Continue`. It reuses the source rule's bounded conditions and presentation commands, does not copy its FilterBlade metadata header/ID, and leaves all original filter text and rule IDs below the new blocks unchanged. The preview lists added, covered, and skipped targets; the copy is not validated by GGG and must be reviewed in FilterBlade's simulator and in game.
- **Research gate:** FilterBlade's public `.options` DSL configures its customizer UI; no public per-player priority import API is verified. The local copy operation is not an importable FilterBlade module, does not update customizer settings, does not follow `Import` files or model the full rule stack, and has no GGG filter-engine validation. It is a narrow syntactic copy of an existing rule body, not proof of final in-game behavior.
- Improve the preview with a source-relative diff and rule-precedence explanation; validate more versioned exports and filter syntax before broadening the accepted rule shapes. Continue to write only a new user-selected file and never overwrite the source filter.
- Contact FilterBlade/NeverSink maintainers before calling a customizer/module workflow official. Their public `.options` DSL describes the customizer UI; no public per-user saved-customizer API has been verified.
- If the player opts into GGG's official item-filter API after OAuth approval, treat create/update as a separate explicit action. Keep filters private by default; the API documents that a public filter cannot be made private again.

## Phase 7 — History, feedback, and release maturity

- Add local progression history and completed goal snapshots.
- Add opt-in anonymized route feedback/reporting with clear review and privacy controls before any community service exists.
- Publish only explicitly tagged, checksum-verified unsigned Windows previews for now. Keep the stable `v*` signing workflow dormant unless signing is requested and configured; macOS/Linux packages, backup/restore, migrations, and an update path remain future release work.
- Add PoE 2 only as a separate provider/data pack after PoE 1 route behavior and current PoE 2 API/game data are verified.

## Full-route definition of done

With a current character, league stash/Atlas snapshot, and imported target PoB, the app produces an ordered plan from current state to the target build. Each step names what to look for, where to farm, which Atlas setup to use, how to craft the item, which passive milestones to take, and which items the loot filter should emphasize. Every game-specific recommendation cites its versioned data source and shows uncertainty or missing inputs. The plan exports from the downloadable desktop app, and a customized filter output preserves the player's FilterBlade/NeverSink presentation.

## Current verification record

Latest local verification on 2026-10-05: `pnpm test` passed 110 tests across 15 files, including HTTP cache and `sprintf-js` security regression checks; `pnpm build` passed TypeScript and the Vite production build; `pnpm test:e2e` passed all four desktop/UI workflows. The stash flow imports a player-authored league snapshot, marks an exact gear goal complete, and carries partial-coverage uncertainty into the route. The Atlas flow previews a pasted `/atlaspassives` report, stores counts under the selected league without retaining the original text, and adds the snapshot version to route evidence. The public Windows portable build is `0.2.4`, 101,388,104 bytes, and Authenticode `NotSigned`; its SHA-256 is `342944742ca7f11f38cbc128e6afa4fa2c3239dfb5bebb0fefe4b01d842ac577`.

Latest local verification on 2026-10-11: `pnpm test` passed 111 tests across 15 files, including the bundled Pohx pack's schema and exact-match checks; `pnpm build` passed; `pnpm test:e2e` passed all 12 workflows, including the built-in RF route import and a 900×760 overflow assertion. Rendered QA confirmed the route inspector and evidence links at 1440×1000 and checked compact layout at 900×760. The app remains local-first and the new pack stores only normalized facts and source URLs, not guide prose or PoB payloads.

The Playwright 1.63.0 workflow launches Electron with an isolated profile to verify the desktop window, preload bridge, and package version; exercises league-first PoB XML import and local current-character creation; imports a partial stash snapshot and checks exact gear coverage; previews and stores league-scoped Atlas progress; verifies player-assigned PoB tree levels, route checkpoints, and a synthetic exact-match mechanic playbook; and inspects a second target PoB plus synthetic tree topology with an eleven-node traversal shown as two review checkpoints. GitHub Actions runs these browser checks in a dedicated Windows job, uploads screenshots after success, and saves Playwright diagnostics after failure. UI flows report no browser errors or unexpected network requests. Test fixtures contain no game advice.

The [0.2.4 unsigned Windows preview](https://github.com/botelhodylan/ssf-companion/releases/tag/preview-v0.2.4) is public. Its 101,388,104-byte portable executable passed the Windows release job's product/version checks and Authenticode `NotSigned` check; its published SHA-256 is `342944742ca7f11f38cbc128e6afa4fa2c3239dfb5bebb0fefe4b01d842ac577`. Main CI with the dedicated Playwright job passed in [run 37405216281](https://github.com/botelhodylan/ssf-companion/actions/runs/37405216281); unsigned packaging and publication passed in [run 37405392279](https://github.com/botelhodylan/ssf-companion/actions/runs/37405392279). `source-map-js` is now 1.2.2; `pnpm audit` still reports the patched `sprintf-js` 1.1.3 build-tool dependency because its advisory has no released fixed version. OAuth, reviewed farm/craft/mechanic data, the complete route, direct FilterBlade customizer-module integration, and GGG filter-engine validation remain outstanding. Signing remains disabled for now; future previews must continue to verify as unsigned.

## Current repository checkpoint · 2026-10-12

The `0.2.5` preview packages the current route-first UX, local TypeUI-informed design system, Storybook component documentation, and bounded PoE 1 progression work. The latest local checks passed: `pnpm test` (112 unit/security/release checks), `pnpm build`, `pnpm build-storybook`, and `pnpm test:e2e` (21 workflows). The Storybook Chromium smoke check covered dialog focus, sync-unavailable states, and priority-table interactions at 1440 × 960. GitHub Actions passed both CI and Storybook build on commit [`52a5ec3`](https://github.com/botelhodylan/ssf-companion/commit/52a5ec337389cc25487195e74177e6e30a9e346e): [CI](https://github.com/botelhodylan/ssf-companion/actions/runs/38256983038), [Storybook visual review](https://github.com/botelhodylan/ssf-companion/actions/runs/38256983115). The UX reviews remain distinct: the final route-flow Nielsen score is 31/40 and the source-based two-reviewer score is 34/40; neither is 40/40. Keyboard-only task completion, actual 200% OS zoom, screen-reader behavior, and PoE 1 SSF player sessions remain open evidence gaps. The built-in Pohx route remains limited to its sourced 3.29 Chieftain campaign transition.

The current OAuth decision is based on GGG's developer documentation rechecked 2026-10-12: registration requests are handled by email, considered low priority, and low-effort or LLM-generated requests are rejected. This project has not sent a human-authored request or received an approved public client. Account sync remains gated; local PoB and snapshot workflows remain available.
