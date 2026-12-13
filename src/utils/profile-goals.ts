import type { Goal } from '@/services/authentication'

export const goalNames: Record<Goal, string> = {
  'weight-loss': 'کاهش وزن',
  'weight-gain': 'افزایش وزن',
  sports: 'تغذیه ورزشی',
  metabolic: 'سلامت متابولیک',
  bariatric: 'جراحی چاقی',
  other: 'سایر',
}
