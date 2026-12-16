import { useSyncExternalStore } from 'react'
import { EVENING, SPEED } from '../data'

// The strip covers 12:00 today to 12:00 tomorrow so the evening window and the late reply fit.
const START_HOUR = 12
const LEAD_AT = 20.5

const COMPACT_QUERY = '(max-width: 640px)'
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(COMPACT_QUERY)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}
const isCompact = () => window.matchMedia(COMPACT_QUERY).matches

const tickLabel = (h: number) => `${String(h % 24).padStart(2, '0')}:00`

export function DayStrip() {
  const compact = useSyncExternalStore(subscribe, isCompact, () => false)

  // Compact mode keeps the viewBox close to the real pixel width so text stays legible on phones.
  const W = compact ? 360 : 1000
  const PAD = compact ? 14 : 24
  const AXIS_Y = compact ? 140 : 130
  const ticks = compact ? [12, 18, 24, 30, 36] : [12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36]
  const H = AXIS_Y + 58
  const x = (hour: number) => PAD + ((hour - START_HOUR) / 24) * (W - PAD * 2)

  const winStart = EVENING.startHour
  const winEnd = winStart + EVENING.hours
  const replyAt = LEAD_AT + SPEED.medianFirstTouchMinutes / 60
  const x1 = x(LEAD_AT)
  const x2 = x(replyAt)
  const winMid = (x(winStart) + x(winEnd)) / 2
  const winTop = AXIS_Y - 78
  const winRight = x(winEnd)
  // The wait arc leaves the evening window at a defined point instead of sliding out from under
  // its corner: from the top edge above the lead on desktop, from the right edge on phones,
  // where the label sits above the narrow window.
  const arcPath = compact
    ? `M ${winRight} ${AXIS_Y - 39} C ${x2} ${AXIS_Y - 39}, ${x2} ${AXIS_Y - 39}, ${x2} ${AXIS_Y}`
    : `M ${x1} ${winTop} C ${x1} 6, ${x2} 6, ${x2} ${AXIS_Y}`

  return (
    <figure className={`daystrip ${compact ? 'daystrip-compact' : ''}`}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Сутки с 12:00 до 12:00. Окно 18:30–22:30 содержит 64 % контактов. Заявка в 20:30 при медиане первого касания 8 ч 40 мин получает ответ около 05:10."
      >
        <path d={arcPath} className="ds-arc" />
        <rect x={x(winStart)} y={winTop} width={winRight - x(winStart)} height={78} className="ds-window" rx={4} />
        <text x={winMid} y={AXIS_Y - 42} className="ds-window-pct" textAnchor="middle">
          64 %
        </text>
        {/* On phones the 4-hour window is ~55 px wide, too narrow for a legible label inside it. */}
        {compact ? (
          <text x={winMid} y={AXIS_Y - 86} className="ds-window-label ds-window-label-out" textAnchor="middle">
            контактов
          </text>
        ) : (
          <text x={winMid} y={AXIS_Y - 20} className="ds-window-label" textAnchor="middle">
            контактов
          </text>
        )}

        <line x1={PAD} x2={W - PAD} y1={AXIS_Y} y2={AXIS_Y} className="ds-axis" />
        {ticks.map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={AXIS_Y} y2={AXIS_Y + 6} className="ds-axis" />
            <text x={x(t)} y={AXIS_Y + 24} textAnchor="middle" className="ds-tick">
              {tickLabel(t)}
            </text>
          </g>
        ))}

        <text x={(winRight + x2) / 2} y={compact ? AXIS_Y - 50 : AXIS_Y - 52} textAnchor="middle" className="ds-arc-label">
          8 ч 40 мин
        </text>
        <circle cx={x1} cy={AXIS_Y} r={6} className="ds-lead" />
        <circle cx={x2} cy={AXIS_Y} r={6} className="ds-reply" />
        <text x={x1} y={AXIS_Y + 50} textAnchor="middle" className="ds-lead-label">
          заявка 20:30
        </text>
        <text x={x2} y={AXIS_Y + 50} textAnchor="middle" className="ds-reply-label">
          ответ ≈ 05:10
        </text>
      </svg>
      <figcaption>
        Так выглядит медиана первого касания 8&nbsp;ч&nbsp;40&nbsp;мин для&nbsp;заявки, пришедшей в&nbsp;20:30: ответ
        глубокой ночью. За&nbsp;15&nbsp;минут сейчас отвечают только 6&nbsp;% контактов.
      </figcaption>
    </figure>
  )
}
