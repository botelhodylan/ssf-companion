# Route-first V1 implementation handoff

**Stage:** Design With Intent → `/specify`<br>
**Decision:** The app opens on the PoE 1 progression route. Build import and optional personal-data setup are entry paths into a local route; the application remains downloadable and usable without OAuth.<br>
**Inputs:** `project-context.md`, `strategic-brief.md`, `service-blueprint.md`, `information-architecture.md`, `progression-journey.md`, `wireframes-route-home.html`, `voice-and-content.md`, and `accessibility-review.md`.

> Historical implementation handoff from the earlier design pass. It is not implementation authorization for the current restart; use `phase1-step1-ux-audit.md` as the current design and acceptance baseline.

## User outcome

Given a PoE 1 build and the player's declared league, character, and stage, help them identify the next SSF action and inspect why it is recommended. Import does not imply live character state. Missing personal data and missing reviewed PoE 1 content stay explicit gaps.

## First-run route

1. Open **Progression route** as the default navigation item.
2. Show fixed game context **Path of Exile 1**, then League, then Character. Character stays unavailable until a league is selected.
3. With no personal route, show the build-import field first. Accept pasted PoB codes/XML, supported public pobb.in and Maxroll links, or a local PoB file. A Pohx guide URL may be held as optional provenance for a later PoB import.
4. Show a manifest review with parsed facts, source, warnings, and unknown fields. Ask for exactly one role: ACTIVE, NEXT, or INTERESTED. Do not save until chosen. ACTIVE PoB may be copied into a reviewed local character snapshot after league selection.
5. After save, show the route and retain league/build/stage selection. Explain each step using the matched goal or rule, source/version, prerequisites, confidence, and required missing data.
6. Offer **Use a current character** as a local-profile path and **Learn about optional account sync** as a separate explanation. Do not open an OAuth credential prompt while no approved client is configured.
7. Route-to-filter handoff provides semantic priorities separately from style. Never replace the FilterBlade/NeverSink player's colors, sounds, sizes, strictness, or final export.

## Core screen states

| Screen | Required states |
| --- | --- |
| Route home | No build; sample content clearly labeled; route loading; personal route; no current character; missing/partial stash; missing route pack; stale route version; filtered/empty steps. |
| Build import and review | Empty; local code parse; public-link fetch; file picker; importing; partial parse; unsupported/malformed source; offline/provider failure; manifest review; role required; saved destination. Preserve input on recoverable failure. |
| League/character context | No league; create local league; selected league with no characters; character list filtered to league; local character creation; reviewed ACTIVE PoB snapshot; league changed while character form is open. |
| Account and local data | OAuth not configured; local import alternatives; local snapshot present/partial/removed; per-scope Sync Character/Stash/All controls only after public-client approval. |
| Route inspector | Explain trigger; list evidence; mark unknown facts; show actionable prerequisite chain only from reviewed content; preserve progress and expose correction. |
| Filter handoff | No exact applicable rule; eligible rule; ambiguous or unsupported syntax; preview; export to a new user-selected file; source untouched; FilterBlade open externally. |

## Data and trust rules

- Core hierarchy: **Account → Game → League → Character → Build → Goals**. PoE 1 is the only configured provider. PoE 2 is a future provider boundary.
- League owns stash, Atlas progress, and league context; character owns live/imported gear, inventory, and character passives; build is a source-backed manifest; goals are explicit player intent.
- Keep build import, route preview, and base relevance local. OAuth requires public-client approval and explicit narrow scope consent; this project has no approved client.
- Recommendations are deterministic and versioned. Guide interpretation can organize messy source material, but gameplay claims need review and provenance before rules consume them.
- Never map unknown counts to zero, label PoB facts as current game state, infer passive levels from XML order, or treat FilterBlade output style as app-owned.

## Accessibility and interaction

- First focusable control is a “Skip to main content” link; use `main`, `nav`, labeled sections, and a coherent heading hierarchy.
- Prefer native controls for role, league, character, stage, and filter choices. Role radio starts unselected; the save button is disabled until selected.
- Dialog opens with focus inside, contains Tab, closes with Escape, and returns focus to its opener.
- All dynamic parse and sync feedback is announced; errors identify recovery. Route status is text-labeled and not color-only.
- Preserve visible focus, readable essential text at 200% zoom, and no clipped horizontal navigation within the supported window range.

## Acceptance criteria for this slice

1. Fresh launch shows the route-first PoE 1 home, not the loot-filter workspace or an unlabeled demo route.
2. A user can import a supported source without OAuth, review the manifest, explicitly choose one role, and return to the route.
3. Current Character remains subordinate to a selected league; the UI does not imply GGG sync is available.
4. Empty, loading, parse-error, partial-import, success, and OAuth-unavailable copy are specific and actionable.
5. Filter handoff states that FilterBlade owns presentation and final export.
6. Keyboard-only workflow completes import review, role choice, navigation, and dialogs with visible focus.
7. Playwright verifies the first-run route, import/review/role path, league-first local character path, and no unexpected network requests.

## Next verification and ownership

Engineering owns deterministic parsing, storage, and rendering. Guide-pack maintainers own PoE patch/build-variant validation and source links. Players own build roles, manual stage, local completion, FilterBlade appearance, and final export. Human reviewers own any GGG OAuth registration request. The current OAuth contract was reviewed on 2026-10-10 and must be checked again before adapter implementation.
