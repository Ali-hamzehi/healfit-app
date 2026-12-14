import type {
  OrderResult,
  PurchaseSnapshot,
  SubscriptionPlacement,
} from './orders'

export type RecordProgress = Readonly<{
  status:
    | 'consent-required'
    | 'incomplete'
    | 'submitted'
    | 'complete'
    | 'needs-completion'
    | 'unavailable'
  id?: string
  completedAt?: string
  required?: Readonly<{ done: number; total: number }>
  requestId?: string
}>

export type PlanPublication = Readonly<{
  id: string
  at: string
  kind: 'initial' | 'revision' | 'doctor-correction'
  version?: number
  recalled?: boolean
}>

export type SubscriptionActivity = Readonly<{
  record: RecordProgress
  plans?: readonly PlanPublication[]
  currentPlanId?: string | null
  conversation?: Readonly<{ id: string; unread?: number }>
  startAt?: string
  expiresAt?: string
  outcome?: 'suspended' | 'cancelled'
  pendingReason?: string
}>

// The order confirmation writes this record exactly once. Optional fields
// support subscriptions persisted by Stage 07.
export type PurchasedSubscription = Readonly<{
  id: string
  orderId: string
  accountId: string
  status: SubscriptionPlacement
  purchase: PurchaseSnapshot
  confirmedAt: string
  createdAt?: string
  queuedAfterId?: string
  activity?: SubscriptionActivity
}>

export type SubscriptionStatus =
  | 'awaiting-start'
  | 'active'
  | 'near-expiry'
  | 'expired'
  | 'queued'
  | 'suspended'
  | 'cancelled'
  | 'unavailable'

export type EntitlementBalance =
  | Readonly<{
      kind: 'known'
      total: number
      consumed: number
      remaining: number
    }>
  | Readonly<{ kind: 'unavailable' | 'invalid' }>

export type CareAccess = Readonly<{
  readMedicalHistory: boolean
  readPlanHistory: boolean
  readConversations: boolean
  viewCurrentPlan: boolean
  requestRevision: boolean
  sendTherapeuticMessage: boolean
  education: 'eligible' | 'restricted' | 'unavailable'
  generalSupport: boolean
  staffReplyUntil?: string
}>

export type TreatmentWindow = Readonly<{
  startAt: string
  expiresAt: string
  lastCoveredDate?: string
}>

export type SubscriptionView = Readonly<{
  id: string
  orderId: string
  accountId: string
  purchase: PurchaseSnapshot
  confirmedAt: string
  createdAt?: string
  status: SubscriptionStatus
  record: RecordProgress
  pendingReason?: string
  treatment?: TreatmentWindow
  duration?: Readonly<{
    totalDays: number
    elapsedDays: number
    remainingDays: number
  }>
  queuedAfterId?: string
  expected?: TreatmentWindow
  automaticStart?: Readonly<{
    at: string
    days: number
    reminders: readonly string[]
  }>
  plans: EntitlementBalance
  revisions: EntitlementBalance
  latestPlan?: PlanPublication
  conversation?: SubscriptionActivity['conversation']
  access: CareAccess
}>

export type SubscriptionOverview = Readonly<{
  periods: readonly SubscriptionView[]
  current?: SubscriptionView
  queued?: SubscriptionView
}>

export type OfflineSubscriptionSummary = Readonly<{
  verifiedAt: string
  current?: Pick<SubscriptionView, 'status' | 'treatment'> & { title: string }
}>

export interface SubscriptionService {
  overview(accountId: string): SubscriptionOverview | undefined
  offlineSummary?(accountId: string): OfflineSubscriptionSummary | undefined
  list(
    accountId: string,
    signal: AbortSignal,
  ): Promise<OrderResult<SubscriptionOverview>>
  read(
    accountId: string,
    id: string,
    signal: AbortSignal,
  ): Promise<OrderResult<SubscriptionView>>
}

export function isCurrentTreatment(status: SubscriptionStatus) {
  return status === 'active' || status === 'near-expiry'
}

export function canReplyToEarlierMessage(
  period: SubscriptionView,
  sentAt: string,
  now: number,
) {
  return Boolean(
    period.access.staffReplyUntil &&
    period.treatment &&
    Date.parse(sentAt) >= Date.parse(period.treatment.startAt) &&
    Date.parse(sentAt) < Date.parse(period.treatment.expiresAt) &&
    Date.parse(sentAt) <= now &&
    now <= Date.parse(period.access.staffReplyUntil),
  )
}
