# SSF Companion TypeUI design system

This project-local package is the canonical TypeUI-informed system for SSF Companion. TypeUI Creative access is unavailable, so this package uses the installed free TypeUI fundamentals and the direction selected from Google Stitch. It is not a published TypeUI workspace system.

## Canonical sources

- `../../DESIGN.md` is the normative token and component source.
- `../../src/styles/app.css` applies those tokens to the Electron interface.
- This directory is the human-readable TypeUI import bundle; keep its four system files aligned with `DESIGN.md`.

## Import order

1. `visual-language.md`
2. `tokens-and-type.md`
3. `components-and-patterns.md`
4. `voice-and-trust.md`

The selected Stitch screen is a visual reference, not an automatic implementation or hosted TypeUI import. Its dense composition has been adapted to keep body text and labels readable at desktop scale.

## Product boundary

SSF Companion is a downloadable, local-first Electron app for Path of Exile 1. Route planning is primary. Core import and planning do not require an account; GGG sync remains unavailable until an approved OAuth client is configured.
