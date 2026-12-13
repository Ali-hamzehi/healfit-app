import type {
  Order,
  PaymentAttempt,
  PurchaseSnapshot,
  PurchasedSubscription,
} from '@/services/orders'

export type OrderEntry = Readonly<{
  order: Order
  requestIds: readonly string[]
  paymentAttempt?: PaymentAttempt
  subscription?: PurchasedSubscription
}>
export interface MockOrderStore {
  read(accountId: string): readonly OrderEntry[]
  write(accountId: string, entries: readonly OrderEntry[]): void
}

export function copyPurchase(purchase: PurchaseSnapshot): PurchaseSnapshot {
  return Object.freeze({
    doctor: Object.freeze({ ...purchase.doctor }),
    package: Object.freeze({ ...purchase.package }),
    entitlements: Object.freeze({ ...purchase.entitlements }),
    price: Object.freeze({ ...purchase.price }),
  })
}

function freezeEntry(
  entry: OrderEntry,
  retainPaymentSimulation: boolean,
): OrderEntry {
  const paymentAttempt = retainPaymentSimulation
    ? entry.paymentAttempt
    : undefined
  const subscription =
    paymentAttempt?.outcome?.kind === 'confirmed'
      ? entry.subscription
      : undefined
  return Object.freeze({
    requestIds: Object.freeze([...entry.requestIds]),
    order: Object.freeze({
      ...entry.order,
      purchase: copyPurchase(entry.order.purchase),
    }),
    paymentAttempt:
      paymentAttempt &&
      Object.freeze({
        ...paymentAttempt,
        outcome:
          paymentAttempt.outcome &&
          Object.freeze({ ...paymentAttempt.outcome }),
      }),
    subscription:
      subscription &&
      Object.freeze({
        ...subscription,
        purchase: copyPurchase(subscription.purchase),
        activity:
          subscription.activity &&
          Object.freeze({
            ...subscription.activity,
            record: Object.freeze({ ...subscription.activity.record }),
            plans:
              subscription.activity.plans &&
              Object.freeze(
                subscription.activity.plans.map((event) =>
                  Object.freeze({ ...event }),
                ),
              ),
            conversation:
              subscription.activity.conversation &&
              Object.freeze({ ...subscription.activity.conversation }),
          }),
      }),
  })
}

export function createMockOrderStore(
  storage?: Storage,
  retainPaymentSimulation = false,
): MockOrderStore {
  const namespace = retainPaymentSimulation
    ? 'healfit:fictional-orders:dev:v1'
    : 'healfit:fictional-orders:v1'
  const tabs = new Map<string, readonly OrderEntry[]>()
  function key(accountId: string) {
    return namespace + ':' + accountId
  }
  return {
    read(accountId) {
      const current = tabs.get(accountId)
      if (current) return current
      try {
        const saved: OrderEntry[] | null = JSON.parse(
          storage?.getItem(key(accountId)) ?? 'null',
        )
        const hydrated = (saved ?? [])
          .filter(
            ({ order, subscription, paymentAttempt }) =>
              order.accountId === accountId &&
              order.purchase.price.currency === 'TOMAN' &&
              Number.isSafeInteger(order.purchase.price.amount) &&
              order.purchase.price.amount >= 0 &&
              ['placed', 'cancelled', 'expired'].includes(order.state) &&
              (!paymentAttempt || paymentAttempt.orderId === order.id) &&
              (!subscription ||
                (subscription.accountId === accountId &&
                  subscription.orderId === order.id)),
          )
          .map((entry) => freezeEntry(entry, retainPaymentSimulation))
        tabs.set(accountId, hydrated)
        return hydrated
      } catch {
        return []
      }
    },
    write(accountId, entries) {
      const frozen = entries.map((entry) =>
        freezeEntry(entry, retainPaymentSimulation),
      )
      tabs.set(accountId, frozen)
      try {
        storage?.setItem(key(accountId), JSON.stringify(frozen))
      } catch {
        // This tab retains the current mock records in memory.
      }
    },
  }
}
