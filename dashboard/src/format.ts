const NBSP = ' '

export function num(x: number, digits = 0): string {
  return x.toLocaleString('ru-RU', { minimumFractionDigits: digits, maximumFractionDigits: digits })
}

/** Like num(), but drops a trailing ",0". */
export function numTrim(x: number, maxDigits = 1): string {
  return x.toLocaleString('ru-RU', { maximumFractionDigits: maxDigits })
}

export function pct(share: number, digits = 0): string {
  return `${num(share * 100, digits)}${NBSP}%`
}

export function signedPct(share: number): string {
  const sign = share > 0 ? '+' : share < 0 ? '−' : ''
  return `${sign}${num(Math.abs(share) * 100, 0)}${NBSP}%`
}

export function hours(h: number, digits = 1): string {
  return `${numTrim(h, digits)}${NBSP}ч`
}

export function plural(n: number, one: string, few: string, many: string): string {
  const n10 = n % 10
  const n100 = n % 100
  if (n10 === 1 && n100 !== 11) return one
  if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return few
  return many
}
