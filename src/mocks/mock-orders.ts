import type { CatalogService, PublicOffer } from '@/services/catalog'
import type {
  CreateOrderResult,
  Order,
  OrderService,
  OrderView,
  PackageSelection,
  PaymentStatus,
  PurchaseSnapshot,
  ReviewResult,
  SubscriptionPlacement,
} from '@/services/orders'
import {
  copyPurchase,
  type MockOrderStore,
  type OrderEntry,
} from './order-store'
import { waitForMock } from './mock-request'
import type { PeriodPlacement } from './mock-subscriptions'
import type { RecordProgress } from '@/services/subscriptions'

export type MockOrderPolicy = {
  purchaseRestriction?: (accountId: string) => 'age-guardian' | undefined
  expiration?: (
    order: Pick<Order, 'accountId' | 'createdAt' | 'purchase'>,
  ) => string | undefined
  cancellation?: (order: Order, payment: PaymentStatus) => boolean
  hasActiveArea?: (accountId: string, areaId: string) => boolean
  reservePeriod?: (accountId: string, areaId: string) => PeriodPlacement
  renewalRecord?: (
    accountId: string,
    id: string,
    areaId: string,
  ) => RecordProgress | undefined
}

export const defaultOrderPolicy: MockOrderPolicy = {
  cancellation: (_order, payment) =>
    payment === 'awaiting-method' || payment === 'unsuccessful',
}

export function snapshotPurchase({
  doctor,
  offer,
}: Pick<PublicOffer, 'doctor' | 'offer'>): PurchaseSnapshot {
  return copyPurchase({
    doctor: {
      id: doctor.id,
      name: doctor.name,
      title: doctor.title,
      areaId: doctor.specialty.id,
    },
    package: {
      id: offer.id,
      version: offer.version,
      name: offer.name,
      days: offer.days,
      autoStartDays: offer.autoStartDays,
      educationIncluded: offer.educationIncluded,
      postExpiryContent: offer.postExpiryContent,
      renewalFollowUp: offer.renewalFollowUp,
      responseWorkingHours: offer.responseWorkingHours,
    },
    price: { amount: offer.basePriceToman, currency: 'TOMAN' },
    entitlements: offer.entitlements,
  })
}

export function paymentStatus(entry: OrderEntry): PaymentStatus {
  const attempt = entry.paymentAttempt
  return attempt ? (attempt.outcome?.kind ?? 'pending') : 'awaiting-method'
}

export function orderIsExpired(entry: OrderEntry, now: number): boolean {
  const deadline = entry.order.expiresAt
  return (
    entry.order.state === 'expired' ||
    (entry.order.state === 'placed' &&
      paymentStatus(entry) !== 'confirmed' &&
      deadline !== undefined &&
      Date.parse(deadline) <= now)
  )
}

export function subscriptionPlacement(
  accountId: string,
  areaId: string,
  entries: readonly OrderEntry[],
  policy: MockOrderPolicy,
): SubscriptionPlacement {
  return policy.hasActiveArea?.(accountId, areaId) ||
    entries.some(
      ({ subscription }) => subscription?.purchase.doctor.areaId === areaId,
    )
    ? 'queued'
    : 'awaiting-start'
}

export function reserveOrderPeriod(
  accountId: string,
  areaId: string,
  entries: readonly OrderEntry[],
  policy: MockOrderPolicy,
): PeriodPlacement {
  const reservation = policy.reservePeriod?.(accountId, areaId)
  if (
    reservation &&
    (reservation.kind === 'blocked' ||
      !policy.hasActiveArea?.(accountId, areaId))
  )
    return reservation
  const placement = subscriptionPlacement(accountId, areaId, entries, policy)
  const previous = entries.find(
    ({ subscription }) => subscription?.purchase.doctor.areaId === areaId,
  )?.subscription
  return {
    kind: 'allowed',
    placement,
    afterId: placement === 'queued' ? previous?.id : undefined,
  }
}

export function createMockOrders({
  store,
  catalog,
  currentAccount,
  policy = defaultOrderPolicy,
  online = () => true,
  now = Date.now,
  id = () => crypto.randomUUID(),
  delay = 0,
  creationProblem = () => undefined,
}: {
  store: MockOrderStore
  catalog: CatalogService
  currentAccount: () => string | undefined
  policy?: MockOrderPolicy
  online?: () => boolean
  now?: () => number
  id?: () => string
  delay?: number
  creationProblem?: () => 'network' | 'uncertain' | undefined
}): OrderService {
  function access(accountId: string) {
    if (currentAccount() !== accountId) return 'forbidden'
    if (!online()) return 'offline'
  }

  function view(entry: OrderEntry): OrderView {
    const order: Order = orderIsExpired(entry, now())
      ? { ...entry.order, state: 'expired' }
      : entry.order
    const status = paymentStatus(entry)
    return {
      order,
      payment: { status, attempt: entry.paymentAttempt },
      subscription: entry.subscription,
      canCancel:
        order.state === 'placed' &&
        status !== 'confirmed' &&
        Boolean(policy.cancellation?.(order, status)),
    }
  }

  async function review(
    accountId: string,
    selection: PackageSelection,
    signal: AbortSignal,
  ): Promise<ReviewResult> {
    await waitForMock(signal, delay)
    const problem = access(accountId)
    if (problem) return { kind: problem }
    const { doctorId, packageId, version } = selection
    const viewer = { kind: 'patient', accountId } as const
    const check = await catalog.checkIntent(
      doctorId,
      packageId,
      version,
      viewer,
      signal,
    )
    if (check.kind !== 'ready') return { kind: check.kind }
    if (check.data.kind === 'denied') return check.data
    if (check.data.kind !== 'eligible') return { kind: 'forbidden' }
    const offer = await catalog.packageDetails(
      doctorId,
      packageId,
      viewer,
      signal,
    )
    signal.throwIfAborted()
    const blocked = access(accountId)
    if (blocked) return { kind: blocked }
    const restriction = policy.purchaseRestriction?.(accountId)
    if (restriction) return { kind: 'denied', reason: restriction }
    if (offer.kind !== 'ready') return { kind: offer.kind }
    if (offer.data.eligibility.kind === 'denied') return offer.data.eligibility
    if (offer.data.eligibility.kind !== 'eligible') return { kind: 'forbidden' }
    const purchase = snapshotPurchase(offer.data)
    if (purchase.package.version !== version)
      return { kind: 'denied', reason: 'version-changed' }
    if (
      !Number.isSafeInteger(purchase.price.amount) ||
      purchase.price.amount < 0 ||
      purchase.doctor.id !== doctorId ||
      purchase.package.id !== packageId
    )
      return { kind: 'denied', reason: 'invalid-offer' }
    if (
      selection.renewalOfId &&
      !policy.renewalRecord?.(
        accountId,
        selection.renewalOfId,
        purchase.doctor.areaId,
      )
    )
      return { kind: 'unavailable' }
    const reservation = reserveOrderPeriod(
      accountId,
      purchase.doctor.areaId,
      store.read(accountId),
      policy,
    )
    if (reservation.kind === 'blocked')
      return { kind: 'denied', reason: 'subscription-conflict' }
    return {
      kind: 'ready',
      data: {
        selection,
        purchase,
        placement: reservation.placement,
      },
    }
  }

  function existing(
    entries: readonly OrderEntry[],
    attemptId: string,
    selection: PackageSelection,
  ): CreateOrderResult | undefined {
    const previous = entries.find(({ requestIds }) =>
      requestIds.includes(attemptId),
    )
    if (!previous) return
    const { purchase } = previous.order
    if (
      purchase.package.id !== selection.packageId ||
      purchase.package.version !== selection.version ||
      purchase.doctor.id !== selection.doctorId ||
      previous.order.renewalOfId !== selection.renewalOfId
    )
      return { kind: 'denied', reason: 'terms-changed' }
    return { kind: 'ready', data: view(previous), created: false }
  }

  return {
    review,
    async create(accountId, attemptId, reviewed, signal) {
      signal.throwIfAborted()
      const problem = access(accountId)
      if (problem) return { kind: problem }
      const previous = existing(
        store.read(accountId),
        attemptId,
        reviewed.selection,
      )
      if (previous) return previous
      const result = await review(accountId, reviewed.selection, signal)
      if (result.kind !== 'ready') return result
      signal.throwIfAborted()
      const blocked = access(accountId)
      if (blocked) return { kind: blocked }
      const restriction = policy.purchaseRestriction?.(accountId)
      if (restriction) return { kind: 'denied', reason: restriction }

      // Re-read after the asynchronous eligibility lookup. Commit has no await.
      const entries = store.read(accountId)
      const committed = existing(entries, attemptId, reviewed.selection)
      if (committed) return committed
      const reservation = reserveOrderPeriod(
        accountId,
        result.data.purchase.doctor.areaId,
        entries,
        policy,
      )
      if (reservation.kind === 'blocked')
        return { kind: 'denied', reason: 'subscription-conflict' }
      const { placement } = reservation
      if (
        JSON.stringify(result.data.purchase) !==
          JSON.stringify(reviewed.purchase) ||
        placement !== reviewed.placement
      )
        return { kind: 'denied', reason: 'terms-changed' }
      const duplicate = entries.find(
        (entry) =>
          entry.order.state === 'placed' &&
          entry.order.purchase.package.id === reviewed.selection.packageId &&
          !orderIsExpired(entry, now()) &&
          paymentStatus(entry) !== 'confirmed',
      )
      if (duplicate) {
        if (
          JSON.stringify(duplicate.order.purchase) !==
          JSON.stringify(result.data.purchase)
        )
          return { kind: 'denied', reason: 'terms-changed' }
        if (duplicate.order.renewalOfId !== reviewed.selection.renewalOfId)
          return { kind: 'denied', reason: 'subscription-conflict' }
        store.write(
          accountId,
          entries.map((entry) =>
            entry === duplicate
              ? { ...entry, requestIds: [...entry.requestIds, attemptId] }
              : entry,
          ),
        )
        return { kind: 'ready', data: view(duplicate), created: false }
      }

      const disposition = creationProblem()
      if (disposition === 'network') return { kind: 'network' }
      const order: Order = {
        id: 'HF-' + id(),
        accountId,
        state: 'placed',
        purchase: result.data.purchase,
        createdAt: new Date(now()).toISOString(),
        placement,
        queuedAfterId: reservation.afterId,
        renewalOfId: reviewed.selection.renewalOfId,
      }
      const expiresAt = policy.expiration?.(order)
      const entry = { order: { ...order, expiresAt }, requestIds: [attemptId] }
      store.write(accountId, [entry, ...entries])
      return disposition === 'uncertain'
        ? { kind: 'uncertain' }
        : { kind: 'ready', data: view(entry), created: true }
    },
    async recover(accountId, attemptId, signal) {
      await waitForMock(signal, delay)
      const problem = access(accountId)
      if (problem) return { kind: problem }
      const entry = store
        .read(accountId)
        .find(({ requestIds }) => requestIds.includes(attemptId))
      return entry
        ? { kind: 'ready', data: view(entry) }
        : { kind: 'unavailable' }
    },
    async read(accountId, orderId, signal) {
      await waitForMock(signal, delay)
      const problem = access(accountId)
      if (problem) return { kind: problem }
      const entry = store
        .read(accountId)
        .find(({ order }) => order.id === orderId)
      return entry
        ? { kind: 'ready', data: view(entry) }
        : { kind: 'unavailable' }
    },
    async list(accountId, signal) {
      await waitForMock(signal, delay)
      const problem = access(accountId)
      return problem
        ? { kind: problem }
        : { kind: 'ready', data: store.read(accountId).map(view) }
    },
    async subscriptions(accountId, signal) {
      await waitForMock(signal, delay)
      const problem = access(accountId)
      if (problem) return { kind: problem }
      return {
        kind: 'ready',
        data: store
          .read(accountId)
          .flatMap(({ subscription }) => (subscription ? [subscription] : [])),
      }
    },
    async cancel(accountId, orderId, signal) {
      await waitForMock(signal, delay)
      const problem = access(accountId)
      if (problem) return { kind: problem }
      const entries = store.read(accountId)
      const entry = entries.find(({ order }) => order.id === orderId)
      if (!entry) return { kind: 'unavailable' }
      if (!view(entry).canCancel) return { kind: 'not-cancellable' }
      const cancelled = {
        ...entry,
        order: { ...entry.order, state: 'cancelled' },
      } as const
      store.write(
        accountId,
        entries.map((item) => (item === entry ? cancelled : item)),
      )
      return { kind: 'ready', data: view(cancelled) }
    },
  }
}
