# Components and patterns

## Controls

- **Primary button:** bronze fill, dark text, visible border, at least 42px tall, and a 2px offset focus ring. Use for the next consequential action.
- **Secondary button:** raised graphite with a clear steel outline; keep its label on one line.
- **Form controls:** visible labels, a distinct inset fill and border, minimum 42px height, readable values, and explicit focus state. Preserve native keyboard behavior.
- **Status badges:** inline, content-sized labels with text and optional icon. Do not use color alone or make a badge full width.
- **Role review:** use native radio controls for ACTIVE, NEXT, and INTERESTED. Begin unselected; disable Save until one role is chosen.

## Route workspace

1. Keep game, league, character, build, and route stage visible as compact context. League precedes Character.
2. Present one clear next step and its status in the central canvas.
3. Place a collapsed **Build target goals** disclosure after the next-step summary. It lets players review goal source, local relevance, and 1–5 priority without crowding the route. Label that choices are local and reversible, and that a target PoB item does not confirm current gear or an upgrade.
4. Keep remaining steps in a scannable ordered list joined by a fine route spine; use waypoint numbers and a selected-step marker so the progression reads as a connected path. Selection and completion remain distinguishable without color alone. The route summary's data-gap total counts every unresolved required-data item, including personal and curated requirements.
5. Show the complete action text in each route row so players can scan the route without opening every step. Keep the selected step's best available evidence source/version, missing requirements, and relevant setup/import actions together; the evidence inspector holds longer source and prerequisite detail.
6. If evidence is absent or a reviewed guide does not match, show the unknown and available next action instead of inventing advice.
7. Keep human-readable evidence and requirements visible; tuck opaque machine references into a disclosure labeled "Technical reference."
8. Keep a player's completion check-in visually and semantically separate from the evidence-derived route status. Preserve the step and source-data versions in local history, and label the note as unverified by the game.
9. When comparing saved ACTIVE and target PoB equipment, label each side by its import role and show modifier-like lines only when both bounded item records are complete. Match exact text after whitespace and case normalization first. Pair a changed numeric line only when there is one candidate per side with the same wording, sign, units, and numeric-value count; preserve both original lines and leave ambiguous patterns in the separate side lists. Label the result as an observation. Never map these lines to affix tiers, build value, live character gear, or an upgrade without reviewed patch-specific rules.
10. Keep quantitative farm and craft evidence visibly distinct. A farm sample shows its league mode, patch, strategy, method, conditions, and sample size; never turn a sample into a universal drop rate. A craft estimate labels calculated models separately from simulations, states the attempt and assumptions, shows the simulation count and approximate interval, and never promises an outcome. Keep cited source links next to the values.

### Activity-profile checks

- Label a source claim as a creator-reported checkpoint, guide-stated requirement, or guide reference; do not style any as an official game rule.
- Place the profile's named activity and guide patch beside its checks. Label the ACTIVE result as current-build evidence; when a separate NEXT or INTERESTED build is selected, show its result separately and identify its role.
- Keep missing ACTIVE or target data **Not assessed**. Do not treat target setup facts as current character facts or let the target comparison silently change the ACTIVE-based route diagnosis.
- Give every criterion a text result: **Matches guide check**, **Below guide check**, **Not assessed**, or **Check in game**. Use semantic color as a secondary cue.
- Keep manual requirements visible beside machine-comparable checks. Do not collapse the checks into a readiness score or a claim that the character is comfortable for all content.
- Keep the source link and check date adjacent to the profile. Use the established info color for provenance and existing green/amber/neutral states for result labels.
- If a check has a source-reviewed guidance role, show its text label beside the ACTIVE result and explain that roles set the within-profile order. Keep role and route-availability state distinct; neither is an aggregate readiness score.
- If a guide-authored mechanics statement is explicitly linked to a check, show its title, explanation, and source link directly below that check. Do not infer links from matching wording, and do not let the explanation change the check status, role, or route ordering.

## First route

Keep the route as the app's primary home. Make build import the primary first-run path and local-profile setup optional: a league and character are only needed to save a build to that profile, and can be added before or after import. Name the first-run panel and example-route CTA "Add a build or guide," label its input "Build or guide link," and use "Review import" for the action. If an example route is shown, say that its steps are not based on the player's build and keep it independent of the player's league, character, stash, and saved build. Explain local/session persistence before the user closes or navigates away.

Show the route-rule version beside the imported guide pack's declared PoE patch scope. If no patch version is supplied, say so; do not imply a live game-version check. Explain what build-only planning can establish, what local data adds, how to inspect cited evidence, and where route-pack coverage ends. Keep guide-dependent steps visibly marked when no matching reviewed evidence exists.

## Navigation and responsive behavior

Use the route as the app home rather than duplicating it with an overview dashboard. Group direct navigation by purpose: Plan (Progression route, Builds, Atlas trees), Tools (Loot filter), and Profile (Account). Expose those groups to assistive technology and keep all destinations directly reachable. Give each destination a visible, accessible keyboard shortcut; accept both top-row and keypad digits, and do not intercept shortcuts while a player is editing a field or dialog. On narrow desktop windows, reduce the rail before shrinking essential text, reveal the selected step's full action, compact evidence summary, missing requirements, and direct setup/import actions inline, then move the full evidence inspector below the route. Preserve the 900px minimum width without horizontal page overflow. A page change announces its new heading politely while focus stays on the activating navigation control.

Place a closed “How route steps and statuses work” disclosure beside the route context. Explain each status in plain language and state that route data comes from player-selected imports, not live game reads. Keep the explanation available in both example and personal routes without repeating it in the step inspector. When a different route step is selected, politely announce its ordinal, title, and status to screen readers.

On keyboard focus, reveal a one-sentence explanation below the step's status badge. Once selected, let the specific requirements and resolution actions replace that summary. Explain confidence as evidence coverage, not a probability. Show the selected action, its strongest available evidence, missing requirements, and direct remediation actions in the route row; keep deeper detail in the inspector and give screen readers the same status and confidence explanations through accessible descriptions. Generic notifications stay visible until dismissed, use neutral status semantics, and expose an explicit dismiss button; do not imply every notification is a success. Place them in a reserved dock below the active workspace so they never cover task content.

## Dialogs and states

Move focus into an open dialog, contain Tab navigation, close on Escape, and restore focus to the control that opened it. Keep a visible close action and a safe cancel path. At constrained heights, keep the title and action footer visible while only dialog content scrolls.

Buttons need clear default, hover, active, focus, disabled, loading, success, and error states where relevant. Keep the label stable during loading, expose busy state, and announce recoverable success/failure. Respect reduced motion.

## FilterBlade handoff

SSF Companion owns semantic loot priorities; FilterBlade/NeverSink owns presentation and final export. Preserve source filter styling and require player review before creating a copy or export.
