import { OUTSOURCE, SPEED } from '../data'
import { pct, numTrim } from '../format'
import { HOT_TO_WARM_PAID, staffPlan } from '../model'
import { DayStrip } from './DayStrip'

export function Hero() {
  const plan = staffPlan(6)
  const fiveTwo = staffPlan(5)

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-inner">
        <div className="hero-copy">
          <p className="hero-question">Переходить ли от аутсорсинга к собственному отделу продаж?</p>
          <h1 id="hero-title">
            Да. Свой отдел из&nbsp;{plan.headcountWithReserve} менеджеров со&nbsp;сменами под&nbsp;вечерний поток
          </h1>
          <p className="hero-schedule">
            {plan.headcountWithReserve}&nbsp;человек при&nbsp;6&nbsp;сменах в&nbsp;неделю или&nbsp;{fiveTwo.headcountWithReserve}{' '}
            при&nbsp;графике&nbsp;5/2.
          </p>
          <p className="hero-lead">
            Людей у&nbsp;подрядчика хватает, не&nbsp;хватает скорости: большинство заявок приходит вечером,
            а&nbsp;первый ответ приходит через треть суток. Это решается графиком и&nbsp;правилами работы, которые
            можно контролировать только в&nbsp;своей команде.
          </p>
        </div>

        <DayStrip />

        <dl className="hero-facts">
          <div className="fact fact-main">
            <dt>клиентов получают ответ за&nbsp;15&nbsp;минут</dt>
            <dd>{pct(SPEED.answeredIn15Min)}</dd>
          </div>
          <div className="fact">
            <dt>менеджера нужно в&nbsp;смене, у&nbsp;подрядчика сейчас {numTrim(OUTSOURCE.avgOnShift)}</dt>
            <dd>{numTrim(plan.neededOnShift)}</dd>
          </div>
          <div className="fact">
            <dt>чаще оплачивают горячие заявки, чем тёплые контакты</dt>
            <dd>в&nbsp;{numTrim(HOT_TO_WARM_PAID, 0)}&nbsp;раз</dd>
          </div>
        </dl>
      </div>
    </section>
  )
}
