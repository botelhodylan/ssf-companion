# Full-route foundation brief

**Status:** Confirmed product goal; implementation baseline for the route-coverage and knowledge-pack increment.<br>
**Date:** 2026-10-12<br>
**Evidence:** User direction, `PRODUCT.md`, current code and UI, and cited PoE 1 guide sources. The assumptions below have not been validated in player sessions.

## Strategic frame

Build toward one dependable outcome: a PoE 1 SSF player can plan any selected build from a fresh character (level 1) through an aspirational level-100 goal. The route should connect campaign and skill milestones, character-tree checkpoints, item goals, target farms, crafts, Atlas choices, boss readiness, and loot priorities. The app never promises that following a route guarantees level 100 or a successful boss kill.

The build may come from a player-imported PoB or a reviewed guide pack. A plan is exact to the build selectors and game-data scope it declares. Pohx RF Chieftain is the first reference case, not the product boundary. Its current bundled pack has a sourced Act 1–3 campaign walkthrough, a separate RF sustain check, and later source references; it is still not a complete RF or all-build route.

The app separates four kinds of evidence: imported build facts, player-provided current character/league facts, reviewed game recommendations, and examples. A source link alone does not mean its advice has been operationalized in the app. Recommendations are deterministic and source-backed; AI may help structure or summarize author-provided material, but it cannot invent game facts.

## Ember: problem and scope

### User need

When a player chooses a build, they need to know what to do next, what to target-farm, what to craft or allocate, and how that step moves the build toward level 100. They need to see when the app lacks enough build, character, league, patch, or reviewed-guide data to recommend an action.

### Opportunity

Make the route a transparent progression map rather than a sequence that looks complete because it contains generic placeholders. Treat coverage as explicit data across both **level ranges** and **route domains**. The player should be able to tell in seconds which parts have in-app instructions, which only link to a source, and which have no reviewed coverage.

### Product constraints

- Downloadable, Windows-first Electron app; local-first; PoE 1 only.
- Fresh start means a new level-1 character; PoE characters do not have a level-0 state.
- Current character, stash, and Atlas state are unknown unless explicitly imported or entered. A PoB is a target build, not a live character.
- Recommendations must match the declared build and PoE patch scope. Stale or mismatched content cannot drive prescriptive steps.
- Target farms must match an exact item/base goal or an explicitly build-matched farming strategy. Never infer a map, drop source, recipe, passive node, or Atlas node from a name or archetype.
- Level 100 is the route goal, not a success guarantee or estimate of time.

### Assumptions, not findings

- Players want one ordered route across build and SSF progression work, rather than a collection of separate guide references.
- The same route coverage summary is useful to new and experienced players if detail remains inspectable.
- Exact build matching plus visible gaps will earn more trust than a broad route that silently generalizes.
- No participant study, telemetry, or broad market validation has been run. Keep those questions open in `research-plan.md`.

## Wren: journey, information architecture, and content

### Primary journey

1. **Start a plan:** choose or create a local league; character setup remains optional. Import a PoB or choose an available reviewed build guide.
2. **Confirm the build:** review class, ascendancy, main skill, target setup, and any ambiguity. Do not select a guide from a partial or conflicting identity without telling the player.
3. **Set the starting point:** choose “Fresh character” or provide a current character level and progression stage. A PoB alone never supplies current state.
4. **Review guide fit and coverage:** show the exact build selectors and patch/content scope, then summarize coverage by levels 1–100 and by domain before presenting source-derived advice.
5. **Follow the next supported action:** order source-backed checkpoints above the current level; connect exact gear goals to target farms and crafts; show prerequisites and stop/caution conditions.
6. **Resolve missing inputs:** import a local stash, Atlas report, or current build only when it changes the next decision. Unknown is never treated as zero or absent.
7. **Check in and return:** player-marked progress is saved locally and clearly separate from imported or game-verified status. Reopening the app preserves the selected route and its data versions.

### Route information architecture

The route's content is organized under the player's progression, not under pack implementation details:

| Route domain | Player question |
|---|---|
| Leveling and skills | What skill setup and transition should I use now? |
| Character tree | Which sourced PoB/tree milestone comes next? |
| Gear | What exact target matters for this build? |
| Farming | What should I target, and under which conditions? |
| Crafting | What base, inputs, operations, risks, and stop condition apply? |
| Atlas | Which staged Atlas plan supports the current farm? |
| Boss readiness | What sourced prerequisites and build limits apply? |
| Loot filter | Which semantic priorities support the next route goals? |

Build/level coverage is shown independently from domain coverage. A pack may contain a checkpoint at a level without covering every route domain at that level.

### Coverage and source statuses

- **In-app steps:** the pack contains ordered, source-backed instructions for the stated scope.
- **Source reference:** the pack identifies a matching external source/variant, but the app does not encode its full procedure.
- **Not covered:** no matching reviewed claim exists in the selected pack. This is an explicit gap, not a recommended action.
- **Does not match:** pack selectors do not match the exact imported build.
- **Patch scope unknown/stale:** the player has not supplied a comparable current patch or the pack's declared scope is not approved for it. Do not call the guide current or stale without the needed evidence.

Every coverage claim names its source IDs and a level range or progression stage. Ranges are inclusive. Missing ranges and missing domains remain uncovered; they cannot be filled by neighboring checkpoints or a broad archetype match.

### Structural route view

At the top of the route, show:

1. Selected build and current start level/stage.
2. Route-rule version and guide-pack content version, labeled as data scope rather than a live game-version check.
3. A compact route-coverage summary with in-app ranges, source-only ranges, and uncovered domains.
4. The next supported action, including the source, prerequisite, and any safety condition.
5. The ordered checkpoint list and separate exact farm/craft/Atlas recommendations.
6. Inputs that can resolve an actual blocker, followed by route export and local history.

Coverage details should use a readable table/list with visible text labels, not a color-only heat map. On a 900px window, preserve the main action and table labels; move dense details below the route rather than shrinking text.

### Content model and writing rules

A progression plan declares exact build selectors, ordered checkpoints, coverage claims, and optional build-specific strategies. A coverage claim includes a domain, inclusive level range or stage, support level (`in_app_steps` or `source_reference`), a short explanation, and source IDs. A strategy has its own conditions, milestones, cautions, and source IDs. A checkpoint and a strategy do not imply that unrelated domains are covered.

Write action-first and name the condition: “Use the cited 40-point starter Atlas while progressing maps; avoid the listed dangerous modifiers.” Say “Source reference” when the user must open the external guide. Say “Not covered in this pack” when the app has no plan. Do not call evidence confidence a chance of success.

## Vigil: evaluation, resilience, and accessibility

### Desk-evaluation findings

| Priority | Finding | Impact | Required response |
|---|---|---|---|
| P1 | The product goal is any build through level 100, but the bundled guide contains only two RF campaign checkpoints. | Players can mistake route scaffolding or one guide for broad route completeness. | Show exact match, level/domain coverage, and explicit uncovered states. |
| P1 | A pack's patch label can be mistaken for the installed game version. | A player may apply mismatched gameplay advice. | Label it “Guide data · PoE x”; state that no live version check occurs. |
| P1 | There is no data model for guide-only references versus in-app instructions. | A citation can look like an operationalized recommendation. | Encode and render support level explicitly. |
| P2 | Farming and Atlas strategies are not currently independent of exact item-goal routes. | Build-wide SSF plans can omit useful stage strategies. | Add build-matched, stage-scoped strategy records with milestones and cautions. |
| P2 | Multiple matching plans can each claim the next checkpoint. | Alternative guide variants may compete without an explicit choice. | Addressed by [route variant selection](route-variant-selection.md): equal best matches prompt a local, pack-version-scoped player choice before path-specific checkpoints, coverage, or Atlas strategies are applied. |

These are repository/UI observations, not player research findings.

### Automated flow review — 2026-10-12

**Scope:** Synthetic walkthrough of PoB import → choose ACTIVE for this session → open a matching route. No player participants were involved.

**Finding:** The import action communicates session-only save scope, and route-step inspection presents its rationale and cited evidence. The next action was still unclear for a fresh character: the route accepted a stage but not a current level, so it could not select the first higher checkpoint; the context note also continued to say “Select a stage” after a stage was chosen.

**Response:** Add a labeled 1–100 current-level field when no local character profile is selected; level 1 represents a fresh start. Keep the value in app memory only, clear it on league/character context changes and reload, identify it as player-provided and not game-verified, and label the next source-backed checkpoint from that input. Validation belongs in the automated import-to-route workflow; this review is not usability research.

### State inventory

| State | Player-facing response |
|---|---|
| No build | Offer build import or an available reviewed guide; keep profile setup optional. |
| No matching guide | Explain the exact selectors that did not match and continue with personal/build facts only. |
| Partial route | Show next supported action plus level/domain gaps. Never imply remaining gaps are complete. |
| Source-only range | Name the guide variant and say what the app has not encoded. |
| Unknown current level | Ask for a level or let the player review the route without marking a next checkpoint. |
| Missing character/stash/Atlas | State “unknown”; offer relevant local input and a safe continue path. |
| Patch scope absent or incomparable | State that compatibility is unverified; do not infer an installed version. |
| Invalid import or broken source URL | Preserve the prior pack/route, name the invalid field, and allow retry or removal. |
| Multiple equally matching variants | Show each path's name and selectors; withhold its route content until the player chooses a path for this build and pack version. |
| Level 100 reached | Mark the selected level goal reached only from the player-supplied level; do not infer boss completion or in-game verification. |

### Accessibility guardrails

- Preserve TypeUI's Cartographer tokens and existing route component rules; coverage is structured information, not a new visual identity.
- Use semantic headings, a real table or definition list, text status, keyboard-visible focus, and screen-reader labels for coverage.
- Ensure 4.5:1 normal text, 3:1 controls/focus, 200% zoom, reduced motion, and no horizontal page overflow at the supported 900px Electron width.
- Never use color alone for supported/source-only/uncovered states.

## Rune: engineering acceptance

The route foundation is ready for broader content authoring when:

1. Pack schema validates coverage ranges/domains, support level, and all cited source IDs; malformed/overlapping coverage is rejected.
2. Coverage can be summarized independently from checkpoints, so one checkpoint cannot imply complete coverage of its level band.
3. A build only receives plans that match its declared class/ascendancy/main skill. Unmatched builds remain useful as build facts but receive no fabricated guide steps.
4. The UI tells the player which ranges/domains are in-app, source-only, and uncovered, and labels pack version as guide-data scope.
5. An exact build-matched Atlas/farming strategy can express point milestones, conditions, hazards, stop/pivot rules, and sources without pretending its linked reference is an official GGG tree share.
6. Tests cover empty, partial, full, malformed, overlapping, mismatched, unknown-level, and wrong-patch states, plus desktop rendering at 900px.
7. README, PRODUCT, route-pack format, implementation plan, and Unreleased changelog all state that all-build completion remains future work until reviewable content actually covers it.

## Implementation outcome — 2026-10-12

- Automated route review found that session save scope and cited step rationale were visible, but the no-profile flow could not identify a next checkpoint without a current level. Add a 1–100 session-only starting-level field, clear it when context changes or the app reloads, show player-provided provenance, and replace the stale “select a stage” note with context-aware guidance. This is an automated assessment, not a participant study.
- The importer now accepts explicit domain coverage, inclusive level ranges or progression stages, source-only versus in-app support, and independent build-matched Atlas/farming strategies. It rejects overlapping coverage claims; equally specific progression variants are accepted and resolved by the explicit path chooser.
- The coverage summary computes uncovered level intervals and missing progression stages instead of treating a partial claim as complete. Its details are collapsible so the first route action remains visible at minimum desktop size.
- The first RF reference pack has eight level checkpoints, two early-map options, and a Harvest Lifeforce path toward two guide-named crafting targets. The harvest steps are not item drops or recipes; no full RF route or all-build coverage is claimed.
- The follow-up 3.29 pack review adds a conditional SSF target-farm loop for Elder/Shaper influenced bases, Maven-witnessed maps, and Harvest Reforge Influence, with explicit drop uncertainty and a warning not to apply the Elder RF helmet recipe to the standard RF + Fire Trap variant. No complete RF 1–100 route or all-build coverage is claimed.
- The next 3.29 update adds five exact-goal Cloak of Flame acquisition alternatives from Pohx's SSF FAQ. It records missing card identity, odds, and mechanic setup instead of filling those gaps with assumptions; the RF route remains partial and build-specific.
- The next campaign update encodes the guide's Act 1–3 skill, movement, weapon-swap, and bandit transitions in the level-30 checkpoint, and splits coverage into in-app level 1–30 skill steps and source-only level 31–40 RF setup. Zone-by-zone gem/item/passive timing and a complete 1–100 route remain open.
- The next route update adds the guide's named six-node level 1–30 passive order as an in-app step, while keeping node IDs, level/quest-point timing, and later variant trees uncovered or source-only. The any-build 1–100 goal remains in progress.
- Browser coverage verified both Atlas options and the level-100 source reference. The 900×800 route view keeps the first action visible and shows no horizontal overflow.

### Proposed study tasks

The existing five-player formative protocol should add a task with a partial route pack: ask the player to identify the next supported action, one source-only area, one uncovered area, and the pack's patch scope. Success means the player correctly distinguishes those four states and does not assume level 100 or an endgame boss is guaranteed. This is a proposed test; no participants have completed it.

## Reference sources

- Pohx RF Chieftain 3.29 guide: <https://mobalytics.gg/poe/profile/pohx/builds/righteous-fire-chieftain>
- Pohx RF Atlas strategies for 3.29: <https://pohx.net/atlas/>
- Pohx RF FAQ (low-level RF, variants, gear, and farming constraints): <https://pohx.net/faq/>
- The app's pack format and its strict exact-match boundaries: [`route-knowledge-packs.md`](../route-knowledge-packs.md)
