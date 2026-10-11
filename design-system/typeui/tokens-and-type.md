# Cartographer tokens and type

`../../DESIGN.md` frontmatter is normative. This file mirrors it for a future TypeUI import. Keep these values synchronized with the CSS variables in `src/styles/app.css`; avoid screen-level palettes.

## Color roles

| Token | Value | Use |
| --- | --- | --- |
| `neutral-bg` | `#0C0E12` | Window canvas |
| `neutral-rail` | `#14171F` | Navigation and quiet regions |
| `neutral-surface` | `#14171F` | Main work regions |
| `neutral-raised` | `#1C202B` | Inputs, secondary controls, and raised sections |
| `neutral-soft` | `#252B3A` | Hover and selected regions |
| `neutral-border` | `#2E3647` | Structural dividers |
| `neutral-border-strong` | `#657288` | Resting control outlines and emphasis; at least 3:1 against the documented dark surfaces |
| `neutral-text` | `#E0E2ED` | Essential copy |
| `neutral-muted` | `#B8C1D1` | Supporting copy |
| `neutral-dim` | `#9BA6BA` | Secondary metadata; check contrast before use on small text |
| `primary` | `#D4A373` | Primary actions and selected route |
| `primary-action-hover` | `#E0A96D` | Primary action hover surface |
| `primary-bright` | `#F59E0B` | Active step and keyboard focus |
| `primary-wash` | `#33291F` | Warm selection surface |
| `primary-ink` | `#0C0E12` | Text on bronze action |
| `secondary-complete` | `#10B981` | Complete or aligned state, paired with text/icon |
| `secondary-complete-text` | `#6EE7B7` | Readable text for completion on dark surfaces |
| `secondary-complete-wash` | `#123A31` | Complete or aligned surface |
| `tertiary-info` | `#2DD4BF` | Evidence and informational waypoint |
| `tertiary-info-wash` | `#143B3A` | Informational surface |
| `tertiary-error` | `#F43F5E` | Error signal, paired with recovery text |
| `tertiary-error-text` | `#FF8A98` | Readable error text on dark surfaces |
| `tertiary-error-wash` | `#3B1721` | Error surface |

## Type roles

| Role | Family | Size / line height | Use |
| --- | --- | --- | --- |
| Display | IBM Plex Sans Variable | 28–36px / 1.2 | Page titles and primary section headings |
| Editorial | IBM Plex Sans Variable | 16px / 1.55 | Short explanatory leads |
| Navigation | IBM Plex Sans Variable | 14px / 1.4 | Primary destinations and compact navigation |
| Body | IBM Plex Sans Variable | 14px / 1.55 | Instructions, forms, route steps, and explanations |
| Supporting | IBM Plex Sans Variable | 13px / 1.5 | Secondary descriptions and evidence summaries |
| Label | IBM Plex Sans Variable | 12px / 1.4 | Field labels, status text, and metadata |
| Code | JetBrains Mono | 12px / 1.5 | Build codes, rule versions, coordinates, and identifiers |

IBM Plex Sans Variable and JetBrains Mono are bundled with the app. The variable UI family covers weights 100–700 from one local font source. Keep narrative guidance in the sans family; reserve monospace for information that is actually technical or easier to scan in aligned digits. Never reduce essential copy to fit a dense panel.

## Spacing and shape

Use a 4px baseline: `4, 8, 12, 16, 24, 32, 48px`. Common control radii are `2, 4, 6, 8px`. Use 1px structural borders and a 2px focus ring with a 2px offset. Overlay and translucent treatments use the named effects in `DESIGN.md`. A badge stays inline and content-sized; use an alert or row for full-width state.
