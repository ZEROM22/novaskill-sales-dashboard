import type { CSSProperties } from 'react'
import { EVENING, SPEED } from '../data'
import { pct } from '../format'

// The facade covers 12:00 today to 12:00 tomorrow so the evening and the late reply both fit.
// A column is half an hour, a lit window is one client out of 100.
const START_HOUR = 12
const LEAD_AT = 20.5
const COLS = 48
const ROWS = 8
// Fixed rows for the scattered windows: no visible pattern and the same markup on every render.
const SCATTER = [2, 6, 3, 0, 5, 7, 1, 4, 6, 2, 5, 0, 3, 7, 4, 1, 5, 2, 7, 0, 4, 6, 1, 3]

const at = (hour: number) => ((hour - START_HOUR) / 24) * 100
const pos = (hour: number): CSSProperties => ({ left: `${at(hour)}%` })
const col = (hour: number) => (hour - START_HOUR) * 2

const winStart = EVENING.startHour
const winEnd = winStart + EVENING.hours
const replyAt = LEAD_AT + SPEED.medianFirstTouchMinutes / 60

const evening = Math.round(EVENING.share * 100)
const before = Math.round(((100 - evening) * (winStart - START_HOUR)) / (24 - EVENING.hours))
const after = 100 - evening - before

/** Lit rows for every column. The evening block is full; the brief gives no exact time for the
 *  other contacts, so they are spread evenly and the caption says so. */
const litRows: number[][] = (() => {
  const out: number[][] = Array.from({ length: COLS }, () => [])
  const first = col(winStart)
  const last = col(winEnd)
  for (let i = 0; i < evening; i++) out[first + (i % (last - first))].push(Math.floor(i / (last - first)))
  const scatter = (count: number, from: number, to: number) => {
    for (let i = 0; i < count; i++) {
      out[from + Math.floor(((i + 0.5) * (to - from)) / count)].push(SCATTER[i % SCATTER.length])
    }
  }
  scatter(before, 0, first)
  scatter(after, last, COLS)
  return out
})()

const windowPath = (c: number, rows: number[]) => rows.map((r) => `M${c + 0.13} ${r + 0.14}h.74v.72h-.74z`).join('')
const allRows = Array.from({ length: ROWS }, (_, r) => r)
const darkPath = litRows
  .map((lit, c) => windowPath(c, allRows.filter((r) => !lit.includes(r))))
  .join('')

const TICKS = [
  { h: 12, cls: 'tick-first' },
  { h: 14, cls: 'tick-minor' },
  { h: 16, cls: 'tick-minor' },
  { h: 24, cls: 'tick-minor' },
  { h: 26, cls: 'tick-minor' },
  { h: 28, cls: 'tick-minor' },
  { h: 30, cls: '' },
  { h: 32, cls: 'tick-minor' },
  { h: 34, cls: 'tick-minor' },
  { h: 36, cls: 'tick-last' },
]
const tickLabel = (h: number) => `${String(h % 24).padStart(2, '0')}:00`

export function DayStrip() {
  return (
    <figure className="daystrip">
      <div
        role="img"
        aria-label={`Сутки с 12:00 до 12:00. ${evening} из 100 клиентов приходят с ${EVENING.from} до ${EVENING.to}. Половина клиентов ждёт первого ответа дольше 8 ч 40 мин: для заявки в 20:30 это около 05:10.`}
      >
        <div className="wait" aria-hidden="true">
          <span className="wait-from" style={{ right: `${100 - at(LEAD_AT)}%` }}>
            заявка&nbsp;20:30
          </span>
          <span className="wait-span" style={{ ...pos(LEAD_AT), width: `${at(replyAt) - at(LEAD_AT)}%` }}>
            <b>
              <i>ждёт </i>8&nbsp;ч&nbsp;40&nbsp;мин
            </b>
          </span>
          <span className="wait-to" style={pos(replyAt)}>
            ответ&nbsp;≈&nbsp;05:10
          </span>
        </div>

        {/* Stretched on purpose: columns are time and must match the labels at any width. */}
        <svg className="facade" viewBox={`0 0 ${COLS} ${ROWS}`} preserveAspectRatio="none" aria-hidden="true">
          <path className="win-dark" d={darkPath} />
          {litRows.map(
            (rows, c) =>
              rows.length > 0 && (
                <path key={c} className="win-lit" d={windowPath(c, rows)} style={{ '--c': c } as CSSProperties} />
              ),
          )}
        </svg>

        <div className="hours" aria-hidden="true">
          {TICKS.map((t) => (
            <span key={t.h} className={`tick ${t.cls}`} style={pos(t.h)}>
              {tickLabel(t.h)}
            </span>
          ))}
          <span className="tick tick-evening" style={pos(winStart)}>
            {EVENING.from}
          </span>
          <span className="tick tick-evening" style={pos(winEnd)}>
            {EVENING.to}
          </span>
          <span className="tick-share" style={pos((winStart + winEnd) / 2)}>
            {pct(EVENING.share)}
          </span>
        </div>
      </div>
      <figcaption>
        Горящее окно&nbsp;— один из&nbsp;100&nbsp;клиентов: {evening} приходят за&nbsp;четыре вечерних часа. Остальные
        расставлены равномерно, их&nbsp;точного времени в&nbsp;данных нет.
      </figcaption>
    </figure>
  )
}
