interface Props {
  cols: number
  rows: number
  /** Consecutive runs of windows, in reading order; the rest stay unlit. */
  groups: { count: number; className: string }[]
  /** Fills the height set in CSS instead of keeping the window proportions. */
  stretch?: boolean
}

const W = 20
const H = 14
const GAP_X = 5
const GAP_Y = 5

/** One window is one client out of 100. The figures are always repeated as text next to it. */
export function WindowGrid({ cols, rows, groups, stretch }: Props) {
  const total = cols * rows
  const lit = groups.reduce((sum, g) => sum + g.count, 0)
  const cells = [...groups, { count: total - lit, className: 'win-dark' }].flatMap((g) =>
    Array<string>(g.count).fill(g.className),
  )
  return (
    <svg
      className="windows"
      viewBox={`0 0 ${cols * (W + GAP_X) - GAP_X} ${rows * (H + GAP_Y) - GAP_Y}`}
      preserveAspectRatio={stretch ? 'none' : undefined}
      aria-hidden="true"
    >
      {cells.map((cls, i) => (
        <rect
          key={i}
          className={cls}
          x={(i % cols) * (W + GAP_X)}
          y={Math.floor(i / cols) * (H + GAP_Y)}
          width={W}
          height={H}
          rx={1.5}
        />
      ))}
    </svg>
  )
}
