# Imported item-line comparison

**Surface:** Progression route → selected gear-difference step

**Mode:** Operate

**Status:** Implemented foundation

**Reviewed:** 2026-10-13

## Player need

An SSF player may have a target PoB and a separate PoB marked ACTIVE, but the app does not know that the ACTIVE import matches the live character. They need a quick way to inspect the item text that differs between those two saved builds before deciding what to investigate or farm.

## Experience decision

- Keep the existing slot-level gear-difference route step as the entry point.
- In the selected step, label the two sides “target PoB” and “ACTIVE PoB.”
- Show lines found only in each side when both saved item records have complete detail text.
- Match lines as a multiset after trimming and normalizing capitalization and repeated whitespace. Preserve the original lines and their order for display.
- If one record is missing or incomplete, explain that a full comparison is unavailable and show no inferred difference.
- When complete records have no differing lines, say they match under the comparison normalization.
- Keep an explicit boundary near the comparison: these are saved import observations, not live gear, affix tiers, build valuation, or proof that the target is an upgrade.

## Content hierarchy

1. The selected slot and its existing target/current item facts.
2. Lines shown only in the target PoB and only in the ACTIVE PoB.
3. The matching rule and limitation note.

Use the TypeUI route inspector surface, existing color tokens, and at least supporting-size text for line contents. On the minimum 900px app window, stack the two line groups so long modifier text remains readable without horizontal page overflow.

## Acceptance evidence

- An imported ACTIVE → target route shows each line under the correct source heading.
- Differences in numeric rolls are visible on both sides; casing and repeated whitespace alone do not create a difference.
- Duplicate lines are compared by count.
- Missing or clipped text does not produce a complete-difference claim.
- The view does not infer a modifier identity, tier, upgrade, or live-character state.

This brief records an implementation decision and synthetic-flow evidence; it is not user-research evidence.
