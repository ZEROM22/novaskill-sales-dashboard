import { EVENING, LAUNCH, MONTHS, type MonthId } from '../data'
import { num, numTrim, pct, signedPct } from '../format'
import { growth, monthById, monthlyWarm, warmPerHot } from '../model'
import { WindowGrid } from './WindowGrid'

interface Props {
  month: MonthId
  onMonthChange: (m: MonthId) => void
}

// Neutral colour on purpose: more leads is neither good nor bad for this decision, it is load.
function Delta({ value }: { value: number }) {
  return (
    <span className="delta">
      <span aria-hidden="true">{value >= 0 ? '↑' : '↓'}</span> {signedPct(value)} к&nbsp;июню
    </span>
  )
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
              <span className="column-area" aria-hidden="true">
                <span className="column-bar" style={{ height: `${(v / max) * 100}%` }}>
                  <span className="column-value">{v}</span>
                </span>
              </span>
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
    { label: `Обычный день, ${m.label.toLowerCase()}`, value: m.warmPerDay },
    { label: 'День живого запуска, в среднем', value: LAUNCH.avgWarmPerDay },
    { label: 'Пик запуска', value: LAUNCH.peakWarmPerDay },
  ]

  return (
    <section className="section flow" id="flow" aria-labelledby="flow-title">
      <header className="section-head">
        <h2 id="flow-title">Поток почти удвоился за&nbsp;лето</h2>
        <p>Выбранный месяц выделен цветом; месяц можно выбрать и&nbsp;кликом по&nbsp;столбцу.</p>
      </header>

      <div className="flow-grid">
        <dl className="kpis" aria-live="polite">
          <div className="kpi kpi-lead">
            <dt>Новые тёплые контакты в&nbsp;день, {m.label.toLowerCase()}</dt>
            <dd>
              {m.warmPerDay}
              {!isJune && <Delta value={growth(june.warmPerDay, m.warmPerDay)} />}
            </dd>
          </div>
          <div className="kpi">
            <dt>Горячие заявки в&nbsp;день</dt>
            <dd>
              {m.hotPerDay}
              {!isJune && <Delta value={growth(june.hotPerDay, m.hotPerDay)} />}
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
          <p className="flow-charts-note">У&nbsp;каждого графика своя шкала от&nbsp;нуля: горячих заявок в&nbsp;≈10&nbsp;раз меньше.</p>
        </div>
      </div>

      <div className="flow-bottom">
        <div className="launch">
          <h3>
            Пик запуска в&nbsp;{numTrim(LAUNCH.peakWarmPerDay / m.warmPerDay)}&nbsp;раза выше обычного дня ({m.label.toLowerCase()})
          </h3>
          <p className="note">Новые тёплые контакты в&nbsp;день</p>
          <ul className="hbars">
            {launchRows.map((r) => (
              <li key={r.label} className="hbar">
                <span className="hbar-label">{r.label}</span>
                <span className="hbar-plot">
                  <span className="hbar-fill" style={{ width: `calc((100% - 3.5em) * ${r.value / launchMax})` }} />
                  <span className="hbar-value">{r.value}</span>
                </span>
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
          <div className="evening-day" aria-hidden="true">
            <WindowGrid
              cols={48}
              rows={1}
              stretch
              groups={[
                { count: EVENING.startHour * 2, className: 'win-dark' },
                { count: EVENING.hours * 2, className: 'win-lit' },
              ]}
            />
            <span>00:00</span>
            <span>24:00</span>
          </div>
        </div>
      </div>
    </section>
  )
}
