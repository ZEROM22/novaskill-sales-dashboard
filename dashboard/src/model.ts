import { EVENING, LAUNCH, MONTHS, OUTSOURCE, STAFFING, type MonthFlow, type MonthId } from './data'

// Rounds to 2 decimals so that ceil() is not fooled by float noise (48/7*7/6 = 8.000000001).
const r2 = (x: number) => Math.round(x * 100) / 100
const ceil2 = (x: number) => Math.ceil(r2(x))

export const monthById = (id: MonthId): MonthFlow => MONTHS.find((m) => m.id === id)!

export function growth(from: number, to: number): number {
  return to / from - 1
}

export function warmPerHot(m: MonthFlow): number {
  return m.warmPerDay / m.hotPerDay
}

export function monthlyWarm(m: MonthFlow): number {
  return m.warmPerDay * m.days
}

/** Useful hours a day needs, scaled linearly from the August baseline (48 h at 176 contacts). */
export function hoursNeeded(warmPerDay: number): number {
  return (STAFFING.baseHoursPerDay * warmPerDay) / STAFFING.baseWarmPerDay
}

export function managersNeededOnShift(hours: number): number {
  return hours / STAFFING.usefulHoursPerShift
}

export type LoadStatus = 'deficit' | 'balance' | 'reserve'

export interface LoadResult {
  hours: number
  availableHours: number
  loadPerManager: number
  utilisation: number
  status: LoadStatus
  neededOnShift: number
}

export const BALANCE_LOWER = 0.85

export function loadFor(warmPerDay: number, managersOnShift: number): LoadResult {
  const hours = hoursNeeded(warmPerDay)
  const loadPerManager = hours / managersOnShift
  const utilisation = loadPerManager / STAFFING.usefulHoursPerShift
  const u = r2(utilisation)
  const status: LoadStatus = u > 1 ? 'deficit' : u >= BALANCE_LOWER ? 'balance' : 'reserve'
  return {
    hours,
    availableHours: managersOnShift * STAFFING.usefulHoursPerShift,
    loadPerManager,
    utilisation,
    status,
    neededOnShift: managersNeededOnShift(hours),
  }
}

export interface StaffPlan {
  hours: number
  neededOnShift: number
  weeklyShifts: number
  baseHeadcount: number
  eveningConcurrent: number
  /** Unrounded, so the UI can show how the headcount with reserve is derived. */
  eveningHeadcountExact: number
  headcountWithReserve: number
  spareShiftsPerWeek: number
}

/** Headcount for a given schedule: 6 shifts a week (brief) or 5 (a strict 5/2). */
export function staffPlan(shiftsPerWeek: number, warmPerDay = STAFFING.baseWarmPerDay): StaffPlan {
  const hours = hoursNeeded(warmPerDay)
  const neededOnShift = managersNeededOnShift(hours)
  const weeklyShifts = neededOnShift * STAFFING.workDaysPerWeek
  const baseHeadcount = ceil2(weeklyShifts / shiftsPerWeek)
  // Work arriving in the evening window must be handled inside it to keep the reply fast.
  const eveningConcurrent = ceil2((hours * EVENING.share) / EVENING.hours)
  const eveningHeadcountExact = (eveningConcurrent * STAFFING.workDaysPerWeek) / shiftsPerWeek
  const headcountWithReserve = Math.max(baseHeadcount, ceil2(eveningHeadcountExact))
  return {
    hours,
    neededOnShift,
    weeklyShifts,
    baseHeadcount,
    eveningConcurrent,
    eveningHeadcountExact,
    headcountWithReserve,
    spareShiftsPerWeek: headcountWithReserve * shiftsPerWeek - eveningConcurrent * STAFFING.workDaysPerWeek,
  }
}

export const OUTSOURCE_CAPACITY_HOURS = OUTSOURCE.avgOnShift * OUTSOURCE.activityHoursPerDay

export const LAUNCH_NEEDS = {
  avg: managersNeededOnShift(hoursNeeded(LAUNCH.avgWarmPerDay)),
  peak: managersNeededOnShift(hoursNeeded(LAUNCH.peakWarmPerDay)),
}

export function funnelPerDay(perDay: number, per100: number): number {
  return (perDay * per100) / 100
}
