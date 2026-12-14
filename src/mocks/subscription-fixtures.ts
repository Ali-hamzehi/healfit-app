import { fictionalAccounts } from './authentication-fixtures'
import { homeDoctor } from './home-fixtures'
import type { PurchasedSubscription } from '@/services/subscriptions'

export const subscriptionFixtureClock = Date.parse('2026-12-23T20:30:00Z')
export const homeSubscriptionClock = Date.parse('2026-12-21T08:00:00Z')
// Sample presentation policy. Product notification timings are a separate rule.
export const fixtureNearExpiryDays = 7

const owner = fictionalAccounts['09123456789'].id
const confirmedAt = '2026-12-08T11:30:00Z'
const startAt = '2026-12-09T08:00:00Z'
const homePeriod: PurchasedSubscription = {
  id: 'demo-sub-01',
  orderId: 'demo-home-purchase-01',
  accountId: owner,
  status: 'awaiting-start',
  confirmedAt,
  createdAt: confirmedAt,
  purchase: {
    doctor: { ...homeDoctor, title: homeDoctor.specialty, areaId: 'clinical' },
    package: {
      id: 'demo-package-home-01',
      version: 'demo-v1',
      name: 'دوره تغذیه ۳۰ روزه',
      days: 30,
    },
    price: { amount: 1250000, currency: 'TOMAN' },
    entitlements: { plans: 1, revisions: 2, messaging: true },
  },
  activity: {
    record: {
      id: 'demo-home-record-01',
      status: 'complete',
      completedAt: '2026-12-09T08:00:00Z',
    },
    plans: [{ id: 'demo-plan-01', kind: 'initial', at: startAt }],
    currentPlanId: 'demo-plan-01',
    conversation: { id: 'demo-conv-01', unread: 2 },
  },
}

const previousHomePeriod: PurchasedSubscription = {
  ...homePeriod,
  id: 'demo-sub-home-history',
  orderId: 'demo-home-purchase-history',
  confirmedAt: '2026-10-08T11:30:00Z',
  createdAt: '2026-10-08T11:30:00Z',
  purchase: {
    ...homePeriod.purchase,
    package: {
      ...homePeriod.purchase.package,
      id: 'demo-package-home-previous',
      name: 'دوره تغذیه ۶۰ روزه',
      days: 60,
    },
  },
  activity: {
    record: { status: 'unavailable' },
    startAt: '2026-10-09T20:30:00Z',
    expiresAt: '2026-12-08T20:30:00Z',
    conversation: { id: 'demo-conv-home-history' },
  },
}

export function subscriptionsFor(
  ownerId: string,
): readonly PurchasedSubscription[] {
  return ownerId === owner ? [homePeriod, previousHomePeriod] : []
}
