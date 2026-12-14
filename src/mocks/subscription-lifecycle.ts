import {
  isCurrentTreatment,
  type EntitlementBalance,
  type PlanPublication,
  type PurchasedSubscription,
  type SubscriptionView,
  type TreatmentWindow,
} from '@/services/subscriptions'

export const subscriptionDay = 86_400_000
const tehranClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Tehran',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

const iso = (value: number) => new Date(value).toISOString()
const positiveDays = (value: number | undefined): value is number =>
  value !== undefined && Number.isSafeInteger(value) && value > 0

function windowFor(
  start: number,
  days: number,
  authoritativeEnd?: string,
): TreatmentWindow | undefined {
  if (!Number.isFinite(start)) return
  const end =
    authoritativeEnd === undefined
      ? start + days * subscriptionDay
      : Date.parse(authoritativeEnd)
  if (
    !Number.isFinite(end) ||
    end <= start ||
    !Number.isFinite(new Date(end).getTime())
  )
    return
  return {
    startAt: iso(start),
    expiresAt: iso(end),
    lastCoveredDate:
      end % 1000 === 0 && tehranClock.format(end) === '00:00:00'
        ? iso(end - 1)
        : undefined,
  }
}

function balance(
  total: number | undefined,
  usage: readonly PlanPublication[] | undefined,
  kind: 'initial' | 'revision',
): EntitlementBalance {
  if (total === undefined) return { kind: 'unavailable' }
  if (!Number.isSafeInteger(total) || total < 0) return { kind: 'invalid' }
  if (!usage) return { kind: 'unavailable' }
  const consumed = usage.filter((event) => event.kind === kind).length
  return consumed > total
    ? { kind: 'invalid' }
    : { kind: 'known', total, consumed, remaining: total - consumed }
}

export function projectSubscription(
  subscription: PurchasedSubscription,
  now: number,
  nearExpiryDays: number,
  previous?: SubscriptionView,
): SubscriptionView {
  const { activity, purchase } = subscription
  const { days, autoStartDays, educationIncluded, postExpiryContent } =
    purchase.package
  const record = activity?.record ?? { status: 'unavailable' }
  const incomplete =
    ['consent-required', 'incomplete', 'needs-completion'].includes(
      record.status,
    ) && !(record.status === 'needs-completion' && record.completedAt)
  const confirmed = Date.parse(subscription.confirmedAt)
  const deadline = positiveDays(autoStartDays)
    ? confirmed + autoStartDays * subscriptionDay
    : NaN
  const completed = Date.parse(record.completedAt ?? '')
  const eligibleAtDeadline =
    incomplete || (Number.isFinite(completed) && completed > deadline)
  const publications =
    activity?.plans &&
    [
      ...new Map(
        activity.plans
          .filter(
            ({ at }) => Date.parse(at) >= confirmed && Date.parse(at) <= now,
          )
          .map((plan) => [plan.id, plan]),
      ).values(),
    ].sort((a, b) => Date.parse(a.at) - Date.parse(b.at))
  const published = Date.parse(
    publications?.find(({ kind }) => kind === 'initial')?.at ?? '',
  )
  const isQueued = subscription.status === 'queued'
  const predecessorEnd = Date.parse(previous?.treatment?.expiresAt ?? '')
  const expected =
    isQueued &&
    previous &&
    (isCurrentTreatment(previous.status) || previous.status === 'expired') &&
    predecessorEnd >= confirmed
      ? windowFor(predecessorEnd, days)
      : undefined
  const start = isQueued
    ? expected && Date.parse(expected.startAt) <= now
      ? Date.parse(expected.startAt)
      : NaN
    : Math.min(
        Number.isFinite(published) ? published : Infinity,
        eligibleAtDeadline && deadline <= now ? deadline : Infinity,
      )
  const hasAuthoritativeStart = activity?.startAt !== undefined
  const actualStart = hasAuthoritativeStart
    ? Date.parse(activity.startAt ?? '')
    : start
  const treatment =
    actualStart <= now
      ? windowFor(actualStart, days, activity?.expiresAt)
      : undefined
  const end = Date.parse(treatment?.expiresAt ?? '')
  const totalDays = Math.ceil((end - actualStart) / subscriptionDay)
  const elapsedDays =
    now >= end ? totalDays : Math.floor((now - actualStart) / subscriptionDay)
  const duration =
    treatment && positiveDays(totalDays)
      ? { totalDays, elapsedDays, remainingDays: totalDays - elapsedDays }
      : undefined
  const status =
    activity?.outcome ??
    (!positiveDays(days) ||
    (hasAuthoritativeStart && !duration) ||
    (actualStart <= now && !duration)
      ? 'unavailable'
      : duration && now >= end
        ? 'expired'
        : duration &&
            nearExpiryDays > 0 &&
            end - now <= nearExpiryDays * subscriptionDay
          ? 'near-expiry'
          : duration
            ? 'active'
            : isQueued
              ? 'queued'
              : 'awaiting-start')
  const active = isCurrentTreatment(status)
  const conversation =
    activity?.conversation ??
    (treatment && purchase.entitlements.messaging
      ? { id: 'clinical-' + subscription.id }
      : undefined)
  const lastPublication = publications?.find(
    ({ id }) => id === activity?.currentPlanId,
  )
  const latestPlan = lastPublication?.recalled ? undefined : lastPublication
  const revisions = balance(
    purchase.entitlements.revisions,
    publications,
    'revision',
  )
  const allowHistorical = status !== 'queued' && status !== 'unavailable'
  const education =
    educationIncluded === undefined ||
    status === 'unavailable' ||
    (status === 'expired' &&
      educationIncluded &&
      postExpiryContent === undefined)
      ? 'unavailable'
      : educationIncluded &&
          status !== 'suspended' &&
          status !== 'cancelled' &&
          (status !== 'expired' || postExpiryContent === 'retain')
        ? 'eligible'
        : 'restricted'
  return {
    id: subscription.id,
    orderId: subscription.orderId,
    accountId: subscription.accountId,
    purchase,
    confirmedAt: subscription.confirmedAt,
    createdAt: subscription.createdAt,
    status,
    record,
    pendingReason: activity?.pendingReason,
    treatment,
    duration,
    queuedAfterId: subscription.queuedAfterId,
    expected: status === 'queued' ? expected : undefined,
    automaticStart:
      status === 'awaiting-start' &&
      incomplete &&
      positiveDays(autoStartDays) &&
      deadline > now
        ? {
            at: iso(deadline),
            days: autoStartDays,
            reminders: [3, 1]
              .filter((daysBefore) => autoStartDays > daysBefore)
              .map((daysBefore) =>
                iso(deadline - daysBefore * subscriptionDay),
              ),
          }
        : undefined,
    plans: balance(purchase.entitlements.plans, publications, 'initial'),
    revisions,
    latestPlan,
    conversation,
    access: {
      readMedicalHistory: allowHistorical && Boolean(record.id),
      readPlanHistory:
        allowHistorical &&
        Boolean(publications?.some((plan) => !plan.recalled)),
      readConversations: allowHistorical && Boolean(conversation),
      viewCurrentPlan: active && Boolean(latestPlan),
      requestRevision:
        active &&
        Boolean(latestPlan) &&
        revisions.kind === 'known' &&
        revisions.remaining > 0,
      sendTherapeuticMessage:
        active && purchase.entitlements.messaging === true,
      education,
      generalSupport: true,
      staffReplyUntil:
        status === 'expired' && conversation && now <= end + 3 * subscriptionDay
          ? iso(end + 3 * subscriptionDay)
          : undefined,
    },
  }
}
