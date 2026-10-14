---
name: SSF Companion — Cartographer
description: A source-led PoE 1 solo-self-found progression workbench for desktop.
colors:
  primary: "#D4A373"
  primary-bright: "#F59E0B"
  primary-wash: "#33291F"
  primary-action: "#D4A373"
  primary-action-hover: "#E0A96D"
  primary-ink: "#0C0E12"
  neutral-bg: "#0C0E12"
  neutral-rail: "#14171F"
  neutral-surface: "#14171F"
  neutral-raised: "#1C202B"
  neutral-soft: "#252B3A"
  neutral-border: "#2E3647"
  neutral-border-strong: "#657288"
  neutral-text: "#E0E2ED"
  neutral-muted: "#B8C1D1"
  neutral-dim: "#9BA6BA"
  secondary-complete: "#10B981"
  secondary-complete-text: "#6EE7B7"
  secondary-complete-wash: "#123A31"
  tertiary-info: "#2DD4BF"
  tertiary-info-wash: "#143B3A"
  tertiary-error: "#F43F5E"
  tertiary-error-text: "#FF8A98"
  tertiary-error-wash: "#3B1721"
typography:
  display:
    fontFamily: '"IBM Plex Sans Variable", "Segoe UI", Arial, sans-serif'
    fontSize: "clamp(28px, 2.2vw, 36px)"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  editorial:
    fontFamily: '"IBM Plex Sans Variable", "Segoe UI", Arial, sans-serif'
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
  navigation:
    fontFamily: '"IBM Plex Sans Variable", "Segoe UI", Arial, sans-serif'
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.4
  body:
    fontFamily: '"IBM Plex Sans Variable", "Segoe UI", Arial, sans-serif'
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.55
  supporting:
    fontFamily: '"IBM Plex Sans Variable", "Segoe UI", Arial, sans-serif'
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: '"IBM Plex Sans Variable", "Segoe UI", Arial, sans-serif'
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.4
  code:
    fontFamily: '"JetBrains Mono", "Cascadia Code", Consolas, monospace'
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  xs: "2px"
  sm: "4px"
  md: "6px"
  lg: "8px"
  circle: "50%"
effects:
  button-highlight: "rgba(255, 255, 255, .12)"
  menu-shadow: "0 12px 28px rgba(0, 0, 0, .35)"
  modal-scrim: "rgba(4, 7, 8, .72)"
  modal-shadow: "0 20px 65px rgba(0, 0, 0, .5)"
  toast-shadow: "0 10px 30px rgba(0, 0, 0, .3)"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  2xl: "32px"
  3xl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.primary-action}"
    textColor: "{colors.primary-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    minHeight: "42px"
  button-outline:
    backgroundColor: "{colors.neutral-raised}"
    textColor: "{colors.neutral-text}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    minHeight: "42px"
  field-default:
    backgroundColor: "{colors.neutral-bg}"
    textColor: "{colors.neutral-text}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "0 12px"
    minHeight: "42px"
  focus-ring:
    color: "{colors.primary-bright}"
    width: "2px"
    offset: "2px"
  route-selected:
    backgroundColor: "{colors.neutral-soft}"
    textColor: "{colors.neutral-text}"
    rounded: "{rounded.sm}"
    padding: "12px"
---

## Overview

**Creative direction: Cartographer.** The selected Stitch screen frames SSF Companion as a precise route-planning workbench: a compact navigation rail, a central progression canvas, and an evidence inspector. Its dark graphite and steel structure, warm bronze actions, amber active state, and teal evidence signals give the app a distinct identity without fantasy ornament or game-themed decoration.

The selected Stitch screen is a private visual proposal, not a complete product specification or a bundled app asset. The local design system keeps its strongest visual cues while correcting small text and contrast risks in the prototype.

## Product promise

Help a Path of Exile 1 solo-self-found player choose a useful next step from their build and the local evidence they provide. Explain why a step appears, what supports it, and what remains unknown. Keep planning useful without an account.

## Color roles

- **Graphite surfaces** provide calm separation between the window, navigation, work canvas, and inspector.
- **Bronze** marks the primary action and route selection. Use it as a signal, not as a large reading surface.
- **Amber** marks current focus and active progression. Pair it with a label, shape, or icon.
- **Teal** marks evidence, source links, and informational waypoints.
- **Emerald** marks completed or aligned states. **Crimson** marks errors or blocking gaps. Both always carry text.
- **Cool near-white and blue-gray** provide essential and supporting copy. Supporting text remains readable; technical metadata does not become the only explanation.

The tokens in the frontmatter are normative. Do not add page-specific colors when a semantic token fits.

## Typography

Self-host IBM Plex Sans Variable for the interface and JetBrains Mono for code-like evidence, version strings, and coordinates. Plex Sans gives the technical workbench a more distinct voice while staying readable in dense route content. Use the sans family for route instructions and navigation; reserve monospace for data that benefits from aligned digits or visibly technical treatment. Keep body copy at 14px, secondary copy at 13px or larger, and labels at 12px or larger. Do not shrink copy to preserve a column count.

## Layout

Use the accepted three-region workbench at wide desktop widths: navigation rail, flexible task canvas, and a contextual evidence inspector. The route and its next action own the central canvas; the inspector explains the selected step. Show complete action text in every route row; keep longer evidence and prerequisite detail in the inspector. At narrower widths, reveal the selected step's most relevant source, unresolved requirements, and direct resolution actions inline; keep the full inspector below the route before reducing readable text or control size. Label the diagnosis field Evidence completeness with the terms well supported, partial, and limited; it summarizes source and supplied data, never a chance of success. Keep direct access to supporting destinations.

Use the route as the app's home instead of a separate overview dashboard. Group direct navigation by purpose: Plan (Progression route, Builds, Atlas trees), Tools (Loot filter), and Profile (Account). Keep the group names visible and expose them as accessible navigation groups. Put explanations of route statuses, build-only limits, patch scope, evidence review, and route coverage in a closed, contextual disclosure near the route heading; reveal a concise status explanation beside the badge on keyboard focus. Once selected, let the detailed requirements and resolution actions replace that summary. Show the route-rule version beside the imported guide pack's declared PoE patch version, or state that patch scope was not supplied. Never imply a live game-version check.

The minimum supported Electron window is 900px wide. Build at that width without horizontal page overflow; the route remains primary and supporting panes yield space first. Keep the hierarchy explicit: Path of Exile 1, League, Character, Build, then goals. League comes before Character because stash and Atlas data are league-scoped.

## Surface and component rules

- Prefer clear regions and thin steel dividers over a stack of same-shaped cards. Use elevation only when a surface genuinely floats above the working canvas.
- Keep action groups and related evidence close together. Give section starts more space than the items within a section.
- Connect numbered progression waypoints with a fine steel route spine; highlight the selected waypoint in amber so the route reads as a connected path, not a stack of unrelated rows.
- Primary buttons use bronze fill and dark text; secondary controls use raised graphite with a visible outline. Fields must remain distinct from their parent surface at rest.
- Resting control outlines use `neutral-border-strong` and maintain at least 3:1 contrast against their adjacent dark fill; structural dividers may use `neutral-border`.
- Use square-edged or lightly rounded controls. Reserve pill shapes for compact inline badges, never full-width status bars.
- Make focus at least 2px, offset by 2px, and visible against both the control and surrounding surface.

## Activity-profile results

Keep every profile scoped to a named build path, activity, and declared PoE patch. Label guide-reported checkpoints separately from guide-stated requirements and guide references. Show the ACTIVE result as the current-build comparison; when a separate NEXT or INTERESTED target is selected, show its saved-PoB check beside it with the target role named. Missing data stays **Not assessed**, and conditions outside the import stay **Check in game**. Keep the target comparison separate from the ACTIVE-based diagnosis and route recommendation. Use text status labels alongside semantic colors. Do not combine checks into a universal readiness score or let a guide's checkpoint read as a guarantee of comfort or a boss outcome.
- In dialogs with constrained height, keep the title and action footer visible while only the dialog content area scrolls.
- Keep current, complete, waiting, informational, and error states distinguishable without color alone.
- Preserve the system font bundle locally so the downloadable app does not depend on a network font request.
- Use only the documented 2, 4, 6, and 8px corner radii. Keep modal, dropdown, toast, and button translucency in named effects tokens.

## Trust and content

- Distinguish imported Path of Building facts, player-provided character facts, league snapshots, examples, and reviewed PoE 1 rules.
- Keep player-marked step completion separate from the evidence-based route status. Local history preserves the status and data versions at each check-in without implying in-game verification.
- Say “unknown” when personal evidence is missing; say “not reviewed” or “not matched” when curated game guidance is unavailable.
- Put a recommendation's reason, source/version, relevant prerequisite, confidence, and missing evidence close to the recommendation.
- Keep session-only and local-profile data visibly distinct. Never imply that absence means zero or that a target build is a live character snapshot.
- Build import and route planning work without account access. GGG sync remains unavailable until an approved OAuth client is configured.
- FilterBlade/NeverSink owns filter appearance and final export. Preserve the player's original file and styles.

## Accessibility and responsive behavior

- Meet WCAG contrast of at least 4.5:1 for normal text and 3:1 for large text. Calculate the chosen token pairings, including status and focus states.
- Preserve keyboard access, visible focus, explicit labels, current-page state, and polite announcements for navigation and route updates.
- Support 200% zoom and the 900px minimum Electron width without hiding essential copy, controls, or labels.
- Keep buttons and fields large enough for reliable pointer and keyboard use. Avoid hover-only information and transitions that ignore reduced-motion preferences.

## Do and don't

- Do lead with the next action and show the evidence that supports it.
- Do keep local import and route planning useful without sign-in.
- Do let the player choose persistence, build role, completion, export path, and final filter styling.
- Don't decorate the interface with parchment, fantasy scrollwork, item rarity colors, or invented telemetry.
- Don't present a dense inspector as an excuse for 10px labels or cropped content.
- Don't style every region as a card or let the bronze accent compete with route instructions.
