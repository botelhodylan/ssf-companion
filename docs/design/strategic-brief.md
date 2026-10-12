# Strategic brief: build-aware PoE 1 SSF progression

**Status:** Product goal confirmed; audience/problem/feature assumptions still need player validation. The 2026-10-12 route-foundation brief is the implementation baseline.<br>
**Built from:** `project-context.md`, the historical `ux-evaluation.md`, the product specification, current desktop build, user's stated product direction, and `phase1-step1-ux-audit.md`.<br>
**Decision:** Keep product claims about frequency, adoption, and feature demand marked as hypotheses rather than research findings.

## Context

PoE 1 SSF progression currently spans several separate jobs: players import or maintain a build in Path of Building, consult build guides for leveling/crafting/Atlas guidance, manage their character and shared stash in game, and tune a loot filter in FilterBlade. SSF Companion opens on Progression route and supports local league, character, build, Atlas, and stash context. Its bundled Pohx reference now has eight level checkpoints (an in-app Act 1–3 walkthrough, named 1–30 passive order, and RF sustain gate, followed by source references), two early Atlas strategies, a conditional Elder/Shaper influenced-base farm, and five exact Cloak of Flame acquisition alternatives; it remains incomplete and lacks comprehensive item routes, verified variant-specific craft recipes, complete passive allocations/timing, and boss-readiness coverage.

The product target is a PoE 1 self-found player who wants any build routed from a fresh character through level 100, with build milestones, target farms, crafting, Atlas choices, and recommendations. A PoB is useful input, but a reviewed build guide can also supply route context. Pohx RF Chieftain is the first selected source-backed reference case, not the product boundary; its bundled data remains a partial campaign route. We do not yet know how often the broader player population experiences this fragmentation or which player skill levels are underserved.

## Gap

The current interface opens on the route, but six top-level pages remain peers and a build imported without a selected character is session-only. The reviewed first-run screen makes that status clear during import, but the route does not expose the save-to-character action beside it. The route also depends on the selected build and the limits of the available, versioned game evidence.

This is a mismatch between the product's intended outcome (an explainable end-to-end progression route) and its current first-run experience (a set of tools, with incomplete route data). This mismatch is evidenced in the repository and running UI; how much it affects players is not yet measured.

## Opportunity

Make the route the organizing experience. The app should connect a player's current state and chosen build goals to the next source-backed actions, while keeping build facts, personal snapshots, and curated game rules visibly distinct. Improve route usefulness by presenting the existing bounded guide evidence honestly and making the next safe step clear when personal or reviewed game data is absent.

The differentiation hypothesis is the connection between personal PoB/character/league state and an explainable route, with FilterBlade remaining the filter's presentation editor. This is an unvalidated positioning hypothesis, not a proven market gap.

## Five foundational questions

### 1. Problem validation — Is the problem real?

**Evidence available:** The user has repeatedly asked for a downloadable tool that combines character/PoB import, route planning, farming, crafting, progression trees, and customized filters. The existing UI and product spec confirm that those inputs are currently split across pages and some route data is absent.

**What this evidence does not establish:** Population prevalence, frequency, severity, or whether players prefer a single route over trusted guide pages plus PoB. No interviews, task studies, or usage data are available.

**Working hypothesis:** For SSF players following a build guide, translating build goals and current league/character state into the next actionable farming/crafting step is repeated work and error-prone.

**Decision:** Progress toward the user's confirmed any-build, level-100 product goal in verifiable increments, but validate the broader player problem with participants before treating it as broadly established.

### 2. Audience definition — Who is the first audience?

**Primary segment for this milestone:** PoE 1 SSF players following a target build or guide who want self-found progression guidance from campaign through level 100. Include both a newer player and a veteran in usability research; experience may change what should be visible by default.

**Not established:** Demographic profiles, the relative size of beginner/intermediate/expert segments, how many use Pohx RF, and whether account OAuth or manual snapshots are preferred.

**Decision:** Design for the behavioral job and avoid demographic personas until participant evidence exists.

### 3. Solution fit — Is a downloadable local-first app appropriate?

**Constraint:** The user explicitly chose a downloadable app and asked to keep PoE 2 as future work. Preserve that decision in this engagement.

**Trade-off:** A local desktop app supports explicit local files and private profile data without a hosted service or mandatory sign-in. It asks players to switch away from their in-game context and introduces installer/update friction. The existing PoB, FilterBlade, and guide workflows are alternatives with established capabilities.

**Evidence:** Path of Building Community describes itself as an offline build planner with calculations, passive planning, item crafting, and imported character data ([official repository](https://github.com/PathOfBuildingCommunity/PathOfBuilding)). FilterBlade supports build adjustment, strictness, style, detailed customization, simulation, and download/sync ([official FilterBlade site](https://www.filterblade.xyz/)). Pohx describes the RF site as a build guide hub with Atlas and craft strategies updated by league ([about page](https://pohx.net/about/)).

**Decision:** Keep SSF Companion local-first and integrate via files, links, and careful handoffs. Do not compete with Path of Building's calculations or FilterBlade's style editor. Validate whether players value the progression layer enough to switch between these tools.

### 4. Feature validation — Is the feature set right?

**User-stated desired outcome:** A route from early progression toward level 100 and endgame bosses, including what to look for, target farming, which Atlas tree, how to craft, character passive milestones, and build-aware loot filtering.

**Current evidence:** PoB import, local context, explainable route scaffolding, and a FilterBlade handoff are implemented. The bundled Pohx reference contains eight checkpoints and two distinct early Atlas options but does not provide a complete level-by-level 1–100 route or full progression-domain coverage. The user selected Pohx RF as the first source-backed benchmark.

**Current implementation recommendation:** Build the route foundation around an explicit coverage contract for exact build variants, levels 1–100, and route domains. The route should identify the next supported checkpoint, connect item goals to exact target farms and crafts, show in-app steps separately from source-only references, and keep uncovered work visible. Keep OAuth optional and FilterBlade style ownership intact.

**Expand in reviewed increments:** Full RF progression and farming/crafting/Atlas coverage, then additional exact build variants and community-maintained packs. Add richer account import only after this app receives public OAuth client approval and configures it.

**Defer for this design slice:** PoE 2 UI/data, arbitrary guide scraping, AI-generated game rules, public accounts/cloud sync, and direct FilterBlade writes. The all-build route remains the product goal; do not claim it is complete until the reviewed coverage supports that claim.

This sequencing is a scope recommendation based on explicit user direction and current implementation, not a feature desirability study.

### 5. Competitive landscape — What already exists?

| Tool/source | Existing strength | SSF Companion should do |
|---|---|---|
| Path of Building Community | Offline build calculation, passive planning, item crafting, and character/build import. | Import its output and preserve its build facts; do not recreate its calculation engine. |
| FilterBlade/NeverSink | Loot-filter strictness, character build adjustment, styles, detailed rule customization, simulation, and export/sync. The public option-file system controls customizer UI and stable rule IDs. | Provide semantic priorities and a reversible, inspectable handoff that keeps the player's style and strictness. Avoid promising a public write API. |
| Pohx RF guide | Build-specific guide hub, versions, crafting, Atlas and progression information with league updates. | Treat it as curated evidence for an RF route, link back to sources, and combine it with the player's own local state. Do not silently replace the guide or assume its advice is universally applicable. |
| SSF Companion (current) | Local league/character/build/stash context, route scaffold, evidence panel, and filter-priority foundation. | Tie these data together around an actionable next step and disclose what cannot yet be recommended. |

The sources above establish feature overlap and complementary responsibilities, not user preference, market share, or competitive switching costs. FilterBlade's option-file documentation identifies the file format as part of its own customizer and warns that stable rule names matter to saved customizations; that makes a direct third-party write path a poor assumption ([NeverSink public documentation](https://github.com/NeverSinkDev/FilterBlade-Public-Assets/blob/main/README_OptionFile.md)).

## Goals

- Help a player answer “what is my best-supported next SSF action for this build and stage?”
- Make the route's inputs, source/version, prerequisites, confidence, and unknowns inspectable.
- Keep import and basic value available before optional account sync.
- Preserve the league/character boundary and the player's FilterBlade presentation.
- Measure task success and comprehension rather than session length or engagement.

**Proposed research measures:** successful first route setup; successful identification of the next action; correct explanation of why it is recommended; successful recovery from a missing or invalid import; and successful review/export of filter priorities. These are candidate measures, not instrumented metrics.

## Constraints

- Windows portable Electron desktop preview, local-first data, no account wall.
- PoE 1 only; PoE 2 deferred.
- This app has no approved public GGG OAuth client in the current product baseline. GGG accepts human-authored registration requests by email; approval is pending and sync remains unconfigured.
- No game-process, game-log, or install-directory access.
- Gameplay guidance must use reviewed, patch-versioned sources; never generate deterministic game facts from an LLM.
- FilterBlade retains presentation, strictness, and the final filter workflow.
- No primary user research or usage metrics; the current review is a desk evaluation.

## Guiding principles

1. **Route before toolset:** organize the experience around the player's next decision, while keeping specialist tools one click away.
2. **Evidence beside advice:** show game patch, source, rule, prerequisites, confidence, and missing data where a decision is made.
3. **Local and optional:** import only by user action; no account connection required for first value.
4. **Player control:** the player chooses build roles, stage, data imports, and filter presentation; no hidden or automatic changes to a filter.

## Key assumptions and open questions

- Does a route-first screen help players find their next step faster than direct access to separate tool pages?
- Which data is available at first launch: a PoB, a live GGG character (currently gated), a manual character, stash snapshot, or none?
- How should the app handle multiple RF variants and guide updates without silently invalidating an active plan?
- Do players understand when an item is a build target, a crafting input, or a farming objective?
- Which FilterBlade handoff (review guide, audited copy, or a future supported module) best preserves user control?
- What evidence is sufficient before labeling a route complete, safe, or boss-ready?

## Proposed scope (Phase 1)

Design and implement a route-first desktop entry point with an explicit setup progression: choose league, choose/create character, import a PoB or use an existing character, assign build role and current stage, then inspect the next source-backed route step. Bundle only reviewed data for the selected RF variant and patch; if a personal input is missing, show the exact gap and let the user continue with a clearly labeled example or local-only mode. Keep Atlas, stash, passive-tree and FilterBlade detail available in the route when relevant. The visual system and component implementation follow after the journey and IA work.

## Narrative frame

- **Situation:** players already have specialist build, guide, and filter tools; SSF Companion can now import and organize local planning data.
- **Complication:** the player still has to translate that information across separate screens, while the route experience depends on manual knowledge-pack import.
- **Resolution:** organize the app around a trustworthy next-step route and use one versioned RF route as the first concrete proof. The complication's reach remains a research question, not a population-level finding.
