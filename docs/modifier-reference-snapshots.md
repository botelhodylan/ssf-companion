# Local modifier-reference snapshots

SSF Companion can use a player-imported PoE 1 modifier snapshot to match exact modifier text from saved PoB equipment. It does not download game data or include a modifier database in the installer. The current import limit is 1 MB; focused datasets are suitable for proving the adapter while a rights-cleared, comprehensive source is still unavailable.

## Snapshot structure

Every snapshot contains `schemaVersion: 1`, `game: "poe1"`, an ID, a patch version such as `3.29` or `3.29.1`, sources, and modifier records. A source includes an HTTPS URL, title, date checked, optional source revision, and `reuseStatus`. A modifier includes a stable ID/name, optional item context, literal text templates, source IDs, and a review status.

Example shape (synthetic values only; it is not PoE game data):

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
  "modifiers": [{
    "id": "fixture_modifier",
    "name": "Synthetic modifier",
    "translations": [{
      "template": "+{value} to fixture property",
      "valueRanges": [{ "minimum": 1, "maximum": 100 }]
    }],
    "sourceIds": ["fixture-source"],
    "reviewStatus": "proposed"
  }]
}
```

Templates are literal and case/spacing normalized. `{value}` marks numeric values in order; if `valueRanges` is supplied, it must have one finite, ordered range per placeholder. The resolver does not fuzzy-match wording or infer a modifier from a similar line. Optional context fields are `itemClasses`, `baseTypes`, `uniqueNames`, `minimumItemLevel`, `maximumItemLevel`, and `generationType` (`prefix`, `suffix`, `implicit`, `crafted`, or `unknown`).

## Review and patch behavior

After import, choose **Confirm patch for these PoBs** for the current ACTIVE/target pair. This is a player assertion that both saved builds use the snapshot's patch; the passive-tree version is not treated as proof of the game's modifier patch. Changing builds requires a new confirmation. The app keeps that confirmation local and scoped to the imported dataset and build IDs.

The resolver reports exact matches, ambiguous candidates, unmatched lines, missing item context, incomplete review, and patch mismatch separately. A candidate is labeled a reviewed match only when its modifier is reviewed and all referenced sources declare `approved_local_use` or `approved_redistribution`. Other reuse states remain candidates requiring review. These fields are assertions in the imported file; the app does not independently validate source accuracy, licensing, or gameplay correctness.

Resolved candidates and source links are evidence only. They do not identify tiers, judge rolls, estimate build value or craft odds, make an upgrade recommendation, or change route ranking. Imported snapshots are stored in local app storage. Clear the snapshot from the Optional route inputs panel when it is no longer needed. Do not include player PoB, stash, or character data in a modifier-reference file.
