# Accessibility review

**Stage:** Design With Intent → `/include`<br>
**Reviewed:** 2026-10-11 against the route-first desktop renderer and its latest shell changes.<br>
**Status:** Design review, not a WCAG conformance claim. The W3C recommends using WCAG 2.2 for current accessibility work; this review focuses on applicable keyboard, focus, semantics, text clarity, and target-size expectations.

Reference: [W3C Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), including keyboard operation (2.1.1), focus visible (2.4.7), focus not obscured (2.4.11), and target size minimum (2.5.8).

## Findings and design decisions

| Priority | Finding | Evidence and user impact | Design response / remaining work |
| --- | --- | --- | --- |
| Resolved | Main content needs a landmark and a skip path. | `src/App.tsx` now uses `<main id="main-content">` and exposes a first-focusable skip link. | Route-first Playwright verifies the skip target receives focus. Check the packaged Electron window before release. |
| Resolved | Dialog focus behavior is incomplete. | `src/components/Modal.tsx` now moves focus into the dialog, contains Tab, closes on Escape, and restores focus to its opener. | Route-first Playwright verifies initial focus, Tab containment, Escape, and focus restoration. Check the packaged Electron window before release. |
| Resolved | Build-role filters advertise a tab widget without full tab behavior. | The role filter is now a labeled group of toggle buttons with `aria-pressed`; import role selection uses native radios. | Keep filter controls and role review semantics aligned as the build workspace evolves. |
| P1 | Import must expose mutually exclusive role choice. | A build manifest has exactly one role; independent chips/checkboxes imply multiple choices. | The review step uses native radio buttons, no default choice, and a disabled save action until the player selects a role. |
| P2 | Compact metadata is difficult to read. | Route/status and table metadata use 7–10px text in `src/styles/app.css`. Contrast and readability are not established at 200% zoom. | Keep metadata secondary, but raise essential status/evidence copy to a readable size and ensure zoom/reflow remains usable. |
| Implemented; visual verification pending | Small window behavior was constrained. | The earlier review found `body { min-width: 900px }`; the current source removes that minimum, sets the Electron window minimum to 900px, and switches to a horizontal navigation rail and stacked filter workspace at narrow CSS widths. | Inspect the packaged Electron app at 900px and 200% zoom. Keep the route, supporting pages, and filter handoff free of clipped controls. |
| P2 | Status colors need non-color labels. | Route status uses color variants; text labels are present, but disabled and muted labels may lose contrast. | Keep text/status icon or word in every state and check computed contrast for normal, hover, disabled, and selected states. |
| Resolved in source; visual verification pending | Generic notifications disappeared after 3.3 seconds and displayed a success icon for every message. | A brief timeout could hide an error before it was read, and the check icon overstated success. | Notifications now use neutral text, remain until dismissed, and provide a labeled dismiss button. Confirm screen-reader announcement behavior in a packaged build. |

## Interaction requirements

- Keep every action reachable by Tab/Shift+Tab, operable with Enter or Space, and visibly focused. Native selects and radios are preferred.
- The route step inspector follows the selected step in reading order; selection changes are announced without moving focus unexpectedly.
- Import success, warnings, failures, and sync-unavailable states use `role="status"` or `role="alert"` with appropriate urgency.
- Form fields have persistent visible labels and field-specific error text; placeholder text is supplemental.
- Never use color alone for role, route confidence, data completeness, or filter status.
- Check targets at WCAG 2.2 AA's 24×24 CSS-pixel minimum or satisfy its spacing exception; make primary desktop actions comfortable to hit.
- Ctrl+Shift+1–5 accepts top-row and numeric-keypad digits. It does not intercept while focus is in a form field or dialog.
- Verify keyboard-only navigation, NVDA or Narrator announcements, 200% zoom, and the smallest supported Electron window. Automated checks do not substitute for these manual checks.

## Verification record

Before the current refinement, the route-first implementation passed 110 unit/security/release checks, the TypeScript/Vite production build, and all 7 Playwright E2E tests. Visual review then covered the local production preview at 1440×900 and the 900px minimum supported width. These are historical checks and do not verify the current source after the refinements below. A full screen-reader session and numeric contrast calculation are not recorded; this is a design review, not a WCAG conformance claim.

## 2026-10-11 refinement status

The app now has a 900px Electron minimum, no CSS body minimum, and responsive shell/filter layouts for CSS widths below 720px. The most recent local production build passes after this refinement. Fresh browser screenshots at 1440 × 900 and a 900 × 800 viewport show the first-run workflow and no visible horizontal overflow at 900px; the local browser accessibility tree shows the import path first, an optional local profile path, and a collapsed optional account-sync disclosure. The packaged Electron window, 200% zoom, screen-reader behavior, keyboard-only completion, and current E2E workflow remain unverified. Do not treat the CSS response or build success as proof of those manual checks.

## 2026-10-12 verification update

The current repository passes `pnpm test` (112 unit/security/release checks), `pnpm build`, `pnpm build-storybook`, and `pnpm test:e2e` (21 workflows). Playwright covers the first-run route and responsive layouts, keyboard navigation, modal focus behavior, and the FilterBlade handoff; the Storybook smoke pass covers focus restoration and key component interactions. These checks do not replace a screen-reader session, keyboard-only completion of every workflow, actual OS-level 200% zoom, or packaged-wrapper interaction. Those manual checks remain open, and this document makes no WCAG conformance claim.
