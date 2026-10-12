# Journey: from a fresh SSF character to a build-aware level-100 route

**Stage:** Design With Intent → `/journey`<br>
**Primary actor:** PoE 1 SSF player with a build target or current character.<br>
**Evidence:** Product direction and current app inspection. This journey is a hypothesis until tested with players; the formative test protocol is in `research-plan.md`.

> Current baseline: this journey is a player-tested hypothesis, not observed behavior. `route-foundation-brief.md` is the current scope and coverage model; `research-plan.md` contains the unrun formative protocol.

## Problem statement

The player wants a trustworthy route for any PoE 1 SSF build from a fresh level-1 character through an aspirational level-100 goal. The route should connect build milestones, target farms, crafting, Atlas choices, and recommendations. The bundled Pohx RF reference now contains eight level checkpoints, two early Atlas plans, a Harvest route for Elder/Shaper influenced bases, and exact goal-matched alternatives for Cloak of Flame; later checkpoints are source references and many domains remain uncovered. Success is finding a supported next action and understanding its evidence and coverage gaps without requiring GGG account connection; the route does not guarantee a level or boss outcome.

## User context and variations

- **First-time / no profile:** Has a PoB or a guide link, no local league/character yet. Needs to see value before account connection and may only want to inspect the manifest.
- **Returning / current character:** Has local context, selects a league, then a character. Wants route progress preserved and to continue quickly.
- **Current character via PoB:** Imports the PoB and may create a **local PoB snapshot** from an explicitly ACTIVE build. The UI states this is not live GGG data.
- **Official account data:** Optional branch after this app receives a GGG-approved public OAuth client. GGG accepts email requests but requires a substantive human-authored application; until approval, the app states that sync is not configured and keeps local imports enabled.
- **Target build only:** May plan a NEXT or INTERESTED build while an ACTIVE build remains selected. The selected route target is explicit; changing it does not silently change build roles.
- **Experience variation:** A newer player needs the meanings of build roles and current stage in context. An expert needs direct imports and a concise route. The default path should be clear, with details expandable.

## Screen-by-screen flow

### 0. Progression route opens as the home screen

**Purpose:** Orient around the player's outcome, not a single tool. Show the persistent context path in the order Local profile → Path of Exile 1 → League → Character → Build. If personal data is absent, show two choices: **Import a build** and **Use a local character**. Label the local profile; do not auto-place demo data in the user's ACTIVE build.

**No-account reassurance:** “Build import and route preview work without connecting a PoE account.” Keep the OAuth limitation in account setup, not as a gate here.

### 1. Import or choose a build

**Purpose:** Accept the plan in the formats the player already has. Support pasted Path of Building code, `.pob`/XML, `pobb.in` URL, and Maxroll PoB share URL. Describe unsupported generic guide pages with a direct fallback: paste/export the PoB code.

After parsing, show a short manifest preview: name, class/ascendancy, key skills, selected equipment/skill sets, stage, source, and parse warnings. Separate source facts from inferred/unknown fields. Keep the build available for inspection even before a league is selected.

### 2. Select the league

**Purpose:** Set the scope for shared stash and Atlas facts before selecting a character. PoE 1 is fixed in V1. Let the player select or create a local league; explain that stash and Atlas data are shared by characters in that league.

### 3. Select or create the character

**Purpose:** Bind character-specific state to the selected league. Filter existing characters to that league. Offer **Create local character from ACTIVE PoB** when an ACTIVE build is selected, or a manual local character entry. State the source and timestamp. Do not call a PoB snapshot synced/current game data.

### 4. Choose the route build, role, and current stage

**Purpose:** Make the route target explicit and make the current starting point visible. Keep ACTIVE / NEXT / INTERESTED meanings close to the controls. Allow the player to choose a target build without changing its role. Set the current progression stage manually unless a supported source explicitly supplies it; do not infer level from tree-spec order.

### 5. Optional readiness inputs

**Purpose:** Improve personalization without blocking the first route. Show separate readiness for character, stash, Atlas progress, passive tree data, and reviewed guide data. Explain what each input changes. Stash/Atlas are league-scoped; equipment/passives are character-scoped. The player can continue with unknowns or explicitly import a local snapshot/report. Never treat unknown stash items as absent.

If official GGG account sync is not configured, show that this app has no approved public OAuth client and the alternatives: use local character data, create a PoB snapshot, import stash JSON, or continue with unknowns. Do not solicit credentials or session cookies.

### 6. Review route fit and coverage

**Purpose:** Before treating steps as a route, show whether the guide pack matches the selected class, ascendancy, and main skill. Summarize level ranges and domains as in-app steps, source-only references, or uncovered. Keep a checkpoint's existence separate from complete coverage of the surrounding level band. State the pack's declared patch scope and that it is not a live game-version check.

### 7. Review the route

**Purpose:** Deliver the product's core outcome. Put one best-supported next action first, followed by the ordered route. Route steps may cover leveling/skills, gear, crafting, farming/Atlas, character tree, boss readiness, and loot filter. Each step exposes “Why this step?” with source, patch/data version, build goal, current gap, prerequisites, confidence, and missing data. If no exact reviewed route exists, say so and show the data needed to create one; do not fill the gap with guessed advice.

Use source-backed, bundled guide data where available so a player does not need to author/import a developer JSON pack to get first value. A guide-derived route is distinct from personal character/stash facts.

### 8. Continue to a specialist tool and return

**Purpose:** Keep the route continuous when the player needs a detailed view. Open the relevant build goal, League data, Atlas plan, craft guide source, or loot filter. Preserve the selected league, character, build, stage, route step, and scroll location when returning.

For FilterBlade, provide semantic priorities and an explicit review/export handoff. The player owns FilterBlade colors, sounds, sizes, strictness, and final filter. Never silently upload or replace a filter.

## Main flow diagram

See the self-contained HTML [progression-journey.html](progression-journey.html).

## Interaction and state specifications

- **Local-first:** Create a local profile without a sign-in screen. Keep import, inspect, and route-preview actions available before OAuth.
- **League first:** Character selection stays disabled until a league is selected. A changed league refreshes its character list and league data without mixing snapshots.
- **Import behavior:** Pasted code, file, and supported public links use clear source-specific labels. Keep the user's input on recoverable parse/network errors. Explain field-level warnings and allow review of incomplete imports.
- **Role changes:** ACTIVE/NEXT/INTERESTED are mutually clear per build. Explain role effect before changing recommendations. Do not silently promote a build to ACTIVE to create a character.
- **Data gaps:** Mark each unknown as unknown, never zero. Offer a local import or “continue with unknowns” when safe. Missing curated guide data is a separate status from missing personal data.
- **Route persistence:** Save selected league/character/build/stage and reviewed step locally. On re-entry, identify the current route version and last review. If a guide pack changes, show a version comparison and require a clear review before updating route steps.
- **External handoffs:** Source links and FilterBlade open externally. Return to the same route context; no private build/stash data is sent unless the user explicitly uses a supported external build-link request.
- **Loading and success:** Show the provider/file being read, a working state, and a parse/import result. Never imply a remote sync succeeded before receiving data.
- **Undo/reversibility:** Role changes, route completion, and local snapshot replacement need a visible correction path. File export writes only to the selected destination and leaves the source unchanged.

## Platform variants

This remains a desktop Electron app. At a wide window, keep the persistent profile path and an ordered route list beside the selected step details. At a narrower desktop window, collapse the detail panel below the selected step and keep the context selector labeled and visible. Do not introduce a web/mobile flow as part of V1. Keyboard users must be able to reach navigation, context selectors, imports, route steps, and external handoff actions in reading order.

## Context and entry variations

- **Direct build import:** opens the manifest preview, then offers “Use this build in a route.” If there is no league, ask for the league before a character is selected.
- **Direct route link / reopened app:** restore the last selected local route and identify the build and league so the player can confirm the context.
- **Direct FilterBlade task:** keep Loot filter accessible as a direct destination; provide a route/build selector so an expert can start at priorities without going through setup again.
- **Sync entry:** when official account sync is unavailable, offer local alternatives. When it becomes available, request only the chosen data and explain its destination scope.
- **Source opens:** open the cited guide externally without losing the current route. The route is not updated merely because a source page changed; a reviewed data version is required.

## Copy specification

| Moment | Message direction | Action |
|---|---|---|
| First run | “Plan your next PoE 1 SSF step.” Explain that importing a build does not require account connection. | Import a build / Use a local character |
| League before character | “Choose the league first. Its stash and Atlas data are shared across characters.” | Choose or add league |
| PoB snapshot | “This creates a local snapshot from the imported PoB. It does not verify your live character.” | Review snapshot / Cancel |
| Missing stash | “Stash data isn't available, so item counts are unknown.” | Import stash / Continue with unknowns |
| Missing game route | “No reviewed route matches this goal in the selected game-data version.” | View available sources / Continue with build facts |
| Sync not configured | “This app does not have an approved GGG OAuth client yet. You can still plan from local data.” | Import locally / Read GGG developer docs |
| Filter handoff | “Review priorities in FilterBlade. Your existing styles and strictness stay under your control.” | Audit a filter / Export review guide |

## Multi-channel handoff

The player may move among the desktop app, Path of Building, a guide page, local files, and FilterBlade. The companion should carry its local selection state across its own pages, but it cannot assume external tools preserve context. Make external source links descriptive and returnable; provide a concise build/goal reference in the handoff without uploading local data. The FilterBlade route ends with a user-reviewed file or guide, not automatic sync.

## Success criteria

Use the measures and participant protocol in `research-plan.md`: find the start of a personal route, import/use a build, select league before character, identify the next action, explain its source and missing inputs, and preserve FilterBlade style ownership. Record task completion, time to first correct action, errors, recovery, and participant confidence. No live user data or analytics are currently available.

## Pending questions

- Can a useful built-in guide route be shown before the player imports stash/Atlas state, and which steps must remain conditional?
- Does the player expect character context to come from GGG or will a local PoB snapshot be enough for an initial route?
- How much version detail belongs on the route card versus the “Why this step?” panel?
- Should route completion be a player-controlled checklist, imported progression facts, or both?
- Which navigation labels and role explanations are understood by newer and experienced players?

## Boundaries

This journey does not specify visual styling, code architecture, or how to curate/verify a full RF guide pack. Those are handed to `/wireframe`, visual design, `/specify`, and the content-review process respectively. Account sync remains optional and unconfigured until GGG approves a public client for this app.
