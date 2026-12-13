import { goals, type Profile } from '@/services/authentication'
import { parseJalaliBirthDate } from '@/utils/jalali'
import { normalizeDigits } from '@/utils/localization'

export function normalizeMobile(value: string) {
  const compact = normalizeDigits(value).trim().replace(/[\s-]/g, '')
  if (/^09\d{9}$/.test(compact)) return compact
  if (/^\+989\d{9}$/.test(compact)) return '0' + compact.slice(3)
  return undefined
}

export function validateProfile(profile: Profile, now = Date.now()) {
  const errors: Partial<Record<keyof Profile, string>> = {}
  const value = {
    ...profile,
    firstName: profile.firstName.trim(),
    lastName: profile.lastName.trim(),
  }
  if (!value.firstName) errors.firstName = 'نام خود را وارد کنید.'
  if (value.gender && value.gender !== 'male' && value.gender !== 'female')
    errors.gender = 'یکی از گزینه‌های جنسیت را انتخاب کنید.'
  if (value.birthDate.trim()) {
    const date = parseJalaliBirthDate(value.birthDate, now)
    if ('error' in date) errors.birthDate = date.error
    else value.birthDate = date.value
  } else value.birthDate = ''
  if (!value.goal || !goals.includes(value.goal))
    errors.goal = 'هدف اصلی خود را انتخاب کنید.'
  return { errors, value }
}

export function remainingSeconds(deadline: number, now: number) {
  return Math.max(0, Math.ceil((deadline - now) / 1000))
}
