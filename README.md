# NovaSkill sales-team decision + Telegram → Sheets bot

Solution to a two-part test assignment for the AI Intern Product Builder position.
The brief is summarised in [docs/task-brief.md](docs/task-brief.md).

- Live page: https://zerom22.github.io/novaskill-sales-dashboard/
- Bot: [@iloyou777_bot](https://t.me/iloyou777_bot)

| Part | What | Where |
|---|---|---|
| Task 1 | Interactive one-page report: should NovaSkill replace its outsourced sales team with an in-house one, and how many people it needs | [`dashboard/`](dashboard) |
| Task 2 | Telegram bot [`@iloyou777_bot`](https://t.me/iloyou777_bot) that saves any e-mail it receives into the `Задача 2` sheet of the submission spreadsheet | [`telegram-bot/`](telegram-bot) |

## Task 1 at a glance

**Decision:** switch to an in-house team in stages. Hire 10 managers on a 6-shift week (12 on a
strict 5/2), move most shifts to 14:30-23:00, target a 15-minute first reply for hot requests,
run a one-month pilot in parallel with the contractor and keep the contractor only for launch
peaks.

**Why:** the contractor lacks speed, not people. It already has 9.2 managers per shift against
6.9 needed, yet the median first touch is 8 h 40 min and only 6 % of contacts get a reply within
15 minutes, while 64 % of contacts arrive between 18:30 and 22:30 and hot requests convert to
full payment 6 times better than warm contacts.

The page has six blocks: decision with a 24-hour office facade, response speed and contractor
capacity, flow dynamics, funnel, staffing simulator with headcount ladder and an example week, and
the final recommendation. In the facade, the speed block and the funnel one lit window is one
client out of 100. Interactive elements:

1. Period switch (June / July / August) in a sticky filter bar right above the three blocks it
   changes; the month columns are clickable too. KPIs, the highlighted columns, the funnel's
   per-day numbers and the simulator's normal day change.
2. Funnel switch: warm contacts vs hot requests, with the other funnel shown as a thin bar.
3. "Managers on shift" slider with +/- buttons and a day-type switch (normal day, launch, launch
   peak): recalculates the shift's load in per cent, hours and contacts per manager, and the
   Deficit / Balance / Reserve status.
4. "Show recommendation" button in the sticky top bar: opens a dialog that leads to the decision
   block.
5. Schedule switch (6 shifts / 5/2) for the headcount ladder.

The brief has no money figures, so costs are not compared; the decision block says which three
numbers are needed for that.

How the headcount is derived: [docs/staffing-model.md](docs/staffing-model.md). Chart and
layout rules, with the methodology they come from, are in the project skill
[`.claude/skills/novaskill-sales-dashboard/SKILL.md`](.claude/skills/novaskill-sales-dashboard/SKILL.md).

### Run locally

```
cd dashboard
npm install
npm run dev      # http://localhost:5173
npm test         # calculation model tests
npm run build    # production build in dashboard/dist, prerendered to static HTML
```

### Stack

Vite, React 19, TypeScript, plain CSS, hand-built SVG/CSS charts (no chart library), Vitest,
self-hosted Golos Text and Unbounded fonts (Fontsource). The build prerenders the page to static
HTML and React hydrates it, so the content is readable without JavaScript. Deployed to GitHub Pages by
[`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml).

## Task 2 at a glance

Google Apps Script bound to the spreadsheet, deployed as a Web App and registered as the bot's
webhook. No servers or paid hosting. Setup and design notes: [telegram-bot/README.md](telegram-bot/README.md).

## Working with AI agents in this repo

- [AGENTS.md](AGENTS.md): rules and commands for any coding agent; [CLAUDE.md](CLAUDE.md) imports it.
- `.claude/skills/`:
  - `frontend-design`: Anthropic's design skill, vendored from
    [anthropics/skills](https://github.com/anthropics/skills) (Apache 2.0).
  - `ui-anti-patterns`: ban list and pre-delivery audit condensed from
    [Vanszs/Anti-AI-UI](https://github.com/Vanszs/Anti-AI-UI) (MIT).
  - `novaskill-sales-dashboard`: project skill with the data, formulas, decision and design
    tokens for Task 1.
  - `telegram-sheets-bot`: project skill for Task 2 (architecture, pitfalls, verification).

## Submission

What goes into the Google Sheet and the questionnaire: [docs/submission.md](docs/submission.md).
