# Voice and content model

**Stage:** Design With Intent → `/articulate`<br>
**Surface:** PoE 1 SSF Companion desktop app<br>
**Audience evidence:** Product direction and current code/spec; player language has not yet been validated in interviews.

## Voice principles

| Principle | Use | Avoid |
| --- | --- | --- |
| Practical | Name the next action and what it changes. “Choose a league, then select a character.” | Fantasy flavor, slogans, or vague encouragement. |
| Evidence-led | Name the input, source, patch/version, and uncertainty behind a recommendation. | Treating imported or inferred facts as live game state. |
| Calm | Describe errors without blame; give one recovery step. | Alarm language, jokes in errors, or unexplained technical codes. |
| Player-controlled | State what stays local and when data leaves the device. Preserve reversible actions. | Implied consent, hidden uploads, or automatic role promotion. |

The voice stays consistent. Tone changes by moment: welcoming at first launch, exact during import, cautious around uncertain game data, brief on successful saves, and direct when a source is unavailable.

## Content model

### Build manifest

- **Identity:** PoE 1, build name, class/ascendancy when parsed.
- **Source:** source kind, supplied URL or file label, import time, parser version, and source game/patch only when explicitly available.
- **Role:** one of `ACTIVE`, `NEXT`, or `INTERESTED`; no role is assigned until the player chooses it.
- **Known facts:** parsed skill groups, items, passive specs and node IDs, plus confidence and field-level warnings.
- **Unknown facts:** facts that the source did not supply. Unknown is never represented as zero or as a negative claim.
- **Relationships:** optional selected league and character. League-scoped stash/Atlas data remains separate from character-scoped gear/passives.

### Route step

- **Action:** one concise title and ordered instructions.
- **Reason:** exact build goal, current state, or reviewed progression rule that triggered the step.
- **Evidence:** source label/link, patch or data-pack version, and quoted/normalized fact used.
- **Confidence:** verified, partial, or unknown, with missing data stated in plain language.
- **Prerequisites and completion:** explicit requirements, player-controlled completion state, and a way to correct it.
- **Acquisition/craft details:** exact target and ordered steps only when a reviewed source pack supports them.

## Copy patterns

| Moment | Pattern | Approved example |
| --- | --- | --- |
| First run | State the value, then offer separate start paths. | “Plan your next SSF step. Import a PoB, use a local character, or connect an account later.” |
| Import label | Name accepted source types and action. | “Import a PoB code, pobb.in link, Maxroll share, or local PoB file.” |
| Role choice | Require an explicit choice and explain effect. | “Choose how this build fits your plan: ACTIVE, NEXT, or INTERESTED.” |
| Unknown | Name what is missing and how to supply it. | “Current character gear is unknown. Import a character snapshot or continue with this gap.” |
| Partial import | Preserve facts and warn about limits. | “Imported with 2 warnings. Review the missing skill groups before using this build in a route.” |
| Import failure | State what failed and a retry path. | “This link did not return a readable PoB. Check the URL or paste a PoB code.” |
| OAuth unavailable | State current state and local alternative. | “Account sync is not configured because this app does not have an approved public OAuth client. Continue with local imports.” |
| Successful save | Confirm destination, not inferred game effect. | “Saved to Settlers SSF → RF Chief. This is a local profile record, not a live GGG sync.” |
| Recommendation | Explain trigger and uncertainty. | “This base matches the reviewed craft goal for your ACTIVE build. Your stash snapshot is partial, so other copies may be unlisted.” |
| Filter handoff | Preserve ownership of appearance and export. | “Review semantic priorities, then apply them in FilterBlade. Your colors, sounds, strictness, and final export stay under your control.” |

## Error writing checklist

Every recoverable error says what happened, the user impact if it matters, and the next action. Keep user input when retrying. Distinguish malformed input from an unavailable provider, a network failure, missing personal data, and missing curated PoE data. Do not call unknown item counts “0,” or promise farming, crafting, passive, Atlas, or Uber steps when no reviewed source supports them.

## Localization and length

Keep action labels short but descriptive. Do not join strings from multiple fields to make a sentence. Allow roughly 30% text expansion in buttons, status labels, and narrow side panels. Keep version IDs and copied PoB strings in wrapping code blocks with a copy action; never truncate the only source reference.
