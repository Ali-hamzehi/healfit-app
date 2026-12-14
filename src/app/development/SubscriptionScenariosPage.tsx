import { useState } from 'react'
import { patientRoutes, subscriptionPath } from '@/app/routes'
import { Button, ButtonLink } from '@/components/ui/Actions'
import { Card, SectionHeader } from '@/components/ui/Surfaces'
import { catalogDoctors, catalogPackages } from '@/mocks/catalog-fixtures'
import { snapshotPurchase } from '@/mocks/mock-orders'
import { subscriptionFixtureClock } from '@/mocks/subscription-fixtures'
import { subscriptionDay } from '@/mocks/subscription-lifecycle'
import type {
  PurchasedSubscription,
  SubscriptionActivity,
} from '@/services/subscriptions'

const scenarios = {
  active: 'دوره فعال',
  'awaiting-record': 'در انتظار تکمیل پرونده',
  'awaiting-plan': 'در انتظار اولین برنامه پس از تکمیل پرونده',
  'auto-start': 'شروع خودکار طبق سیاست نمونهٔ ۱۰روزه',
  'near-expiry': 'نزدیک به انقضا',
  expired: 'دوره منقضی',
  queued: 'تمدید در صف شروع',
  suspended: 'دوره تعلیق‌شده',
  cancelled: 'دوره لغوشده',
  history: 'تاریخچهٔ دوره فعلی، بعدی و گذشته',
  empty: 'سوابق خالی',
  exhausted: 'حقوق مصرف‌شده',
  missing: 'اطلاعات مانده در دسترس نیست',
  historical: 'دسترسی خواندنی پس از انقضا',
  error: 'خطای بارگذاری یک‌باره',
} as const

type ScenarioId = keyof typeof scenarios
export type SubscriptionScenario = {
  now: number
  records: readonly PurchasedSubscription[]
  path: string
  networkOnce?: true
}

function scenario(owner: string, id: ScenarioId): SubscriptionScenario {
  const doctor = catalogDoctors[0]
  const purchase = snapshotPurchase({ doctor, offer: catalogPackages[0] })
  const start = '2026-12-11T20:30:00Z'
  const confirmation = '2026-12-11T11:30:00Z'
  const activity: SubscriptionActivity = {
    record: {
      id: 'demo-care-record',
      status: 'complete',
      completedAt: confirmation,
    },
    plans: [
      { id: 'demo-care-plan', at: start, kind: 'initial' },
      {
        id: 'demo-care-revision',
        at: '2026-12-21T11:00:00Z',
        kind: 'revision',
      },
    ],
    conversation: { id: 'demo-care-conversation', unread: 2 },
    currentPlanId: 'demo-care-revision',
  }
  const current: PurchasedSubscription = {
    id: 'demo-sub-mahsa-current-01',
    orderId: 'demo-care-order-current',
    accountId: owner,
    status: 'awaiting-start',
    purchase,
    confirmedAt: confirmation,
    createdAt: confirmation,
    activity,
  }
  const nextConfirmation = '2026-12-22T11:30:00Z'
  const next: PurchasedSubscription = {
    ...current,
    id: 'demo-sub-mahsa-next-01',
    orderId: 'demo-care-order-next',
    confirmedAt: nextConfirmation,
    createdAt: nextConfirmation,
    status: 'queued',
    queuedAfterId: current.id,
    activity: { record: activity.record, plans: [] },
  }
  const pastStart = '2026-10-12T20:30:00Z'
  const pastConfirmation = '2026-10-12T11:30:00Z'
  const past: PurchasedSubscription = {
    ...current,
    id: 'demo-sub-mahsa-past-01',
    orderId: 'demo-care-order-past',
    purchase: snapshotPurchase({ doctor, offer: catalogPackages[1] }),
    confirmedAt: pastConfirmation,
    createdAt: pastConfirmation,
    activity: {
      record: {
        ...activity.record,
        id: 'demo-care-record-past',
        completedAt: pastConfirmation,
      },
      plans: [{ id: 'demo-care-past-plan', at: pastStart, kind: 'initial' }],
      currentPlanId: 'demo-care-past-plan',
      conversation: { id: 'demo-care-past-conversation' },
    },
  }
  const basic = {
    now: subscriptionFixtureClock,
    records: [current],
    path: patientRoutes.care.path,
  }
  const detail = subscriptionPath('subscriptionDetails', current.id)
  switch (id) {
    case 'awaiting-record':
      return {
        ...basic,
        now: Date.parse(confirmation) + 3 * subscriptionDay,
        records: [
          {
            ...current,
            activity: { record: { status: 'consent-required' }, plans: [] },
          },
        ],
      }
    case 'awaiting-plan':
      return {
        ...basic,
        now: Date.parse(confirmation) + 18 * subscriptionDay,
        records: [
          {
            ...current,
            activity: { record: activity.record, plans: [] },
          },
        ],
      }
    case 'auto-start':
      return {
        ...basic,
        records: [
          {
            ...current,
            purchase: {
              ...purchase,
              package: { ...purchase.package, autoStartDays: 10 },
            },
            activity: {
              record: { id: 'demo-care-record', status: 'incomplete' },
              plans: [],
            },
          },
        ],
      }
    case 'near-expiry':
      return { ...basic, now: Date.parse(start) + 27 * subscriptionDay }
    case 'expired':
    case 'historical':
      return {
        ...basic,
        now: Date.parse(start) + 31 * subscriptionDay,
        path: detail,
      }
    case 'queued':
      return {
        ...basic,
        records: [current, next],
        path: subscriptionPath('renewal', current.id),
      }
    case 'suspended':
    case 'cancelled':
      return {
        ...basic,
        records: [{ ...current, activity: { ...activity, outcome: id } }],
        path: detail,
      }
    case 'history':
      return {
        ...basic,
        records: [current, next, past],
        path: patientRoutes.history.path,
      }
    case 'empty':
      return { ...basic, records: [], path: patientRoutes.history.path }
    case 'error':
      return { ...basic, path: patientRoutes.history.path, networkOnce: true }
    case 'exhausted':
      return {
        ...basic,
        records: [
          {
            ...current,
            activity: {
              ...activity,
              currentPlanId: 'demo-care-revision-two',
              plans: [
                ...(activity.plans ?? []),
                {
                  id: 'demo-care-revision-two',
                  kind: 'revision',
                  at: '2026-12-22T10:00:00Z',
                },
              ],
            },
          },
        ],
      }
    case 'missing':
      return {
        ...basic,
        records: [
          {
            ...current,
            activity: {
              record: activity.record,
              startAt: start,
              conversation: activity.conversation,
            },
          },
        ],
      }
    default:
      return basic
  }
}

export default function SubscriptionScenariosPage({
  accountId,
  apply,
  reset,
}: {
  accountId?: string
  apply: (preview: SubscriptionScenario) => void
  reset: () => void
}) {
  const [selected, setSelected] = useState<ScenarioId>('active')
  return (
    <main className="hf-care" dir="rtl">
      <Card className="hf-care-prerequisite">
        <SectionHeader title="سناریوهای توسعهٔ مراقبت" />
        {accountId ? (
          <>
            <label htmlFor="care-scenario">سناریوی اشتراک</label>
            <select
              id="care-scenario"
              value={selected}
              onChange={(event) => {
                const value = event.target.value
                if (Object.hasOwn(scenarios, value))
                  setSelected(value as ScenarioId)
              }}
            >
              {Object.entries(scenarios).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
            <Button onClick={() => apply(scenario(accountId, selected))}>
              مشاهدهٔ سناریو
            </Button>
            <Button variant="outline" onClick={reset}>
              بازنشانی سناریوی مراقبت
            </Button>
            <ButtonLink variant="outline" to="/__order-scenarios">
              شبیه‌سازی پرداخت سفارش
            </ButtonLink>
          </>
        ) : (
          <ButtonLink to="/auth">ورود به حساب ساختگی</ButtonLink>
        )}
      </Card>
    </main>
  )
}
