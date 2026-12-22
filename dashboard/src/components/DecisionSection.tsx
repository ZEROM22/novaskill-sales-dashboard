import { EVENING, OUTSOURCE } from '../data'
import { num, numTrim, pct } from '../format'
import { LAUNCH_NEEDS, staffPlan } from '../model'

export function DecisionSection() {
  const six = staffPlan(6)
  const five = staffPlan(5)

  return (
    <section className="decision" id="decision" aria-labelledby="decision-title" tabIndex={-1}>
      <div className="decision-inner">
        <header className="section-head">
          <p className="decision-kicker">Решение</p>
          <h2 id="decision-title">
            Переходить на&nbsp;собственный отдел поэтапно: {six.headcountWithReserve}&nbsp;менеджеров, вечерние смены,
            пики на&nbsp;подряде
          </h2>
        </header>

        <div className="decision-grid">
          <div className="decision-why">
            <h3>Почему</h3>
            <ul>
              <li>
                <b>8&nbsp;ч&nbsp;40&nbsp;мин</b>
                и&nbsp;дольше ждёт первого ответа половина клиентов. Людей подрядчику хватает: в&nbsp;смене{' '}
                {numTrim(OUTSOURCE.avgOnShift)}&nbsp;менеджера при&nbsp;потребности {numTrim(six.neededOnShift)}.
              </li>
              <li>
                <b>{pct(EVENING.share)}</b>
                контактов приходят с&nbsp;{EVENING.from} до&nbsp;{EVENING.to}. График смен под&nbsp;это окно
                и&nbsp;приоритет горячих заявок нужно контролировать напрямую.
              </li>
              <li>
                <b>43 против 7</b>
                полных оплат из&nbsp;100 дают горячие заявки и&nbsp;тёплые контакты. Поток горячих вырос с&nbsp;9
                до&nbsp;18 в&nbsp;день за&nbsp;два месяца.
              </li>
            </ul>
          </div>

          <div className="decision-how">
            <h3>Как</h3>
            <ol className="steps">
              <li>
                <strong>Нанять {six.headcountWithReserve} менеджеров.</strong> График&nbsp;— 6&nbsp;смен в&nbsp;неделю,
                при&nbsp;строгом 5/2 понадобится {five.headcountWithReserve}. Большинство смен&nbsp;— с&nbsp;14:30
                до&nbsp;23:00, чтобы в&nbsp;окне {EVENING.from}–{EVENING.to} работали {six.eveningConcurrent}&nbsp;человек.
              </li>
              <li>
                <strong>Месяц работать параллельно с&nbsp;подрядчиком.</strong> Цель пилота: горячим заявкам первый ответ
                человека за&nbsp;15&nbsp;минут, автоматика только приветствует и&nbsp;передаёт диалог менеджеру.
              </li>
              <li>
                <strong>Пики запусков не&nbsp;закрывать наймом.</strong> На&nbsp;2&nbsp;дня запуска нужно ≈&nbsp;
                {num(LAUNCH_NEEDS.avg)}–{num(LAUNCH_NEEDS.peak)} человек в&nbsp;смене: оставить подрядчика или временных
                операторов только на&nbsp;эти дни.
              </li>
            </ol>
          </div>
        </div>

        <div className="decision-cost">
          <h3>Что ещё нужно посчитать: деньги</h3>
          <p>
            Стоимости в&nbsp;исходных данных нет, поэтому здесь она не&nbsp;посчитана. Чтобы сравнить варианты, нужны три
            цифры: сколько подрядчик получает в&nbsp;месяц, во&nbsp;сколько обходится один свой менеджер с&nbsp;налогами
            и&nbsp;обучением и&nbsp;каков средний чек.
          </p>
        </div>
      </div>
    </section>
  )
}
