import { formatJalaliDate } from '@/utils/localization'

export function formatHomeDate(value?: string) {
  if (!value) return undefined
  const date = new Date(value)
  return Number.isFinite(date.getTime()) ? formatJalaliDate(date) : undefined
}
