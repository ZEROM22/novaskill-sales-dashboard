---
name: novaskill-sales-dashboard
description: Project skill for Task 1 of this repo, the NovaSkill interactive report that answers "should we replace the outsourced sales team with an in-house one, and how many people do we need". Load before changing anything in dashboard/, its data, formulas, copy or layout.
---

# NovaSkill sales-team decision dashboard

Read together with `../frontend-design/SKILL.md` (visual direction) and
`../ui-anti-patterns/SKILL.md` (ban list and audit). The full brief is in
`docs/task-brief.md`.

## What the product must do

- One adaptive page (desktop and ~360 px mobile), static, no backend.
- 5-7 content blocks; the decision must be readable in 30-40 seconds.
- Shows KPIs, dynamics, funnel, team load and the staffing calculation.
- States a management decision: go in-house or not, why, and how.
- Mandatory interactive elements (all must change something visible):
  1. Period switch June / July / August: a sticky filter bar placed directly above the three
     blocks it changes (flow, funnel, load simulator); the month columns select too.
  2. Funnel switch: warm contacts vs hot requests.
  3. "Managers on shift" slider: recalculates the load (per cent first, then hours and
     contacts per manager) and the status Deficit / Balance / Reserve.
  4. "Show recommendation" button: opens a dialog that links to the decision block. It lives
     only in the sticky top bar; a second copy in the hero pushed the day strip off the screen.

## Source data (fictional, from the brief; never add external data)

Observation period June-August 2026, the department works 7 days a week.

| Month | Warm contacts / day | Hot requests / day |
|---|---|---|
| June | 92 | 9 |
| July | 127 | 14 |
| August | 176 | 18 |

- Live launch days: 420 contacts on average, peak 690; peak hot requests 86 per day;
  a launch peak lasts about 2 days.
- In August one hot request per ~9.8 warm contacts.
- 64 % of contacts arrive between 18:30 and 22:30.
- Outsourced team: 12 managers, 9.2 on shift on average, 96 call attempts and
  118 messages per manager per day, 128 min of phone time incl. ringing,
  6.2 h of recorded activity per manager per day.
- Speed: median first touch 8 h 40 min; 6 % answered within 15 min;
  34 % within 3 working hours; 65 % of inbound messages get only an automated first reply.
- Funnel per 100: warm 64 / 18 / 7, hot 82 / 61 / 43
  (started a dialogue / placed an order or paid / fully paid within 14 days).
- Staffing assumptions: current (August) flow needs ~48 useful hours per day; one manager
  gives ~7 useful hours per shift; the department works 7 days, an employee 6 shifts a week.

## Formulas (single source of truth: `dashboard/src/model.ts`, covered by tests)

- `hoursNeeded(day) = 48 * warmContacts(day) / 176` (August = 48 h; other months and
  launch days scale linearly with warm contacts; label this as an estimate in the UI).
- `managersNeededOnShift = hoursNeeded / 7` -> August 6.86, i.e. 7 per day.
- `loadPerManager = hoursNeeded / managersOnShift`; `utilisation = loadPerManager / 7`.
- Status: utilisation > 100 % = Deficit; 85-100 % = Balance; < 85 % = Reserve.
- Base headcount = `ceil(hoursNeeded * 7 days / (7 h * shiftsPerWeek))`:
  6 shifts/week -> 8, 5/2 schedule -> 10.
- Evening concurrency = `ceil(hoursNeeded * 0.64 / 4 h)` = 8 managers at the same time.
- Headcount with reserve = `ceil(eveningConcurrency * 7 / shiftsPerWeek)`:
  6 shifts/week -> 10, 5/2 -> 12. Covers the evening window every day and leaves
  spare shifts for leave and sickness.
- Launch days: 420 contacts -> ~16.4 managers on shift, 690 -> ~26.9. Do not hire for peaks.
- Round every intermediate value to 2 decimals before `ceil` to avoid float artefacts
  (48/7*7/6 must give 8, not 9).

## Decision (must stay consistent everywhere on the page and in docs)

Go in-house, in stages: 10 managers on a 6-shifts-a-week schedule (12 if a strict 5/2),
most shifts moved to 14:30-23:00 so the 18:30-22:30 window is fully covered, a 15-minute
first-touch SLA with hot requests first, and launch peaks covered by the contractor or
temporary operators plus automated qualification. Reasons: the problem is response time and
schedule, not headcount (the contractor already has 9.2 on shift against 6.9 needed), hot
requests convert to full payment 6x better than warm contacts (43 % vs 7 %), and the flow
almost doubled in two months.

## Chart and dashboard rules (checked against the sources below)

- Page order follows the story: decision (hero) -> why (speed) -> period-scoped evidence
  (flow, funnel, simulator) -> plan. A filter sits above exactly what it scopes; global
  actions (the recommendation) live in the top bar.
- Bar length is proportional to the value from a zero baseline. A bar owns its own plot area;
  value and category labels sit outside it so they never squeeze the bar.
- Magnitude bars have no background track; tracks are only for shares of a whole
  (response-time shares, funnel per 100, utilisation).
- One series, one colour. Emphasis = the selected month in colour, the rest in grey.
  Red/green are reserved for the load status, always with an icon and a word.
- Deltas of lead volume are neutral (muted text + arrow): more leads is load, not "good".
- Two series with different magnitudes get two charts with their own zero-based scales and a
  visible note saying so; never a dual axis.
- Data marks reach 3:1 contrast on white (WCAG 1.4.11) or carry direct value labels.
- Legends exist whenever two series share a chart. Funnel: a thick bar for the selected series, a
  thin one below it for the other; navy is always warm contacts, amber always hot requests.
- Proportional figures for big standalone numbers; tabular figures only in aligned columns.
- Every derived number is marked with "≈" or explained next to it. The headcount ladder shows
  the full arithmetic, including the evening step (48 h x 64 % / 4 h = 8 people at once).
- Two different quantities must not share the spotlight with the same digits. With 7 managers
  the hours per person always equal the people needed (both are hours / 7), so the simulator
  leads with utilisation in per cent and keeps hours per person secondary.
- No ordinal numbers in front of values: "1. 6,9" reads as 1.69.
- Plain words for the client: say "half of the clients wait longer than 8 h 40 min", not
  "median first touch"; never mention the test assignment outside the footer. Targets are
  labelled as targets ("goal for hot requests"), not shown as facts.
- State what is not calculated. The brief has no costs, so the decision block names the three
  numbers needed to compare them.
- No layout shift on first load (CLS < 0.1): web fonts have metric-matched fallbacks
  (`Unbounded Fallback`, `Golos Fallback` in `styles.css`, `size-adjust` measured on the page
  copy) and the hero fonts are preloaded by a plugin in `vite.config.ts`. Re-measure the
  fallbacks if the fonts, weights or hero copy change.
- Phone first screen (360x760) shows the answer and the three evidence numbers without scrolling;
  at 1280x800 and 1440x900 the first screen also holds the whole day strip with its labels.
- Text is at least 12 px; SVG labels count at their rendered size, not viewBox units.
- No label may overlap another label, tick or line in any state (3 months x 3 day types) at
  360, 768, 1024 and 1440 px. Values that can sit close together (the slider's "need" and
  "contractor") are labelled at their ticks on opposite sides of the track, aligned inwards
  near the ends; a separate legend breaks the spatial link and confuses the reader.
- A duration on a time axis is a span (bracket from start to end), not a curve. Connectors
  leave a shape at a defined edge, never from under it.
- Range-slider ticks use the thumb inset: `calc(thumb/2 + (100% - thumb) * fraction)`;
  `THUMB_PX` in `StaffingSection.tsx` must match the thumb size in `styles.css`.

Sources: [Dashboard Design Patterns](https://dashboarddesignpatterns.github.io/patterns.html)
(Bach et al., IEEE VIS 2022), [Chartability](https://chartability.fizz.studio/),
[ONS bar chart guidance](https://service-manual.ons.gov.uk/data-visualisation/chart-types/bar-charts),
WCAG 2.2 SC 1.4.11 Non-text Contrast.

## Design system

- Concept: "the evening shift", an office facade at night. One lit window is one client out of
  100. The motif carries data in four places and nowhere as decoration:
  - hero (`DayStrip.tsx`): 48 half-hour columns x 8 rows; the 18:30-22:30 block is fully lit (64),
    the other 36 are spread evenly and the caption says their exact time is unknown;
  - speed (`WindowGrid`, 20 x 5): 6 answered in 15 minutes, 28 more in 3 working hours, 66 later;
  - funnel (`WindowGrid`, 10 x 10): full payments per 100, follows the funnel switch;
  - headcount (`WeekRoster.tsx`): an example week from `weekRoster()`, 56 evening shifts, 4 spare,
    the rest days off; follows the schedule switch.
- The page opens and closes in navy: hero and decision are full-bleed, evidence sits on light.
- Motion: one unprompted animation, the facade brightening along the time axis once per load. It
  starts dimmed, never dark, so a screenshot taken on load still shows the evening block.
- Colours: ink `#16233B`, muted `#556070`, page `#F2F4F7`, surface `#FFFFFF`,
  line `#DCE1E8`, evening navy `#1D2F4F` (primary), lamp amber `#E8A317`
  (UI fills only; amber text uses `#8A5300`; amber data marks use `#BF8400`),
  de-emphasised bars `#AEB9CA`, facade windows on navy: unlit `#2A3D62`, half-lit `#8FA3C7`, deficit `#B3261E`, balance `#0F7A5C`, reserve `#2F5FA7`.
- Type: Unbounded (display and big numbers), Golos Text (body and UI), both self-hosted
  through Fontsource with Cyrillic subsets; tabular figures for numbers.
- Radius scale: 6 px controls, 10 px panels, 14 px dialog.
- Type scale: only the `--fs-*` tokens in `styles.css` (12, 13, 14, 16, 18, 20, 24, 28, 32,
  40, 48, 64 px). Display headings may be fluid with `clamp()`, but both ends must be tokens.
  Never add a one-off rem value.
- Spacing sits on a 4 px grid. Every card uses `--pad-card` (24 px, 16 px under 480 px).
  Share and progress tracks use `--track`.
- Running text (`p`, list items in the decision block) is capped at `60ch`, about 75
  Cyrillic characters, so a line never grows past 75 characters when cards span the full width.
- After changing a heading's size, re-run the fallback-font check: the metric fallback cannot
  match every width, so pick a size whose line breaks match at 320-430 px.
- UI copy is Russian (the audience is a Russian-speaking commercial director); code
  comments and documentation are English.

## Acceptance checklist

- [ ] `npm run test` passes (model formulas).
- [ ] `npm run build` passes with no TypeScript errors.
- [ ] Forcing the fallback font families moves nothing above the fold at 360 and 1440 px.
- [ ] `dist/index.html` contains the decision text (prerender worked) and the production
      preview logs no hydration errors in the console.
- [ ] All four mandatory interactions change visible content.
- [ ] No number contradicts another block or the docs (8 / 10 / 12, 6.9, 48 h, 64 %).
- [ ] 360 px width: no horizontal scroll.
- [ ] On the rendered page at 360 and 1440 px: text sizes all come from the type scale,
      spacing values are multiples of 4 (borders aside), and no text line exceeds 75 characters.
- [ ] `ui-anti-patterns` audit passes.
