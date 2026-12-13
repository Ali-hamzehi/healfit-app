import type { PackageOffer, PurchaseDenial } from './catalog'
import type { PurchasedSubscription } from './subscriptions'
export type { PurchasedSubscription } from './subscriptions'

export type Money = Readonly<{ amount: number; currency: 'TOMAN' }>
export type PackageSelection = Readonly<{
  doctorId: string
  packageId: string
  version: string
  renewalOfId?: string
}>
export type PurchaseSnapshot = Readonly<{
  doctor: Readonly<{ id: string; name: string; title: string; areaId: string }>
  package: Readonly<{
    id: string
    version: string
    name: string
    days: number
    autoStartDays?: number
    educationIncluded?: boolean
    postExpiryContent?: 'retain' | 'restrict'
    renewalFollowUp?: boolean
    responseWorkingHours?: number
  }>
  entitlements: Readonly<PackageOffer['entitlements']>
  price: Money
}>
export type SubscriptionPlacement = 'awaiting-start' | 'queued'
export type Order = Readonly<{
  id: string
  accountId: string
  createdAt: string
  expiresAt?: string
  state: 'placed' | 'cancelled' | 'expired'
  placement: SubscriptionPlacement
  queuedAfterId?: string
  renewalOfId?: string
  purchase: PurchaseSnapshot
}>
export type PaymentOutcome = 'confirmed' | 'unsuccessful'
export type PaymentAttempt = Readonly<{
  id: string
  orderId: string
  startedAt: string
  outcome?: Readonly<{ kind: PaymentOutcome; occurredAt: string }>
}>
export type PaymentStatus = 'awaiting-method' | 'pending' | PaymentOutcome
export type OrderView = Readonly<{
  order: Order
  payment: Readonly<{ status: PaymentStatus; attempt?: PaymentAttempt }>
  subscription?: PurchasedSubscription
  canCancel: boolean
}>
export type PatientOrderStatus =
  PaymentStatus | Exclude<Order['state'], 'placed'>

export function patientOrderStatus({
  order,
  payment,
}: OrderView): PatientOrderStatus {
  return order.state === 'placed' ? payment.status : order.state
}

export type OrderReview = Readonly<{
  selection: PackageSelection
  purchase: PurchaseSnapshot
  placement: SubscriptionPlacement
}>
type OrderFailure = {
  kind: 'network' | 'offline' | 'forbidden' | 'unavailable'
}
export type OrderResult<T> = { kind: 'ready'; data: T } | OrderFailure
export type ReviewResult =
  | OrderResult<OrderReview>
  | {
      kind: 'denied'
      reason: PurchaseDenial | 'terms-changed' | 'subscription-conflict'
    }
export type CreateOrderResult =
  | { kind: 'ready'; data: OrderView; created: boolean }
  | Exclude<ReviewResult, { kind: 'ready' }>
  | { kind: 'uncertain' }
export type CancelOrderResult =
  OrderResult<OrderView> | { kind: 'not-cancellable' }

export interface OrderService {
  review(
    accountId: string,
    selection: PackageSelection,
    signal: AbortSignal,
  ): Promise<ReviewResult>
  create(
    accountId: string,
    attemptId: string,
    review: OrderReview,
    signal: AbortSignal,
  ): Promise<CreateOrderResult>
  recover(
    accountId: string,
    attemptId: string,
    signal: AbortSignal,
  ): Promise<OrderResult<OrderView>>
  read(
    accountId: string,
    orderId: string,
    signal: AbortSignal,
  ): Promise<OrderResult<OrderView>>
  list(
    accountId: string,
    signal: AbortSignal,
  ): Promise<OrderResult<readonly OrderView[]>>
  subscriptions(
    accountId: string,
    signal: AbortSignal,
  ): Promise<OrderResult<readonly PurchasedSubscription[]>>
  cancel(
    accountId: string,
    orderId: string,
    signal: AbortSignal,
  ): Promise<CancelOrderResult>
}
