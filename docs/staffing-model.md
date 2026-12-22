# Staffing model

All formulas live in [`dashboard/src/model.ts`](../dashboard/src/model.ts) and are covered by
[`model.test.ts`](../dashboard/src/model.test.ts).

## Inputs (from the brief)

| Input | Value |
|---|---|
| Useful work needed by the current (August) flow | 48 h / day |
| Useful hours per manager per shift | 7 h |
| Department works | 7 days / week |
| Employee works | 6 shifts / week |
| Contacts arriving 18:30-22:30 | 64 % |

## Calculation

| Step | Formula | 6 shifts / week | 5/2 |
|---|---|---|---|
| Calculated need on shift | 48 / 7 | 6.9 | 6.9 |
| Base headcount | ceil(6.86 × 7 days / shifts per week) | **8** | **10** |
| People needed at the same time in the evening window | ceil(48 × 0.64 / 4 h) | 8 | 8 |
| Headcount with reserve | ceil(8 × 7 days / shifts per week) | **10** | **12** |
| Spare shifts per week for leave and sickness | headcount × shifts − 8 × 7 | 4 | 4 |

The reserve comes from the data rather than a flat percentage: 64 % of a 48-hour day
(30.7 h) arrives in a 4-hour window, so about 8 people must work at the same time every
evening to answer quickly. Covering that every day takes 10 people on a 6-shift week, which
also leaves 4 spare shifts a week for absences.

`weekRoster()` lays this out as an example week: rows are days, columns are managers, days off
run through the team in turn (consecutive pairs on 5/2). Every day keeps 8 people in the evening;
the 4 spare shifts and the days off fill the rest. The tests check this for both schedules.

## Load simulator

- Hours for a day type scale linearly with warm contacts: `48 × contacts / 176`
  (June ≈ 25 h, July ≈ 35 h, August 48 h, average launch day ≈ 115 h, peak ≈ 188 h).
- Load per manager = hours / managers on shift; utilisation = load / 7 h.
- Status: above 100 % = deficit, 85-100 % = balance, below 85 % = reserve.
- August with 7 on shift: 6.9 h each, 98 %, balance. The contractor's 9.2 on shift: 74 %,
  reserve, which shows the contractor's problem is response time, not headcount.
- Launch days need ≈ 16 (average) to ≈ 27 (peak) people on shift, which is why peaks stay with
  the contractor or temporary operators instead of permanent hires.

## Not calculated

The brief has no money figures, so the page does not compare costs and says so in the decision
block. A comparison needs the contractor's monthly fee, the full cost of one in-house manager
(salary, taxes, training) and the average order value.

## Conclusion used on the page

Switch to an in-house team in stages: 10 managers on a 6-shift week (12 on a strict 5/2), most
shifts from 14:30 to 23:00, a 15-minute first-reply target for hot requests, a one-month pilot
in parallel with the contractor, and launch peaks covered by the contractor or temporary
operators.
