# Information architecture: route-first desktop app

**Stage:** Design With Intent → `/organize`<br>
**Inputs:** `project-context.md`, `strategic-brief.md`, `ux-evaluation.md`, and `research-plan.md`.<br>
**Evidence boundary:** This is an expert-drafted information architecture based on the stated product hierarchy and a desk review. It has not been validated with a card sort or tree test.

> Current baseline: the app now opens on Progression route. This earlier IA proposal remains unvalidated; use `phase1-step1-ux-audit.md` for the refreshed Step 1 findings and current prototype brief.

## IA assessment

The existing six top-level destinations are easy to identify, and the shared selectors preserve the league-before-character rule. The app now opens on Progression route, so route discovery is no longer the first-run issue. The remaining question is whether the six peer destinations communicate how a player moves between a build, a route, shared league data, a filter handoff, and local profile management.

The new structure separates two things:

- **Data ownership:** Local profile → PoE 1 → League → Character → Build → Goals.
- **Navigation:** Progression route, Builds, League data, Loot filter, Account & sources.

The ownership hierarchy remains a persistent context control. Navigation follows the player's jobs and keeps direct access to specialist workspaces. Goals are not a separate top-level destination because they belong to builds and appear in the route where they change an action.

## Site map

The selected format is a self-contained HTML sitemap, [information-architecture.html](information-architecture.html).

```text
SSF Companion
├── Persistent profile context
│   └── Local profile
│       └── Path of Exile 1 (fixed in V1)
│           └── League
│               ├── Shared stash
│               ├── Atlas setups and progress
│               ├── Progression history
│               └── Character
│                   └── Build role: ACTIVE / NEXT / INTERESTED
│                       └── Goals
├── Progression route (default)
│   ├── Next action and current stage
│   ├── Ordered character, gear, craft, farm, Atlas, and filter milestones
│   └── Why this step? (source, version, confidence, prerequisites, gaps)
├── Builds
│   ├── Import Path of Building / pobb.in / Maxroll PoB
│   ├── Build manifests and imported facts
│   └── Assign role and review goals
├── League data
│   ├── Stash snapshot
│   ├── Atlas trees and /atlaspassives report
│   └── Progression history
├── Loot filter
│   ├── Semantic priorities from selected builds and route
│   ├── Audit existing FilterBlade export
│   └── Review/export a style-preserving handoff
└── Account & sources
    ├── Optional PoE account connection and status
    ├── Import contact and source settings
    └── Local data/privacy controls
```

## Navigation specification

### Pattern

Use **global navigation plus a persistent profile context**, with **local navigation** inside the League data section. This preserves the current app's direct workspace access while placing the route at the entry point.

| Global destination | Purpose | Local structure / direct action |
|---|---|---|
| **Progression route** (default) | Decide what to do next for the selected build and stage. | Next action first; ordered checkpoints; route-step explanation; direct links to Builds, League data, and Loot filter. |
| **Builds** | Import, inspect, and manage build manifests. | ACTIVE / NEXT / INTERESTED roles; goal list within each build; PoB source facts and warnings. |
| **League data** | Manage shared league inputs. | Stash; Atlas setups; Atlas point report; progression history. |
| **Loot filter** | Review semantic item priorities and hand them to FilterBlade. | Existing-filter audit; reasons; style-preserving copy preview; guide export. |
| **Account & sources** | Manage optional connection and local data. | OAuth status, Pobb.in contact, local storage details, data reset/export controls. |

### Persistent context control

Show a labeled context path in this order: **Local profile → Path of Exile 1 → League → Character → Build**. PoE 1 is fixed in V1 and appears as a value, not an available game dropdown. Selecting a league updates the available characters; do not enable character selection before a league exists. Build role and goal are selected after character/build context is available. The shared strip should always indicate when no league, character, or build is selected.

Do not call the local profile a connected PoE account. The separate account action reads **Connect PoE account** and reports the current availability honestly. A PoB-derived character is labeled **Local PoB snapshot**, not live or synced.

### Responsive behavior

The target remains downloadable desktop. At widths where the left rail or context path no longer fits, collapse the global rail to labeled icons with tooltips and move context to a clearly named, keyboard-operable selector. Keep the selected league and character visible in the page header. Never collapse the context order into unlabeled chips.

### States

- **Default:** Progression route is active; if no personal data exists, show a first-run setup card and a clearly separate example route.
- **Active:** The selected destination is identified by text and an accessible selected state, not color alone.
- **Expanded:** League data local tabs are visible with the current subsection named.
- **Empty:** Explain the missing prerequisite and provide a direct action. Example data must not appear as saved personal data.
- **Not configured:** State that this app has no approved public OAuth client; keep local import paths enabled.

## Taxonomy rules

- **Local profile:** this installation's local planning data, not the user's GGG identity.
- **Game:** PoE 1 only in V1; future providers may add a selectable game at the same hierarchy level.
- **League:** shared stash, Atlas trees, league goals/history.
- **Character:** character-specific equipment, inventory, passives, and progression snapshot.
- **Build:** imported or local target manifest scoped to a character; roles ACTIVE/NEXT/INTERESTED.
- **Goals:** build-owned targets, shown in the build and surfaced in the progression route.
- **Route step:** one ordered decision/action with data source, version, prerequisites, confidence, and missing inputs.
- **League data:** only shared league-scoped evidence; character-specific gear does not belong here.

Avoid adding “Tools,” “Library,” or “Workspace” as broad catch-all categories. A new feature belongs under the user job or data scope it supports. If a route step concerns an item goal, it can be reachable from both the route and the build goal (deliberate cross-linking), but it has one canonical owner.

## Labeling guide

| Use | Avoid | Rationale |
|---|---|---|
| Progression route | Overview / Home as the route destination | Names the job and route directly. |
| League data | Atlas trees as a top-level peer | Groups stash and Atlas facts by the player's shared league scope. |
| Account & sources | Account | Clarifies that this page is local data and optional connections, not a required GGG login. |
| Local profile | Account (for local data) | Avoids implying a connected PoE account. |
| Local PoB snapshot | Current character (when derived only from PoB) | States provenance and avoids claiming a live match. |
| Why this step? | Details | Names the reason the player needs. |
| Needs your stash data | Unknown / unavailable | Says what is missing and who can resolve it. |
| Needs reviewed game data | No data | Separates player input from curated game rules. |
| Import build | Add build | Calls out supported input and expected result. |

These labels are design proposals. Run a first-click/5-second comprehension check before calling them validated.

## Search and browse strategy

- **Browse first:** show the ordered route by the selected progression stage; place the next actionable step above future milestones.
- **Known-item lookup:** as route content grows, provide a search scoped to the selected build/route for an exact item, crafting target, mechanic, or Atlas plan. Return source-backed results with patch/version context.
- **Filter:** allow players to narrow route checkpoints by stage and type (gear, crafting, farming/Atlas, character tree, loot filter) without hiding prerequisite order.
- **No global search for this slice:** the current content volume and absence of a bundled route library do not justify a global search surface yet.
- **No-result state:** retain the query, explain whether no goal matches the current build or no reviewed route data exists, and offer the relevant next action (edit the build goal or inspect available source packs). Never infer a source to fill an empty result.

## IA test plan

Use the five-player moderated formative study in `research-plan.md` for the first-click and findability tasks. Add a text-only tree test for **Progression route**, **League data**, and **Account & sources** when a larger participant pool is available. A small first-click session can expose confusing labels, but should not be presented as quantitative proof; a statistically oriented tree test needs a substantially larger sample.

Candidate IA tasks:

1. Find where to start a plan from a PoB without logging in.
2. Find the stash shared by two characters in one league.
3. Find a saved Atlas tree and the player's `/atlaspassives` counts.
4. Find where to change the role of a future build.
5. Find how to keep existing loot-filter colors and sounds while making an item more visible.

Measure first click, success, directness/backtracking, label comprehension, and confidence. No sessions have been run.

## Pending questions

- Do players understand “League data” without a screenshot or helper text?
- Should the persistent context strip show the selected build role, the build name, or both?
- Does a route-first default work for repeat users who usually open Loot filter directly? Keep a one-click direct destination regardless.
- Which local export, reset, and backup controls belong on Account & sources versus a separate profile menu?
- Does the real desktop frame have enough width for five destinations plus the context selector at common window sizes? Verify with the UI prototype and keyboard navigation.
- How should this IA expose future build-transition readiness without making V1 navigation larger?
