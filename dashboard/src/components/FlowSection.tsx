import { EVENING, LAUNCH, MONTHS, type MonthId } from '../data'
import { num, numTrim, pct, signedPct } from '../format'
import { growth, monthById, monthlyWarm, warmPerHot } from '../model'

interface Props {
  month: MonthId
  onMonthChange: (m: MonthId) => void
}

function Columns({
  title,
  pick,
  month,
  onMonthChange,
  tone,
}: Props & { title: string; pick: (m: (typeof MONTHS)[number]) => number; tone: 'navy' | 'amber' }) {
  const max = Math.max(...MONTHS.map(pick))
  return (
    <div className={`columns columns-${tone}`}>
      <p className="columns-title">{title}</p>
      <div className="columns-plot">
        {MONTHS.map((m) => {
          const v = pick(m)
          return (
            <button
              key={m.id}
              type="button"
              className="column"
              aria-pressed={m.id === month}
              aria-label={`${m.label}: ${v} в день`}
              onClick={() => onMonthChange(m.id)}
            >
              <span className="column-value">{v}</span>
              <span className="column-bar" style={{ height: `${(v / max) * 100}%` }} />
              <span className="column-label">{m.short}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function FlowSection({ month, onMonthChange }: Props) {
  const m = monthById(month)
  const june = MONTHS[0]
  const isJune = m.id === 'jun'
  const launchMax = LAUNCH.peakWarmPerDay
  const launchRows = [
    { label: `Обычный день, ${m.label.toLowerCase()}`, value: m.warmPerDay, tone: 'base' },
    { label: 'День живого запуска, в среднем', value: LAUNCH.avgWarmPerDay, tone: 'launch' },
    { label: 'Пик запуска', value: LAUNCH.peakWarmPerDay, tone: 'peak' },
  ]

  return (
    <section className="section flow" id="flow" aria-labelledby="flow-title">
      <header className="section-head">
        <h2 id="flow-title">Поток почти удвоился за&nbsp;лето</h2>
        <p>Переключите месяц: меняются показатели и&nbsp;подсветка на&nbsp;графиках. Столбцы тоже кликабельны.</p>
      </header>

      <div className="flow-grid">
        <dl className="kpis" aria-live="polite">
          <div className="kpi kpi-lead">
            <dt>Новые тёплые контакты в&nbsp;день, {m.label.toLowerCase()}</dt>
            <dd>
              {m.warmPerDay}
              {!isJune && <span className="delta">{signedPct(growth(june.warmPerDay, m.warmPerDay))} к&nbsp;июню</span>}
            </dd>
          </div>
          <div className="kpi">
            <dt>Горячие заявки в&nbsp;день</dt>
            <dd>
              {m.hotPerDay}
              {!isJune && <span className="delta">{signedPct(growth(june.hotPerDay, m.hotPerDay))}</span>}
            </dd>
          </div>
          <div className="kpi">
            <dt>Тёплых контактов на&nbsp;одну горячую</dt>
            <dd>{numTrim(warmPerHot(m))}</dd>
          </div>
          <div className="kpi">
            <dt>Тёплых контактов за&nbsp;месяц</dt>
            <dd>≈&nbsp;{num(monthlyWarm(m))}</dd>
          </div>
          <div className="kpi">
            <dt>Горячих заявок за&nbsp;месяц</dt>
            <dd>≈&nbsp;{num(m.hotPerDay * m.days)}</dd>
          </div>
        </dl>

        <div className="flow-charts">
          <Columns title="Тёплые контакты в день" pick={(x) => x.warmPerDay} month={month} onMonthChange={onMonthChange} tone="navy" />
          <Columns title="Горячие заявки в день" pick={(x) => x.hotPerDay} month={month} onMonthChange={onMonthChange} tone="amber" />
        </div>
      </div>

      <div className="flow-bottom">
        <div className="launch">
          <h3>
            Пик запуска в&nbsp;{numTrim(LAUNCH.peakWarmPerDay / m.warmPerDay)}&nbsp;раза выше обычного дня ({m.label.toLowerCase()})
          </h3>
          <ul className="hbars">
            {launchRows.map((r) => (
              <li key={r.label} className={`hbar hbar-${r.tone}`}>
                <span className="hbar-label">{r.label}</span>
                <span className="hbar-track">
                  <span className="hbar-fill" style={{ width: `${(r.value / launchMax) * 100}%` }} />
                </span>
                <span className="hbar-value">{r.value}</span>
              </li>
            ))}
          </ul>
          <p className="note">
            Пик длится обычно {LAUNCH.peakDurationDays}&nbsp;дня; горячих заявок в&nbsp;пиковый день — до&nbsp;{LAUNCH.peakHotPerDay}.
          </p>
        </div>

        <div className="evening">
          <p className="evening-big">{pct(EVENING.share)}</p>
          <p>
            контактов приходят с&nbsp;{EVENING.from} до&nbsp;{EVENING.to}: за&nbsp;4&nbsp;часа из&nbsp;24. Отдел работает
            7&nbsp;дней в&nbsp;неделю, значит вечерние смены нужны каждый день.
          </p>
        </div>
      </div>
    </section>
  )
}
