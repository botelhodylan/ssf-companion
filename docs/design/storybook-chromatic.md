# Storybook and Chromatic

Storybook holds isolated component states for the downloadable desktop app. The first story documents the route preview shown before a player imports a build.

## Local review

- `pnpm storybook` starts the component workspace at `http://127.0.0.1:6006`.
- `pnpm build-storybook` verifies and creates the static review build in `storybook-static/`.
- `pnpm exec chromatic --storybook-build-dir=storybook-static` publishes a built Storybook when `CHROMATIC_PROJECT_TOKEN` is available.

The `Progression route/First-run preview` story uses the same deterministic sample route as the app. Its `Example data` label and supporting copy make clear that it contains no account, character, or stash data.

## Chromatic setup

Create or select the project in Chromatic, then add its project token to the GitHub repository as the `CHROMATIC_PROJECT_TOKEN` Actions secret. The `Storybook visual review` workflow always builds Storybook on pushes to `main` and pull requests. It publishes visual reviews only when that secret exists; without it, the workflow reports a notice and the local Storybook build still runs.

Do not commit the project token. The workflow uses the already-built static Storybook and does not publish the downloadable app.
