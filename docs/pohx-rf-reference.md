# Pohx RF reference route

**Product scope:** downloadable, local-first Path of Exile 1 SSF Companion. This is the first benchmark build route; PoE 2 remains out of scope.

**Source review:** 2026-10-12. Pohx.net identifies the current league as 3.29 (Curse of the Allflame); the Atlas options were checked again on this date. Treat every observation below as patch-specific and re-check the source pages before publishing a new pack.

## Source map

| Area | Primary source | Use in SSF Companion |
| --- | --- | --- |
| Current build and variants | [Pohx RF home page](https://pohx.net/) | Suggested RF Chief league starter and separate optional SRI Totem and Chief Life Stack build variants; links to the written guide, walkthrough, and item filter. |
| Written build and leveling | [Pohx's 3.29 RF Chieftain guide](https://mobalytics.gg/poe/builds/pohx-righteous-fire-chieftain) | Campaign skills and quests, level-based build variants, equipment, passive tree, gems, and build limitations. The page lists melee leveling through approximately level 30, an RF start at levels 31–40, and later 41–100 variants. |
| Sustain, SSF farming, gear, mechanics, and boss caveats | [Pohx RF FAQ](https://pohx.net/faq/) | RF transition and sustain conditions, gear priorities, map-mod warnings, mechanic suitability, and boss-specific caveats. Its SSF answer recommends Destructive Play to farm Shaper/Elder maps, Maven-witnessing and running them, then Maven invitations; it also lists conditional Harvest, Synthesis, Ritual, and scarab options for influenced bases. The current FAQ says the guide moves to RF around level 30 and describes Ubers as a poor fit for standard RF because of single-target damage. |
| Atlas routes | [Pohx RF Atlas strategies](https://pohx.net/atlas/) | Patch-specific staged Atlas plans and selection criteria, including strategies marked for SSF. The page distinguishes starter, mid-game, and high-investment play; it describes consistent Uber clears as a high-investment target. |
| Starter Atlas examples | [Breach and Shrines](https://pohx.net/atlas/starter-atlas-with-breach-shrines/) · [League Start Harvest](https://pohx.net/atlas/league-start-harvest/) | Early mapping alternatives with staged Atlas trees. Preserve their prerequisite and risk notes instead of treating a tree as a universal recommendation. |
| Late SSF Atlas example | [Manni's Delirium Orb Printer](https://pohx.net/atlas/mannis-delirium-orb-printer/) | Late-game SSF strategy and staged tree progression; make it available only when its difficulty, map, and character prerequisites are satisfied. |
| Crafting | [Pohx crafts index](https://pohx.net/crafts/) | Slot-specific starter and advanced recipes. Link to the exact recipe from an item goal; distinguish core crafts from expensive advanced crafts. |
| Example crafting inputs | [Starter body armour](https://pohx.net/crafts/starter-body-armor/) · [Boots](https://pohx.net/crafts/boots/) · [Elder RF helmet](https://pohx.net/crafts/elder-rf-helmet/) | Normalize target outcomes, bases, inputs, operation order, and stopping points. Confirm recipe applicability against the selected PoB variant. |
| Loot filter | [Pohx's linked Path of Exile item-filter profile](https://www.pathofexile.com/account/view-profile/Pohx-1588/item-filters) | Treat the filter as a presentation reference. Users can choose a local filter file for audit and copy generation; do not assume the guide link grants an API or saved-customizer integration. |

## Variant and readiness rules

- Preserve Pohx's named builds as separate manifests and route targets. The home page currently labels RF Chief League Start as the suggested build and lists SRI Totem as experimental and Chief Life Stack as optional.
- Do not infer transitions from PoB ordering. A route must state which named target/variant it applies to and cite its own checkpoint, craft, farm, and tree evidence.
- The starter guide warns that RF Chief has weak single-target damage and advises against Ubers for that setup. The FAQ also describes standard RF as a poor Uber fit and says SRI Totems may be an option. Keep the Uber goal visible as blocked, not established, until a matching high-investment variant and its evidence are imported or curated.
- Treat Uber readiness as per encounter and per variant. Show access requirements, setup, build evidence, and source-backed warnings separately. Do not convert a general budget statement into a guaranteed clear threshold.
- Pohx pages can contain evolving league data. A published route pack must store the PoE patch, source URLs, source-check date, and which variant each entry applies to. Stale or mismatched sources should make recommendations visibly unavailable pending review.

## SSF adaptation rules

- Remove trade prices and trade-only instructions from SSF route calculations.
- Convert “buy” inputs into an explicit self-found acquisition step only when a reviewed source identifies a valid source and progression stage. Otherwise mark the craft as waiting for its base/material, and explain what is missing.
- Keep deterministic crafting steps, prerequisites, and stop conditions separate. A recipe must not imply that a random craft is guaranteed to hit its desired modifiers.
- Show stash coverage as complete, partial, or unknown. Partial coverage cannot be treated as proof that a material is missing.
- Keep Atlas setups conditional on current progression and build state. Attach the official GGG share URL and required point/stage information; keep strategy-specific risks visible.
- Use compact normalized facts with attribution and links. Do not bundle copied guide paragraphs, images, PoB payloads, or FilterBlade files unless their reuse terms permit redistribution.

## First implementation slice

1. Let the player register a Pohx guide URL as a source reference, then import the selected variant's PoB code or file and retain that link on the Build Manifest.
2. Add a patch-pinned RF Chief leveling route with exact source-backed checkpoints, preserving the melee-to-RF transition and sustain prerequisites.
3. Add the source-backed early Atlas options, including the Harvest Lifeforce path toward the named Elder helmet/Shaper shield crafts; keep unverified recipe details as explicit gaps.
4. Generate route-aware FilterBlade priorities from those goals while preserving the player's selected filter presentation.
5. Show a separate Uber readiness state that explains why the starter variant is not yet supported for that goal and what variant/evidence is needed next.

## Delivered first slice

The downloadable app bundles `data/packs/pohx-rf-chief-3.29.json`. It is available from the Progression route for an imported build whose class, ascendancy, and main skill exactly match Marauder, Chieftain, and Righteous Fire. It contains eight level checkpoints: the level-30 entry now encodes the guide's Act 1–3 melee, skill, movement, weapon-swap, bandit, and six-node passive-order transitions; the level-31 RF sustain check is separate; levels 41, 61, 81, 90, 95, and 100 remain source-reference checkpoints. The FAQ's optional level-17 RF gate is labeled as a separate branch. Coverage marks skill setup and the named passive order for levels 1–30 as in-app, and the detailed level 31–40 RF setup as source-only. The campaign notes are not a complete zone-by-zone item, gem, support, or passive-point schedule, and later checkpoint rows warn that the app has not encoded their complete gear, gem, passive-tree, or respec sequence.

The pack now includes two separate build-matched early SSF Atlas options with 40/80/120-point milestones, farm focus, prerequisites, hazards, and stop/pivot conditions: Breach-and-Shrines for map density and progression, or Harvest Lifeforce toward an Elder helmet/Shaper shield goal. The Harvest option now includes the FAQ's conditional base-farming route using Destructive Play, Shaper/Elder maps, Maven witnessing, and invitations, plus the listed Harvest influence rework and luck-dependent alternatives. The pack also has five exact Cloak of Flame acquisition options from Pohx's FAQ: Faustus base gambling, a conditional body-armour card/Ancient Orb path, Nameless Seer map farming, Betrayal, and a 3.29 Genesis Tree focus. These are alternatives, not a deterministic drop route. The Atlas page remains the source for its linked tree variants; this pack does not embed a GGG Atlas share or exact craft recipe. The Elder RF helmet recipe is only for RF-in-helmet life-stacking/SRI variants, not the standard RF + Fire Trap setup. The pack still does not provide a complete 1–100 leveling route, comprehensive item routes for all goals, verified craft recipes, complete passive-tree allocations or timing, complete gem progression, boss readiness, or loot-filter item mappings. It must not be presented as a full RF route, much less an all-build route. Explicit coverage claims label in-app steps, source-only references, and uncovered domains.

## Full benchmark acceptance

For one selected Pohx RF variant, a player can start from an imported PoB or current local character, select the correct patch/league, and follow an evidence-backed route through levels 1–100. At each stage the route can show completed and missing passive/gem/gear goals, relevant self-found material acquisition, exact reviewed crafts, a compatible Atlas plan, and route-driven filter priorities. Uber planning covers each encounter individually and either presents reviewed preparation for that variant or states why the guide does not support it and points to an explicitly reviewed transition/alternative. Every recommendation has a source link, patch, variant, confidence/unknown state, and a “Why am I seeing this?” explanation.
