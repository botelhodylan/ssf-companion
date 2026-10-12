# Design context

**Product:** SSF Companion, a downloadable, local-first Path of Exile 1 desktop app.<br>
**Design engagement:** Build toward a source-backed route for any PoE 1 SSF build from a fresh character through level 100, while keeping the PoE 2 provider future-only.<br>
**Context status:** Grounded in the product specification, current UI, and the user's stated direction. No participant research has been conducted for this engagement.

## Users and their goals

The primary user is a PoE 1 Solo Self-Found player who is working toward a build and wants to decide what to do next. They may already have a current character, a Path of Building plan, guide links, a league stash snapshot, and a FilterBlade setup spread across separate tools. Their practical goal is to turn those inputs into a trustworthy, ordered route: what to pick up, target-farm, craft, allocate, and revisit next.

The product target is any PoE 1 SSF build from a fresh level-1 character through level 100. A complete route should connect build and passive milestones, skill setup, gear targets, target farms, crafting, Atlas choices, boss readiness, and loot priorities. Pohx Righteous Fire Chieftain is the first source-backed reference case, not the product boundary. Its bundled pack now includes later source-only variant references, two early Atlas strategies, a conditional Harvest farm for Elder/Shaper influenced bases, and five exact-goal Cloak of Flame acquisition alternatives. It remains a partial route; a source linked by a pack is not automatically equivalent to a full in-app procedure or independently verified recommendation.

## Product and project context

- Existing open-source desktop preview built with Electron, React, and Vite; Windows portable downloads are the current distribution target.
- The app is local-first, has no mandatory sign-in, and already supports PoB imports, local league/character/build context, route scaffolding, Atlas imports, stash snapshots, explainable priorities, and FilterBlade handoff.
- The app's destination is an inspectable PoE 1 SSF route from current state to build goals. Loot-filter priorities support that route; they are not the whole product.
- Project contact and contribution flow use GitHub. No revenue model or engagement-maximization target is specified.

## Hard constraints

- Preserve the hierarchy **Account → Game → League → Character → Build → Goals**. League comes before character because stash and Atlas state are shared by league; equipment and passives are character-specific.
- Keep PoE 1 as the only selectable game in V1. PoE 2 remains a future provider.
- Keep build import and basic analysis available without an account connection. GGG OAuth remains an external gate; the UI must not imply a live sync is active.
- Use deterministic rules and patch-versioned, cited game data for gameplay recommendations. Missing or stale data must be explicit and must not be replaced with guesses.
- Do not inspect the game process, logs, or installation. The player chooses imported files and export destinations.
- FilterBlade/NeverSink owns visual presentation and filter strictness. The companion may manage semantic priorities and must preserve existing colors, sounds, styles, and rule content through any supported handoff.
- User data remains local by default. Imports and exports are explicit and reversible where practical.
- Current evidence comes from source code, product documentation, and a desktop UI inspection. No user interviews, observed player sessions, or usage analytics are available.

## Ethical stance

Favor user control, truthful status, local privacy, low-friction exits, and explainable recommendations. Do not create urgency, streaks, shame, forced registration, or opaque AI advice. Show the source, game-data version, confidence, and missing inputs near each recommendation. Make optional account sync and file export clearly optional, and never present a simulated or PoB-derived character as a verified live character.

## Success looks like

The user can:

1. Start with a PoB or existing character without being forced to connect an account.
2. Set the league before choosing a character and understand which data is league-scoped versus character-scoped.
3. Assign builds as ACTIVE, NEXT, or INTERESTED and see how those roles affect the route.
4. Follow a useful next action toward the selected build and level-100 goal, with its source, version, prerequisites, confidence, and missing data visible.
5. Review how farming, crafting, passive/Atlas trees, and filter priorities fit together, then export a FilterBlade-compatible handoff without losing its presentation choices.
6. See which level ranges and route domains have in-app steps, source-only references, or no reviewed coverage for the exact build and patch.

Success should be measured by completion and comprehension of these tasks, error recovery, and the player's ability to judge whether a recommendation is trustworthy. Do not optimize time in app or session frequency. These are proposed measures, not existing telemetry.

## Assumptions to validate

- Players prefer one staged route over navigating separate feature workspaces when asking what to do next.
- Many players have a target PoB but do not have or want to connect an account.
- Players can interpret ACTIVE/NEXT/INTERESTED when the labels are paired with concise explanations.
- A source-backed starter route is more useful than a blank planner that requires manual JSON knowledge packs.
- A first-time player needs explicit separation between demo data and their own local profile.

Validate these with task-based sessions with PoE 1 SSF players before treating them as user research findings.
