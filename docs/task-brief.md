# Task brief (English summary)

Test assignment for the AI Intern Product Manager / AI Intern Product Builder (vibe coding)
position. The original Russian page is kept locally in `Задание/` and is not committed.
Deadline: 48 hours from receipt.

## Task 1: interactive report on building an in-house sales team

**In one sentence:** build a compact interactive dashboard that helps the commercial director
decide whether to move from an outsourced sales team to an in-house one, and what headcount
that requires.

**Context.** NovaSkill, a fictional EdTech company, sells online programmes through webinars.
Inbound requests are handled by an external sales team. The flow is growing and most leads
arrive in the evening, so management is considering an in-house department. All numbers are
fictional; no external research is needed.

**What to do**

1. Build an adaptive one-page report from the data below.
2. Show key metrics, dynamics, the funnel, team load and the staffing calculation.
3. State a management conclusion: switch to an in-house team or not, why and how.
4. Add working interactive elements so the user can change the scenario and explore the data.

**Expected result**

- A working web page, not a presentation or a static mock-up.
- No more than 5-7 content blocks on one page.
- Clear visual hierarchy: the decision should be readable in 30-40 seconds.
- Style, layout, colours, typography and charts are up to the candidate.

### Data (June-August 2026; the department works 7 days a week; sources: CRM, telephony, course platform)

1. **Flow of contacts and hot requests**

   | Period | New warm contacts per day | Hot requests per day |
   |---|---|---|
   | June | 92 | 9 |
   | July | 127 | 14 |
   | August | 176 | 18 |

   On live launch days: 420 new contacts on average, peak 690. Peak hot requests per day: 86.
   In August there is roughly one hot request per 9.8 warm contacts.

2. **When the flow arrives:** 64 % of contacts arrive between 18:30 and 22:30; requests are
   handled 7 days a week; a launch peak usually lasts 2 days.

3. **Current outsourced team:** 12 managers on the contractor's staff; 9.2 managers per shift on
   average; 96 call attempts and 118 messages per manager per day; 128 minutes of phone time per
   day including ringing; 6.2 hours of recorded activity per manager per day.

4. **Response speed:** median first touch 8 h 40 min; 6 % get a reply within 15 minutes; 34 %
   within 3 working hours. For 65 % of inbound messages only automation replies first; a person
   joins later or not at all.

5. **Funnel and in-house staffing**

   | Stage | Per 100 warm contacts | Per 100 hot requests |
   |---|---|---|
   | Started a dialogue | 64 | 82 |
   | Placed an order or paid | 18 | 61 |
   | Paid in full within 14 days | 7 | 43 |

   Assumptions: the current flow needs about 48 hours of useful work per day; one manager gives
   about 7 useful hours per shift; the department works without days off, an employee works
   6 shifts a week. To determine: the calculated need; the base headcount on a 5/2 schedule;
   the headcount with a reserve for leave, sickness and peaks.

### Mandatory interactive elements

1. Period switch June / July / August; key KPIs or a chart must change.
2. Funnel switch: warm contacts vs hot requests.
3. Slider or buttons for "managers per shift": load per person and the status
   (deficit, balance or reserve) must be recalculated.
4. A "Show recommendation" button that opens a modal, expands a block or moves to the decision.

All elements must work; decorative buttons do not count.

### Technical frame

- Any stack, AI tools, chart libraries, templates and UI kits are allowed.
- No backend, auth, database or real integrations needed.
- Must work on desktop and on a ~360 px mobile screen.
- Rounding for display is fine, but numbers and conclusions must not contradict each other.
- If not everything fits in 60 minutes, ship a working version and list the next steps.

### What to submit (in a Google Sheet, sheet "Задание №1")

1. Link to the published page, accessible without registration.
2. Link to the source code (optional).
3. A 2-4 sentence conclusion: should the company switch to an in-house team, and why.
4. Actual time spent and the list of AI tools or builders used.

## Task 2: Telegram bot

1. Create a Telegram bot named `@iloyou###` (### is any digits/letters).
2. When any e-mail is sent to the bot, it must appear in the same spreadsheet as Task 1, on a
   new sheet "Задача 2", so the spreadsheet works as a database.

## Final submission

1. All results in the Google Sheet.
2. Open access for everyone and put the Google Sheet link and the bot link into the
   questionnaire form linked from the original assignment.
3. Deadline: 48 hours.
