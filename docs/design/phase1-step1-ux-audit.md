# Phase 1 · Step 1: Design With Intent UX audit

**Date:** 2026-10-11<br>
**Status:** Complete as a desk-based Design With Intent pass; participant validation remains pending<br>
**Product:** SSF Companion, a downloadable, local-first PoE 1 Electron app. Its central job is helping an SSF player decide what to do next from a build and the local evidence they choose to provide.

## Scope and evidence

This desk audit reviewed the running app at `http://127.0.0.1:5173/` at 1280 × 720, the Overview, Builds, first-run Progression route, Atlas trees, Loot filter, and Account & local data screens, plus the corresponding React/CSS and product/design documentation. The entry screen is initialized to **Progression route** in `src/App.tsx`; an earlier evaluation's claim that Loot filter is the landing screen is now stale. A local preview showed “Test SSF League”; that is fixture state, not a claim about a new install or a real player's profile.

No build was imported and no profile or game data was changed during inspection. This is not participant research or a complete accessibility audit. Keyboard-only use, screen reader announcements, contrast calculations, import error paths, destructive actions, and the 1080 × 700 Electron minimum window were not exercised. Findings about player expectations remain hypotheses until tested with PoE 1 SSF players. The package below completes the strategy, research plan, journey, information architecture, structural wireframe, content direction, resilience/accessibility requirements, and engineering handoff from the evidence available; it does not claim those hypotheses have been validated.

## User job and design intent

> “Given my target build and the league/character information I choose to provide, help me understand the next useful action, why it is recommended, what evidence supports it, and what is still unknown—without requiring an account.”

Keep the app route-first, local-first, and honest about evidence. Preserve direct access for players who already know which workspace they need. Make the difference between session-only and profile-saved data obvious at the moment it matters.

## What is working

- The app opens on **New route configuration**, with a prominent build-import path and a separately labeled illustrative route. The example is identified as a demo rather than saved player data.
- League context precedes character context, and the character control is disabled until a league is selected. The league/character relationship is explained in the interface.
- Build import is available without PoE account access. The first-run screen names supported sources and says that pasted codes and files are parsed locally; public links are fetched only after the player chooses to import.
- Build review requires a role before save, reports import status, and allows cancellation without saving. When no character is selected, the UI says that the build is session-only.
- Route details distinguish evidence, confidence, data gaps, and player-provided facts. The route and Atlas screens explain when their imported data cannot support a verified recommendation.
- Optional GGG sync is clearly described as unavailable until an approved OAuth client exists. Local data paths remain usable.
- Navigation uses text labels and a programmatic current-page state. The app includes a skip link, visible focus styling, and labeled controls in the inspected screens.
- The inspected flows showed no forced sign-in, preselected consent, manufactured urgency, or other deceptive pattern.

## Priority findings

### P1 — Session-only builds have no obvious save-to-profile path at the point of planning

**Where:** Importing a build before selecting a character; the Progression route and Builds screens.<br>
**Evidence:** `confirmBuildReview` stores an unscoped build in React `sessionBuilds` and returns the player to the route. The confirmation message says it is for the current session. The visible **Save to character** control is on Loot filter, while Account offers a separate “create character from ACTIVE PoB” flow.<br>
**Impact:** A player can reach the main planning surface with an imported build but must discover a different workspace or a special character-creation path to keep it in the local profile. The warning is truthful, but the next action is not colocated with the route. A player may close the app before saving and need to import again.<br>
**Heuristics:** H1, H3, H6.<br>
**Route:** `/journey`, then `/fortify` and `/specify`.<br>
**Direction:** Make the destination explicit during review (session or selected league/character). On the route, give session builds a direct, contextual save/setup action and keep the current route visible through that transition.

### P2 — The six top-level destinations are direct but do not explain the player’s sequence

**Where:** Main navigation: Overview, Builds, Progression route, Atlas trees, Loot filter, Account.<br>
**Evidence:** All six are peers in `src/App.tsx`; Atlas data is league-scoped, builds are character/league-scoped, and the route is the primary job. Overview and Account also contain local-profile context.<br>
**Impact:** Direct access is useful for returning players, but a first-time player must infer how the route, build, league data, filter handoff, and local profile fit together. The navigation does not show which workspace is a prerequisite or a supporting tool.<br>
**Heuristics:** H4, H6, H8.<br>
**Route:** `/organize` and `/journey`.<br>
**Direction:** Prototype a route-led structure with the supporting work grouped by user job/data ownership, while retaining quick access to specialist workspaces.

### P2 — Supporting copy and technical status labels are small and sometimes implementation-shaped

**Where:** Route setup, shared context, route rule/version status, and data-pack guidance.<br>
**Evidence:** Current CSS sets ordinary body copy to 13px and small labels to 11px. The route shows a version string such as “Local route rules · v1.9.0”; several panels explain missing tree or knowledge-pack inputs in technical terms. TypeUI Fundamentals recommends at least 14px for supporting copy and 16px for primary readable copy; these are design guardrails, not by themselves proof of a WCAG failure.<br>
**Impact:** Players need to scan dense planning and provenance information, so small copy and implementation labels can make the next action and confidence harder to find.<br>
**Heuristics:** H2, H8, H10.<br>
**Route:** `/articulate`, `/include`, and `/impeccable`.<br>
**Direction:** Put player-facing readiness and next action first; move rule/version diagnostics into a secondary detail. Revisit type size and contrast as part of the replacement visual system.

### P2 — Local profile status does not show a whole-profile backup or portability path

**Where:** Account & local data.<br>
**Evidence:** The inspected screen reports counts and says data is stored in the app’s local data folder. Individual workspaces expose selected exports, but no whole-profile backup/export or restore control was visible in this screen.<br>
**Impact:** In a local-first desktop product, players may want to move or recover their profile when changing devices or reinstalling. The current screen gives a storage description without a clear profile-level recovery action.<br>
**Heuristics:** H1, H3, H10.<br>
**Route:** `/blueprint` to confirm storage constraints, then `/fortify` and `/specify` if the product supports a safe portable format.

## Heuristic verdicts

| Heuristic | Verdict | Evidence / deciding issue |
|---|---|---|
| H1 Visibility of system status | Strained | Import and sync status are explicit, but session-only versus profile-saved state needs a direct next action on the route. |
| H2 Match with the real world | Strained | Most labels describe player concepts; route-rule/version and some data-pack language is implementation-shaped. |
| H3 User control and freedom | Strained | Import review can be canceled; profile-level backup/restore was not visible, and destructive-action behavior was not assessed. |
| H4 Consistency and standards | Strained | Shared league/character order is consistent; the six peer destinations do not show a task sequence. |
| H5 Error prevention | Holds in inspected states | Character selection is gated by league, and build review precedes save. Invalid import and destructive paths were not exercised. |
| H6 Recognition rather than recall | Strained | Labels and shared context are visible, but saving a session build requires discovering a control outside the route. |
| H7 Flexibility and efficiency | Not assessed | Ctrl+Enter is documented for build import; an expert workflow and shortcut review was not completed. |
| H8 Aesthetic and minimalist design | Strained | The dark serif/gold identity is coherent, but small supporting type and repeated context/data panels compete with route actions. |
| H9 Error recognition and recovery | Not assessed | Source contains inline status/error patterns, but error and recovery flows were not exercised. |
| H10 Help and documentation | Strained | Screen-level source and data limitations are explained; player comprehension of route readiness and profile portability remains unclear. |

## Cognitive walkthroughs

### Import a PoB and make a persistent progression plan without signing in

1. **Find the starting action — Pass.** The route-first screen names build import as the primary path and separates the example route.
2. **Choose a source and import — Pass with a question.** Pasted codes, files, and named public sources are listed. A Pobb.in link can require a public contact setting on Account, which is not called out beside that source.
3. **Review the parsed build and choose a role — Pass.** Review occurs before save; a role must be selected and import status is announced.
4. **Choose where the build lives — Hesitation.** With a selected character, it saves under that context. Without one, it is only in the session and the message says so.
5. **Save the session build to a character — Hesitation.** The route does not surface the save action; the visible control is in Loot filter, with an alternate ACTIVE-PoB character flow in Account.
6. **Follow a useful next action — Pass with data limits.** The route explains evidence and missing inputs, but its specificity depends on compatible route/tree data and player-provided state.

### Import an Atlas setup for a league

1. **Select or create a league — Pass.** The context selector explains the league-first relationship.
2. **Open Atlas trees and provide a public share URL or local file — Pass.** Input and scope are clearly named; the app explains the URL already contains the node hashes.
3. **Interpret the saved setup — Pass with data limits.** Local GGG labels are optional and the screen says they do not establish patch matching or farming advice.

### Review loot priorities and hand them to FilterBlade

1. **Select a build and progression stage — Pass once a build exists.** Build roles and stage are visible.
2. **Understand why an item is prioritized — Pass.** The explanation panel is a direct route to input evidence.
3. **Audit and export — Pass.** Audit, FilterBlade, and export actions are named, and the copy describes preserving existing style and strictness.

These are expert walkthrough judgments, not observed completion rates or user research.

## Step 1 audit handoff

- **Visual exploration after Step 1:** Prototype the first-run route and a populated route around the same core job; show persistent context without making league/character setup obscure. Explore a stronger visual identity while retaining clear evidence, confidence, and data-gap states.
- **TypeUI (free/local workflow):** Use the installed fundamentals and guardrails. After a direction is selected, establish one repository-canonical token/component specification locally and align `DESIGN.md`, `design-system/typeui/`, and app CSS. The connected TypeUI account currently lacks Creative access, so a hosted custom workspace publication cannot be claimed.
- **Impeccable:** After a visual proposal and local system exist, critique the implementation against the route-first job, local-data promises, and the TypeUI-informed guardrails. Treat previous critique files as history, not this pass’s verdict.

## Recommended validation

Run moderated tasks with PoE 1 SSF players before treating the IA or labels as validated. Measure task completion, wrong turns, recovery, and comprehension of: (1) example versus personal data, (2) session versus profile persistence, (3) league versus character ownership, and (4) evidence versus unknown data. No participant results or quantitative success rates are available yet.

## Strategic brief

### Situation

PoE 1 SSF planning can involve a build in Path of Building, a guide, the game's character and league state, player-maintained stash/Atlas notes, and a loot filter in FilterBlade. SSF Companion is a downloadable desktop companion intended to connect selected local facts to an explainable next step. This product direction and the no-account requirement are confirmed decisions, not research findings about the wider player population.

The current app already opens on Progression route. It supports build import, local league/character context, route explanations, Atlas inputs, and a FilterBlade handoff. The bundled Pohx reference is bounded: the interface describes two cited checkpoints through the RF start and explicitly excludes a complete Atlas, farming, crafting, or endgame route. The route therefore has a useful but narrow foundation rather than a complete guide.

### Gap and opportunity

The current first-run route makes build import visible and labels its example. The more consequential gaps are after entry: top-level destinations do not communicate their relationship; a build imported without a selected character is session-only; the route does not place the save-to-character action beside that session state; and a local profile's portability is not explained by a profile-level recovery path.

The opportunity is to make one route the organizing task, with player context, build goals, and reviewed game evidence connected without blending their provenance. The first design question is not whether a dark/gold visual identity should remain. The user has authorized visual and behavior changes. The first question is whether a player can start or resume a route, understand what it knows, and decide what to do next.

### Goals and success signals

1. A player can start or resume a PoE 1 SSF plan without signing in.
2. A player can tell where an imported build is stored and how to keep it.
3. The route makes its next useful step, supporting evidence, version, confidence, and missing inputs easy to distinguish.
4. League-shared facts and character-specific facts remain in the correct scope.
5. A player can reach specialist workspaces directly while understanding how they support the route.
6. FilterBlade remains the owner of filter presentation and final export.

For formative usability work, record task completion, time to first correct action, wrong turns, recovery, help requests, and confidence. A small study is for finding design breaks, not estimating population rates.

### Constraints and principles

- **Product and platform:** downloadable Windows Electron application; PoE 1 only. The product is local-first and works without an account.
- **Data safety:** the app does not inspect game processes/files. A PoB import is not proof of current character state. Unknown is not zero; missing personal data and missing reviewed game data are different conditions.
- **Scope:** league owns shared stash and Atlas context; character owns character-specific state; a build is a source-backed target; goals express player intent.
- **Evidence:** game recommendations must be deterministic, patch-scoped, cited, and explicit about confidence. Do not imply full progression coverage from the limited route pack.
- **Visual system:** use free TypeUI fundamentals and local guardrails. Do not treat the incumbent palette or layout as binding. Set final project tokens after a visual direction is selected; hosted TypeUI Creative publication is not available.
- **Interaction:** keep route planning primary, preserve direct access for returning/expert players, explain persistence before the player relies on it, and make actions reversible where practical.

### Assumptions and open questions

| Assumption | Evidence available | What remains unknown | Design consequence if wrong |
|---|---|---|---|
| A PoE 1 SSF player following a build is the primary audience for route planning. | Confirmed product brief and user direction. | How often this job occurs and which experience level struggles most. | The first-run message and default route depth may need to change. |
| PoB import is an acceptable starting point for many players. | It is a core product capability and an explicit route entry. | Whether a player thinks in terms of a PoB, a current character, or a guide first. | Keep distinct entry paths until research shows one can be secondary. |
| A local desktop companion is the right form factor. | Explicitly selected by the user. | Whether switching between game, PoB, guide, and companion is acceptable during play. | Do not reopen the form-factor decision in this visual pass; test usage context and desktop window behavior. |
| The route is more useful as the organizing surface than a feature dashboard. | Confirmed product purpose; app now opens on the route. | Whether returning players still need a separate overview. | Prototype merging Overview into the route summary; retain direct links and compare findability. |
| Players will accept unknowns when the app explains how to resolve them. | Product trust requirements; current data-gap language. | Whether these messages feel actionable or make the app seem empty. | Test explanations and “continue with unknowns” paths with real route data. |
| Session-only build use is helpful as a no-setup path. | Current code allows an unscoped session build. | Whether players expect the session to persist when the app closes. | Make the retention consequence explicit and colocate a save/setup action. |
| A player-level profile backup/restore is valuable. | Local-first product and no profile-level control was visible in the reviewed screen. | Whether players want portable backup, automatic migration, or only per-item export. | Research before defining a file format or promising recovery. |

### Scope for the design slice

**In scope:** route-first navigation and wayfinding; first plan and returning-player entry; build review and persistence choice; evidence and unknown states; league/character context; direct access to Atlas, Builds, Loot filter, and local profile; copy hierarchy; desktop responsive behavior; accessibility and error-state requirements.

**Out of scope for this design pass:** a complete PoE progression database; new game-mechanics recommendations; GGG OAuth; automatic FilterBlade writes; profile backup format; implementation of a replacement visual identity; statistical claims about user prevalence or adoption.

## Research plan and evidence boundary

This pass is a desk-based expert review. The app, React/CSS, product and technical specifications, and existing design drafts were inspected. No players were interviewed or observed, and no task completion rates are available. The interface review is evidence of what the app currently does; statements about what players expect are hypotheses.

### Questions to validate

1. In the player's own words, what decision do they want help with while progressing an SSF build, and what tools do they currently switch among?
2. Do players begin with a target build, an existing character, a guide, or another artifact?
3. Can a first-time player tell that the app works without account sync?
4. Do players understand the difference between a session build, a locally saved build, and a live GGG character?
5. Can they identify the next route action and tell which personal/game evidence supports it?
6. Do “League data,” “Builds,” “Progression route,” and “Account & local data” match the player's mental model?
7. Does a filter handoff preserve the expectation that FilterBlade owns style, strictness, and the final file?
8. What recovery or portability do players expect from a local desktop profile?

### Generative research

Before treating the audience and problem statement as established, conduct 5–8 semi-structured interviews with PoE 1 SSF players who use a build guide or PoB. Include newer and experienced players, and ask them to walk through a recent planning decision using their own tools. Ask about workarounds, how they decide an item/source is trustworthy, when they record current character or stash state, and what they expect a desktop companion to save. Do not request account credentials, game logs, private stash data, or unpublished build links. This sample can reveal themes; it cannot size the market.

### Prototype usability study

Use the existing 5-participant formative protocol in docs/design/research-plan.md after the structural design is available. The prototype should include new route setup, a persistent route, a session-only build, an incomplete route with missing personal evidence, an incomplete route with missing reviewed game data, and a FilterBlade handoff. Ask participants to think aloud without directing them to controls. Record completion, time to first correct action, wrong turns, recovery, help, and confidence.

**Prototype exit criteria:** at least 4 of 5 participants independently start or resume a route and identify its next action; each participant can distinguish a missing-data gap from a verified recommendation after inspecting the explanation; nobody mistakes an imported PoB for live game state or expects the app to modify filter styling silently; and each observed failure has either a visible recovery path or a documented design change. These are iteration gates, not population estimates.

### Research ethics and limits

Use synthetic local profile data. Request separate consent for recording, allow participants to skip tasks, and label notes with participant codes. Do not add findings to project docs until sessions have actually happened. Keep research notes separate from production profile data and remove raw recordings after notes are checked under an agreed retention policy.

## Journey and information architecture proposal

### Primary journey: new build to a trustworthy next step

1. **Arrive:** understand that this is a PoE 1 SSF route planner and that sign-in is optional.
2. **Choose a starting path:** import a build or use a local character. A clearly labeled example is available for exploration and is never mixed with the player's profile.
3. **Set the data scope:** select or create a league before selecting/creating a character. Build import can happen without a character, but the app explains whether the result is session-only or saved.
4. **Review the build:** see source, parsed facts, warnings, unknown fields, and role; choose one role explicitly.
5. **Choose persistence:** save under a local league/character or continue in this session. If a character is missing, offer to select/create its league first. Keep a direct route to change this later.
6. **Read the route:** surface the next action first, then its goal, evidence, game/data version, confidence, prerequisites, and missing inputs.
7. **Act and return:** mark local completion, update an input, open a cited external source, or continue with a clearly labeled unknown. Returning to the app restores the same route context.
8. **Use a supporting workspace:** open Builds, League data, or Loot filter directly when the player wants to work there; return to the same route/build context.

### Important variations

| Scenario | Required experience | Failure to prevent |
|---|---|---|
| Returning player with a saved character and build | Restore route context, show league/character/build, and make the next step immediately findable. | Landing in an unrelated workspace or silently switching scope. |
| Player has a build but no local character | Let them inspect and route from the build; clearly label session retention and offer league/character setup beside the action. | Losing the build after closing the app without realizing it was session-only. |
| Player has a character but no target build | Offer local character selection/import without implying a guide or complete route will be available. | Showing an empty screen that blames the player for missing a build. |
| Stash or Atlas data is absent or partial | Continue where safe, label affected conclusions unknown, and offer local import with a preview. | Treating unknown counts as zero or blocking every route action. |
| Reviewed route content is absent, stale, or does not match | Preserve supported build facts, suppress unsupported prescription, identify version/match limits, and link to available sources. | Presenting a generic or stale step as current game advice. |
| Player opens Loot filter directly | Keep a direct entry; show which build/route feeds priorities and explain the handoff. | Forcing the player through onboarding or implying styles were modified. |

### Proposed navigation model

This is a design proposal for prototype testing, not a validated taxonomy.

| Destination | Owns | Notes |
|---|---|---|
| Progression route | The main task: next action, ordered steps, why, evidence, completion. | Default. Merge the useful route-summary content from Overview rather than keeping two competing homes. |
| Builds | Imported build manifests, roles, source facts, and build goals. | Directly reachable for experts; route links return to the selected route. |
| League data | Shared stash and Atlas snapshots scoped to the selected league. | Group Atlas and stash concepts so players can find shared context; do not move character-specific facts here. |
| Loot filter | Semantic priority review and user-controlled FilterBlade handoff/export. | Keep a direct destination; route/build context should be visible. |
| Account & local data | Local leagues/characters, local storage status, optional connection state, and later recovery controls. | The label should not imply that sign-in is required. A backup/restore control needs research and a safe data contract. |

Keep a persistent context control for PoE 1, selected league, and optional character; the selected build belongs with route/build context. League remains before character. Do not duplicate large context explanations on every page. Test whether “League data” is understandable, and retain explicit labels/icons instead of requiring recognition of game symbols.

## Structural wireframes and screen intent

These wireframes are deliberately low fidelity. They establish hierarchy and state behavior, not color, illustration, typography, motion, or final component styling.

### A. New route / no personal data

**Shell:** brand and compact primary navigation; one persistent context row for Path of Exile 1, League, and Character; one main content landmark.

**Main content order:**

1. Heading: “Plan your next PoE 1 SSF step.”
2. Supporting line: “Import a build or use a local character. You can plan without connecting an account.”
3. Primary action: “Import a PoB build.”
4. Secondary action: “Use a local character.”
5. Tertiary action: “Preview an example route,” with an always-visible “Example data” label.
6. A short “What the route uses” summary that separates your build/character data from reviewed PoE 1 route data.
7. If there is no selected league, a contextual “Choose or add a league” action appears before asking for a character. Do not require this just to inspect a build.

### B. Build review and save destination

**Main content order:** source and import status; parsed build summary; warnings/unknown fields; one required role selection with plain-language descriptions; destination choice; primary “Use in route” action; secondary “Cancel import.”

When no character exists, show both “Keep for this session” and “Save to a local character.” The latter opens league setup first when needed. State what survives app close before save. Do not silently create a profile, character, or role.

### C. Populated route

**Main content order:** selected league/character/build context; route title and route-data version; one prominent “Next step” card; ordered remaining route steps; selected step's “Why this step?” explanation; completion and correction actions; relevant missing-input status.

The explanation groups: build goal/current gap; personal input used and its source/date; reviewed game rule/source/version; confidence and missing inputs; prerequisites; what completion changes. Keep unknown personal facts separate from missing/unsupported game guidance. An action should never require the player to infer whether it updates their local state or the game.

### D. Route with no supported guide match

Keep the imported build facts visible, explain that no reviewed route content matches this build/version, and offer “Continue with build facts,” “Review available sources,” or “Change build.” Do not fill the gap with generic game advice or imply the route is complete.

### TypeUI fundamentals to carry into visual exploration

Use the installed, free TypeUI fundamentals for hierarchy, readable text, consistent spacing, clear focus, non-color status, and predictable controls. Keep essential supporting text comfortably readable; current 11–13px labels are a redesign risk. No final color palette, token scale, font pairing, or component skin is selected in Step 1. A repository-local token/component source becomes canonical only after a visual direction is chosen. Hosted TypeUI Creative publishing remains unavailable and is not required for this design handoff.

## Content and interaction direction

### Voice

Use practical, evidence-led, calm, player-controlled language. Lead with the action and its consequence. Explain technical terms when first used. Avoid fantasy flavor in errors and avoid presenting internal rule/version identifiers as the main message.

### Copy proposals

| Moment | Proposed copy | Behavior to support |
|---|---|---|
| First run | “Plan your next PoE 1 SSF step. Import a build or use a local character. You can continue without an account.” | Separate personal setup from optional account sync. |
| League selection | “Choose a league first. Its stash and Atlas data are shared across characters.” | Enable character selection only after the league is selected. |
| Session-only build | “This build is available for this session. Save it to a local character to keep it after you close the app.” | Keep a save/setup action beside the message and on the route. |
| PoB provenance | “Imported from [source]. This is a build target, not a live character snapshot.” | Keep this distinction on review and route screens. |
| Missing character data | “Current character gear is unknown. Import a local snapshot or continue with this gap.” | Do not treat absence as empty gear. |
| Missing stash data | “Stash data is not available, so item counts are unknown.” | Offer local import or continue where safe. |
| Missing reviewed game content | “No reviewed route matches this build and game version yet.” | Preserve facts; offer available sources or another build. |
| Partial import | “Imported with [number] warnings. Review the missing fields before relying on them.” | Show field-level warning list and preserve input. |
| Import failure | “We couldn’t read this source. Check the link or paste a PoB code. Your input is still here.” | Retain input and allow retry/cancel. |
| Local save success | “Saved to [league] → [character]. This is a local profile record.” | Confirm destination and local nature; do not imply game sync. |
| Filter handoff | “Review these priorities in FilterBlade. Your colors, sounds, strictness, and final filter stay under your control.” | Export only after explicit review and user-selected destination. |

Use “unknown” for missing player facts and “not reviewed/not matched” for game-data limits. Keep “verified,” “partial,” and “unknown” accompanied by text, not color alone. Treat ACTIVE/NEXT/INTERESTED as internal values until the labels and role effects have been tested; the UI should explain them at selection time.

## Quality, resilience, and accessibility

### Evaluation verdict

**Anti-pattern review:** no deceptive or coercive pattern was observed in the reviewed screens. There is no forced sign-in, fake urgency, implied consent, or hidden external upload in the inspected states. Import failures, destructive actions, and every edge state were not exercised, so this is not a whole-app clearance.

The priority findings remain:

- **P1 — Persistence decision is detached from the route.** The player can reach the main planning surface with a session-only build, while the save action is visible in another workspace.
- **P2 — Flat navigation obscures task relationships.** Six peers remain directly accessible, but the route and its supporting jobs are not distinguished.
- **P2 — Small and technical supporting text slows scanning.** Promote player-facing state and next actions; put identifiers and diagnostics in secondary detail.
- **P2 — Profile portability is unclear.** Research whether a whole-profile backup/restore is needed before specifying a format.

### State and failure inventory

| State or event | Required response | Data/control rule |
|---|---|---|
| No league selected | Explain league scope; offer create/select. Character stays disabled. | Never attach league data to an implicit default. |
| League selected, no character | Allow route/build use; offer local character creation. | Do not imply account sync. |
| Session build exists | Persistent session label plus adjacent save/setup action. | Explain loss on app close; no hidden persistence. |
| Malformed/unsupported local import | Name the supported formats or failed field; keep the pasted/file choice available for retry. | Do not clear input on recoverable failure. |
| Public-link timeout/offline/provider failure | Identify that the remote source could not be read; offer paste/file fallback. | Do not claim a fetch succeeded or retry indefinitely. |
| Partial build parse | Show parsed facts, missing fields, and affected route consequences. | Preserve uncertain fields as unknown. |
| No or stale reviewed route pack | Identify exact match/version limit; show source-backed facts only. | Suppress unsupported game recommendations. |
| Missing/partial stash or Atlas snapshot | Mark affected counts/status unknown or incomplete and offer local import. | Do not interpret omitted entries as zero. |
| Player changes league | Confirm or explain that league-scoped stash/Atlas context changes; refresh valid characters. | Do not mix snapshots across leagues. |
| Local snapshot replacement/removal | Preview destination and scope; offer cancel and recovery where feasible. | Do not overwrite originals silently. |
| Account sync unavailable | State that OAuth is not configured and keep local paths available. | No login wall, cookie request, or simulated connection. |
| External guide/FilterBlade unavailable | Keep route state and source reference; provide a clear retry/open action. | No private profile data sent in a handoff by default. |
| Long names, large counts, zoom, narrow window | Wrap or scroll within the owning panel without hiding labels/actions. | Do not depend on hover or color to expose critical state. |

### Accessibility requirements

This is a design review, not a WCAG conformance claim. Preserve the existing skip link, main landmark, visible focus, labeled controls, and status text where valid. Re-check them after redesign.

- **Perceivable:** keep text/status labels for confidence and selection; do not encode meaning with color alone; calculate contrast on the chosen palette; keep essential text readable at 200% zoom.
- **Operable:** complete the primary route setup, import review, role choice, navigation, step selection, and dialogs with keyboard only. Focus order follows reading order; modal focus enters, remains contained, exits on Escape, and returns to its opener.
- **Understandable:** use one consistent league-before-character order; keep persistent labels on fields; make session, local profile, example, and live account state distinct.
- **Robust:** use one page-level main landmark, meaningful heading levels, native labeled controls where possible, and polite live announcements for import/route updates. Use assertive announcements only for blocking errors.
- **Desktop zoom/window:** the follow-up removed the CSS body minimum, lowered the Electron minimum to 900px, and added a compact navigation rail and stacked workspaces below 720px CSS width. Verify at 200% zoom and at the smallest Electron window before claiming that reflow is complete.
- **Manual verification still required:** keyboard-only task completion, NVDA or Narrator reading order and announcements, contrast calculations, 200% zoom, and focus visibility/return in the packaged Electron window.

## Engineering handoff and acceptance criteria

### Design invariants

1. PoE 1 is the only shipped game context.
2. The app is downloadable and useful with no account.
3. League scope comes before character scope.
4. Imported build facts, personal character facts, league facts, examples, and reviewed game rules stay distinguishable.
5. Unknown is never silently converted to zero or to a negative fact.
6. A route recommendation exposes why, source/version, confidence, prerequisites, and missing inputs.
7. The player controls persistence, role, completion, export path, and final filter styling.
8. Direct access to supporting workspaces remains available.

### Prototype/implementation acceptance

- A new player can begin from the route screen and choose a build or local-character path without sign-in.
- A player can distinguish an example route from profile data before acting on it.
- Build review names its source, warnings, unknown fields, and role; no role is selected by default.
- Before leaving review, the persistence destination is clear. A session-only build can be saved to a local character without discovering a control in Loot filter.
- League is selected before character; changing league cannot silently mix character/stash/Atlas data.
- Route next step and explanation separate personal evidence, reviewed game rule, version, confidence, and gaps.
- Missing/stale guide data never produces unsupported prescriptive steps.
- Recoverable import failure preserves the user's input and offers a local fallback.
- Filter handoff states that FilterBlade owns visual style/strictness and that the player reviews and exports.
- Keyboard users can complete the primary flow with visible focus and understandable live feedback.
- Empty, loading, success, partial, error, and stale states are represented in the design before implementation.

### Open decisions that do not block visual prototyping

- **Resolved in the implementation follow-up:** the route is the only home. The separate Overview was removed because its league/character summary duplicated the route and its next-step action returned to the route.
- Whether the context row should show selected build role as well as build name.
- Whether local-profile backup/restore is a user priority and what safe format would support it.
- Whether “League data” is understood without a helper description.
- Which current-route details belong in the main step card versus “Why this step?”
- How a complete route is prioritized when no curated guide covers the build.

## Step 1 completion and next stage

The Design With Intent desk pass is complete: current-state evidence, strategic framing, research questions and protocol, critical journeys, proposed navigation, structural wireframes, copy direction, edge states, accessibility requirements, and engineering acceptance criteria are recorded here. Player validation remains open and is not being represented as completed research.

The user selected the Stitch screen “SSF Companion Desktop Workspace” on 2026-10-11 as the visual direction for the populated progression-route workspace. The screen's navigation rail, central route canvas, and contextual evidence inspector carry forward; its microtype is not binding and has been adapted to the TypeUI fundamentals for readable body and label sizes.

The implementation now carries the selected route-workbench direction into first-run and populated route states. In the populated route, steps and evidence precede optional tree and route-pack inputs; first-run examples show full rationale at the supporting-text size, and local-character copy responds to the selected-character state. Build review, persistence choice, and unsupported/missing-data states remain represented as distinct workflows; player validation is still open.

The local TypeUI-informed system is in `DESIGN.md` and `design-system/typeui/`. Impeccable's 2026-10-11 review scored the updated route experience **28/40 (Good)**. Its priority findings were addressed in the implementation. The detector returned no findings; a production build passed. Browser-based overlay injection, keyboard-only completion, zoom, screen-reader announcements, and the smallest supported Electron window were not verified in this pass.

## Final refinement checkpoint · 2026-10-12

The 2026-10-11 34/40 checkpoint above is historical and is superseded by this follow-up. A fresh independent route-flow review scored the current implementation **31/40** using a human Nielsen heuristic scorecard; Impeccable's source detector returned no findings. A separate second review was incomplete and its **28/40** result is provisional, so the scores are not averaged. The completed confirmation found no remaining P0–P3 issue in the reviewed workflow, but several heuristics remain 3/4; the requested 40/40 has not been achieved.

The follow-up fixed the clipped build-review action by keeping the modal title and footer visible while its content scrolls, and removed line-clamping from route action copy. The confirmed flow used a synthetic Path of Building fixture and covered import, role choice, route display, malformed-input recovery, route step Arrow/Home/End navigation, and saved-notification dismissal. The role action was fully visible at 900×800; all five route actions were fully rendered at 1440×900. No browser console errors were observed.

Playwright now checks all five destinations at 1440×900, 900×800, and a 450×400 zoom-equivalent CSS viewport; it found no page-level horizontal overflow. Page shortcuts switch among all destinations and are ignored while typing or working in a dialog. A dedicated 450×400 import-review test confirms the dialog content scrolls while its primary action stays visible. The Windows portable package built successfully; the packaged app directory passed an isolated Electron import/recovery/role/route smoke test. Playwright could not attach to the self-extracting portable wrapper, so the wrapper itself did not receive an interactive UI check. The viewport test does not prove actual OS-level 200% zoom, and no screen-reader or player-comprehension validation is claimed. A full production build, 112 unit/security/release-gate checks, Storybook build, and 20 Playwright checks pass. The local TypeUI import bundle was regenerated after updating its canonical component patterns; TypeUI hosted publication remains unavailable.

The requested 40/40 threshold was not met at this checkpoint. The user has since directed work to proceed to Phase 2; component documentation and critical-workflow testing are tracked in `docs/design/storybook-chromatic.md` and the Playwright suite. Packaged-Electron task review, true 200% zoom and assistive-technology evaluation, and PoE 1 SSF player sessions remain useful evidence gaps. No participant research or WCAG conformance is claimed.

## Post-audit implementation update · 2026-10-11

- Removed the duplicate Overview destination and route-to-overview transition. After local-character setup, the app returns to the route workspace.
- Grouped the five direct destinations by task: Plan (Progression route, Builds, Atlas trees), Tools (Loot filter), and Profile (Account). Every destination remains directly available.
- Added visible `Ctrl+Shift+1–5` navigation shortcuts and exposed each shortcut through `aria-keyshortcuts`. Shortcuts do not fire while the player edits a field or works in a dialog.
- Added a closed route-status guide beside the route header, expanded “PoB” to “Path of Building (PoB)” on first use, and renamed the implementation-shaped version label to “Route rules.”
- Removed the CSS body width floor, lowered the Electron minimum window from 1080px to 900px, and added narrow-window reflow for navigation, route context, and the loot-filter workspace.
- Production TypeScript/Vite build passes. This follow-up has not been through automated E2E tests, participant testing, screen-reader testing, or a 200% zoom audit; those remain evidence gaps, not completed checks.
- Follow-up from the independent source review: hide league and character controls during first-run build import, since the imported route can be created without a saved character. Keep local profile setup available as an optional route choice and say directly that build import does not depend on it. Populated routes still show league/character context.
- Extended `Ctrl+Shift+1–5` navigation to accept both the number row and numeric keypad.
- Added a short status explanation beside the selected route step, while retaining the collapsed full status guide.
- Kept generic notifications visible until players dismiss them, removed the success-only icon, and exposed an accessible dismiss action.
- Collapsed account-sync details in first run and expanded “RF” to “Righteous Fire” in player-facing guide choices. Updated the existing E2E expectations to reflect the revised first-run and guide labels; the suite has not been rerun after these changes.
- Expanded remaining authored guide text to “Righteous Fire” while preserving source titles. Anchored generic notifications near the bottom edge by default and moved them above the Loot filter's fixed action footer.
- Replaced the collapsed account-sync card's stretched blank panel with a compact disclosure row. At tablet widths the Loot filter handoff reflows, so notifications return to the normal viewport edge.

## Final refinement checkpoint · 2026-10-11

The updated local interface scored **34/40 (Good)** in Impeccable's final source-based two-agent review. The detector returned zero findings. A fresh browser screenshot review at 1440 × 900 and 900 × 800 confirmed the first-run import and example layout, the compact optional profile controls, and no visible horizontal overflow at the 900px viewport; the screenshot is browser evidence, not a packaged Electron or 200% zoom check. The design system remains local in `DESIGN.md`, `design-system/typeui/`, and the app CSS/components. TypeUI hosted publication was not available through the exposed account capabilities. The TypeScript/Vite build passes; E2E tests were updated for the new labels and workflows but have not been rerun. Keyboard-only, screen-reader, full 200% zoom, and participant checks remain open, so this is not a verified 40/40 or WCAG conformance claim.

The subsequent 2026-10-12 checkpoint completed 21 Playwright workflows, including responsive navigation, keyboard behavior, import recovery, and the FilterBlade source-preservation flow. `pnpm test` (112 unit/security/release checks), `pnpm build`, and `pnpm build-storybook` also pass; Storybook's Chromium smoke covered dialog focus, sync-unavailable states, and priority-table selection. A separate route-flow Nielsen review scored **31/40**; it is a different method from the 34/40 source-based review and the scores are not averaged. The requested 40/40 remains unmet. The user directed Phase 2 to proceed; this does not close the remaining manual accessibility or player-validation gaps.
