# System blueprint: local-first PoE 1 progression route

**Stage:** Design With Intent → `/blueprint`<br>
**Scope:** The V1 desktop service from first launch through build import, league/character context, an explainable SSF route, and loot-filter handoff. PoE 2 remains a future provider.<br>
**Evidence boundary:** Current app code and product specification, plus the official GGG developer documentation reviewed 2026-10-10. Proposed OAuth and curated guide-pack work is labeled as future work.

## System overview

SSF Companion is a downloadable Electron app that helps an SSF player decide what to do next for a build. Its useful core works locally: import a build, choose a league before a character, review deterministic recommendations, and preserve the player's existing FilterBlade presentation. Personal build and stash data do not leave the device except when the player explicitly requests a supported public build URL. Official GGG account sync is not configured in this app.

The service combines distinct evidence sources instead of treating them as interchangeable:

- **Build source:** PoB code/XML/file or supported public `pobb.in` / Maxroll PoB share URL.
- **Guide source:** an optional URL used for provenance; the app does not scrape arbitrary guide pages.
- **Character source:** a player-selected local snapshot or, in a future approved integration, GGG's character API.
- **League source:** a local league context plus optional stash and Atlas snapshots; future GGG data is also league-scoped.
- **Route source:** deterministic rules and a patch-pinned, reviewed PoE 1 knowledge pack. Missing or stale guide data stays a visible gap.
- **Filter source:** a local player-selected `.filter` file or exported FilterBlade output. The player remains the style owner and final reviewer.

## Actors and ownership

| Actor/system | Owns | Does not own |
| --- | --- | --- |
| Player | Build role, league/character selection, declared goals, route stage, local import/export choices, filter style and final application | GGG API behavior or guide accuracy |
| Electron renderer (React) | Screen state, manifest review, deterministic route/relevance display, explanation and warnings | Raw filesystem, OAuth secrets, external-page rendering |
| Electron main + narrow preload | Explicit file dialogs, bounded supported-host fetches, explicit save dialog, allow-listed external links, trusted-renderer IPC | Generic renderer filesystem access or game interaction |
| PoE 1 provider and parsers | PoE 1 normalization, source validation, deterministic comparisons | PoE 2 assumptions or guessed game facts |
| Reviewed local route pack | Versioned sources, variant-specific progression/craft/acquisition facts and route rules | Player-specific completion, ownership, or readiness |
| GGG official API (future, optional) | Authorized account leagues, characters, character snapshot, league stash and league-account data | FilterBlade saved-customizer state |
| FilterBlade / NeverSink | Presentation choices and final filter generation | SSF Companion route semantics or character/stash truth |

## Service blueprint

See the self-contained [service-blueprint.html](service-blueprint.html) for the choreography across user, desktop app, and external/local dependencies.

| Stage | Player touchpoint | App action and visible feedback | Backstage data work | Dependency / handoff |
| --- | --- | --- | --- | --- |
| 1. Start | Opens the desktop app; chooses **Import a build** or **Use a current character** | Local-first route home explains no sign-in is required; optional account sync is separate | Create/read a local profile; restore locally saved app state | Windows desktop package; no cloud service |
| 2. Import | Pastes PoB code/link or chooses a `.pob`/XML file; may add a guide URL | Shows source, parse result, warnings, and a manifest preview | For public links, Electron validates host/path, uses a bounded request and response, then passes text to the PoB parser; renderer normalizes known facts | User-selected file or explicit request to supported public `pobb.in` / Maxroll endpoint |
| 3. Review build | Inspects named specs/sets and chooses ACTIVE / NEXT / INTERESTED | Keeps source facts, inferred facts, and unknown fields separate; no role is silently assigned | Build manifest stores normalized PoE 1 identities and provenance in local app state | PoB formats and parser version; guide URL is provenance only |
| 4. Set league | Selects or creates the league before selecting a character | States that stash, Atlas, and league history use this context | Bind league-scoped snapshots and filter available characters to the chosen league | Optional GGG account league data is unavailable until this app has an approved public OAuth client; local contexts remain usable |
| 5. Bind character | Selects/creates a local character, optionally from an explicitly ACTIVE PoB snapshot | Labels snapshot source/time and says it is not a live sync | Keep character equipment/passives separate from shared league stash/Atlas facts | Future GGG character endpoint is opt-in; current local/manual/PoB paths remain available |
| 6. Inspect route | Chooses target build, goal, and current stage; opens “Why am I seeing this?” | Shows the best-supported next action, source/version, prerequisites, confidence, and missing inputs | Deterministic PoE 1 rules compare manifest, character, league snapshots, and reviewed route pack | Route pack must match patch and named build variant; no source-backed pack means a gap, not guessed advice |
| 7. Apply filter handoff | Reviews priorities and opens FilterBlade or exports a new local candidate | Preserves colors, sounds, size, strictness, and original file; explains included/skipped candidates | Local audit maps semantic goals to exact filter rule evidence where possible | FilterBlade customizer controls final appearance/export; no assumed personal settings API |
| 8. Optional account sync | If configured later, chooses Character, Stash, or All after league context | Requests narrow consent and reports per-scope status/failure; local workflows still work | Future OAuth adapter requests only selected scopes and normalizes returned snapshots | GGG OAuth 2.1, public client approval, rate limits, third-party notice, token handling |

## Data boundaries and invariants

1. **Account → Game → League → Character → Build → Goals.** League selection is required before character selection; stash and Atlas data belong to the league; equipment and character passives belong to the character.
2. **Unknown is not zero.** No stash snapshot or partial coverage cannot establish that a target/material is missing.
3. **Guide facts are not personal facts.** A guide's level checkpoint, tree, or gear list does not prove a player's current state.
4. **Roles are player choices.** An imported PoB never silently becomes ACTIVE or a live character.
5. **Recommendations are inspectable.** Each one identifies its inputs, route-pack/data version, evidence and missing prerequisites.
6. **The app does not touch game files/processes.** File interactions are explicit pickers; public-link requests are explicit; no log/cookie scraping or game automation.
7. **Filter presentation is player-owned.** No source filter is overwritten, and a candidate requires player review before use.

## State and failure analysis

| System state / trigger | What the player sees | Recovery / value retained |
| --- | --- | --- |
| No profile or build | Route home with import/current-character choices | Build import and guide reference remain available without sign-in |
| Invalid/unsupported PoB or URL | Source-specific parse/request error and retained input | Correct the format, choose a local export, or paste the PoB code; never claim partial fields as certain |
| Public build host blocked, slow, or changed | Host/request failure with a paste-code fallback | Retry explicitly or use local `.pob`/XML; no arbitrary redirect following |
| No/partial stash snapshot | Item ownership and crafting material state marked unknown/partial | Import a matching league snapshot or continue with uncertainty visible |
| No current character | Route is build/guide-based, not personalized | Create a local snapshot or attach character facts later |
| No reviewed or patch-matched route pack | Route explains that acquisition, craft, tree, or Atlas detail is unavailable | Import or wait for a reviewed matching pack; generic assumptions do not fill the gap |
| Stale route-pack source | Version/date mismatch blocks affected recommendation | Re-review and publish a new data version; retain old route snapshot for comparison |
| OAuth unconfigured / user declines | Sync scopes unavailable; no credential prompt | Continue with local imports; if pursued, human-authored GGG registration request and approval precede implementation |
| Filter parsing is incomplete/ambiguous | Candidate priority withheld with an explicit reason | Keep source untouched; open FilterBlade for manual review or use a narrower exact rule |
| External provider/API outage or rate limit | State which source failed and when; do not mark data as synced | Back off per GGG headers, keep last snapshot labeled with its timestamp, or continue locally |

## Official API and policy boundary

GGG's developer documentation describes OAuth 2.1 and read-only account snapshots. The PoE 1 resources relevant to the product include account leagues, account characters (including equipment, inventory, and passives), league-scoped account stashes, and league-account Atlas passive data. Independently running executable apps are permitted when they use a **public OAuth client**; apps that interact with the game or game files are prohibited. GGG directs app-registration requests to its OAuth address, says requests are low priority, and warns that low-effort or LLM-generated requests will be rejected. This project does not have an approved client and has not sent a registration request; the app must not present sync as connected.

Sources reviewed 2026-10-10: [GGG Developer Docs](https://www.pathofexile.com/developer/docs) and [API Reference](https://www.pathofexile.com/developer/docs/reference). These contracts and policies can change; recheck before implementation. Registration is a human-owned project action, not an automated email step.

## Evolution and pending engineering decisions

- Keep the V1 provider PoE 1 only; define a separate PoE 2 provider if that work is approved later.
- Before OAuth, write a human-authored registration request that names the app, public client, local redirect, and each requested scope; wait for approval before enabling account sync.
- Design local token storage/revocation and consent renewal before any OAuth code ships. Do not store credentials in renderer storage or embed a client secret in the portable binary.
- Replace browser-local persistence with an explicit versioned local profile store before larger history/snapshot data makes migration necessary; preserve an export/recovery path.
- Assign owners and review dates to route packs; content must be revalidated per PoE patch and build variant.
- Recheck FilterBlade options mapping and filter-engine validation before broadening beyond the current conservative audit/copy behavior.
