import { describe, expect, it } from 'vitest'
import {
  formatJalaliDate,
  formatToman,
  normalizeDigits,
  patientReference,
  consentVersionLabel,
} from '@/utils/localization'

describe('Persian localization', () => {
  it('normalizes Persian and Arabic-Indic digits while preserving Latin input and separators', () => {
    expect(normalizeDigits('۰۱۲۳۴۵۶۷۸۹ / ٠١٢٣٤٥٦٧٨٩ / 0123456789')).toBe(
      '0123456789 / 0123456789 / 0123456789',
    )
  })

  it('uses the Tehran calendar day at a UTC day boundary', () => {
    expect(formatJalaliDate(new Date('2024-03-19T20:29:59Z'))).toBe(
      '۲۹ اسفند ۱۴۰۲',
    )
    expect(formatJalaliDate(new Date('2024-03-19T20:30:00Z'))).toBe(
      '۱ فروردین ۱۴۰۳',
    )
  })

  it('formats integer Tomans with Persian digits and grouping', () => {
    expect(formatToman(1_250_037)).toBe('۱٬۲۵۰٬۰۳۷ تومان')
    expect(formatToman(0)).toBe('۰ تومان')
  })

  it('formats the complete identifier and preserves existing legacy references', () => {
    const first = patientReference('HF-00112233-4455-6677-8899-aabbccddeeff')
    const second = patientReference('HF-00112233-4455-6677-8899-aabbccddeefe')
    expect(first).toMatch(/^HF(?:-[0-9A-Z]{5}){5}$/)
    expect(first).not.toBe(second)
    expect(patientReference('HF-140509-0231')).toBe('HF-140509-0231')
    expect(consentVersionLabel('demo-terms-v2')).toBe('نسخهٔ ۲')
  })

  it.each([0.5, Infinity, NaN, Number.MAX_SAFE_INTEGER + 1])(
    'rejects invalid monetary input %s',
    (amount) => {
      expect(() => formatToman(amount)).toThrow(RangeError)
    },
  )
})
