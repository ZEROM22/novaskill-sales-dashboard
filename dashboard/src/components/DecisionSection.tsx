import { num } from '../format'
import { LAUNCH_NEEDS, staffPlan } from '../model'

export function DecisionSection() {
  const six = staffPlan(6)
  const five = staffPlan(5)

  return (
    <section className="section decision" id="decision" aria-labelledby="decision-title" tabIndex={-1}>
      <header className="section-head">
        <p className="decision-kicker">Решение</p>
        <h2 id="decision-title">
          Переходить на&nbsp;собственный отдел поэтапно: {six.headcountWithReserve} менеджеров, вечерние смены,
          пики на&nbsp;подряде
        </h2>
      </header>

      <div className="decision-grid">
        <div className="decision-why">
          <h3>Почему</h3>
          <ul>
            <li>
              Подрядчик теряет время, а&nbsp;не&nbsp;людей: 9,2 менеджера в&nbsp;смене при&nbsp;потребности 6,9, но&nbsp;медиана
              первого касания 8&nbsp;ч&nbsp;40&nbsp;мин и&nbsp;только 6&nbsp;% ответов за&nbsp;15&nbsp;минут.
            </li>
            <li>
              64&nbsp;% контактов приходят с&nbsp;18:30 до&nbsp;22:30. График смен под&nbsp;это окно и&nbsp;приоритет горячих
              заявок нужно контролировать напрямую.
            </li>
            <li>
              Горячие заявки дают 43 полные оплаты из&nbsp;100 против 7 у&nbsp;тёплых контактов, и&nbsp;их поток вырос
              с&nbsp;9 до&nbsp;18 в&nbsp;день за&nbsp;два месяца.
            </li>
          </ul>
        </div>

        <div className="decision-how">
          <h3>Как</h3>
          <ol className="steps">
            <li>
              <strong>Нанять {six.headcountWithReserve} менеджеров</strong> на&nbsp;график 6&nbsp;смен в&nbsp;неделю
              ({five.headcountWithReserve} при&nbsp;строгом 5/2). Большинство смен&nbsp;— с&nbsp;14:30 до&nbsp;23:00, чтобы
              в&nbsp;окне 18:30–22:30 работали {six.eveningConcurrent} человек.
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
    </section>
  )
}
