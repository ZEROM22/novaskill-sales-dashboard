import { OUTSOURCE, SPEED } from '../data'
import { pct, numTrim } from '../format'
import { staffPlan } from '../model'
import { DayStrip } from './DayStrip'

interface Props {
  onShowRecommendation: () => void
}

export function Hero({ onShowRecommendation }: Props) {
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
            {plan.headcountWithReserve}&nbsp;человек при&nbsp;6&nbsp;сменах в&nbsp;неделю, как в&nbsp;условиях задачи; при&nbsp;графике
            5/2&nbsp;—&nbsp;{fiveTwo.headcountWithReserve}.
          </p>
          <p className="hero-lead">
            Людей у&nbsp;подрядчика хватает, не&nbsp;хватает скорости: большинство заявок приходит вечером,
            а&nbsp;первый ответ приходит через треть суток. Это решается графиком и&nbsp;правилами работы, которые
            можно контролировать только в&nbsp;своей команде.
          </p>
          <button type="button" className="btn btn-primary" onClick={onShowRecommendation}>
            Показать рекомендацию
          </button>
        </div>

        <DayStrip />

        <dl className="hero-facts">
          <div className="fact fact-main">
            <dt>отвечают за&nbsp;15&nbsp;минут</dt>
            <dd>{pct(SPEED.answeredIn15Min)}</dd>
          </div>
          <div className="fact">
            <dt>менеджеров в&nbsp;смене нужно при&nbsp;{numTrim(OUTSOURCE.avgOnShift)} у&nbsp;подрядчика</dt>
            <dd>{numTrim(plan.neededOnShift)}</dd>
          </div>
          <div className="fact">
            <dt>горячие заявки оплачивают чаще тёплых контактов</dt>
            <dd>в&nbsp;6&nbsp;раз</dd>
          </div>
        </dl>
      </div>
    </section>
  )
}
