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
    "generationType": "prefix",
    "addsTags": [],
    "groups": ["SyntheticLifeGroup"],
    "spawnWeights": [{ "tag": "ring", "weight": 500 }],
    "translations": [{
      "template": "+{value} to fixture property",
      "valueRanges": [{ "minimum": 1, "maximum": 100 }]
    }],
    "sourceIds": ["fixture-source"],
    "reviewStatus": "proposed"
  }],
  "normalAffixPools": [{
    "baseType": "Synthetic Ring",
    "itemClass": "Rings",
    "itemLevel": 84,
    "generationType": "prefix",
    "completeness": "complete",
    "modifierIds": ["fixture_modifier"],
    "sourceIds": ["fixture-source"]
  }]
}
```

Templates are literal and case/spacing normalized. `{value}` marks numeric values in order; if `valueRanges` is supplied, it must have one finite, ordered range per placeholder. The resolver does not fuzzy-match wording or infer a modifier from a similar line. Tier labels are shown only when the snapshot supplies them; tier names are never guessed from a modifier ID or roll value. Optional context fields are `itemClasses`, `baseTypes`, `uniqueNames`, `minimumItemLevel`, `maximumItemLevel`, `generationType` (`prefix`, `suffix`, `implicit`, `crafted`, or `unknown`), and `addsTags`. `affixType` identifies whether an existing crafted modifier occupies a prefix or suffix. A pool record applies only to its exact base, item class, item level, and affix type; `completeness: "complete"` declares that every normal candidate modifier ID for that context is present. Older snapshots may omit these optional fields and continue to resolve text and display evidence without producing an estimate.

## Base-pool evidence and one-Exalted estimate

When a snapshot supplies base tags and ordered spawn weights, the resolver shows the source-reported normal-pool weight. The estimate additionally requires `normalAffixPools`: a complete record for the exact base, item class, item level, and each affix type that currently has an open slot. Each record lists all normal candidate modifier IDs and its source IDs. Pool records are source assertions; the app cannot prove that a user-supplied list is complete.

For one standard Exalted Orb add, the app combines both open affix pools, applies each candidate's ordered spawn-weight entry using the current item tags, applies a matching generation-weight percentage when supplied, and removes candidates that conflict with an existing modifier group or exceed the item's prefix/suffix limit. Current tags are the base tags plus `addsTags` from every exact existing modifier. If a conditional pool needs item tags that the imported modifiers do not provide, the app shows why it cannot estimate. A non-matching weight tag contributes zero. The result is the relative chance that this one add lands on an exact target-only modifier, given the declared complete pool.

The supported estimate covers an identified, uncorrupted, non-mirrored, non-split, non-synthesized, non-influenced, non-veiled, non-Foulborn rare item with complete exact modifier text and at least one open prefix or suffix. It does not model influenced/Foulborn pools, other crafting methods, a sequence of crafts, a completed target item, build value, or route priority. Recalculate from the new item state after every add because its groups, affix slots, and tags can change.

[RePoE's modifier documentation](https://github.com/brather1ng/RePoE/blob/master/RePoE/docs/mods.md) describes ordered spawn weights, generation-weight percentages, tags added by existing modifiers, and exclusive modifier groups. Its [data README](https://github.com/repoe-fork/repoe/blob/master/README.md) credits Grinding Gear Games as the owner and warns that data formats may change. SSF Companion does not fetch or bundle those files. Snapshot source-reuse and pool-completeness fields are submitted assertions; the app does not independently review the source's accuracy, rights, or completeness. It calculates only when each referenced record declares a reviewed modifier and approved local-use or redistribution status.

## Review and patch behavior

After import, choose **Confirm patch for these PoBs** for the current ACTIVE/target pair. The player asserts that both saved builds match the snapshot's patch; the passive-tree version is not treated as proof of the game's modifier patch. Changing builds requires a new confirmation. The app keeps that confirmation local and scoped to the imported dataset and build IDs.

The resolver reports exact matches, ambiguous candidates, unmatched lines, missing item context, incomplete review, and patch mismatch separately. A candidate is labeled a reviewed match only when its modifier is reviewed and all referenced sources declare `approved_local_use` or `approved_redistribution`. Other reuse states remain candidates requiring review. The app does not independently validate source accuracy, rights, or gameplay correctness.

Imported snapshots are stored in local app storage. Clear the snapshot from the Optional route inputs panel when it is no longer needed. Do not include player PoB, stash, or character data in a modifier-reference file.
