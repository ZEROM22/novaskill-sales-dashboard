// All figures come from the brief (fictional data, June-August 2026).

export type MonthId = 'jun' | 'jul' | 'aug'

export interface MonthFlow {
  id: MonthId
  label: string
  short: string
  days: number
  warmPerDay: number
  hotPerDay: number
}

export const MONTHS: MonthFlow[] = [
  { id: 'jun', label: 'Июнь', short: 'Июн', days: 30, warmPerDay: 92, hotPerDay: 9 },
  { id: 'jul', label: 'Июль', short: 'Июл', days: 31, warmPerDay: 127, hotPerDay: 14 },
  { id: 'aug', label: 'Август', short: 'Авг', days: 31, warmPerDay: 176, hotPerDay: 18 },
]

export const LAUNCH = {
  avgWarmPerDay: 420,
  peakWarmPerDay: 690,
  peakHotPerDay: 86,
  peakDurationDays: 2,
}

export const EVENING = {
  share: 0.64,
  from: '18:30',
  to: '22:30',
  startHour: 18.5,
  hours: 4,
}

export const OUTSOURCE = {
  managers: 12,
  avgOnShift: 9.2,
  callAttemptsPerDay: 96,
  messagesPerDay: 118,
  phoneMinutesPerDay: 128,
  activityHoursPerDay: 6.2,
}

export const SPEED = {
  medianFirstTouchMinutes: 8 * 60 + 40,
  answeredIn15Min: 0.06,
  answeredIn3WorkHours: 0.34,
  autoOnlyFirstReply: 0.65,
}

export type FunnelId = 'warm' | 'hot'

export interface FunnelStage {
  label: string
  per100: number
}

export const FUNNELS: Record<FunnelId, { label: string; stages: FunnelStage[] }> = {
  warm: {
    label: 'Тёплые контакты',
    stages: [
      { label: 'Начали диалог', per100: 64 },
      { label: 'Оформили заказ или внесли деньги', per100: 18 },
      { label: 'Полностью оплатили за 14 дней', per100: 7 },
    ],
  },
  hot: {
    label: 'Горячие заявки',
    stages: [
      { label: 'Начали диалог', per100: 82 },
      { label: 'Оформили заказ или внесли деньги', per100: 61 },
      { label: 'Полностью оплатили за 14 дней', per100: 43 },
    ],
  },
}

export const STAFFING = {
  // Useful work hours the current (August) flow needs per day.
  baseHoursPerDay: 48,
  baseWarmPerDay: 176,
  usefulHoursPerShift: 7,
  workDaysPerWeek: 7,
  shiftsPerEmployee: 6,
}
