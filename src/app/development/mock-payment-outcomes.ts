import type { PaymentOutcome, PaymentAttempt } from '@/services/orders'
import type { PublishPatientEvent } from '@/services/message-events'
import { copyPurchase, type MockOrderStore } from '@/mocks/order-store'
import {
  defaultOrderPolicy,
  orderIsExpired,
  reserveOrderPeriod,
  type MockOrderPolicy,
} from '@/mocks/mock-orders'

export type DevOrderCase =
  | 'ordinary'
  | 'creation-failed'
  | 'creation-uncertain'
  | 'queued'
  | 'no-cancellation'

export function simulateOrderPayment({
  store,
  accountId,
  currentAccount,
  orderId,
  status,
  now = () => new Date(),
  id = () => crypto.randomUUID(),
  policy = defaultOrderPolicy,
  publish,
}: {
  store: MockOrderStore
  accountId: string
  currentAccount: () => string | undefined
  orderId: string
  status: 'pending' | PaymentOutcome | 'expired'
  now?: () => Date
  id?: () => string
  policy?: MockOrderPolicy
  publish?: PublishPatientEvent
}): 'applied' | 'unchanged' | 'unavailable' {
  if (currentAccount() !== accountId) return 'unavailable'
  const entries = store.read(accountId)
  const entry = entries.find(({ order }) => order.id === orderId)
  if (!entry || entry.order.state === 'cancelled') return 'unavailable'
  if (entry.paymentAttempt?.outcome?.kind === 'confirmed')
    return status === 'confirmed' ? 'unchanged' : 'unavailable'
  const time = now()
  if (orderIsExpired(entry, time.valueOf()))
    return status === 'expired' ? 'unchanged' : 'unavailable'
  if (status === 'expired') {
    store.write(
      accountId,
      entries.map((item) =>
        item === entry
          ? { ...entry, order: { ...entry.order, state: 'expired' } }
          : item,
      ),
    )
    return 'applied'
  }
  const previous = entry.paymentAttempt
  if (
    previous?.outcome?.kind === status ||
    (previous && !previous.outcome && status === 'pending')
  )
    return 'unchanged'
  const at = time.toISOString()
  if (status === 'confirmed' && policy.purchaseRestriction?.(accountId))
    return 'unavailable'
  const areaId = entry.order.purchase.doctor.areaId
  const reservation = reserveOrderPeriod(accountId, areaId, entries, policy)
  if (status === 'confirmed' && reservation.kind === 'blocked')
    return 'unavailable'
  const renewalRecord = entry.order.renewalOfId
    ? policy.renewalRecord?.(accountId, entry.order.renewalOfId, areaId)
    : undefined
  if (status === 'confirmed' && entry.order.renewalOfId && !renewalRecord)
    return 'unavailable'
  const attempt =
    previous && !previous.outcome
      ? previous
      : { id: 'attempt-' + id(), startedAt: at, orderId }
  const paymentAttempt: PaymentAttempt =
    status === 'pending'
      ? attempt
      : { ...attempt, outcome: { kind: status, occurredAt: at } }
  const subscription =
    status === 'confirmed' && reservation.kind === 'allowed'
      ? {
          id: 'sub-' + orderId,
          orderId,
          accountId,
          // A legacy or forced development reservation can have no known
          // predecessor. Keep it queued with no scheduled date.
          status:
            entry.order.placement === 'queued' && !entry.order.queuedAfterId
              ? 'queued'
              : reservation.placement,
          queuedAfterId: reservation.afterId,
          purchase: copyPurchase(entry.order.purchase),
          confirmedAt: at,
          createdAt: at,
          activity: {
            record:
              renewalRecord ??
              (entry.order.renewalOfId
                ? { status: 'unavailable' as const }
                : { status: 'consent-required' as const }),
            plans: [],
          },
        }
      : undefined
  store.write(
    accountId,
    entries.map((item) =>
      item === entry ? { ...entry, paymentAttempt, subscription } : item,
    ),
  )
  if (status === 'confirmed' || status === 'unsuccessful')
    publish?.({
      id: 'payment-outcome:' + attempt.id,
      at,
      owner: accountId,
      targetId: orderId,
      kind:
        status === 'confirmed' ? 'payment-confirmed' : 'payment-unsuccessful',
    })
  if (subscription)
    publish?.({
      id: 'subscription-created:' + subscription.id,
      at,
      owner: accountId,
      targetId: subscription.id,
      kind: 'subscription-created',
    })
  return 'applied'
}
