import { useState } from 'react'
import type { FunnelId, MonthId } from './data'
import { DecisionSection } from './components/DecisionSection'
import { FlowSection } from './components/FlowSection'
import { FunnelSection } from './components/FunnelSection'
import { Hero } from './components/Hero'
import { RecommendationDialog } from './components/RecommendationDialog'
import { Segmented } from './components/Segmented'
import { SpeedSection } from './components/SpeedSection'
import { StaffingSection, type DayType, type Schedule } from './components/StaffingSection'

const PERIODS: { value: MonthId; label: string }[] = [
  { value: 'jun', label: 'Июнь' },
  { value: 'jul', label: 'Июль' },
  { value: 'aug', label: 'Август' },
]

export default function App() {
  const [month, setMonth] = useState<MonthId>('aug')
  const [funnel, setFunnel] = useState<FunnelId>('warm')
  const [managers, setManagers] = useState(7)
  const [dayType, setDayType] = useState<DayType>('normal')
  const [schedule, setSchedule] = useState<Schedule>('6')
  const [dialogOpen, setDialogOpen] = useState(false)

  const goToDecision = () => {
    setDialogOpen(false)
    const target = document.getElementById('decision')
    if (!target) return
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    target.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' })
    target.focus({ preventScroll: true })
  }

  return (
    <>
      <a className="skip" href="#speed">
        К данным
      </a>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <svg className="brand-mark" viewBox="0 0 26 26" aria-hidden="true">
              <path d="M0 0h7v7H0zM19 0h7v7h-7zM0 9.5h7v7H0zM0 19h7v7H0zM9.5 19h7v7h-7z" className="mark-dark" />
              <path d="M9.5 0h7v7h-7zM9.5 9.5h7v7h-7zM19 9.5h7v7h-7zM19 19h7v7h-7z" className="mark-lit" />
            </svg>
            <p className="brand-text">
              <span className="brand-name">NovaSkill</span>
              <span className="brand-sub">отдел продаж, июнь–август 2026</span>
            </p>
          </div>
          <button type="button" className="btn btn-primary btn-small topbar-cta" onClick={() => setDialogOpen(true)}>
            Показать рекомендацию
          </button>
        </div>
      </header>

      <main>
        <Hero />
        <SpeedSection />

        {/* The period filter sits above, and sticks over, exactly the blocks it changes. */}
        <div className="period-scope">
          <div className="period-bar" role="region" aria-label="Фильтр периода">
            <div className="period-bar-inner">
              <Segmented label="Период" options={PERIODS} value={month} onChange={setMonth} />
              <p className="period-bar-note">Период меняет поток, воронку и&nbsp;расчёт загрузки ниже</p>
            </div>
          </div>
          <FlowSection month={month} onMonthChange={setMonth} />
          <FunnelSection funnel={funnel} onFunnelChange={setFunnel} month={month} />
          <StaffingSection
            month={month}
            managers={managers}
            onManagersChange={setManagers}
            dayType={dayType}
            onDayTypeChange={setDayType}
            schedule={schedule}
            onScheduleChange={setSchedule}
          />
        </div>
        <DecisionSection />
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <p>
            Данные условные, из&nbsp;тестового задания: CRM, телефония и&nbsp;платформа курса, июнь–август 2026. Отдел
            работает 7&nbsp;дней в&nbsp;неделю.
          </p>
          <p>
            Допущения расчёта: текущий поток (август) требует ≈&nbsp;48&nbsp;ч полезной работы в&nbsp;день, менеджер даёт
            ≈&nbsp;7&nbsp;полезных часов за&nbsp;смену, сотрудник работает 6&nbsp;смен в&nbsp;неделю. Для других месяцев
            и&nbsp;дней запуска часы пересчитаны пропорционально числу тёплых контактов. Статус загрузки: выше 100&nbsp;% —
            дефицит, 85–100&nbsp;% — баланс, ниже 85&nbsp;% — резерв.
          </p>
        </div>
      </footer>

      <RecommendationDialog open={dialogOpen} onClose={() => setDialogOpen(false)} onGoToDecision={goToDecision} />
    </>
  )
}
