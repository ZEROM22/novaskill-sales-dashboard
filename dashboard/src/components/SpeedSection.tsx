import { OUTSOURCE, SPEED, STAFFING } from '../data'
import { hours, numTrim, pct } from '../format'
import { OUTSOURCE_CAPACITY_HOURS, REPLY_SPLIT } from '../model'
import { WindowGrid } from './WindowGrid'

export function SpeedSection() {
  const phoneHours = OUTSOURCE.phoneMinutesPerDay / 60
  const needShare = STAFFING.baseHoursPerDay / OUTSOURCE_CAPACITY_HOURS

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

          <div className="reply">
            <p className="reply-title">Когда отвечают 100&nbsp;клиентам</p>
            <WindowGrid
              cols={20}
              rows={5}
              groups={[
                { count: REPLY_SPLIT.in15Min, className: 'win-lit' },
                { count: REPLY_SPLIT.in3Hours, className: 'win-dim' },
              ]}
            />
            <ul className="reply-key">
              <li className="reply-lit">
                <b>{REPLY_SPLIT.in15Min}</b>
                <span>за&nbsp;15&nbsp;минут</span>
              </li>
              <li className="reply-dim">
                <b>{REPLY_SPLIT.in3Hours}</b>
                <span>
                  за&nbsp;3&nbsp;рабочих часа, вместе с&nbsp;первыми&nbsp;— {pct(SPEED.answeredIn3WorkHours)}
                </span>
              </li>
              <li className="reply-dark">
                <b>{REPLY_SPLIT.later}</b>
                <span>ещё&nbsp;позже</span>
              </li>
            </ul>
          </div>

          <p className="speed-note">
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
              <dd>{hours(OUTSOURCE.activityHoursPerDay)}</dd>
            </div>
          </dl>

          <div className="capacity">
            <p className="capacity-title">Часов у&nbsp;подрядчика больше, чем нужно</p>
            <ul>
              <li>
                <span className="capacity-bar" style={{ width: '100%' }} aria-hidden="true" />
                <b>≈&nbsp;{hours(OUTSOURCE_CAPACITY_HOURS, 0)}</b> есть: {numTrim(OUTSOURCE.avgOnShift)}&nbsp;человека ×{' '}
                {hours(OUTSOURCE.activityHoursPerDay)}
              </li>
              <li>
                <span
                  className="capacity-bar capacity-need"
                  style={{ width: `${needShare * 100}%` }}
                  aria-hidden="true"
                />
                <b>{hours(STAFFING.baseHoursPerDay)}</b> нужно на&nbsp;текущий поток
              </li>
            </ul>
            <p className="note">
              Но&nbsp;эти часы не&nbsp;совпадают с&nbsp;вечерним потоком и&nbsp;не&nbsp;дают быстрого ответа.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
