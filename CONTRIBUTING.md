# Contributing

SSF Companion is a local-first PoE 1 project. Open an issue for a bug or feature before starting a large change. Keep reproduction data synthetic: do not post PoB codes, account details, character names, or private stash exports.

## Development

Requires Node.js 24 and pnpm 11.25.0.

```powershell
pnpm install --frozen-lockfile
pnpm dev
pnpm test
pnpm build
```

Keep scoring deterministic and explainable. Game-specific recommendations need a patch/versioned source and must remain visibly uncertain when evidence is incomplete. Use a provider boundary for game-specific behavior. Do not read or modify game files, request session cookies, or add private player data to fixtures.

## Pull requests

Branch from an up-to-date `main`, push a task branch, and open a pull request; the protected `main` branch accepts changes through reviewed pull requests with passing CI, desktop Playwright, and Storybook checks. Keep changes focused, include tests for new rules, and explain the player-visible effect. Add a `CHANGELOG.md` entry under Unreleased for user-visible code or game-data changes. Update `README.md` when capabilities, the product description, privacy behavior, or downloads change; update the relevant design or technical docs when they no longer describe the implementation. Keep documentation and release metadata in the same pull request as the related code. For a preview release, update the package version, README download/checksum links, changelog section, and release workflow notes together before tagging the merged commit. CI checks the changelog requirement on application changes and checks the current version-to-download links on every run.

Loot-filter work must preserve existing FilterBlade/NeverSink colors, sounds, styles, and strictness. Never overwrite an input filter or describe a manual handoff as an importable FilterBlade module.
