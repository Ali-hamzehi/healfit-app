import { useEffect } from 'react'
import { useStageQuery } from '@/features/doctors/use-stage-query'
import type {
  NutritionError,
  NutritionScope,
  NutritionService,
  NutritionVersion,
} from '@/services/nutrition'

export type NutritionContext = {
  service: NutritionService
  scope: NutritionScope
}

export const mimeLabel: Record<NutritionVersion['document']['mime'], string> = {
  'application/pdf': 'PDF',
  'image/png': 'PNG',
  'image/jpeg': 'JPEG',
}

export const nutritionErrorCopy: Record<NutritionError, string> = {
  forbidden: 'دسترسی به این مورد امکان‌پذیر نیست.',
  unavailable: 'این مورد در دسترس نیست.',
  recalled: 'این نسخه از دسترس خارج شده است.',
  missing: 'فایل این نسخه در دسترس نیست.',
  'reference-expired': 'مهلت دسترسی به فایل پایان یافته است.',
  offline: 'اتصال اینترنت برقرار نیست.',
  'offline-no-copy': 'نسخه‌ای برای مشاهده در حالت آفلاین در دسترس نیست.',
  network: 'ارتباط با سرویس برقرار نشد.',
  stale: 'نسخهٔ فعلی تغییر کرده است. پیش از ثبت، برنامهٔ جدید را بررسی کنید.',
  invalid: 'دلیل و توضیحات درخواست را بررسی کنید.',
  exhausted: 'سهمیه تمام شده؛ با تیم درمان در میان بگذارید.',
  uncertain: 'نتیجهٔ ثبت هنوز مشخص نیست. وضعیت همین درخواست را بررسی کنید.',
}

export function useNutritionQuery<T extends { kind: string }>(
  service: NutritionService,
  load: (signal: AbortSignal) => Promise<T>,
) {
  const query = useStageQuery(load)
  const { retry } = query
  useEffect(() => service.watch(retry), [service, retry])
  return query
}
