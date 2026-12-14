import type { NavigationState } from '@/app/navigation-state'
import type { HomeService, HomeSnapshot } from '@/services/home'
import {
  isCurrentTreatment,
  type SubscriptionOverview,
  type SubscriptionService,
} from '@/services/subscriptions'

function relevantPeriod({ current, periods }: SubscriptionOverview) {
  return (
    current ??
    (periods.every(
      ({ status }) =>
        status === 'expired' ||
        status === 'suspended' ||
        status === 'cancelled',
    )
      ? periods[0]
      : undefined)
  )
}

function careState(
  overview: SubscriptionOverview,
): NavigationState['care'] | undefined {
  const period = relevantPeriod(overview)
  if (!period) return
  if (overview.queued && isCurrentTreatment(period.status))
    return 'queued-renewal'
  switch (period.status) {
    case 'active':
      return 'active'
    case 'near-expiry':
      return 'nearing-expiration'
    case 'awaiting-start':
      return 'awaiting-start'
    case 'expired':
      return 'expired-only'
    case 'suspended':
      return 'suspended'
    case 'cancelled':
      return 'expired-only'
  }
}

export function withSubscriptionHome(
  home: HomeService,
  subscriptions: SubscriptionService,
): HomeService {
  return {
    navigationFor(owner) {
      const base = home.navigationFor(owner)
      const overview = subscriptions.overview(owner)
      const care = overview && careState(overview)
      return care
        ? {
            ...base,
            care,
            careMessageUnreadCount: overview?.current?.conversation?.unread,
          }
        : base
    },
    async load(owner, signal) {
      const baseline = await home.load(owner, signal)
      const result =
        baseline.kind === 'empty' &&
        subscriptions.overview(owner)?.periods.length
          ? {
              kind: 'ready' as const,
              snapshot: {
                accountId: owner,
                state: { kind: 'free' as const },
                plan: { visibility: 'missing' as const },
                messaging: { canSend: false },
                canViewHistory: false,
              },
              navigation: { care: 'no-subscription' as const },
            }
          : baseline
      if (result.kind !== 'ready' || result.snapshot.accountId !== owner)
        return result
      const subscriptionsResult = await subscriptions.list(owner, signal)
      if (subscriptionsResult.kind !== 'ready')
        return {
          kind:
            subscriptionsResult.kind === 'unavailable'
              ? 'network'
              : subscriptionsResult.kind,
        }
      const overview = subscriptionsResult.data
      const period = relevantPeriod(overview)
      const care = careState(overview)
      if (!period || !care) return result
      const active = isCurrentTreatment(period.status)
      const awaitingRecord =
        period.status === 'awaiting-start' &&
        ['consent-required', 'incomplete', 'needs-completion'].includes(
          period.record.status,
        )
      const snapshot: HomeSnapshot = {
        ...result.snapshot,
        state:
          period.status === 'near-expiry' || period.status === 'expired'
            ? { kind: 'expiry', variant: active ? 'near' : 'expired' }
            : period.status === 'suspended' || period.status === 'cancelled'
              ? { kind: period.status }
              : {
                  kind: active
                    ? 'active'
                    : awaitingRecord
                      ? 'incomplete-record'
                      : 'awaiting-plan',
                },
        subscription: {
          id: period.id,
          status: active
            ? 'active'
            : period.status === 'awaiting-start'
              ? 'pending-start'
              : 'expired',
          ...(active &&
            period.duration && {
              duration: {
                ...period.duration,
                currentDay: Math.max(1, period.duration.elapsedDays),
              },
              daysUntilExpiry: period.duration.remainingDays,
            }),
        },
        fromSubscriptions: true,
        medicalConsentRequired: period.record.status === 'consent-required',
        medicalRequestId: period.record.requestId,
        record:
          period.record.id && period.record.required
            ? {
                id: period.record.id,
                status: awaitingRecord ? 'incomplete' : 'submitted',
                completed: period.record.required.done,
                total: period.record.required.total,
              }
            : undefined,
        doctor: {
          id: period.purchase.doctor.id,
          name: period.purchase.doctor.name,
          specialty: period.purchase.doctor.title,
        },
        plan:
          period.access.viewCurrentPlan && period.latestPlan
            ? {
                visibility: 'published',
                id: period.latestPlan.id,
                updatedAt: period.latestPlan.at,
                version: period.latestPlan.version,
              }
            : { visibility: 'missing' },
        messaging: {
          canSend: period.access.sendTherapeuticMessage,
          conversationId: period.conversation?.id,
          unread: period.conversation?.unread,
        },
        canViewHistory: true,
      }
      return {
        ...result,
        snapshot,
        navigation: {
          ...result.navigation,
          care,
          careMessageUnreadCount: snapshot.messaging.unread,
        },
      }
    },
  }
}
