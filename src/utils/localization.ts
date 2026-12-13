const persianLocale = 'fa-IR-u-nu-arabext'

const tomanNumber = new Intl.NumberFormat(persianLocale, {
  maximumFractionDigits: 0,
})
const jalaliDate = new Intl.DateTimeFormat(persianLocale, {
  calendar: 'persian',
  timeZone: 'Asia/Tehran',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
})

export const persianNumber = new Intl.NumberFormat(persianLocale)

export function normalizeDigits(value: string): string {
  const persianZero = '۰'.charCodeAt(0)
  const arabicIndicZero = '٠'.charCodeAt(0)

  return value.replace(/[۰-۹٠-٩]/g, (digit) => {
    const code = digit.charCodeAt(0)
    return String(code - (code >= persianZero ? persianZero : arabicIndicZero))
  })
}

export function formatJalaliDate(date: Date): string {
  return jalaliDate.format(date)
}

export function toPersianDigits(value: string): string {
  return value.replace(/[0-9]/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'.charAt(Number(digit)))
}

export function formatToman(amount: number): string {
  if (!Number.isSafeInteger(amount)) {
    throw new RangeError('Toman amounts must be safe integers')
  }

  return `${tomanNumber.format(amount)} تومان`
}
