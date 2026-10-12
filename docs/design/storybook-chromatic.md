# Storybook and Chromatic

Storybook holds isolated component states for the downloadable desktop app. Stories use the app's local TypeUI-informed CSS and explicitly labeled fixtures; they document existing reusable components without inventing a separate component theme.

## Local review

- `pnpm storybook` starts the component workspace at `http://127.0.0.1:6006`.
- `pnpm build-storybook` verifies and creates the static review build in `storybook-static/`.
- `pnpm exec chromatic --storybook-build-dir=storybook-static` publishes a built Storybook when `CHROMATIC_PROJECT_TOKEN` is available.

Current stories cover:

- `Progression route/First-run preview`: the same deterministic demo route used by the app.
- `Components/Modal/Review dialog`: the shared dialog's scrollable body, persistent actions, dismissal, and focus restoration.
- `Account/Optional sync/OAuth not configured`: optional sync and its unavailable actions while no approved GGG OAuth client exists.
- `Loot priorities/Priority table`: the empty state and a selectable, pinnable fictional example row.
- `Loot priorities/Explanation panel`: no selection and an example explanation with fictional rule inputs.

Storybook fixtures are not player or account data, and example scores are not drop probabilities or a simulated item evaluation.

## Phase 2 checkpoint · 2026-10-12

The component stories use the app's shared styles and a clearly fictional priority fixture. The table story supports row selection and pinning; the dialog story exercises close, reopen, and focus restoration.

Playwright now includes an end-to-end FilterBlade handoff: it imports a local build and filter, checks the read-only rule audit, previews the styled priority copy, downloads it, and verifies that the original source text remains intact at the end of that copy. The complete suite has 21 workflow checks, including the existing route/build/Atlas imports, Electron shell, keyboard paths, and responsive navigation.

Verification on this checkpoint: `pnpm test` (112 unit and security/release checks), `pnpm build`, `pnpm build-storybook`, and `pnpm test:e2e` (21 passed). A Storybook Chromium smoke pass at 1440 × 960 verified the dialog focus behavior, unavailable sync actions, and priority-table selection/pinning without browser console errors. The Storybook production build emits a non-blocking Vite chunk-size warning. No Chromatic visual review was run; publication remains dependent on the repository token.

## Chromatic setup

Create or select the project in Chromatic, then add its project token to the GitHub repository as the `CHROMATIC_PROJECT_TOKEN` Actions secret. The `Storybook visual review` workflow always builds Storybook on pushes to `main` and pull requests. It publishes visual reviews only when that secret exists; without it, the workflow reports a notice and the local Storybook build still runs.

Do not commit the project token. The workflow uses the already-built static Storybook and does not publish the downloadable app.
