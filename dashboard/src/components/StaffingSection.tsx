import type { CSSProperties } from 'react'
import { EVENING, LAUNCH, OUTSOURCE, STAFFING, type MonthId } from '../data'
import { hours, num, numTrim, pct, plural } from '../format'
import { LAUNCH_NEEDS, loadFor, monthById, staffPlan, type LoadStatus } from '../model'
import { Segmented } from './Segmented'
import { WeekRoster } from './WeekRoster'

export type DayType = 'normal' | 'launch' | 'peak'
export type Schedule = '6' | '5'

interface Props {
  month: MonthId
  managers: number
  onManagersChange: (n: number) => void
  dayType: DayType
  onDayTypeChange: (d: DayType) => void
  schedule: Schedule
  onScheduleChange: (s: Schedule) => void
}

export const MIN_MANAGERS = 2
export const MAX_MANAGERS = 30
// Matches the thumb size in styles.css; keeps the ticks under the thumb centre.
const THUMB_PX = 24
// The utilisation bar shows up to 160 % so a deficit stays visible past the 100 % mark.
const UTIL_MAX = 1.6

const STATUS: Record<LoadStatus, { label: string; text: string }> = {
  deficit: {
    label: 'Дефицит',
    text: 'Работы больше, чем полезных часов в смене: ответы откладываются, заявки остывают.',
  },
  balance: {
    label: 'Баланс',
    text: 'Загрузка 85–100 %: команда справляется, но запаса на всплеск почти нет.',
  },
  reserve: {
    label: 'Резерв',
    text: 'Загрузка ниже 85 %: есть запас на всплески и быстрый ответ, но часть часов простаивает.',
  },
}

function StatusIcon({ status }: { status: LoadStatus }) {
  if (status === 'deficit') {
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M10 2 19 18H1z" fill="currentColor" />
        <path d="M10 8v4.5M10 14.6v.4" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      </svg>
    )
  }
  if (status === 'balance') {
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="9" fill="currentColor" />
        <path d="m6 10.2 2.6 2.6L14.2 7" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <rect x="1" y="1" width="18" height="18" rx="4" fill="currentColor" />
      <path d="M10 5.5v9M5.5 10h9" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export function StaffingSection(p: Props) {
  const m = monthById(p.month)
  const days: Record<DayType, { label: string; warm: number; caption: string }> = {
    normal: { label: 'Обычный день', warm: m.warmPerDay, caption: m.label },
    launch: { label: 'Запуск', warm: LAUNCH.avgWarmPerDay, caption: 'День запуска в среднем' },
    peak: { label: 'Пик запуска', warm: LAUNCH.peakWarmPerDay, caption: 'Пик запуска' },
  }
  const day = days[p.dayType]
  const load = loadFor(day.warm, p.managers)
  const status = STATUS[load.status]
  const plan = staffPlan(Number(p.schedule))
  const scheduleLabel = p.schedule === '6' ? '6 смен в неделю' : 'график 5/2'
  const contactsPerManager = day.warm / p.managers
  // The thumb centre travels from THUMB/2 to width - THUMB/2, so ticks use the same inset.
  const share = (v: number) => (v - MIN_MANAGERS) / (MAX_MANAGERS - MIN_MANAGERS)
  const markerPos = (v: number) => `calc(${THUMB_PX / 2}px + (100% - ${THUMB_PX}px) * ${share(v)})`
  // Near the ends of the track a centred label would run into the −/+ buttons: align it inwards.
  const flagAlign = (v: number) => (share(v) < 0.25 ? 'start' : share(v) > 0.75 ? 'end' : 'center')

  return (
    <section className="section staffing" id="staffing" aria-labelledby="staffing-title">
      <header className="section-head">
        <h2 id="staffing-title">Сколько менеджеров нужно в&nbsp;смене</h2>
        <p>Выберите день и&nbsp;число менеджеров: статус покажет, справится&nbsp;ли смена.</p>
      </header>

      <div className="sim">
        <div className="sim-controls">
          <Segmented
            label="Тип дня"
            value={p.dayType}
            onChange={p.onDayTypeChange}
            options={(Object.keys(days) as DayType[]).map((k) => ({ value: k, label: days[k].label }))}
            className="segmented-fill"
          />

          <p className="sim-day">
            {day.caption}: {day.warm}&nbsp;тёплых контактов, это ≈&nbsp;<strong>{hours(load.hours, 0)}</strong> работы
          </p>

          <div className="slider">
            <label htmlFor="managers">
              Менеджеров в&nbsp;смене: <output htmlFor="managers">{p.managers}</output>
            </label>
            <div className="slider-row">
              <button
                type="button"
                className="step"
                aria-label="Убрать менеджера"
                onClick={() => p.onManagersChange(Math.max(MIN_MANAGERS, p.managers - 1))}
                disabled={p.managers <= MIN_MANAGERS}
              >
                −
              </button>
              <div className="slider-track">
                <input
                  id="managers"
                  type="range"
                  min={MIN_MANAGERS}
                  max={MAX_MANAGERS}
                  step={1}
                  value={p.managers}
                  style={{ '--fill': markerPos(p.managers) } as CSSProperties}
                  onChange={(e) => p.onManagersChange(Number(e.target.value))}
                  aria-valuetext={`${p.managers} менеджеров, ${status.label.toLowerCase()}`}
                />
                {/* The two values can sit close together (6,9 and 9,2), so they are labelled on
                    opposite sides of the track: the contractor above, the need below. */}
                <span className={`flag flag-now flag-${flagAlign(OUTSOURCE.avgOnShift)}`} style={{ left: markerPos(OUTSOURCE.avgOnShift) }}>
                  <span className="flag-text">у&nbsp;подрядчика {numTrim(OUTSOURCE.avgOnShift)}</span>
                </span>
                <span className={`flag flag-need flag-${flagAlign(load.neededOnShift)}`} style={{ left: markerPos(load.neededOnShift) }}>
                  <span className="flag-text">нужно {numTrim(load.neededOnShift)}</span>
                </span>
              </div>
              <button
                type="button"
                className="step"
                aria-label="Добавить менеджера"
                onClick={() => p.onManagersChange(Math.min(MAX_MANAGERS, p.managers + 1))}
                disabled={p.managers >= MAX_MANAGERS}
              >
                +
              </button>
            </div>
          </div>

          <p className="note sim-note">
            Часы работы — оценка: {STAFFING.baseHoursPerDay}&nbsp;ч в&nbsp;обычный день августа, для&nbsp;других дней
            пропорционально числу тёплых контактов.
          </p>
        </div>

        <div className={`sim-result status-${load.status}`} aria-live="polite">
          <p className="status-chip">
            <StatusIcon status={load.status} />
            {status.label}
          </p>
          <p className="sim-load">
            <span className="sim-load-value">{pct(load.utilisation)}</span>
            <span>
              загрузка смены: ≈&nbsp;{hours(load.hours, 0)} работы при&nbsp;{hours(load.availableHours, 0)} доступных
              ({p.managers}&nbsp;{plural(p.managers, 'человек', 'человека', 'человек')} ×{' '}
              {STAFFING.usefulHoursPerShift}&nbsp;ч)
            </span>
          </p>
          <div className="util" aria-hidden="true">
            <span className="util-fill" style={{ width: `${(Math.min(load.utilisation, UTIL_MAX) / UTIL_MAX) * 100}%` }} />
            <span className="util-cap" style={{ left: `${100 / UTIL_MAX}%` }}>
              <span className="util-cap-label">100&nbsp;%</span>
            </span>
          </div>
          <dl className="sim-meta">
            <div>
              <dt>Работы на&nbsp;человека</dt>
              <dd>
                {hours(load.loadPerManager)} из&nbsp;{STAFFING.usefulHoursPerShift}
              </dd>
            </div>
            <div>
              <dt>Контактов на&nbsp;человека</dt>
              <dd>{num(contactsPerManager, 0)}</dd>
            </div>
          </dl>
          <p className="sim-text">{status.text}</p>
        </div>
      </div>

      <div className="ladder-wrap">
        <div className="ladder-head">
          <h3>Штат на&nbsp;текущий поток (август)</h3>
          <Segmented
            label="График сотрудника"
            value={p.schedule}
            onChange={p.onScheduleChange}
            options={[
              { value: '6', label: '6 смен в неделю' },
              { value: '5', label: '5/2' },
            ]}
          />
        </div>
        <ol className="ladder">
          <li>
            <span className="ladder-value">{numTrim(plan.neededOnShift)}</span>
            <span className="ladder-title">Нужно в&nbsp;смене в&nbsp;среднем за&nbsp;день</span>
            <span className="ladder-calc">
              {STAFFING.baseHoursPerDay}&nbsp;ч работы ÷ {STAFFING.usefulHoursPerShift}&nbsp;полезных часов на&nbsp;человека
            </span>
          </li>
          <li>
            <span className="ladder-value">{plan.baseHeadcount}</span>
            <span className="ladder-title">Базовый штат, {scheduleLabel}</span>
            <span className="ladder-calc">
              {numTrim(plan.neededOnShift)} × 7&nbsp;дней ÷ {p.schedule}&nbsp;смен = {numTrim(plan.weeklyShifts / Number(p.schedule))}
            </span>
          </li>
          <li className="ladder-final">
            <span className="ladder-value">{plan.headcountWithReserve}</span>
            <span className="ladder-title">Штат с&nbsp;резервом на&nbsp;отпуска, болезни и&nbsp;вечерний пик</span>
            <span className="ladder-calc">
              Вечером с&nbsp;{EVENING.from} до&nbsp;{EVENING.to}: {STAFFING.baseHoursPerDay}&nbsp;ч × {pct(EVENING.share)} ÷{' '}
              {EVENING.hours}&nbsp;ч ≈&nbsp;{plan.eveningConcurrent}&nbsp;человек одновременно
            </span>
            <span className="ladder-calc">
              {plan.eveningConcurrent} × 7&nbsp;дней ÷ {p.schedule}&nbsp;смен = {numTrim(plan.eveningHeadcountExact)}, округляем
              до&nbsp;{plan.headcountWithReserve}: остаются {plan.spareShiftsPerWeek}&nbsp;смены в&nbsp;неделю на&nbsp;замены
            </span>
          </li>
        </ol>
        <WeekRoster shiftsPerWeek={Number(p.schedule)} />
        <p className="note">
          Пики запусков штатом не&nbsp;закрываются: в&nbsp;средний день запуска нужно ≈&nbsp;{num(LAUNCH_NEEDS.avg)} человек в&nbsp;смене, в&nbsp;пик ≈&nbsp;{num(LAUNCH_NEEDS.peak)}.
          Эти 2&nbsp;дня разумнее отдавать подрядчику или временным операторам.
        </p>
      </div>
    </section>
  )
}
