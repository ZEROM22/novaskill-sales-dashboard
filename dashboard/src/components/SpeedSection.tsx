import { OUTSOURCE, SPEED, STAFFING } from '../data'
import { numTrim, pct } from '../format'
import { OUTSOURCE_CAPACITY_HOURS } from '../model'

const speedRows = [
  { label: 'Ответ за 15 минут', share: SPEED.answeredIn15Min },
  { label: 'Ответ за 3 рабочих часа', share: SPEED.answeredIn3WorkHours },
]

export function SpeedSection() {
  const phoneHours = OUTSOURCE.phoneMinutesPerDay / 60

  return (
    <section className="section speed" id="speed" aria-labelledby="speed-title">
      <header className="section-head">
        <h2 id="speed-title">Проблема в&nbsp;скорости, а&nbsp;не&nbsp;в&nbsp;количестве людей</h2>
      </header>

      <div className="speed-grid">
        <div className="speed-main">
          <p className="speed-median">
            <span className="speed-median-value">8&nbsp;ч&nbsp;40&nbsp;мин</span>
            <span>
              столько и&nbsp;дольше ждёт первого ответа половина клиентов (медиана). Цель после перехода&nbsp;—
              15&nbsp;минут для&nbsp;горячих заявок.
            </span>
          </p>
          <ul className="share-bars">
            {speedRows.map((r) => (
              <li key={r.label}>
                <span className="share-label">{r.label}</span>
                <span className="share-track" aria-hidden="true">
                  <span className="share-fill" style={{ width: `${r.share * 100}%` }} />
                </span>
                <span className="share-value">{pct(r.share)}</span>
              </li>
            ))}
          </ul>
          <p className="note">
            На&nbsp;{pct(SPEED.autoOnlyFirstReply)} входящих сообщений сначала отвечает только автоматика; человек
            подключается позже или не&nbsp;подключается вовсе.
          </p>
        </div>

        <div className="contractor">
          <h3>Подрядчик сегодня</h3>
          <dl className="contractor-list">
            <div>
              <dt>менеджеров в&nbsp;штате</dt>
              <dd>{OUTSOURCE.managers}</dd>
            </div>
            <div>
              <dt>в&nbsp;смене в&nbsp;среднем</dt>
              <dd>{numTrim(OUTSOURCE.avgOnShift)}</dd>
            </div>
            <div>
              <dt>попыток звонка на&nbsp;человека в&nbsp;день</dt>
              <dd>{OUTSOURCE.callAttemptsPerDay}</dd>
            </div>
            <div>
              <dt>сообщений на&nbsp;человека в&nbsp;день</dt>
              <dd>{OUTSOURCE.messagesPerDay}</dd>
            </div>
            <div>
              <dt>на&nbsp;телефоне, включая гудки</dt>
              <dd>≈&nbsp;{numTrim(phoneHours)}&nbsp;ч</dd>
            </div>
            <div>
              <dt>зафиксированной активности на&nbsp;человека</dt>
              <dd>{numTrim(OUTSOURCE.activityHoursPerDay)}&nbsp;ч</dd>
            </div>
          </dl>
          <p className="callout">
            {numTrim(OUTSOURCE.avgOnShift)} человека × {numTrim(OUTSOURCE.activityHoursPerDay)}&nbsp;ч ≈{' '}
            <strong>{numTrim(OUTSOURCE_CAPACITY_HOURS, 0)}&nbsp;ч</strong> активности в&nbsp;день при&nbsp;потребности{' '}
            <strong>{STAFFING.baseHoursPerDay}&nbsp;ч</strong>. Часов достаточно, но&nbsp;они не&nbsp;совпадают с&nbsp;вечерним
            потоком и&nbsp;не&nbsp;дают быстрого ответа.
          </p>
        </div>
      </div>
    </section>
  )
}
