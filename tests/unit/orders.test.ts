// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { intendedPatientPath } from '@/features/authentication/auth-routing'
import { withOrderHome } from '@/features/home/order-home'
import { simulateOrderPayment } from '@/app/development/mock-payment-outcomes'
import {
  catalogDoctors,
  catalogPackages,
  type DoctorFixture,
  type PackageFixture,
} from '@/mocks/catalog-fixtures'
import { createMockCatalog } from '@/mocks/mock-catalog'
import { createMockHome } from '@/mocks/mock-home'
import {
  createMockOrders,
  defaultOrderPolicy,
  type MockOrderPolicy,
} from '@/mocks/mock-orders'
import { createMockOrderStore } from '@/mocks/order-store'
import type { PurchaseDenial } from '@/services/catalog'
import type {
  OrderService,
  PackageSelection,
  PaymentOutcome,
} from '@/services/orders'

const accountId = 'demo-onboarding-user-01'
const otherId = 'demo-patient-01'
const [monthly, longer] = catalogPackages
const first = {
  doctorId: monthly.doctorId,
  packageId: monthly.id,
  version: monthly.version,
}
const second = {
  doctorId: longer.doctorId,
  packageId: longer.id,
  version: longer.version,
}
const signal = () => new AbortController().signal

function mock({
  policy = defaultOrderPolicy,
  problem,
  storage,
}: {
  policy?: MockOrderPolicy
  problem?: () => 'network' | 'uncertain' | undefined
  storage?: Storage
} = {}) {
  let account: string | undefined = accountId
  let time = Date.UTC(2026, 11, 12, 10)
  let serial = 0
  let doctors: readonly DoctorFixture[] = catalogDoctors
  let packages: readonly PackageFixture[] = catalogPackages
  let denial: PurchaseDenial | undefined
  let online = true
  const store = createMockOrderStore(storage, true)
  const currentAccount = () => account
  const catalog = createMockCatalog({
    doctors: () => doctors,
    packages: () => packages,
    patientRestriction: () => denial,
  })
  const orders = createMockOrders({
    store,
    catalog,
    currentAccount,
    now: () => time,
    id: () => String(++serial),
    policy,
    creationProblem: problem,
    online: () => online,
  })
  return {
    orders,
    store,
    catalog,
    changeAccount(next?: string) {
      account = next
    },
    changeDoctors(next: readonly DoctorFixture[]) {
      doctors = next
    },
    changePackages(next: readonly PackageFixture[]) {
      packages = next
    },
    restrict(value: PurchaseDenial) {
      denial = value
    },
    advance(ms: number) {
      time += ms
    },
    disconnect() {
      online = false
    },
    outcome(orderId: string, status: 'pending' | 'expired' | PaymentOutcome) {
      return simulateOrderPayment({
        store,
        accountId: account!,
        currentAccount,
        orderId,
        status,
        now: () => new Date(time),
        id: () => String(++serial),
        policy,
      })
    },
  }
}

async function review(
  orders: OrderService,
  selection: PackageSelection = first,
  owner = accountId,
) {
  const result = await orders.review(owner, selection, signal())
  if (result.kind !== 'ready')
    throw new Error('Review unavailable: ' + result.kind)
  return result.data
}

async function create(
  orders: OrderService,
  selection: PackageSelection = first,
  attempt = 'request-1',
  owner = accountId,
) {
  const result = await orders.create(
    owner,
    attempt,
    await review(orders, selection, owner),
    signal(),
  )
  if (result.kind !== 'ready')
    throw new Error('Order unavailable: ' + result.kind)
  return result.data
}

afterEach(() => sessionStorage.clear())

describe('mock order service', () => {
  it('creates only after confirmation and locks exact integer price, version, entitlements and UTC timestamp', async () => {
    const { orders, changePackages } = mock()
    const proposed = await review(orders)
    expect(await orders.list(accountId, signal())).toEqual({
      kind: 'ready',
      data: [],
    })
    const created = await orders.create(
      accountId,
      'reviewed',
      proposed,
      signal(),
    )
    expect(created).toMatchObject({
      kind: 'ready',
      created: true,
      data: {
        order: {
          id: 'HF-1',
          accountId,
          state: 'placed',
          createdAt: '2026-12-12T10:00:00.000Z',
          purchase: {
            package: { id: monthly.id, version: 'v1', days: 30 },
            price: { amount: 1250000, currency: 'TOMAN' },
            entitlements: { plans: 1, revisions: 2, messaging: true },
          },
        },
        payment: { status: 'awaiting-method' },
      },
    })
    changePackages([
      {
        ...monthly,
        version: 'v2',
        basePriceToman: 1999999,
        entitlements: { plans: 3, revisions: 0, messaging: false },
      },
    ])
    const stored = await orders.read(accountId, 'HF-1', signal())
    expect(stored.kind === 'ready' && stored.data.order.purchase).toEqual(
      proposed.purchase,
    )
    expect(
      stored.kind === 'ready' &&
        Object.isFrozen(stored.data.order.purchase.entitlements),
    ).toBe(true)
  })

  it('returns unique identifiers and newest-first history per account', async () => {
    const { orders, changeAccount } = mock()
    const a = await create(orders)
    const b = await create(orders, second, 'second-request')
    expect(a.order.id).not.toBe(b.order.id)
    expect(await orders.list(accountId, signal())).toMatchObject({
      data: [{ order: { id: b.order.id } }, { order: { id: a.order.id } }],
    })
    changeAccount(otherId)
    expect(await orders.list(otherId, signal())).toEqual({
      kind: 'ready',
      data: [],
    })
    expect(await orders.read(otherId, a.order.id, signal())).toEqual({
      kind: 'unavailable',
    })
    expect(await orders.read(accountId, a.order.id, signal())).toEqual({
      kind: 'forbidden',
    })
    expect(await orders.cancel(otherId, a.order.id, signal())).toEqual({
      kind: 'unavailable',
    })
    expect(await orders.recover(otherId, 'request-1', signal())).toEqual({
      kind: 'unavailable',
    })
    const c = await create(orders, first, 'request-1', otherId)
    expect(c.order.id).not.toBe(a.order.id)
    changeAccount()
    expect(await orders.review(otherId, first, signal())).toEqual({
      kind: 'forbidden',
    })
  })

  it('prevents both repeated attempts and duplicate open orders for one package', async () => {
    const { orders } = mock()
    const reviewed = await review(orders)
    const requests = await Promise.all(
      ['one', 'one', 'two'].map((key) =>
        orders.create(accountId, key, reviewed, signal()),
      ),
    )
    expect(
      requests.map(
        (request) =>
          request.kind === 'ready' && [request.created, request.data.order.id],
      ),
    ).toEqual([
      [true, 'HF-1'],
      [false, 'HF-1'],
      [false, 'HF-1'],
    ])
    expect(await orders.recover(accountId, 'two', signal())).toMatchObject({
      data: { order: { id: 'HF-1' } },
    })
    await orders.cancel(accountId, 'HF-1', signal())
    expect(
      await orders.create(accountId, 'one', reviewed, signal()),
    ).toMatchObject({ data: { order: { id: 'HF-1', state: 'cancelled' } } })
    expect((await create(orders, first, 'new')).order.id).toBe('HF-2')
  })

  it.each([
    'full',
    'stopped',
    'age-guardian',
    'same-area',
    'version-changed',
    'terms-changed',
  ] as const)('revalidates %s at the time of confirmation', async (reason) => {
    const fixture = mock()
    const { orders } = fixture
    const reviewed = await review(orders)
    if (reason === 'full')
      fixture.changeDoctors([{ ...catalogDoctors[0], acceptance: 'full' }])
    if (reason === 'stopped')
      fixture.changePackages([{ ...monthly, publication: 'stopped' }])
    if (reason === 'age-guardian' || reason === 'same-area')
      fixture.restrict(reason)
    if (reason === 'version-changed')
      fixture.changePackages([{ ...monthly, version: 'v2' }])
    if (reason === 'terms-changed')
      fixture.changePackages([{ ...monthly, basePriceToman: 1000000 }])
    expect(
      await orders.create(accountId, 'confirmation', reviewed, signal()),
    ).toMatchObject({ kind: 'denied', reason })
    expect(await orders.list(accountId, signal())).toEqual({
      kind: 'ready',
      data: [],
    })
  })

  it('distinguishes known failure from uncertainty and recovers after reload without another order', async () => {
    let count = 0
    const { orders, catalog } = mock({
      storage: sessionStorage,
      problem: () => (++count === 1 ? 'network' : 'uncertain'),
    })
    const reviewed = await review(orders)
    expect(await orders.create(accountId, 'key', reviewed, signal())).toEqual({
      kind: 'network',
    })
    expect(await orders.recover(accountId, 'key', signal())).toEqual({
      kind: 'unavailable',
    })
    expect(await orders.create(accountId, 'key', reviewed, signal())).toEqual({
      kind: 'uncertain',
    })
    const reloaded = createMockOrders({
      store: createMockOrderStore(sessionStorage, true),
      catalog,
      currentAccount: () => accountId,
    })
    const recovered = await reloaded.recover(accountId, 'key', signal())
    expect(recovered).toMatchObject({
      kind: 'ready',
      data: { order: { id: 'HF-1' } },
    })
    expect(
      await reloaded.create(accountId, 'key', reviewed, signal()),
    ).toMatchObject({ data: { order: { id: 'HF-1' } }, created: false })
  })

  it('uses the configured cancellation eligibility and expiry without setting a default deadline', async () => {
    const ordinary = mock()
    const firstOrder = await create(ordinary.orders)
    ordinary.advance(400 * 60 * 60_000)
    expect(
      await ordinary.orders.read(accountId, firstOrder.order.id, signal()),
    ).toMatchObject({ data: { canCancel: true, order: { state: 'placed' } } })
    expect(firstOrder.order.expiresAt).toBeUndefined()
    const policy = {
      expiration: ({ createdAt }: { createdAt: string }) =>
        new Date(Date.parse(createdAt) + 60_000).toISOString(),
      cancellation: () => false,
    }
    const limited = mock({ policy })
    const expiring = await create(limited.orders)
    expect(
      await limited.orders.cancel(accountId, expiring.order.id, signal()),
    ).toEqual({ kind: 'not-cancellable' })
    limited.advance(60_000)
    expect(
      await limited.orders.read(accountId, expiring.order.id, signal()),
    ).toMatchObject({ data: { order: { state: 'expired' }, canCancel: false } })
    expect(limited.outcome(expiring.order.id, 'confirmed')).toBe('unavailable')
  })

  it('does not create while offline or after a session change during a review', async () => {
    const fixture = mock()
    const reviewed = await review(fixture.orders)
    const pending = fixture.orders.create(accountId, 'key', reviewed, signal())
    fixture.changeAccount(otherId)
    expect(await pending).toEqual({ kind: 'forbidden' })
    fixture.changeAccount(accountId)
    fixture.disconnect()
    expect(
      await fixture.orders.create(accountId, 'key', reviewed, signal()),
    ).toEqual({ kind: 'offline' })
  })
})

describe('neutral payment boundary and Home', () => {
  it('discards simulated payment and subscription data in the ordinary store', async () => {
    const development = mock({ storage: sessionStorage })
    const { order } = await create(development.orders)
    development.outcome(order.id, 'confirmed')
    const seeded = sessionStorage.getItem(
      'healfit:fictional-orders:dev:v1:' + accountId,
    )
    expect(seeded).toContain('"confirmed"')
    sessionStorage.setItem(
      'healfit:fictional-orders:v1:' + accountId,
      seeded ?? '',
    )
    const ordinary = createMockOrders({
      catalog: development.catalog,
      currentAccount: () => accountId,
      store: createMockOrderStore(sessionStorage),
    })
    expect(await ordinary.read(accountId, order.id, signal())).toMatchObject({
      kind: 'ready',
      data: { payment: { status: 'awaiting-method' }, subscription: undefined },
    })
    expect(await ordinary.subscriptions(accountId, signal())).toEqual({
      kind: 'ready',
      data: [],
    })
  })

  it('preserves attempt identity and creates one waiting subscription from the locked purchase at confirmation', async () => {
    const { orders, outcome, changePackages } = mock()
    const created = await create(orders)
    const id = created.order.id
    expect('simulatePayment' in orders).toBe(false)
    expect(outcome(id, 'pending')).toBe('applied')
    const pending = await orders.read(accountId, id, signal())
    expect(pending).toMatchObject({
      data: {
        payment: { status: 'pending', attempt: { id: 'attempt-2' } },
        order: { state: 'placed' },
        canCancel: false,
      },
    })
    changePackages([{ ...monthly, version: 'v2', basePriceToman: 1399000 }])
    expect(outcome(id, 'confirmed')).toBe('applied')
    expect(outcome(id, 'confirmed')).toBe('unchanged')
    expect(outcome(id, 'unsuccessful')).toBe('unavailable')
    expect(await orders.read(accountId, id, signal())).toMatchObject({
      data: {
        payment: {
          status: 'confirmed',
          attempt: { id: 'attempt-2', outcome: { kind: 'confirmed' } },
        },
        subscription: {
          status: 'awaiting-start',
          purchase: created.order.purchase,
        },
        canCancel: false,
      },
    })
    expect(await orders.subscriptions(accountId, signal())).toMatchObject({
      data: [{ orderId: id }],
    })
    expect(await orders.cancel(accountId, id, signal())).toEqual({
      kind: 'not-cancellable',
    })
  })

  it('keeps failure separate from cancellation and creates no subscription', async () => {
    const { orders, outcome } = mock()
    const { order } = await create(orders)
    expect(outcome(order.id, 'unsuccessful')).toBe('applied')
    expect(await orders.read(accountId, order.id, signal())).toMatchObject({
      data: { order: { state: 'placed' }, payment: { status: 'unsuccessful' } },
    })
    expect(await orders.subscriptions(accountId, signal())).toEqual({
      kind: 'ready',
      data: [],
    })
    expect(await orders.cancel(accountId, order.id, signal())).toMatchObject({
      data: {
        order: { state: 'cancelled' },
        payment: { status: 'unsuccessful' },
      },
    })
    expect(outcome(order.id, 'confirmed')).toBe('unavailable')
  })

  it('queues an eligible next subscription when a same-area subscription already exists', async () => {
    const { orders, outcome } = mock()
    const firstOrder = await create(orders)
    const nextOrder = await create(orders, second, 'next')
    expect(nextOrder.order.placement).toBe('awaiting-start')
    outcome(firstOrder.order.id, 'confirmed')
    outcome(nextOrder.order.id, 'confirmed')
    expect(await orders.subscriptions(accountId, signal())).toMatchObject({
      data: [
        { orderId: nextOrder.order.id, status: 'queued' },
        { orderId: firstOrder.order.id, status: 'awaiting-start' },
      ],
    })
  })

  it('shows order changes at Home without replacing the active subscription', async () => {
    const { orders, changeAccount, outcome } = mock()
    changeAccount(otherId)
    const { order } = await create(orders, first, 'active-owner', otherId)
    const home = withOrderHome(createMockHome(), orders)
    for (const payment of ['pending', 'confirmed'] as const) {
      outcome(order.id, payment)
      expect(await home.load(otherId, signal())).toMatchObject({
        kind: 'ready',
        snapshot: {
          state: { kind: 'active' },
          doctor: { id: 'demo-doctor-home-01' },
          orderActivity: {
            order: { id: order.id },
            payment: { status: payment },
          },
        },
      })
    }
    changeAccount(accountId)
    const next = await home.load(accountId, signal())
    expect(next.kind === 'ready' && next.snapshot.orderActivity).toBeUndefined()
  })

  it('preserves only the supported order identifier during sign-in', () => {
    expect(
      intendedPatientPath('/account/orders/details?order=HF-123&untrusted=yes'),
    ).toBe('/account/orders/details?order=HF-123')
    expect(
      intendedPatientPath('/account/orders/details?order=%2F%2Fexample.com'),
    ).toBe('/account/orders/details')
    expect(intendedPatientPath('/messages?order=HF-123')).toBe('/')
  })
})
