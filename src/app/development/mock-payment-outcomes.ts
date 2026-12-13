import type { PaymentOutcome, PaymentAttempt } from '@/services/orders'
import { copyPurchase, type MockOrderStore } from '@/mocks/order-store'
import {
  defaultOrderPolicy,
  orderIsExpired,
  subscriptionPlacement,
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
}: {
  store: MockOrderStore
  accountId: string
  currentAccount: () => string | undefined
  orderId: string
  status: 'pending' | PaymentOutcome | 'expired'
  now?: () => Date
  id?: () => string
  policy?: MockOrderPolicy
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
  const attempt =
    previous && !previous.outcome
      ? previous
      : { id: 'attempt-' + id(), startedAt: at, orderId }
  const paymentAttempt: PaymentAttempt =
    status === 'pending'
      ? attempt
      : { ...attempt, outcome: { kind: status, occurredAt: at } }
  const subscription =
    status === 'confirmed'
      ? {
          id: 'sub-' + orderId,
          orderId,
          accountId,
          status:
            subscriptionPlacement(
              accountId,
              entry.order.purchase.doctor.areaId,
              entries,
              policy,
            ) === 'queued'
              ? ('queued' as const)
              : entry.order.placement,
          purchase: copyPurchase(entry.order.purchase),
          confirmedAt: at,
        }
      : undefined
  store.write(
    accountId,
    entries.map((item) =>
      item === entry ? { ...entry, paymentAttempt, subscription } : item,
    ),
  )
  return 'applied'
}
