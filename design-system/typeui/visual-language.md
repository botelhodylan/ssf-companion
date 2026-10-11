# Cartographer visual language

SSF Companion uses the selected Stitch direction as a route-planning workbench: graphite and steel regions, a flexible progression canvas, and a contextual evidence inspector. The interface should feel precise and composed for a player using it beside Path of Exile, while keeping route language more important than telemetry.

## Visual principles

- **Orient before detailing:** persistent game/league/character context anchors the work. A fine route spine links numbered progression waypoints; the selected waypoint owns the center of attention.
- **Evidence stays close:** the selected step pairs its action with the strongest available source, source version, missing requirements, and direct next actions. The inspector holds deeper evidence and prerequisites.
- **Signal with restraint:** bronze marks the next consequential action; amber marks current progress/focus; teal marks information; emerald marks completion; crimson marks errors.
- **Clarity over density:** preserve the reference's rail/canvas/inspector composition at wide widths, but reflow secondary regions before shrinking type or clipping copy.
- **Structure over decoration:** steel dividers and tonal panels create the workbench. Do not add fantasy ornament, invented metrics, or same-size cards for every group.
- **Local by design:** fonts and core workflows are available offline; sign-in is not a prerequisite for planning.

## Layout model

At wide desktop widths, use a navigation rail, central route canvas, and 320–380px evidence inspector. At narrower widths, expand the selected action, its compact evidence summary, missing inputs, and resolution controls in the route list, then move the full evidence inspector below it. Keep direct access to Builds, League data, Loot filter, and Account & local data.

Use League before Character because stash and Atlas data are league-scoped. Keep PoE 1 visible as the fixed game context. Selected build and role belong to the route context. The minimum Electron width is 900px; essential labels/actions must fit there without horizontal page overflow.

## Surfaces

Use the graphite canvas and raised surfaces defined by `DESIGN.md`. Keep borders thin and purpose-driven. Reserve shadow/elevation for true overlays and dialogs. Inputs need a visible fill and border at rest, not just a focus ring. Keep badges inline and never stretch them into banners.

## Typography

Use bundled IBM Plex Sans Variable for the interface and JetBrains Mono for technical values. Its variable weights give route instructions a distinct, precise voice without adding a display-only font. Preserve the 28–36px title scale, 14px body copy, 13px supporting text, and 12px labels. Keep the small-radius scale at 2, 4, 6, and 8px and use named effect tokens for overlays and shadows.
