# PoE 1 farming and crafting evidence sources

**Reviewed:** 2026-10-13

**Purpose:** Record source roles and the evidence needed before SSF Companion turns an imported build gap into a farming or crafting recommendation. This is a research register, not an in-app recommendation or a claim that any source is current for the player's patch.

## Sources and appropriate uses

| Source | Useful evidence | Limits and handling |
| --- | --- | --- |
| [RePoE](https://github.com/repoe-fork/repoe) | Extracted item bases, modifier IDs, stats, translations, tags, spawn weights, and crafting-bench data can help map imported item text to candidate game facts. | Its README says the exported data formats may change and that the data belongs to Grinding Gear Games. A Git commit is not by itself proof of the exact game patch or permission to redistribute the data. Record the exact snapshot, hash, declared patch evidence, and source terms; do not bundle a raw export until redistribution rights are cleared. |
| [Craft of Exile](https://www.craftofexile.com/?ct=emulator) | Its calculator estimates odds for modifier combinations, and its mass simulation shows outcome distributions for supported crafting methods. | The site describes itself as a work in progress and warns that experimental calculations may need tuning. It recommends checking results at or below 1% with a mass simulation of at least one million attempts. Use it as an independent validation reference, not an unquestioned oracle; no public data/API reuse terms have been verified for this project. |
| [PoE Ladder item acquisition data](https://github.com/omriharel/poeladder-item-info) | Community-maintained, explicitly SSF-oriented acquisition methods for unique items, with schema validation and human review through pull requests. | The inspected README describes methods and review, not measured drop rates. No reuse license was identified during this review; use it to discover sources and methods, but do not copy or redistribute its records until terms are clear. |
| [PoE Wiki modifier documentation](https://www.poewiki.net/wiki/Item_prefix) | A human-readable cross-check for item level, modifier domains, groups, tags, and spawn-weight concepts. | Community-maintained and patch-sensitive. Cite the specific page and review date; never treat a general wiki article as proof that a recipe or source remains available in the current patch. |
| [poe.ninja API reference](https://poe.ninja/docs/api) | The documented supported public API covers economy overviews for trade leagues and league identifiers. | Prices and traded volumes are not SSF acquisition rates or expected progress per hour. The API explicitly excludes builds/profiles and other non-economy endpoints from supported third-party use; do not build on those endpoints. |
| [Official GGG patch notes](https://www.pathofexile.com/forum/view-forum/1050) and current in-game evidence | Confirm whether a mechanic, item, recipe, Atlas node, or restriction applies to the named PoE 1 patch. | Keep patch notes separate from third-party calculations. If current patch scope cannot be established, mark the fact as unverified and withhold prescriptive use. |

## What the data can support

Crafting odds are possible when the app can identify a patch-scoped base, eligible modifier pool, item level, affix groups/slots, operation rules, and all method-specific restrictions. The system should show the recipe assumptions and source snapshot. It can compute exact probabilities only where the rule model is complete; otherwise it should report a simulation estimate with the trial count and uncertainty, or state that the result is unknown. Rare-event results need enough simulated samples to be meaningful and should be cross-checked against an independent reference before release.

Farm strategies can be useful without invented drop percentages. A reviewed route can name an item or base source, map or encounter prerequisites, Atlas setup, encounter loop, pivot conditions, and a stop condition. A numeric yield or expected time requires evidence scoped to the patch, league type, strategy, sample count, and measurement method. Community acquisition notes are candidate methods, not probability estimates.

Trade-market price and volume can help a trade player compare prices, but SSF has no market transaction. Do not rank an SSF route by divines per hour or convert trade prices into a crafting budget. If future empirical rates are available, show the observed sample and its context instead of implying universal rates.

## Product integration path

1. **Resolve the imported text.** Compare each saved PoB modifier-like line to patch-scoped game-data candidates using stat translations, values, item base, and item level. Return zero, one, or multiple candidates. Preserve ambiguity and the original text; do not force a match based on similar wording.
2. **Build the craft candidate set.** For matched target mods, enumerate only methods whose base, item level, slots, affix groups, unlocks, materials, and current patch restrictions are known. Keep each operation ordered and explain why a method is possible.
3. **Calculate and validate.** Use exact rule calculations when all outcomes are modeled. Otherwise use an explicitly sampled simulation with a count and confidence interval. Cross-check representative and rare-event cases against Craft of Exile, then review changed rules after every relevant patch.
4. **Attach SSF acquisition routes.** Link required bases and materials to source-backed farms and Atlas setups. Keep guaranteed recipes, conditional mechanics, and luck-based drops distinct. Never invent unique-item drop rates or expected run time.
5. **Rank for this build.** Compare candidate actions against the target lines, current imported observations, player-confirmed character/stash/Atlas context, prerequisites, and risk. The route must state which inputs are player-provided and what remains unknown. It must not claim that ACTIVE PoB gear is live equipped gear.

## Data release gate

Every bundled rule needs a stable record ID, PoE patch scope, source URL, reviewed date, exact upstream snapshot/commit where relevant, provenance/rights status, assumptions, uncertainty, and test fixtures. Licensing and redistribution terms must be checked before importing third-party records. Never scrape private or undocumented APIs. Never transmit a PoB, character snapshot, or stash to obtain a recommendation; external reference lookups should use only public game-data identifiers unless a separately approved integration explicitly changes that privacy boundary.

The current implementation slice displays text differences between saved ACTIVE and target PoB items. It does not yet map those lines to game affixes or compute farm/craft outcomes. The next engineering milestone is a versioned modifier-reference adapter with ambiguity-preserving matching, followed by a small independently validated craft-probability fixture set.
