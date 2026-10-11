> Historical desk review. The refreshed Phase 1 baseline is [phase1-step1-ux-audit.md](phase1-step1-ux-audit.md). Its former “Loot filter is the landing screen” finding no longer applies: `src/App.tsx` now initializes the app on Progression route.

# UX evaluation: current desktop experience (superseded)

**Method:** Intent `/evaluate` desk review using Nielsen's heuristics, cognitive walkthroughs, task-success analysis, and an anti-pattern scan.<br>
**Evidence:** Product README/specification and a running local UI inspection of Overview, Builds, Progression route, Atlas trees, Account, and Loot filter screens at the desktop viewport.<br>
**Limits:** This is not participant research. No keyboard-only, screen-reader, low-vision, or narrow-window session was completed. Task rates and times are not measured. Findings about player expectations are hypotheses until tested with PoE 1 SSF players.

## Anti-pattern verdict

**Clean in the inspected flows.** No deceptive choice, prechecked consent, manufactured urgency, engagement trap, or forced account wall was observed. The app explicitly says account sync is optional and unavailable, and keeps PoB import usable without a connection. Preserve those properties.

## Priority issues

### P1 — Major

1. **The first screen emphasizes loot filtering rather than the core “what should I do next?” job.** The app opens on “Loot filter workspace”; the multi-step progression route is a separate navigation destination. This makes the product's primary value harder to discover and frames filter output as the product endpoint. It conflicts with the stated route-planning outcome. **Evidence:** initial page heading and layout; product direction in `docs/product-technical-spec.md`. **Heuristics:** H2, H6, H8. **Route:** `/strategize`, then `/organize`, `/journey`, and `/wireframe`.

2. **The route screen can only produce a complete-looking scaffold when reviewed game data is missing.** The inspected example route showed 9 steps, 0 confirmed by supplied data, 8 data gaps, and no bundled farming/crafting/mechanic guide. The player must understand that imported route packs are required before actionable advice exists. The status wording and an import control are present, but the empty state puts the burden on a file format rather than helping the player reach a first useful route. **Evidence:** route screen's “Example route” notice, “No progression guides... are bundled yet” notice, and step-level “Needs verified game data” statuses. **Heuristics:** H1, H2, H9, H10. **Route:** `/journey`, `/articulate`, and `/fortify`; the product-data gap also needs `/strategize`.

### P2 — Moderate

3. **Demo data and a selected ACTIVE build appear in the same workspaces as personal profile controls.** “Example data” and “Source preview” are visible, which is good, but the demo still occupies the ACTIVE/NEXT/INTERESTED build model and populates real-looking loot rows. A player could mistake example state for saved profile state or assume the build count includes their data. **Evidence:** inspected Loot filter and Progression route screens. **Heuristics:** H1, H2, H6. **Route:** `/journey` and `/articulate`.

4. **Feature navigation fragments an end-to-end task across six destinations.** Overview, Builds, Progression route, Atlas trees, Loot filter, and Account are peers, while the player's task moves from context to build to goals to route to filter. The global Game/League/Character selectors repeat on several pages and provide useful orientation, but the information architecture does not make the task sequence visible. **Evidence:** inspected navigation and shared context strip. **Heuristics:** H2, H4, H6, H8. **Route:** `/organize` and `/journey`.

5. **The main route setup mixes player state, imported PoB facts, optional local data, and curated game data.** Current stage, target stage, build role, passive-tree export, route-pack JSON, stash snapshot, and Atlas report each have distinct meanings, but the route workspace exposes these inputs as multiple technical panels. The distinction between “your data” and “reviewed game rules” is accurate yet costly to scan. **Evidence:** route screen's planning context, local passive tree data, route knowledge pack, and nine-step list. **Heuristics:** H2, H6, H8. **Route:** `/organize`, `/journey`, `/wireframe`, and `/articulate`.

### P3 — Polish / verify

6. **Some source/provenance labels are implementation-shaped.** “Source preview,” “Local route rules · v1.9.0,” and “No curated PoE 1 content pack is loaded” are truthful but not all answer the player's immediate question in familiar language. **Evidence:** sidebar and selected-step detail panel. **Heuristics:** H2, H10. **Route:** `/articulate`.

7. **Responsive and assistive-technology quality is unverified.** The narrow center column in the captured viewport compresses the build-role tabs and route context. This is a risk signal, not a confirmed defect at standard desktop sizes. Keyboard order, focus visibility, contrast, and screen-reader announcements were not tested. **Evidence:** screenshot at the current browser size; no accessibility audit performed. **Heuristics:** H4, H6, H8. **Route:** `/include` and `/fortify`.

## Heuristic verdicts

| Heuristic | Verdict | Evidence |
|---|---|---|
| H1 Visibility of system status | Strained | League-first selection is explicit and missing data is counted, but example profile status could be clearer at first run. |
| H2 Match with the real world | Strained | League/character ownership is stated, while some labels and file-pack concepts require product knowledge. |
| H3 User control and freedom | Holds in inspected scope | No forced login; data sources and imports are user-selected. Delete/undo behavior was not comprehensively tested. |
| H4 Consistency and standards | Strained | Game→League→Character order repeats consistently; related work areas are peers instead of one visible task sequence. |
| H5 Error prevention | Holds for inspected context selection | Character is disabled until league selection. Import validation and destructive actions were not fully tested. |
| H6 Recognition rather than recall | Strained | Navigation and roles are visible, but several separate workspaces and source imports demand recall of the overall workflow. |
| H7 Flexibility and efficiency | Not assessed | No expert workflow or shortcut review was performed. |
| H8 Aesthetic and minimalist design | Strained | The loot-filter screen and route setup show many competing controls; more contextual progression could reduce scanning. |
| H9 Error recognition and recovery | Not assessed | No failure or recovery paths were exercised. |
| H10 Help and documentation | Strained | Inline limits and links exist; the missing route-pack state lacks an obvious path to a first useful plan. |

## Cognitive walkthroughs

### Task A: start a personal progression route from a PoB

1. **Open the app and identify the next action — Hesitation.** The landing page is a loot-filter workspace, so a route-first user must infer that the progression route is a separate tab.
2. **Select/create the league — Pass.** The league is presented before character, and character selection explains why it is disabled.
3. **Select/create a character — Pass with a prerequisite.** The hierarchy is explicit; first-time users need to understand that a PoB can become a local character snapshot.
4. **Import the PoB and choose its role — Hesitation.** Import is available, but choosing ACTIVE/NEXT/INTERESTED and whether to create a character are separate concepts whose consequences need to be explained at the decision point.
5. **Set current stage and inspect the route — Failure for a useful route when no pack is loaded.** The route appears, but the inspected sample had no verified game guidance and asks for local route-pack JSON. The player cannot reach the promised actionable farm/craft/tree steps from built-in content.

### Task B: understand why an item matters and prepare a FilterBlade handoff

1. **Find a priority — Pass.** The table exposes the item, decision, and a concise reason.
2. **Inspect the full explanation — Pass in the inspected state.** The “Why am I seeing this?” panel shows factors, build context, stash signal, and clutter cost.
3. **Carry it into FilterBlade — Pass with a manual review boundary.** The UI offers an audit and guide export while retaining FilterBlade's styles. End-to-end file behavior was not exercised in this evaluation.

## Task success analysis

No completion rate, duration, or error rate is available. Based on this walkthrough, the PoB-to-actionable-route task is not completable from the shipped example alone without external/manual route data; the UI does expose why the route is incomplete. The item-explanation task appears completable for the example state. Establish measured baselines with task sessions rather than treating these judgments as real user metrics.

## Positive findings to protect

- League is chosen before character, with a clear disabled-state explanation.
- No mandatory account connection blocks PoB import or basic analysis.
- Recommendation details expose reasons, evidence, confidence, and missing inputs.
- Example data and external API limits are disclosed instead of being presented as verified live state.
- Atlas, stash, and character facts are assigned to the right scope.
- FilterBlade presentation remains user-owned; the app describes its handoff and review boundary.

## Recommended actions

1. **`/strategize`** — Make the top-level job “plan my next SSF step”; define what counts as a useful route in the absence of personal account data.
2. **`/organize`** — Reframe peer feature destinations as a progression task sequence while preserving a fast direct way to open each tool.
3. **`/journey`** — Design first run, PoB import, optional current-character creation, route review, and FilterBlade handoff in that order.
4. **`/wireframe`** — Materialize the route-first overview, build setup, data-readiness state, and next-step detail before visual styling.
5. **`/articulate`** — Clarify example-vs-personal profile, missing source data, and exact consequences of build role and imported data.
6. **`/investigate` and `/measure`** — Plan validation with PoE 1 SSF players and define task completion, comprehension, and recovery measures; there is no current participant evidence or analytics.
7. **`/include` and `/fortify`** — Verify keyboard/screen-reader behavior and design first-run, no-account, no-build, no-stash, missing-pack, stale-pack, and import-error states.
