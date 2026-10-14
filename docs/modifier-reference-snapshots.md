# Local modifier-reference snapshots

SSF Companion can use a player-imported PoE 1 modifier snapshot to resolve exact item text from saved PoB equipment. It does not download game data or include a modifier database in the installer. The current import limit is 1 MB; focused datasets are suitable for the adapter while a rights-cleared comprehensive source is unavailable.

## Snapshot structure

Every snapshot contains `schemaVersion: 1`, `game: "poe1"`, an ID, a patch version such as `3.29` or `3.29.1`, sources, and modifier records. A source includes an HTTPS URL, title, date checked, optional source revision, and `reuseStatus`. A modifier includes a stable ID/name, optional item context, literal text templates, source IDs, and a review status. Optional source-provided metadata includes `tierLabel`, `groups`, ordered `spawnWeights`, and `generationWeights`. Optional `baseItems` records provide an exact base type, item class, source-reported tags, and source IDs.

Example shape (all values are synthetic; this is not PoE game data):

```json
{
  "schemaVersion": 1,
  "game": "poe1",
  "id": "synthetic-fixture",
  "patchVersion": "3.29",
  "sources": [{
    "id": "fixture-source",
    "title": "Synthetic fixture source",
    "url": "https://example.org/fixture",
    "checkedOn": "2026-10-13",
    "reuseStatus": "unknown"
  }],
  "baseItems": [{
    "baseType": "Synthetic Ring",
    "itemClass": "Rings",
    "tags": ["ring", "default"],
    "sourceIds": ["fixture-source"]
  }],
  "modifiers": [{
    "id": "fixture_modifier",
    "name": "Synthetic modifier",
    "tierLabel": "T3",
    "groups": ["SyntheticLifeGroup"],
    "spawnWeights": [{ "tag": "ring", "weight": 500 }],
    "translations": [{
      "template": "+{value} to fixture property",
      "valueRanges": [{ "minimum": 1, "maximum": 100 }]
    }],
    "sourceIds": ["fixture-source"],
    "reviewStatus": "proposed"
  }]
}
```

Templates are literal and case/spacing normalized. `{value}` marks numeric values in order; if `valueRanges` is supplied, it must have one finite, ordered range per placeholder. The resolver does not fuzzy-match wording or infer a modifier from a similar line. Tier labels are shown only when the snapshot supplies them; tier names are never guessed from a modifier ID or roll value. Optional context fields are `itemClasses`, `baseTypes`, `uniqueNames`, `minimumItemLevel`, `maximumItemLevel`, and `generationType` (`prefix`, `suffix`, `implicit`, `crafted`, or `unknown`).

## Base-pool evidence

When a snapshot supplies exact base tags and ordered spawn weights, the resolver selects the first spawn-weight tag found in that base's tags. A positive value is shown as a source-provided normal-pool relative weight; zero is shown as excluded from that normal pool. The base-tag record carries source IDs that are shown with their reuse status. If the base, weights, or a matching tag is missing, or the modifier declares `generationWeights`, the UI keeps the pool result unresolved.

This is deliberately narrower than crafting eligibility or craft odds. The comparison does not apply generation-weight multipliers, tags contributed by other item modifiers, method-specific pools, affix-slot limits, or operation rules. It does not calculate a chance, label a build upgrade, or change route ranking. [RePoE's modifier documentation](https://github.com/repoe-fork/repoe/blob/master/RePoE/docs/mods.md) describes modifier groups, spawn weights, generation weights, and their data limits; [its base-item documentation](https://github.com/repoe-fork/repoe/blob/master/RePoE/docs/base_items.md) describes base item tags. RePoE credits Grinding Gear Games as the owner of its game data. SSF Companion does not fetch or bundle these files, and the snapshot's reuse fields are source assertions, not an independent rights or accuracy review.

## Review and patch behavior

After import, choose **Confirm patch for these PoBs** for the current ACTIVE/target pair. The player asserts that both saved builds match the snapshot's patch; the passive-tree version is not treated as proof of the game's modifier patch. Changing builds requires a new confirmation. The app keeps that confirmation local and scoped to the imported dataset and build IDs.

The resolver reports exact matches, ambiguous candidates, unmatched lines, missing item context, incomplete review, and patch mismatch separately. A candidate is labeled a reviewed match only when its modifier is reviewed and all referenced sources declare `approved_local_use` or `approved_redistribution`. Other reuse states remain candidates requiring review. The app does not independently validate source accuracy, rights, or gameplay correctness.

Imported snapshots are stored in local app storage. Clear the snapshot from the Optional route inputs panel when it is no longer needed. Do not include player PoB, stash, or character data in a modifier-reference file.
