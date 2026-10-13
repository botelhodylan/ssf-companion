# Quantitative route evidence UX decision

**Status:** Implemented as an optional route-inspector pattern
**Reviewed:** 2026-10-13
**Surface mode:** Operate — players inspect a proposed progression action and decide whether it fits their current situation.

## Problem

Route packs may eventually contain useful numbers, but a farm sample, a calculated craft probability, and a simulation are different kinds of evidence. Showing them with the same label or visual treatment could make a sample look like a universal drop rate or make a model look like a guaranteed outcome.

## Decisions

- Keep numeric evidence inside the selected route step so the player can read it with the relevant objective and prerequisites.
- Show **observed farm samples**, **calculated craft estimates**, and **simulation results** as distinct evidence types.
- Farm samples show outcome, total/mean and unit, sample size, league/mode/patch, strategy, collection method, conditions, observation date when supplied, and cited source links.
- Calculated craft estimates show target outcome, attempt definition, model probability, engine/version, assumptions, patch, and sources.
- Craft simulations show successes/trials and an approximate Wilson 95% interval. The interval describes sampling uncertainty, not rule-model correctness or a guaranteed in-game result.
- State the limit beside the number: samples are not predicted drop rates; calculations and simulations are not guarantees; missing SSF/trade mode remains visibly unknown.
- Use source links as explicit player actions. Never imply that the app fetched, computed, or verified an imported value.
- Keep the section optional so existing route packs without quantitative fields remain readable and compatible.

## Visual and accessibility rules

- Follow the current canonical TypeUI-informed tokens in `DESIGN.md`, `design-system/typeui/`, and `src/styles/app.css`; this component adds no new color or type scale.
- Use plain text labels to distinguish evidence types; color and badge styling only reinforce those labels.
- Preserve readable wrapping for long route names, conditions, and source titles in the narrow route inspector. Source actions retain the existing visible keyboard focus treatment and target sizing.
- Keep evidence order consistent: type and result first, scope/context next, limitations and assumptions next, sources last.

## Product and data boundaries

- A route pack is player-imported local data. Displayed facts do not become account, live gear, or game-verified facts.
- Do not populate bundled samples or odds with plausible-looking examples. Fixtures and Storybook values must say they are synthetic.
- Do not convert trade prices, build popularity, qualitative acquisition notes, or a single farm report into SSF drop odds or expected time.
- Cite a declared pack source; keep patch scope and missing provenance visible.

## Evidence and open questions

This pattern is based on the approved product truth, route-pack schema, TypeUI fundamentals, and automated synthetic fixtures. No PoE player usability session or real-data validation has been performed for this pattern. Before shipping real farm/craft data, check whether players can distinguish sample, model, and simulation at a glance and whether the evidence changes a route decision without obscuring the next action.
