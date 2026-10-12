# Research plan: PoE 1 SSF route usability

**Status:** Protocol only. No participant sessions have been recruited or run.<br>
**Feeds:** The open questions in `strategic-brief.md` and `route-foundation-brief.md`.

## Research objective

Learn whether PoE 1 SSF players can use a route-first desktop experience to start from their own build context, identify the next action, understand why it is recommended, recover when personal/game data is missing, and carry semantic priorities into FilterBlade without expecting their styles to change.

This is an evaluative study of the prototype, not a measure of market size or feature demand. The five foundational questions still need separate generative interviews and quantitative validation if positioning or prevalence claims are required.

## Method

Moderated, remote think-aloud usability sessions using the downloadable prototype or a clickable prototype that includes representative route states. Use realistic scenarios and avoid telling participants which screen or control to choose. A session lasts about 35 minutes. This method fits the immediate question—can someone complete the task and understand the route?—but does not establish how common the problem is.

## Participants

Recruit five adult PoE 1 SSF players who have played recently and have used a build guide or PoB. Seek variation: at least two who are relatively new to SSF progression and at least two who have reached late mapping or pinnacle bosses. This is a purposive formative sample, not a representative sample. Do not request account credentials, private stash data, or unpublished PoB codes.

## Screener

1. Have you played Path of Exile 1 Solo Self-Found in the last year?
2. In your most recent SSF character, how far did you progress?
3. Have you used Path of Building, a written/video build guide, or a loot filter to plan progression? Which ones did you use recently?

## Protocol

### Welcome and consent (3 minutes)

Explain that the prototype is being tested, not the participant. Ask permission before any screen recording; participation can continue without recording. Explain that notes will use participant codes, that they can stop or skip any task, and that no game account or private build data is needed. Use a synthetic sample profile unless the participant chooses to use already-public data.

Prompt: “As you work, please say what you notice, what you expect, and what you are unsure about. I won't help you find controls unless you ask to stop.”

### Tasks (about 25 minutes)

#### Task 1 — Find a starting point

“You have started a new SSF character and have a build you want to follow. Show me how you would begin planning with this app.”

Observe whether the player distinguishes a PoB target from an existing character, finds league-first setup, and understands which actions can happen without account sync.

**Success:** starts a personal plan or clearly states the next necessary input without assuming sign-in is required.

#### Task 2 — Set up league, character, and build

“Use this sample build for your selected league. Set it up so the app knows which build you are working toward.”

**Success:** chooses or creates a league before character, imports/opens the build, and sets the intended role with a correct understanding of ACTIVE/NEXT/INTERESTED.

#### Task 3 — Decide what to do next

“You are at the current stage shown here. What would you do next, and what information would you check before acting?”

**Success:** finds the next supported action, distinguishes its source/version and confidence, identifies one source-only range and one uncovered route domain, and does not mistake a missing range for a confirmed fact.

#### Task 3b — Judge route coverage

“This route is for a specific build and has several guide references. Tell me what you could safely do in the app, what needs you to open the source, and what this route does not cover yet.”

**Success:** correctly distinguishes in-app steps, source-only references, uncovered levels/domains, build match, and the guide pack's patch scope. The player does not interpret the route as a guarantee of level 100 or boss completion.

#### Task 4 — Recover from missing personal data

“The app does not know what is in your stash or how many Atlas points you have. Continue planning and show me what you would do.”

**Success:** identifies the missing input and an available next step; does not interpret an unknown item count as zero or an unavailable OAuth control as connected.

#### Task 5 — Prepare a loot-filter handoff

“You want to make the build's important items easier to notice while keeping the colors and sounds you already use. Show me what you would do.”

**Success:** finds the route's semantic priorities, understands FilterBlade still owns presentation, and can reach a review/export action without expecting a silent filter overwrite.

### Debrief (5–7 minutes)

- What, if anything, did you expect the app to do that it did not?
- Which piece of information most affected whether you trusted the next action?
- What would you normally use alongside this app?
- What did “ACTIVE,” “NEXT,” and “INTERESTED” mean to you here?
- Is there anything you wanted to do but could not find?

## Metrics and note-taking

For each task, record completion (complete / partial / not complete), time to first correct action, unprompted errors, recovery, requests for help, and the participant's own confidence. Record one observation per note, then separate observation from interpretation. Capture exact phrasing only with consent; omit personal identifiers and game-account details.

For the five-session formative round, use these as prototype exit criteria rather than population estimates:

- At least four of five participants complete Tasks 1–3 without moderator directions.
- At least four of five participants correctly identify in-app, source-only, and uncovered route areas in Task 3b.
- All participants can tell a verified source-backed recommendation from a data gap after inspecting its explanation.
- No participant believes that PoB-derived local state is live GGG character data or that the companion changed FilterBlade presentation automatically.
- Every task failure has a visible recovery path or an explicit design follow-up.

Five sessions can reveal usability patterns to investigate; they cannot establish prevalence, statistical significance, or that a feature is universally preferred.

## Synthesis

After each session, summarize observations without interpretation. Then cluster recurring task breaks by journey stage, compare differences between newer and veteran participants, and write findings as **observation → inference → design implication**. Grade each finding weak/moderate/strong based on recurrence and cross-session support. Do not invent representative personas or quote a participant without consent.

## Logistics and data handling

- Use a throwaway local profile with synthetic league, character, and route data.
- Ask separately for screen-recording consent; default to written notes only.
- Store notes under participant codes; delete raw recordings after notes are checked and any agreed retention period ends.
- Do not collect OAuth tokens, game logs, private account details, or unpublished PoB codes.
- Offer a fair incentive if recruiting externally; participation is voluntary and may end at any time.

## Deliverables

An anonymized findings note, task-by-task completion table, top severity-ranked issues, and a short update to the strategic brief. No findings should be added to the repo until actual sessions have taken place.
