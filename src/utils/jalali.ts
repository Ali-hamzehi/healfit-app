import { normalizeDigits } from './localization'

const civilCalendar = new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', {
  timeZone: 'Asia/Tehran',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
})
const dayMs = 86_400_000

function civilDay(timestamp: number): number {
  const parts = civilCalendar.formatToParts(timestamp)
  const part = (type: 'year' | 'month' | 'day') =>
    Number(parts.find((item) => item.type === type)?.value)
  return part('year') * 10_000 + part('month') * 100 + part('day')
}

export function parseJalaliDate(input: string) {
  const match = /^(\d{1,4})\s*[-/]\s*(\d{1,2})\s*[-/]\s*(\d{1,2})$/.exec(
    normalizeDigits(input).trim(),
  )
  if (!match)
    return { error: 'تاریخ را به ترتیب سال، ماه و روز وارد کنید.' } as const
  const [, y = '', m = '', d = ''] = match
  const year = Number(y)
  const month = Number(m)
  const day = Number(d)
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > 31)
    return { error: 'این تاریخ در تقویم شمسی معتبر نیست.' } as const

  const target = year * 10_000 + month * 100 + day
  // Each UTC noon maps to exactly one civil day in Tehran. Search across
  // the Gregorian years that can contain the requested Persian year.
  let start = Date.UTC(year + 621, 0, 1, 12)
  let end = Date.UTC(year + 622, 11, 31, 12)
  while (start <= end) {
    const mid = start + Math.floor((end - start) / dayMs / 2) * dayMs
    const candidate = civilDay(mid)
    if (candidate === target) {
      return {
        value: [
          y.padStart(4, '0'),
          m.padStart(2, '0'),
          d.padStart(2, '0'),
        ].join('-'),
      } as const
    }
    if (candidate < target) start = mid + dayMs
    else end = mid - dayMs
  }
  return { error: 'این تاریخ در تقویم شمسی معتبر نیست.' } as const
}

export function parseJalaliBirthDate(input: string, now = Date.now()) {
  const parsed = parseJalaliDate(input)
  if (parsed.value && Number(parsed.value.replaceAll('-', '')) > civilDay(now))
    return { error: 'تاریخ تولد نمی‌تواند در آینده باشد.' } as const
  return parsed
}

export function ageAt(birthDate: string, now = Date.now()) {
  const parsed = parseJalaliBirthDate(birthDate, now)
  if ('error' in parsed) return undefined
  return Math.floor(
    (civilDay(now) - Number(parsed.value.replaceAll('-', ''))) / 10_000,
  )
}
