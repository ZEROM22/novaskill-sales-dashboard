---
name: ui-anti-patterns
description: Pre-delivery ban list and audit for AI-generated web UI (dashboards, landing pages). Load before writing or reviewing any HTML/CSS/React in this repo, and run the audit checklist before shipping.
license: MIT (condensed derivative, see "Source")
---

# UI anti-patterns: ban list and audit

Goal: the page must not read as machine-generated. Every colour, font, spacing value and
animation needs a content-specific reason; if there is none, remove it.

## Hard bans (block delivery)

| Banned | Do instead |
|---|---|
| Gradient text in headlines | Solid, high-contrast headline |
| Purple / indigo / violet accent, blue-to-cyan or purple gradients | One domain-driven accent, flat fills |
| Body text below 4.5:1 contrast (UI and large text below 3:1) | Check the pair; darken until it passes |
| No `prefers-reduced-motion` handling | Gate every animation; render static when reduced |
| Glassmorphism, floating blurred navbars | Solid bar with a 1px border |
| Emoji used as icons | Inline SVG from one consistent set, or no icon |
| `transform: scale()` on hover | Colour, border or shadow feedback (100-150 ms) |
| Identical 3-column "icon + title + blurb" grids | Vary size and structure by content, or use a list/table |
| Invented proof: fake testimonials, logos, metrics not in the brief | Use only supplied data; label every estimate as an estimate |
| Lorem ipsum, `TODO`, `[placeholder]` in shipped UI | Real copy from the brief |
| Decorative controls that change nothing | Every control must change state, content or position |

## Common tells to avoid (non-blocking, but fix when found)

- One accent word in a headline set in another colour or italic.
- ALL-CAPS tracked-out eyebrow labels above every heading.
- `01 / 02 / 03` numbering on content that is not a sequence.
- Every section the same card with the same radius and the same soft grey shadow.
- Fade-and-slide-up entrance on every section; hover animation on every card.
- Monospace font for small data labels "to look technical".
- `→` appended to every link and button label.
- Pill-shaped buttons everywhere (pills only for toggles/chips with a real meaning).
- Same container width and the same vertical padding for every section.

## Data-visualisation rules

- Lead with the decision, then the evidence. A reader must get the answer in 30-40 seconds.
- One dominant element per section; supporting numbers are visibly secondary.
- Charts start at zero for bars; label values directly instead of relying on a legend.
- Colour is never the only carrier of meaning: status chips also carry text
  (e.g. "Deficit", "Balance", "Reserve") and, ideally, a shape or icon.
- Numbers use tabular figures and consistent rounding across the page; the same metric
  shows the same value everywhere.
- Estimates derived from assumptions are marked as such next to the number.

## Code-level requirements

- Landmarks: one `<header>`, `<main>`, `<footer>`; `<html lang>` set.
- Real controls: `<button>`, `<a>`, `<input type="range">`; never clickable `<div>`.
- Toggle groups expose state (`aria-pressed` or radio semantics).
- Modals use `<dialog>` (or a focus-trapped equivalent), close on Escape and on backdrop click,
  and return focus to the trigger.
- Visible `:focus-visible` styles on every interactive element.
- Icon-only controls have `aria-label`.
- No secrets in client code; no `dangerouslySetInnerHTML`.
- Responsive check at 360, 768, 1024 and 1440 px with no horizontal scroll.

## Pre-delivery audit

Report PASS / FAIL / N-A for each item, with where you checked it:

1. No hard-ban item present.
2. Contrast verified for body text, muted text and text on accent fills.
3. Two font families at most, three weights at most, a defined type scale.
4. Radius is a scale (controls < cards < dialogs), not one value everywhere.
5. Section anatomy varies; at least one deliberately asymmetric layout.
6. Every interactive control changes something visible (list them).
7. Keyboard: all controls reachable, focus visible, dialog closes on Escape.
8. `prefers-reduced-motion` respected.
9. 360 px: no horizontal scroll, charts readable, tap targets at least 40 px.
10. Every number on the page traces back to the brief or to a documented formula.

## Source

Condensed from [Vanszs/Anti-AI-UI](https://github.com/Vanszs/Anti-AI-UI) (MIT, commit
`3972e178b4d1a1b7c7da0dd35dee5d19250fd7c5`), adapted to a dependency-free React + CSS stack.
The original multi-file catalogue and CSV research tool were not copied.
