import { describe, expect, it } from 'vitest'
import { simulateOrderPayment } from '@/app/development/mock-payment-outcomes'
import {
  canReplyToEarlierMessage,
  type PurchasedSubscription,
  type SubscriptionActivity,
} from '@/services/subscriptions'
import { catalogDoctors, catalogPackages } from '@/mocks/catalog-fixtures'
import { createMockCatalog } from '@/mocks/mock-catalog'
import {
  createMockOrders,
  snapshotPurchase,
  type MockOrderPolicy,
} from '@/mocks/mock-orders'
import { createMockOrderStore } from '@/mocks/order-store'
import {
  createMockSubscriptions,
  periodPlacement,
} from '@/mocks/mock-subscriptions'
import {
  projectSubscription,
  subscriptionDay as day,
} from '@/mocks/subscription-lifecycle'
import { withSubscriptionHome } from '@/features/home/subscription-home'
import { accountHomeFixtures } from '@/mocks/home-fixtures'
import type { HomeService } from '@/services/home'

const owner = 'demo-test-owner'
const confirmedAt = '2026-12-11T11:30:00Z'
const confirmed = Date.parse(confirmedAt)
const started = '2026-12-11T20:30:00.000Z'
const start = Date.parse(started)
const record = {
  status: 'complete',
  completedAt: confirmedAt,
  id: 'record-01',
} as const
const initial = { id: 'plan-01', at: started, kind: 'initial' } as const
const purchase = snapshotPurchase({
  doctor: catalogDoctors[0],
  offer: catalogPackages[0],
})
const period: PurchasedSubscription = {
  id: 'period-01',
  orderId: 'order-01',
  accountId: owner,
  status: 'awaiting-start',
  confirmedAt,
  createdAt: '2026-12-11T11:30:01Z',
  purchase,
  activity: {
    record,
    plans: [initial],
    currentPlanId: initial.id,
    conversation: { id: 'conversation-01' },
  },
}
const signal = () => new AbortController().signal
const project = (activity: SubscriptionActivity, now: number, days = 7) =>
  projectSubscription({ ...period, activity }, now, days)

describe('subscription lifecycle and entitlements', () => {
  it('starts on the first plan event and derives total, elapsed, last covered and remaining days', () => {
    const view = projectSubscription(period, start + 12 * day, 7)
    expect(view).toMatchObject({
      status: 'active',
      duration: { totalDays: 30, elapsedDays: 12, remainingDays: 18 },
      treatment: {
        startAt: started,
        expiresAt: '2027-01-10T20:30:00.000Z',
        lastCoveredDate: '2027-01-10T20:29:59.999Z',
      },
      confirmedAt,
      createdAt: '2026-12-11T11:30:01Z',
    })
    expect(projectSubscription(period, start - 1, 7)).toMatchObject({
      status: 'awaiting-start',
      treatment: undefined,
    })
    expect(projectSubscription(period, start + 30 * day, 7)).toMatchObject({
      status: 'expired',
      duration: { remainingDays: 0 },
    })
  })

  it('depends on the configured incomplete-record deadline, with reminders three and one days before', () => {
    const configured = {
      ...period,
      purchase: {
        ...purchase,
        package: { ...purchase.package, autoStartDays: 10 },
      },
      activity: { record: { status: 'incomplete' as const }, plans: [] },
    }
    const waiting = projectSubscription(configured, confirmed + 9 * day, 1)
    expect(waiting.automaticStart).toEqual({
      at: new Date(confirmed + 10 * day).toISOString(),
      days: 10,
      reminders: [7, 9].map((days) =>
        new Date(confirmed + days * day).toISOString(),
      ),
    })
    expect(waiting).toMatchObject({
      status: 'awaiting-start',
      treatment: undefined,
      duration: undefined,
    })
    const active = projectSubscription(configured, confirmed + 10 * day, 1)
    expect(active).toMatchObject({
      status: 'active',
      treatment: {
        startAt: new Date(confirmed + 10 * day).toISOString(),
        lastCoveredDate: undefined,
      },
      plans: { kind: 'known', remaining: 1 },
      access: { viewCurrentPlan: false, education: 'eligible' },
    })
  })

  it.each(['complete', 'submitted', 'unavailable'] as const)(
    'does not auto-start with %s record status and no plan',
    (status) => {
      const view = project(
        { record: { status }, plans: [] },
        confirmed + 30 * day,
      )
      expect(view).toMatchObject({
        status: 'awaiting-start',
        duration: undefined,
        treatment: undefined,
        automaticStart: undefined,
      })
    },
  )

  it('does not guess a start policy, and preserves a deadline that elapsed before record completion', () => {
    const noPolicy = {
      ...period,
      purchase: {
        ...purchase,
        package: { ...purchase.package, autoStartDays: undefined },
      },
      activity: { record: { status: 'incomplete' as const }, plans: [] },
    }
    expect(projectSubscription(noPolicy, confirmed + 30 * day, 7).status).toBe(
      'awaiting-start',
    )
    const completedLate = {
      status: 'complete' as const,
      completedAt: new Date(confirmed + 15 * day).toISOString(),
    }
    expect(
      project({ record: completedLate, plans: [] }, confirmed + 18 * day)
        .treatment?.startAt,
    ).toBe(new Date(confirmed + 14 * day).toISOString())
  })

  it('uses the injected near-expiry policy and applies an authoritative corrected end', () => {
    expect(projectSubscription(period, start + 27 * day, 2).status).toBe(
      'active',
    )
    expect(projectSubscription(period, start + 27 * day, 3).status).toBe(
      'near-expiry',
    )
    const adjusted = project(
      {
        record,
        plans: [initial],
        expiresAt: new Date(start + 35 * day).toISOString(),
      },
      start + 31 * day,
    )
    expect(adjusted).toMatchObject({
      status: 'near-expiry',
      duration: { totalDays: 35, remainingDays: 4 },
    })
    expect(adjusted.purchase.package.days).toBe(30)
  })

  it('counts unique publications, preserves recalled consumption and skips doctor-error corrections', () => {
    const revised = {
      id: 'revision-01',
      at: new Date(start + day).toISOString(),
      kind: 'revision',
      recalled: true,
    } as const
    const correction = {
      ...revised,
      id: 'correction-01',
      kind: 'doctor-correction',
      recalled: false,
    } as const
    const activity = {
      record,
      plans: [initial, initial, revised, revised, correction],
      currentPlanId: correction.id,
    }
    for (let reads = 0; reads < 2; reads++) {
      const view = project(activity, start + 2 * day)
      expect(view).toMatchObject({
        plans: { kind: 'known', total: 1, consumed: 1, remaining: 0 },
        revisions: { kind: 'known', total: 2, consumed: 1, remaining: 1 },
        latestPlan: { id: 'correction-01' },
        access: { requestRevision: true, readPlanHistory: true },
      })
    }
  })

  it('distinguishes exhausted, missing, and invalid balances', () => {
    const view = project({ record, startAt: started }, start + day)
    expect(view.plans.kind).toBe('unavailable')
    const revisions = [1, 2, 3].map((i) => ({
      id: 'revision-' + i,
      at: started,
      kind: 'revision' as const,
    }))
    expect(
      project({ record, plans: [initial, ...revisions] }, start + day)
        .revisions,
    ).toEqual({ kind: 'invalid' })
    const used = project(
      {
        record,
        plans: [initial, ...revisions.slice(1)],
        currentPlanId: revisions[2]?.id,
      },
      start + day,
    )
    expect(used.revisions).toMatchObject({ kind: 'known', remaining: 0 })
    expect(used.access).toMatchObject({
      requestRevision: false,
      viewCurrentPlan: true,
    })
  })

  it('blocks new patient messages immediately and limits staff replies to messages sent before expiry', () => {
    const expiry = start + 30 * day
    const expired = projectSubscription(period, expiry, 7)
    expect(expired.access).toMatchObject({
      readMedicalHistory: true,
      readPlanHistory: true,
      readConversations: true,
      viewCurrentPlan: false,
      requestRevision: false,
      sendTherapeuticMessage: false,
      generalSupport: true,
      education: 'restricted',
    })
    const sentAt = new Date(expiry - 1).toISOString()
    expect(canReplyToEarlierMessage(expired, sentAt, expiry + 3 * day)).toBe(
      true,
    )
    expect(
      canReplyToEarlierMessage(
        expired,
        new Date(expiry).toISOString(),
        expiry + 1,
      ),
    ).toBe(false)
    expect(
      canReplyToEarlierMessage(expired, sentAt, expiry + 3 * day + 1),
    ).toBe(false)
    const retained = projectSubscription(
      {
        ...period,
        purchase: {
          ...purchase,
          package: { ...purchase.package, postExpiryContent: 'retain' },
        },
      },
      expiry,
      7,
    )
    expect(retained.access.education).toBe('eligible')
  })

  it('keeps suspended and cancelled records but blocks new care and excludes recalled plans', () => {
    for (const outcome of ['suspended', 'cancelled'] as const) {
      const view = project(
        {
          record,
          outcome,
          conversation: { id: 'conversation-01' },
          plans: [{ ...initial, recalled: true }],
        },
        start + day,
      )
      expect(view).toMatchObject({
        status: outcome,
        access: {
          readMedicalHistory: true,
          readPlanHistory: false,
          readConversations: true,
          viewCurrentPlan: false,
          requestRevision: false,
          sendTherapeuticMessage: false,
          education: 'restricted',
        },
      })
    }
  })
})

describe('shared subscription projection, orders and Home', () => {
  it('queues distinct snapshots after the exclusive boundary and never creates orders by reading', async () => {
    const store = createMockOrderStore()
    let now = start + 12 * day
    const queue: PurchasedSubscription = {
      ...period,
      id: 'next',
      orderId: 'next-order',
      confirmedAt: new Date(now).toISOString(),
      status: 'queued',
      queuedAfterId: period.id,
      activity: { record, plans: [] },
    }
    const service = createMockSubscriptions({
      store,
      currentAccount: () => owner,
      now: () => now,
      nearExpiryDays: 7,
      seed: () => [queue, period],
    })
    const first = service.overview(owner)
    expect(first?.current?.id).toBe(period.id)
    expect(first?.queued).toMatchObject({
      id: 'next',
      expected: { startAt: '2027-01-10T20:30:00.000Z' },
      treatment: undefined,
      access: { sendTherapeuticMessage: false, viewCurrentPlan: false },
    })
    expect(first?.current?.plans).toMatchObject({ remaining: 0 })
    expect(
      periodPlacement(first?.periods ?? [], purchase.doctor.areaId),
    ).toEqual({ kind: 'blocked' })
    now = start + 30 * day
    expect(await service.read(owner, period.id, signal())).toMatchObject({
      data: { status: 'expired' },
    })
    const next = service.overview(owner)?.current
    expect(next).toMatchObject({
      id: 'next',
      status: 'active',
      treatment: { startAt: '2027-01-10T20:30:00.000Z' },
      plans: { remaining: 1 },
    })
    expect(store.read(owner)).toEqual([])
  })

  it('does not schedule through a suspended predecessor or multiple conflicting queues', () => {
    const queue: PurchasedSubscription = {
      ...period,
      id: 'next',
      status: 'queued',
      queuedAfterId: period.id,
      activity: { record, plans: [] },
    }
    const pending = { ...queue, id: 'another' }
    const suspended: PurchasedSubscription = {
      ...period,
      activity: { record, plans: [initial], outcome: 'suspended' },
    }
    const now = () => start + 31 * day
    const make = (seed: PurchasedSubscription[]) =>
      createMockSubscriptions({
        store: createMockOrderStore(),
        currentAccount: () => owner,
        seed: () => seed,
        now,
        nearExpiryDays: 7,
      })
    for (const service of [
      make([suspended, queue]),
      make([period, queue, pending]),
    ])
      expect(
        service.overview(owner)?.periods.find(({ id }) => id === 'next'),
      ).toMatchObject({
        status: 'queued',
        expected: undefined,
        treatment: undefined,
      })
  })

  it('revalidates current price/version and idempotently exposes the original confirmed order record', async () => {
    const store = createMockOrderStore(undefined, true)
    const now = () => start + 12 * day
    let currentOwner = owner
    let packages = [
      { ...catalogPackages[0], version: 'v2', basePriceToman: 1400000 },
    ]
    const catalog = createMockCatalog({ packages: () => packages })
    const subscriptions = createMockSubscriptions({
      store,
      currentAccount: () => currentOwner,
      now,
      nearExpiryDays: 7,
      seed: () => [period],
    })
    const policy: MockOrderPolicy = {
      reservePeriod: (accountId, area) =>
        periodPlacement(subscriptions.overview(accountId)?.periods ?? [], area),
      renewalRecord: (accountId, id) =>
        subscriptions
          .overview(accountId)
          ?.periods.find((entry) => entry.id === id)?.record,
    }
    const orders = createMockOrders({
      store,
      catalog,
      currentAccount: () => currentOwner,
      policy,
      now,
      id: () => 'renewal',
    })
    const selection = {
      doctorId: purchase.doctor.id,
      packageId: purchase.package.id,
      version: 'v2',
      renewalOfId: period.id,
    }
    expect(
      await orders.review(owner, { ...selection, version: 'v1' }, signal()),
    ).toMatchObject({ kind: 'denied', reason: 'version-changed' })
    const preview = await orders.review(owner, selection, signal())
    expect(preview).toMatchObject({
      kind: 'ready',
      data: { placement: 'queued', purchase: { price: { amount: 1400000 } } },
    })
    expect(store.read(owner)).toEqual([])
    if (preview.kind !== 'ready') throw new Error('Review was unavailable')
    packages = [{ ...packages[0]!, basePriceToman: 1450000 }]
    expect(
      await orders.create(owner, 'old-price', preview.data, signal()),
    ).toMatchObject({ kind: 'denied', reason: 'terms-changed' })
    const refreshed = await orders.review(owner, selection, signal())
    if (refreshed.kind !== 'ready') throw new Error('Review was unavailable')
    await orders.create(owner, 'reviewed', refreshed.data, signal())
    const event = {
      store,
      policy,
      currentAccount: () => currentOwner,
      accountId: owner,
      orderId: 'HF-renewal',
      now: () => new Date(now()),
      id: () => 'pay-event',
    }
    expect(simulateOrderPayment({ ...event, status: 'pending' })).toBe(
      'applied',
    )
    expect(simulateOrderPayment({ ...event, status: 'unsuccessful' })).toBe(
      'applied',
    )
    expect(subscriptions.overview(owner)?.periods).toHaveLength(1)
    expect(simulateOrderPayment({ ...event, status: 'confirmed' })).toBe(
      'applied',
    )
    expect(simulateOrderPayment({ ...event, status: 'confirmed' })).toBe(
      'unchanged',
    )
    packages = [{ ...packages[0]!, version: 'v3', basePriceToman: 1550000 }]
    expect(subscriptions.overview(owner)?.periods).toHaveLength(2)
    expect(subscriptions.overview(owner)?.queued).toMatchObject({
      id: 'sub-HF-renewal',
      purchase: { package: { version: 'v2' }, price: { amount: 1450000 } },
      record,
    })
    expect(subscriptions.overview(owner)?.current?.purchase.price.amount).toBe(
      1250000,
    )
    currentOwner = 'different-owner'
    expect(await subscriptions.read(owner, 'sub-HF-renewal', signal())).toEqual(
      { kind: 'forbidden' },
    )
    expect(await subscriptions.read(currentOwner, period.id, signal())).toEqual(
      { kind: 'unavailable' },
    )
  })

  it('feeds the current subscription and matching navigation through the Home boundary', async () => {
    const base = accountHomeFixtures.free
    const rawHome: HomeService = {
      navigationFor: () => base.navigation,
      async load(accountId) {
        return {
          kind: 'ready',
          navigation: base.navigation,
          snapshot: { ...base.snapshot, accountId },
        }
      },
    }
    const subscriptions = createMockSubscriptions({
      store: createMockOrderStore(),
      currentAccount: () => owner,
      seed: () => [period],
      nearExpiryDays: 7,
      now: () => start + 27 * day,
    })
    const home = withSubscriptionHome(rawHome, subscriptions)
    expect(home.navigationFor(owner)).toMatchObject({
      care: 'nearing-expiration',
    })
    expect(await home.load(owner, signal())).toMatchObject({
      snapshot: {
        state: { kind: 'expiry', variant: 'near' },
        subscription: { id: period.id, daysUntilExpiry: 3 },
        plan: { id: initial.id },
        messaging: { canSend: true },
      },
    })
  })
})
