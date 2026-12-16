# AGENTS.md

Instructions for AI coding agents (Claude Code, Codex, Cursor and others) working in this repo.

## What this repo is

A solution to a two-part test assignment (AI Intern Product Builder):

1. `dashboard/`: an interactive one-page report that helps the commercial director of the
   fictional EdTech company NovaSkill decide whether to replace the outsourced sales team with
   an in-house one, and how many people to hire.
2. `telegram-bot/`: a Telegram bot whose incoming e-mails are written to a Google Sheet
   (Google Apps Script, webhook).

The brief is in `docs/task-brief.md`. The original saved page in `Задание/` is reference
material only and is not committed.

## Skills to load

| Task | Skill |
|---|---|
| Anything in `dashboard/` | `.claude/skills/novaskill-sales-dashboard/SKILL.md` |
| Any UI or visual change | `.claude/skills/frontend-design/SKILL.md` and `.claude/skills/ui-anti-patterns/SKILL.md` |
| Anything in `telegram-bot/` | `.claude/skills/telegram-sheets-bot/SKILL.md` |

## Stack

- Dashboard: Vite + React 19 + TypeScript, plain CSS with custom properties, hand-built SVG
  charts (no chart library), Vitest for the calculation model, Fontsource fonts.
- The build prerenders the app into `dist/index.html` (`src/entry-server.tsx` +
  `scripts/prerender.mjs`) and the client hydrates it, so the content is readable without
  JavaScript. Keep render output deterministic: no `window`/`document` during render, only in
  effects, handlers or a `useSyncExternalStore` subscription with a server snapshot.
- Hosting: GitHub Pages via `.github/workflows/deploy-pages.yml` (relative `base`, so any
  static host works).
- Bot: Google Apps Script bound to the spreadsheet, Telegram Bot API webhook.

## Commands (run from `dashboard/`)

```
npm install
npm run dev      # local dev server
npm run test     # model unit tests
npm run build    # type-check + production build + prerender into dashboard/dist
npm run preview  # serve the production build
```

## Rules

- All data comes from the brief. Do not add external numbers. Anything derived is computed in
  `dashboard/src/model.ts` and labelled as an estimate in the UI.
- Keep numbers consistent: the same metric shows the same value in every block, the dialog and
  the docs. Change a figure in `model.ts`/`data.ts`, never inline in components.
- UI copy is Russian (target audience). Code comments and all documentation are English.
- Comments only where the code is not self-explanatory.
- Every interactive control must change something visible; no decorative buttons.
- No secrets in the repo. The bot token lives only in Apps Script Script Properties.
- Before finishing UI work: run tests and build, check 360 px and desktop widths, and run the
  `ui-anti-patterns` audit.
