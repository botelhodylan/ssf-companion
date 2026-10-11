# Repository Agent Instructions

## Product truth

- Read [`PRODUCT.md`](PRODUCT.md) before user-facing product or UX work. It defines the confirmed product, delivery, scope, privacy boundaries, and product principles.
- SSF Companion is a downloadable, local-first PoE 1 Electron app. Route planning is primary; account sync is optional and currently unavailable pending an approved GGG OAuth client.
- Keep game facts, provenance, patch scope, and uncertainty explicit. Never imply that sample/player-provided data is account data, or that the app reads or edits the game installation.
- The existing visual design and interaction behavior are not frozen. The user explicitly authorized Impeccable-led visual and behavior changes. Treat the current implementation as evidence; change it when the task and approved direction call for change, while keeping confirmed product truth and data-safety promises intact.

## UX and visual tool responsibilities

- **Design With Intent** owns UX discovery, user needs, workflow analysis, and usability recommendations. Use its entry-point router and only the specialized skills available in the current environment. For larger projects, follow its staged chain in order: Ember (`strategize` + `investigate`) → Wren (`journey`, `organize`, `wireframe`, `articulate`) → Vigil (`evaluate`, `fortify`, `include`) → Rune (`specify`). Carry each stage's findings into the next and finish the stage before advancing. Sage (`philosopher`) may be used when assumptions need further challenge. For localized tasks, route only to the relevant skill instead of running the entire chain. Persist confirmed decisions and evidence in project docs rather than replacing the process with a generic UI audit.
- **Google Stitch** provides visual concepts and layout alternatives when an authenticated CLI and private project binding are available. The binding is developer-local and need not be committed. Treat generated screens as proposals. Do not sync or implement a proposal until the user selects a direction.
- **TypeUI** supplies the project’s design fundamentals and accessibility guardrails. Use the reviewed, project-local system in `DESIGN.md` and `design-system/typeui/` as the canonical visual source after a direction is selected, and keep app CSS aligned with it. Hosted TypeUI workspace publication is optional; when unavailable, do not claim the local system is published or installed in TypeUI.
- **Impeccable** owns implementation critique, audits, and refinement against confirmed product requirements and the active TypeUI system. Use its local skill/CLI when installed; do not assume a developer-local hook is active. It may recommend changes to the current look and behavior; it does not establish a competing visual identity. Update the TypeUI source when an approved design direction changes the canonical rules.
- TypeUI is the canonical visual authority; Stitch is exploratory; Intent is the UX reasoning and workflow authority; Impeccable is the implementation quality and refinement authority. Do not let tool overlap create multiple active visual systems.

## Execution order for UX/UI work

1. Load `PRODUCT.md` and inspect the relevant current workflows, source, and data contracts.
2. For substantial or ambiguous user-facing work, use Design With Intent to clarify the problem and map the relevant journey, content, and structure. Save the confirmed brief or findings before implementation.
3. Check the active TypeUI workspace design system. Use TypeUI fundamentals when available regardless of workspace access. When visual exploration is useful, use Stitch for options and keep them as proposals until the user picks a direction.
4. Reconcile the selected direction into the project-local canonical TypeUI-informed source before treating it as active. Keep `DESIGN.md`, `design-system/typeui/`, and `src/styles/app.css` aligned. A new visual direction may replace the incumbent; do not preserve the old look just because it exists. Publish to TypeUI only when the account and MCP expose that capability.
5. Implement against the confirmed UX brief and active TypeUI system. Use Impeccable critique/audit/refinement for the requested scope and TypeUI fundamentals for principle and accessibility checks.
6. Verify the changed journey and affected viewport(s), then run relevant project checks when the task calls for them. Do not claim browser or hook validation without observing it.

## Local tool trust

- Optional Codex hooks and design-tool configuration are developer-local and not required to build, test, or package the app.
- If a local Impeccable hook is present, do not bypass Codex's explicit trust gate or claim it ran until verified. The manual detector is available when the tool is installed.
