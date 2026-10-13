# SSF Companion

SSF Companion is a downloadable, local-first desktop companion for Path of Exile 1 Solo Self-Found players. The product goal is a source-backed route for any build from a fresh level-1 character through level 100, connecting build milestones, target farms, crafting, passive trees, Atlas choices, boss readiness, and loot-filter priorities. The current preview provides route foundations and partial build-specific content; it does not yet cover every build, level range, or progression domain.

This is an early open-source build. The initial distribution target is a portable Windows `.exe`; the source uses Electron, React, and Vite so macOS/Linux packaging can be added later.

## Download

The [0.2.9 unsigned Windows preview](https://github.com/botelhodylan/ssf-companion/releases/download/preview-v0.2.9/SSF-Companion-0.2.9-portable.exe) is the current release. Verify it with the accompanying [SHA-256 checksum](https://github.com/botelhodylan/ssf-companion/releases/download/preview-v0.2.9/SHA256SUMS.txt). This early preview is not signed and does not bundle a complete any-build 1–100 progression guide or full endgame route.

## Current slice

- Import multiple Path of Building setups from code or supported `pobb.in` / Maxroll PoB share links. Keep importing in the Builds workspace, assign each setup an `ACTIVE`, `NEXT`, or `INTERESTED` role, and compare a selected setup with ACTIVE on the route.
- When a local headless Path of Building Community engine is configured, calculate a compact snapshot from the imported PoB settings and compare saved ACTIVE and selected setups. Each column identifies its imported main skill, skill set, PoB/tree versions, and calculation date; shared metrics show neutral arithmetic changes. Narrow comparisons keep metric labels visible and provide a scroll cue. If calculation is unavailable, the route explains why while keeping imported build facts usable. An exact-build activity profile can compare a named metric against its own cited threshold; this is one check, not an overall readiness judgment. The current Windows preview does not bundle the calculation engine; snapshots are not live character readings or upgrade judgments.
- Keep builds under a local league and character, with `ACTIVE`, `NEXT`, and `INTERESTED` roles.
- Turn an explicitly `ACTIVE` PoB import into a reviewed local character snapshot under the selected league, keeping its gear sets, skill sets, and passive specs linked to the character.
- Import standard or Ruthless Atlas Skill Tree share URLs from GGG, save/re-import local JSON snapshots under the selected league, and optionally load GGG's local Atlas export to display matching node names/stats. The export has no patch label, so the app does not claim those facts are current or recommend farm trees yet.
- Paste the PoE 1 `/atlaspassives` report, preview its point totals and clearly labeled source counts, then save the normalized summary to the selected league. The route includes that snapshot as evidence; source labels are not interpreted as farming advice, and pasted text is discarded. See [GGG's patch note introducing the command](https://www.pathofexile.com/forum/view-thread/3251063).
- Produce deterministic item-priority recommendations with a “Why am I seeing this?” explanation.
- Use the redesigned route-first desktop workspace, with task-grouped navigation, responsive layouts, keyboard page/route navigation, an accessible skip path, and dialogs with managed focus. The local TypeUI-informed design system is documented in [`DESIGN.md`](DESIGN.md) and [`design-system/typeui/`](design-system/typeui/); hosted TypeUI publication is not claimed.
- Preserve all named passive-tree specs, node IDs, and tree versions from imported PoB builds. Assign a level to each guide-provided PoB spec to add review checkpoints to the route; levels are saved locally and never inferred. Optionally load a local GGG tree JSON export to label nodes and create a deterministic graph traversal from the class start or same-version retained allocations; no GGG tree data is bundled. This order is not a PoB-authored or optimized leveling guide.
- Show a deterministic progression-route foundation for gear, crafting, farming/Atlas, passive trees, and loot priorities. Each step includes evidence, rule version, confidence, and explicit player/game-data gaps. Without a saved character profile, enter a current level for this app session only (use level 1 for a fresh character); the route never treats it as game-verified state.
- Compare modifier-like item detail lines by slot between saved ACTIVE and target PoB imports when both records are complete. The view shows raw lines unique to each import; it does not identify affix tiers, assess build value, or prove an upgrade. If an exact target item or base is already recorded in the saved ACTIVE build, the route marks that acquisition goal aligned and avoids asking for another copy; this is not a live-gear check.
- Surface one next supported route step from the supplied route facts: a matching guide checkpoint first, otherwise a named and prioritized cited craft/farm goal. Also show each open build goal once in a ranked list: goals with ready routes come first, then goals needing data (some still have a cited route to review), then goals without route coverage; stored goal priority and route order break ties. Group same-goal route options without claiming an efficiency comparison. When stash or build data is missing, keep a cited route reviewable and show the unresolved input; route availability does not prove the target is missing. Do not resurface a goal's acquisition route when a complete stash snapshot or saved ACTIVE PoB already covers that exact target. Show route confidence and available guide provenance even when a focus step needs more data. When no action is ready, show the first missing input or uncovered target and open its existing evidence and remediation details. The diagnosis does not infer build value or general farming efficiency; a selected route can show a source-reported or modeled estimate when its pack provides one, and a citation does not verify source accuracy.
- Review target goals per build: keep or set aside imported and player-pinned goals, adjust their 1–5 route and loot priority, and restore the build default. Choices stay local and do not change imported PoB facts; pinned goals enter the route, but only exact cited route-pack data can provide farm or craft instructions.
- Record and revisit local route-step completion check-ins, with dated snapshots of the step, league, character, build, and route-data versions. These are player notes stored on this device; they do not change evidence-based route statuses or imply in-game verification.
- Import an optional local, patch-versioned PoE 1 route pack. Exact class/ascendancy/main-skill matches or required active skill names can add level checkpoints, coverage claims, build-specific Atlas strategies, and source-backed activity profiles; exact item/base matches can add farming routes, GGG Atlas share links, ordered craft steps, and linked mechanic playbooks. Equally specific guide variants require a player choice saved locally for that build and pack version; the app never combines their recommendations. The bundled Pohx RF Chieftain pack is partial: its in-app campaign checkpoint encodes cited Act 1–3 skill, movement, weapon-swap, bandit, and ordered level 1–30 passive-node transitions, with a separate RF sustain gate and source-only level 31–40 setup. It also includes later source references, two early Atlas plans, a conditional Harvest route for Elder/Shaper influenced bases using Destructive Play and Maven-witnessed maps, and five exact Cloak of Flame acquisition options. The pack still lacks a complete 1–100 walk-through, comprehensive item routes, variant-specific craft recipes, complete passive-tree allocations and timing, and general boss readiness. Coverage marks in-app steps, source-only references, and uncovered areas separately. The importer checks structure and source links, not gameplay accuracy or live game version. See the [route pack format](docs/route-knowledge-packs.md) and [empty template](data/poe1-route-pack-template.json).
- Load bundled, source-linked 3.29 examples for Pohx RF Chieftain, Thy SRS Guardian, and Path of Chores Luminary. The Luminary pack matches a Scion/Luminary build with Flame Link in its active skill set; it adds a level-41 Sceptre gamble checkpoint and exact Nycta's Lantern and Enmity's Embrace routes. The creator-reported 8% Enmity's Embrace rate can be turned into a player-budgeted cumulative estimate; it is not an app-calculated drop-table rate. The SRS profile includes a copyable, source-supplied T16.5/Nightmare map search string; the app does not evaluate regex matches or decide whether a map is safe. These packs are partial examples, not universal comfort or combat models. See the [source review](docs/research/ssf-guide-catalog-3.29.md) and [route pack format](docs/route-knowledge-packs.md).
- Read optional farm yield samples with league mode, patch, strategy, collection method, conditions, and sample size. Craft plans may include a sourced calculated chance or simulation result with its trial count and approximate 95% interval; acquisition routes may include a source-reported per-attempt rate. Enter an attempt budget to see a cumulative chance; when a complete stash snapshot and craft materials are available, the app prefills the craft attempts those materials support. SSF Companion does not yet calculate general drop odds from game data or fetch game data automatically.
- Export a FilterBlade handoff guide (Markdown), plus JSON/CSV priority data with reasons and matched builds. After a local audit, the guide can include candidate rule IDs, conditions, and existing presentation directives so you can review the exact rule in FilterBlade; it does not rewrite an existing filter or game files.
- Optionally audit a player-selected `.filter` export locally to find candidate `BaseType` mentions for current priorities, with rule order, FilterBlade IDs, other rule lines, existing style/sound directives, and `Continue` markers. Load current PoE 1 Customizer labels from NeverSink's public assets on request, or select a local `.options` file. The audit is read-only and does not follow `Import` files.
- Preview and save a new, style-matched `.filter` copy by promoting only Keep/Consider targets with complete exact-base `Show` rules. The adapter copies that rule's conditions and presentation, prepends it, and keeps the selected source text unchanged below it. Ambiguous, broad, incomplete, and `Continue` rules are skipped; the result still needs FilterBlade simulator and in-game review.
- Run without an account connection. GGG OAuth registration requests go through its developer team and are low priority; this project has not received an approved public client, so account sync remains unavailable.
- Import a player-authored JSON stash snapshot into the selected league. Exact listed counts inform route gaps, crafting material availability, and item relevance; partial snapshots never treat unlisted items as zero. See the [stash snapshot format](docs/stash-snapshot-import.md) and [template](data/poe1-stash-snapshot-template.json).

## Run from source

Requires Node.js 20.19+ (Node 24 is recommended) and pnpm.

```powershell
pnpm install
pnpm dev
```

Useful commands:

```powershell
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
pnpm package:win
```

Storybook documents the reusable dialog, sync strip, explanation, route example and ranked route diagnosis, PoB calculation comparison and unavailable states, progression-path selection, readiness-profile, and priority-table states. Playwright launches Electron with an isolated profile and covers build/character import, local stash and Atlas data, progression routes, the FilterBlade handoff, keyboard behavior, and responsive navigation. The current suite has 30 workflow checks. GitHub Actions runs the checks and production build on pull requests; a separate workflow builds Storybook and publishes Chromatic reviews when its repository token is configured.

`pnpm package:win` creates a portable Windows executable in `release/`.
Windows downloads are unsigned for now. The preview channel publishes a SHA-256 checksum, so Windows may show an unknown-publisher warning. The signed stable-release workflow remains dormant unless signing is requested and configured.

## Code signing policy

No trusted signing service is configured yet, and releases remain unsigned for now. Explicitly tagged `preview-v*` builds publish as unsigned prereleases with a SHA-256 checksum. See the [code signing policy](docs/code-signing-policy.md). Do not treat any executable as signed unless its release asset passes Authenticode verification.

## Data and privacy

Build parsing, optional PoB calculations, and prioritization run locally. PoB XML/codes are passed to the configured headless engine through standard input and are not retained in calculation snapshots; only selected numeric metrics and calculation provenance (engine/tree version, scope, and time) are saved with the build. A short calculation-unavailable reason may also be saved when the local engine cannot produce a snapshot. The current Windows preview does not bundle that engine. Supported build-link imports send a request only to the matching build host after the user submits a link. Pobb.in requests include the public GitHub Issues contact URL by default (editable in Settings) in the User-Agent. Selected filter text is held only in memory while its audit/copy preview is open; it is never persisted or uploaded. A saved prioritized copy goes only to a user-selected path. Fetching FilterBlade labels requests only the public `CustomizerDefault.options` file and sends no build or account data. Imported build data and local profile data stay on this machine unless the user explicitly exports them.

The app does not inspect the game process, read game logs, or access or modify the Path of Exile installation or its files. Exported files go only to a location selected by the user.

## Current integration limits

GGG's [developer documentation](https://www.pathofexile.com/developer/docs) describes OAuth-backed PoE 1 character, league, and stash access. As checked on 2026-10-12, registration requests are handled by email and are low priority; GGG says low-effort or LLM-generated requests will be rejected. This project has not sent a human-authored request or received an approved public client, so account sync is not configured. The UI explains this without blocking build import or analysis.

The local stash importer reads only SSF Companion's small JSON snapshot schema. It is not a direct GGG API response importer and does not fetch, verify, or upload account data. Counts are player-provided; partial snapshots preserve unknowns for unlisted items.

FilterBlade's [public `.options` documentation](https://github.com/NeverSinkDev/FilterBlade-Public-Assets/blob/main/README_OptionFile.md) defines its customizer UI and warns that rule IDs must stay stable for saved customizations. Its [PoE 1 customizer](https://www.filterblade.xyz/?game=Poe1) manages “My Modules” inside FilterBlade; no external per-player priority-import API has been verified. SSF Companion can audit a user-selected export and, for a narrow safe subset, create a separate `.filter` copy with matching existing `Show` rule bodies moved to the top. The audit can fetch current public PoE 1 Customizer labels from [NeverSink's public assets](https://github.com/NeverSinkDev/FilterBlade-Public-Assets/tree/main/FbPoe1Configs) only when requested; a local `.options` file remains available for offline or version-specific use. Generated copies are not validated by GGG and still need simulator/in-game review; they are not importable FilterBlade modules.

## Project status

See [the product and technical specification](docs/product-technical-spec.md) and [the phased plan](docs/implementation-plan.md) for the full route target and its integration/data gates.

See [Contributing](CONTRIBUTING.md) for development and data-handling rules, and [Security](SECURITY.md) for private vulnerability reporting.

## Contact and support

Use [GitHub Issues](https://github.com/botelhodylan/ssf-companion/issues) for bug reports, feature requests, and general project contact. Use GitHub's private vulnerability reporting for security issues; do not post PoB codes or private account/stash data in an issue.

The current route remains a planning scaffold: it organizes imported goals and shows what additional character/stash data and reviewed PoE data are required. Its diagnosis selects one next step and ranks open goals from existing deterministic route facts; it does not calculate build value, general combat readiness, or farming efficiency. Exact-build profiles can compare individual sourced thresholds against saved PoB metrics, but a passing metric is not an overall comfort or activity-readiness judgment. The bundled SRS Guardian profile compares narrow guide conditions against imported build fields, but does not verify Voidstone progress, spectres in game, or activity comfort. The Luminary pack adds one level-41 checkpoint and exact routes with a source-reported drop estimate; it does not calculate the underlying drop rate. The bundled Pohx RF pack provides source-cited campaign notes, an ordered level 1–30 passive sequence, two early Atlas plans, and conditional target-farm options. None of the bundled packs covers every build or progression domain. Matching local tree data can name passive allocation differences and suggest an explicit graph traversal, but it does not optimize allocations or provide a PoB-authored leveling guide. Local Atlas data can label hashes in a saved share setup, but the export has no patch version. The app does not generate a complete game-ready loot filter; mechanic playbooks are supported by imported route packs and require source review.

## Notice

This product isn't affiliated with or endorsed by Grinding Gear Games in any way.
