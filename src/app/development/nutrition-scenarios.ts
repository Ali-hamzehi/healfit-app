import { nutritionPath, patientRoutes, subscriptionPath } from '@/app/routes'
import { catalogDoctors, catalogPackages } from '@/mocks/catalog-fixtures'
import { snapshotPurchase } from '@/mocks/mock-orders'
import {
  createNutritionMemory,
  emptyNutritionPeriod,
  sampleVersion,
} from '@/mocks/nutrition-memory'
import { projectSubscription } from '@/mocks/subscription-lifecycle'
import type { RevisionRequest } from '@/services/nutrition'
import type { PurchasedSubscription } from '@/services/subscriptions'
import type { SubscriptionScenario } from './subscription-scenarios'
import { publishNutrition, recallNutrition } from './nutrition-events'

export const nutritionScenarios = {
  library: 'برنامه فعلی و نسخهٔ قبلی',
  pdf: 'نمایش PDF سه‌صفحه‌ای',
  image: 'نمایش تصویر تک‌صفحه‌ای',
  jpeg: 'نمایش تصویر JPEG',
  first: 'انتشار نخستین برنامه',
  'auto-started': 'انتشار پس از شروع خودکار',
  revised: 'انتشار اصلاح و مصرف از سهمیه',
  correction: 'اصلاح خطای پزشک بدون مصرف سهمیه',
  exhausted: 'سهمیهٔ اصلاح تمام شده',
  form: 'فرم خالی اصلاح',
  pending: 'درخواست اصلاح ثبت‌شده',
  missing: 'فایل در دسترس نیست',
  recalled: 'فراخوانی برنامهٔ جاری',
  'expired-reference': 'جایگزینی مرجع منقضی',
  'offline-copy': 'مشاهدهٔ نسخه و سپس آزمون قطع اتصال',
  'offline-empty': 'آفلاین بدون نسخهٔ ذخیره‌شده',
  historical: 'سوابق فقط‌خواندنی بعد از انقضا',
  error: 'خطای قابل بازیابی ثبت درخواست',
  uncertain: 'نتیجهٔ نامشخص ثبت درخواست',
  'download-error': 'خطا و تلاش مجدد دریافت فایل',
} as const

export type NutritionScenarioId = keyof typeof nutritionScenarios
export type NutritionScenario = {
  care: SubscriptionScenario
  memory: ReturnType<typeof createNutritionMemory>
  fault?: 'network' | 'uncertain' | 'reference-expired' | 'download-error'
  offline?: true
}

const subscriptionId = 'demo-sub-mahsa-current-01'
const v1 = 'demo-plan-mahsa-v1'
const v2 = 'demo-plan-mahsa-v2'
const issued = '2026-12-11T20:30:00Z'
const confirmedAt = '2026-12-11T11:30:00Z'
const syncClock = Date.parse('2026-12-24T09:15:00Z')
const doctor = catalogDoctors[0]

export function nutritionScenario(
  owner: string,
  scenario: NutritionScenarioId,
): NutritionScenario {
  const memory = createNutritionMemory()
  const base: PurchasedSubscription = {
    id: subscriptionId,
    accountId: owner,
    orderId: 'demo-care-order-current',
    confirmedAt,
    createdAt: confirmedAt,
    status: 'awaiting-start',
    purchase: snapshotPurchase({ doctor, offer: catalogPackages[0] }),
    activity: {
      record: {
        id: 'demo-care-record',
        status: 'complete',
        completedAt: confirmedAt,
      },
      plans: [],
      currentPlanId: null,
      conversation: { id: 'demo-care-conversation', unread: 2 },
    },
  }
  const clock =
    scenario === 'historical'
      ? Date.parse('2027-01-16T08:00:00Z')
      : scenario === 'auto-started'
        ? Date.parse('2026-12-29T08:00:00Z')
        : syncClock
  const period =
    scenario === 'auto-started'
      ? {
          ...base,
          activity: {
            record: { id: 'demo-care-record', status: 'incomplete' as const },
            plans: [],
            currentPlanId: null,
          },
        }
      : base
  const initial = sampleVersion(
    subscriptionId,
    v1,
    1,
    scenario === 'auto-started' ? '2026-12-29T07:59:00Z' : issued,
    'initial',
    {
      validUntil:
        scenario === 'auto-started'
          ? '2027-01-05T19:00:00Z'
          : '2026-12-18T19:00:00Z',
    },
  )
  const current = sampleVersion(
    subscriptionId,
    v2,
    2,
    '2026-12-19T07:05:00Z',
    'revision',
    {
      mime:
        scenario === 'image'
          ? 'image/png'
          : scenario === 'jpeg'
            ? 'image/jpeg'
            : 'application/pdf',
      missing: scenario === 'missing',
      validUntil: '2027-01-05T19:00:00Z',
      instructions: 'متن نمونه توضیحات پزشک؛ فاقد دستور درمانی واقعی.',
    },
  )
  const firstOnly = scenario === 'first' || scenario === 'auto-started'
  memory.set(owner, subscriptionId, {
    ...emptyNutritionPeriod(),
    versions: firstOnly ? [] : [initial, current],
    currentVersionId: firstOnly ? null : v2,
    events: firstOnly
      ? []
      : [
          {
            id: 'publication:' + initial.id,
            kind: 'first-publication',
            versionId: initial.id,
            at: initial.publication.at,
          },
          {
            id: 'publication:' + current.id,
            kind: 'revised-publication',
            versionId: current.id,
            at: current.publication.at,
          },
        ],
  })
  const view = () =>
    projectSubscription(
      {
        ...period,
        activity: {
          record: { status: 'unavailable' },
          ...period.activity,
          ...memory.activity(period),
        },
      },
      clock,
      7,
    )
  if (firstOnly) publishNutrition(memory, view(), initial, clock)
  const request: RevisionRequest = Object.freeze({
    operation: 'demo-revision-attempt',
    id: 'demo-revision-request-mahsa-01',
    subscriptionId,
    versionId: v2,
    requestedVersion: 2,
    doctor: { id: doctor.id, name: doctor.name, title: doctor.title },
    reason: 'intolerance',
    explanation: 'توضیح ساختگی برای آزمون ثبت درخواست اصلاح.',
    submittedAt: '2026-12-24T09:00:00Z',
  })
  if (
    scenario === 'pending' ||
    scenario === 'revised' ||
    scenario === 'correction'
  ) {
    const data = memory.read(owner, subscriptionId)!
    memory.set(owner, subscriptionId, {
      ...data,
      requests: new Map([[request.operation, request]]),
    })
  }
  if (
    scenario === 'revised' ||
    scenario === 'correction' ||
    scenario === 'exhausted'
  ) {
    const revision = sampleVersion(
      subscriptionId,
      'demo-plan-mahsa-v3',
      3,
      '2026-12-24T09:10:00Z',
      scenario === 'correction' ? 'doctor-correction' : 'revision',
    )
    publishNutrition(
      memory,
      view(),
      revision,
      clock,
      scenario === 'exhausted' ? undefined : request.id,
    )
  }
  if (scenario === 'recalled')
    recallNutrition(memory, owner, subscriptionId, v2, clock)
  let path = nutritionPath('nutritionPlan', subscriptionId)
  if (
    [
      'pdf',
      'image',
      'jpeg',
      'offline-copy',
      'offline-empty',
      'expired-reference',
      'download-error',
    ].includes(scenario)
  )
    path = nutritionPath('nutritionViewer', subscriptionId, v2)
  if (['form', 'error', 'uncertain'].includes(scenario))
    path = nutritionPath('nutritionRevision', subscriptionId, v2)
  if (['revised', 'correction', 'pending'].includes(scenario))
    path = nutritionPath('nutritionRevisionStatus', subscriptionId, request.id)
  if (scenario === 'historical')
    path = subscriptionPath('subscriptionDetails', subscriptionId)
  if (firstOnly) path = patientRoutes.care.path
  return {
    memory,
    care: { now: clock, records: [period], path },
    offline: scenario === 'offline-empty' || undefined,
    fault:
      scenario === 'error'
        ? 'network'
        : scenario === 'uncertain'
          ? 'uncertain'
          : scenario === 'expired-reference'
            ? 'reference-expired'
            : scenario === 'download-error'
              ? 'download-error'
              : undefined,
  }
}
