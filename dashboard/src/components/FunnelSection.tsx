import { FUNNELS, type FunnelId, type MonthId } from '../data'
import { numTrim } from '../format'
import { funnelPerDay, monthById } from '../model'
import { Segmented } from './Segmented'
import { WindowGrid } from './WindowGrid'

interface Props {
  funnel: FunnelId
  onFunnelChange: (f: FunnelId) => void
  month: MonthId
}

export function FunnelSection({ funnel, onFunnelChange, month }: Props) {
  const f = FUNNELS[funnel]
  const other = FUNNELS[funnel === 'warm' ? 'hot' : 'warm']
  const m = monthById(month)
  const perDay = funnel === 'warm' ? m.warmPerDay : m.hotPerDay
  const stages = [{ label: 'Пришли', per100: 100 }, ...f.stages]
  const otherStages = [{ label: 'Пришли', per100: 100 }, ...other.stages]
  const paid = f.stages.at(-1)!.per100

  return (
    <section className="section funnel" id="funnel" aria-labelledby="funnel-title">
      <header className="section-head section-head-row">
        <div className="section-head-text">
          <h2 id="funnel-title">Горячую заявку нельзя заставлять ждать</h2>
          <p>
            Из&nbsp;100 горячих заявок полностью оплачивают 43, из&nbsp;100 тёплых контактов&nbsp;— 7.
          </p>
        </div>
        <Segmented
          label="Воронка"
          value={funnel}
          onChange={onFunnelChange}
          options={[
            { value: 'warm', label: 'Тёплые контакты' },
            { value: 'hot', label: 'Горячие заявки' },
          ]}
        />
      </header>

      <div className="funnel-grid">
        <div className="funnel-panel">
          <ul className="legend" aria-label="Обозначения">
            <li>
              <span className={`key key-${funnel}`} aria-hidden="true" />
              {f.label}
            </li>
            <li>
              <span className={`key key-thin key-${other === FUNNELS.warm ? 'warm' : 'hot'}`} aria-hidden="true" />
              {other.label}, для&nbsp;сравнения
            </li>
          </ul>
          <ol className={`funnel-bars funnel-${funnel}`} aria-live="polite">
            {stages.map((s, i) => (
              <li key={s.label}>
                <span className="funnel-label">{s.label}</span>
                <span className="funnel-track">
                  <span className="funnel-fill" style={{ width: `${s.per100}%` }} />
                </span>
                <span className="funnel-other" style={{ width: `${otherStages[i].per100}%` }} aria-hidden="true" />
                <span className="funnel-value">
                  {s.per100}
                  <small> из 100</small>
                </span>
                <span className="funnel-day">
                  ≈&nbsp;{numTrim(funnelPerDay(perDay, s.per100), 0)} в&nbsp;день
                </span>
              </li>
            ))}
          </ol>
        </div>

        <aside className="funnel-aside">
          <p className="funnel-big">{paid}&nbsp;%</p>
          <p>
            {funnel === 'warm'
              ? 'тёплых контактов доходят до полной оплаты за 14 дней.'
              : 'горячих заявок доходят до полной оплаты за 14 дней.'}
          </p>
          <WindowGrid cols={10} rows={10} groups={[{ count: paid, className: `win-${funnel}` }]} />
          <p className="note">
            Расчёт «в&nbsp;день» — для потока за&nbsp;{m.label.toLowerCase()}: {perDay}{' '}
            {funnel === 'warm' ? 'тёплых контактов' : 'горячих заявок'} в&nbsp;день. Меняется переключателем периода.
          </p>
        </aside>
      </div>
    </section>
  )
}
