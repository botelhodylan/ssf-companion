# UX/UI Toolchain

Last verified: 2026-10-12

This file records what is installed and what is still blocked. Repository roles and the required workflow are in [`AGENTS.md`](../AGENTS.md). Product context is in [`PRODUCT.md`](../PRODUCT.md).

## Design With Intent

- Official source: [ghaida/intent](https://github.com/ghaida/intent).
- Installed project-scope Codex skills under `.agents/skills/`; `skills-lock.json` records the upstream source and content hashes. The `intent` router and the specialized skills are available locally.
- Installer used (the shell has `pnpm` but no `npx`): `pnpm dlx skills add ghaida/intent --skill '*' --agent codex --yes --copy --json`.
- For larger projects, follow the upstream chain in order: Ember (`strategize` + `investigate`) → Wren (`journey`, `organize`, `wireframe`, `articulate`) → Vigil (`evaluate`, `fortify`, `include`) → Rune (`specify`). Preserve each stage's decisions as input to the next. Use only the relevant skills for a localized change.
- Verified operation: loaded the installed router and used its role sequence in repository instructions. No user research was performed as part of this installation task.

## Google Stitch

- The Stitch skill and official CLI are developer-local; the private project binding is not part of the repository. The active project is titled “SSF Companion Desktop Prototype.”
- The prior blank prototype project was cleared during recovery; the approved screen is stored in the private project and is not bundled with the app.
- The Design flow reports `READY`; Stitch Loop requires a workspace priority. The `find screens` listing and generated links were inconsistent, while fetching the approved screen directly succeeded. Keep the project binding and screen IDs in local tool configuration rather than repository docs.
- Stitch's listing/link verification is inconsistent: after generation, `find screens --no-cache` returns zero, while `get screen` succeeds. `url screen` and `url project` both return URLs with `verified: false`; the generation response provides the direct canvas URL and screenshot. Review via the direct screen ID/canvas URL and recheck the listing later.
- Screen generation added one design-system proposal, “Cartographer DevTools”, to the fresh project. The user selected the generated workspace screen on 2026-10-11. Its three-region route canvas is now the visual reference for the local implementation; the generated proposal itself was not edited, published, or synced.
- The detected local capture URL is `http://localhost:6006` (Storybook). A Vite app preview used for review ran at `http://127.0.0.1:5173`; verify the intended capture surface before a future Stitch capture.

## TypeUI

- Official MCP endpoint: `https://mcp.typeui.sh/mcp`.
- Installed the project-local `typeui-fundamentals` skill and its six guardrail files in the active checkout; `skills-lock.json` records upstream content hashes. Skill files are developer tooling and are excluded from the app repository.
- Installer used: `pnpm dlx skills add https://github.com/bergside/typeui --skill typeui-fundamentals --agent codex --yes --copy --json`. TypeUI MCP's setup operation supplies the equivalent `npx skills add https://github.com/bergside/typeui --skill typeui-fundamentals` instruction.
- Live check on 2026-10-11: the available MCP surface exposes fundamentals setup but no custom-system create/import/review/publish operation.
- Decision: use the available fundamentals and create the repository-canonical TypeUI-informed system locally after the visual direction is selected. The local source and package are not represented as hosted or published in TypeUI.
- On 2026-10-11 the selected Stitch direction was reconciled into `DESIGN.md` and `design-system/typeui/`, with the free fundamentals as guardrails. These are the repository-canonical local system and import bundle; they are not a hosted or published TypeUI workspace system. The ZIP must be regenerated after edits to its Markdown sources.

## Impeccable

- Updated with the official project updater to v4.5.2. The project skill and Windows CLI are under `.agents/skills/impeccable/`.
- Updater used: `pnpm dlx impeccable update --project --yes --force`. Hook and verification commands: `.agents/skills/impeccable/scripts/impeccable.cmd hooks on`, `... hooks status`, `... doctor --json`, and `... detect --json src/App.tsx`.
- Project context is recorded in `PRODUCT.md`; `DESIGN.md` now documents the selected Cartographer direction and its local tokens. `.impeccable/config.json` records `buildPath: code`; app screens remain code-first.
- The project hook configuration and Impeccable consent are developer-local and excluded from the repository. Manual detector runs on `src/App.tsx` and `src/styles/app.css` both returned exit code 0 and `[]` after the latest refinement.
- Initial 2026-10-11 critique baseline: **28/40**. A later source-and-capture review scored **29/40**, and the final route-flow Nielsen review scored **31/40** after the 2026-10-12 fixes. A separate, source-based two-reviewer assessment scored **34/40 (Good)**; the methods differ, so the scores are not averaged. These are human design reviews, not Impeccable CLI scores. The completed route-flow review found no remaining P0–P3 issues in that scope, but several heuristics stayed at 3/4 because player comprehension, packaged-app behavior, broader assistive-technology coverage, and other destinations were not all evidenced. A second review was incomplete and its **28/40** is provisional. The requested 40/40 was not achieved. The user explicitly directed the project to proceed to Phase 2 despite that remaining gap.
- The independent detector review ran `detect --json` on `src/App.tsx` and `src/styles/app.css`; both returned `[]`. This is a deterministic source finding check, not a substitute for live accessibility review.
- The final browser review used fresh Vite/Playwright contexts rather than an overlay. Playwright now covers the 1440×900, 900×800, and 450×400 layouts, import review, malformed-input recovery, route keyboard controls, all five destinations, and page shortcuts. The packaged Windows app directory also passed an isolated import/recovery/role/route smoke test using `pnpm test:packaged` after `pnpm package:win`. The portable executable was built, but Playwright could not attach to the self-extracting portable wrapper; do not claim that wrapper received an interactive UI check. The 450×400 viewport is a zoom-equivalent layout check, not a true OS-level 200% zoom test. No live screen-reader session findings are claimed.
- Local Codex hook trust was not verified. Do not claim lifecycle hooks executed unless this is verified on the developer's machine.

## Future work order

1. Read `PRODUCT.md` and inspect the relevant workflow and data contracts.
2. Use Intent's staged workflow when the task needs broad UX discovery; record evidence and decisions before visual exploration.
3. Use TypeUI fundamentals and local guardrails. Stitch's selected screen is the approved visual reference; the first-run route and populated route are now implemented against it. No further Stitch work blocks design-system or code refinement.
4. The selected direction is reconciled into the project-canonical local TypeUI-informed source and ZIP import bundle. Hosted TypeUI publication is unavailable and is not claimed.
5. Use Impeccable to critique, audit, and refine against product requirements and the active TypeUI system. The reviewed route-flow fixes include accurate session-only save wording, full route actions, keyboard step navigation, malformed-import recovery, and a persistent dialog action footer. The current 31/40 route-flow Nielsen review and separate 34/40 source-based review are recorded above; do not claim 40/40. The user directed Phase 2 to proceed. The latest repository checkpoint passes unit/security/release checks, production build, Storybook build, and 21 Playwright workflows. Next evidence needed: actual 200% zoom and assistive-technology checks, plus PoE 1 SSF player sessions for terminology/help comprehension. The self-extracting portable wrapper built but was not interactively verified.
