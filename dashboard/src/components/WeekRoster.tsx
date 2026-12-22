import { plural } from '../format'
import { staffPlan, weekRoster } from '../model'

const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

export function WeekRoster({ shiftsPerWeek }: { shiftsPerWeek: number }) {
  const plan = staffPlan(shiftsPerWeek)
  const people = plan.headcountWithReserve
  const evenings = plan.eveningConcurrent * DAYS.length
  const daysOff = people * (DAYS.length - shiftsPerWeek)

  return (
    <div className="roster">
      <div className="roster-text">
        <h3>
          Как {people}&nbsp;человек закрывают каждый вечер недели
        </h3>
        <ul className="roster-key">
          <li>
            <span className="cell cell-shift" aria-hidden="true" />
            <span>
              <b>{evenings}</b> вечерних смен, по&nbsp;{plan.eveningConcurrent} в&nbsp;день
            </span>
          </li>
          <li>
            <span className="cell cell-spare" aria-hidden="true" />
            <span>
              <b>{plan.spareShiftsPerWeek}</b> {plural(plan.spareShiftsPerWeek, 'смена', 'смены', 'смен')} в&nbsp;запасе
              на&nbsp;отпуска и&nbsp;болезни
            </span>
          </li>
          <li>
            <span className="cell cell-off" aria-hidden="true" />
            <span>
              <b>{daysOff}</b> {plural(daysOff, 'выходной', 'выходных', 'выходных')}
            </span>
          </li>
        </ul>
        <p className="note">Пример расстановки: столбец&nbsp;— один менеджер, строка&nbsp;— день.</p>
      </div>
      <div className="roster-grid" aria-hidden="true">
        {weekRoster(shiftsPerWeek).map((day, d) => (
          <div className="roster-row" key={DAYS[d]}>
            <span className="roster-day">{DAYS[d]}</span>
            {day.map((c, i) => (
              <span key={i} className={`cell cell-${c}`} />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
