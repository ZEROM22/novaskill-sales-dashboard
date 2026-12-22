import { describe, expect, it } from 'vitest'
import { FUNNELS, MONTHS } from './data'
import {
  HOT_TO_WARM_PAID,
  LAUNCH_NEEDS,
  OUTSOURCE_CAPACITY_HOURS,
  REPLY_SPLIT,
  funnelPerDay,
  growth,
  hoursNeeded,
  loadFor,
  monthById,
  staffPlan,
  warmPerHot,
  weekRoster,
} from './model'

describe('figures drawn as windows', () => {
  it('splits 100 clients by reply time without overlap', () => {
    expect(REPLY_SPLIT).toEqual({ in15Min: 6, in3Hours: 28, later: 66 })
    expect(Math.round(HOT_TO_WARM_PAID)).toBe(6)
  })

  it.each([6, 5])('week roster on %i shifts keeps 8 people every evening and 4 spare shifts', (shifts) => {
    const roster = weekRoster(shifts)
    const plan = staffPlan(shifts)
    expect(roster).toHaveLength(7)
    for (const day of roster) {
      expect(day).toHaveLength(plan.headcountWithReserve)
      expect(day.filter((c) => c === 'shift')).toHaveLength(8)
    }
    expect(roster.flat().filter((c) => c === 'spare')).toHaveLength(plan.spareShiftsPerWeek)
    for (let i = 0; i < plan.headcountWithReserve; i++) {
      expect(roster.filter((day) => day[i] !== 'off')).toHaveLength(shifts)
    }
  })
})

describe('flow', () => {
  it('August has ~9.8 warm contacts per hot request, as stated in the brief', () => {
    expect(warmPerHot(monthById('aug'))).toBeCloseTo(9.8, 1)
  })

  it('warm flow grew ~91 % from June to August', () => {
    expect(growth(92, 176)).toBeCloseTo(0.913, 3)
  })
})

describe('hours needed', () => {
  it('August baseline is 48 hours', () => {
    expect(hoursNeeded(176)).toBe(48)
  })

  it('scales linearly with warm contacts', () => {
    expect(hoursNeeded(88)).toBe(24)
  })
})

describe('load status', () => {
  it('7 managers on an August day is a balance (98 %)', () => {
    const r = loadFor(176, 7)
    expect(r.status).toBe('balance')
    expect(r.utilisation).toBeCloseTo(0.98, 2)
    expect(r.availableHours).toBe(49)
    expect(r.hours / r.availableHours).toBeCloseTo(r.utilisation, 10)
  })

  it('6 managers is a deficit', () => {
    expect(loadFor(176, 6).status).toBe('deficit')
  })

  it('8 managers is still a balance, 9 is a reserve', () => {
    expect(loadFor(176, 8).status).toBe('balance')
    expect(loadFor(176, 9).status).toBe('reserve')
  })

  it('the contractor (9.2 on shift) has spare capacity on paper', () => {
    expect(loadFor(176, 9.2).status).toBe('reserve')
    expect(OUTSOURCE_CAPACITY_HOURS).toBeGreaterThan(48)
  })
})

describe('staff plan', () => {
  it('6 shifts a week: 6.9 on shift, 8 base, 10 with reserve', () => {
    const p = staffPlan(6)
    expect(p.neededOnShift).toBeCloseTo(6.86, 2)
    expect(p.baseHeadcount).toBe(8)
    expect(p.eveningConcurrent).toBe(8)
    expect(p.eveningHeadcountExact).toBeCloseTo(9.33, 2)
    expect(p.headcountWithReserve).toBe(10)
    expect(p.spareShiftsPerWeek).toBe(4)
  })

  it('5/2 schedule: 10 base, 12 with reserve', () => {
    const p = staffPlan(5)
    expect(p.baseHeadcount).toBe(10)
    expect(p.eveningHeadcountExact).toBeCloseTo(11.2, 2)
    expect(p.headcountWithReserve).toBe(12)
  })

  it('launch days need far more people than a sensible permanent team', () => {
    expect(LAUNCH_NEEDS.avg).toBeCloseTo(16.4, 1)
    expect(LAUNCH_NEEDS.peak).toBeCloseTo(26.9, 1)
  })
})

describe('funnel', () => {
  it('hot requests convert to full payment ~6x better than warm contacts', () => {
    const warm = FUNNELS.warm.stages.at(-1)!.per100
    const hot = FUNNELS.hot.stages.at(-1)!.per100
    expect(hot / warm).toBeCloseTo(6.1, 1)
  })

  it('per-day estimates follow the per-100 rates', () => {
    const aug = MONTHS[2]
    expect(funnelPerDay(aug.warmPerDay, 7)).toBeCloseTo(12.32, 2)
  })
})
