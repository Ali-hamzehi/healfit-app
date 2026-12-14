import {
  isCurrentTreatment,
  type PurchasedSubscription,
  type RecordProgress,
  type SubscriptionOverview,
  type SubscriptionService,
  type SubscriptionView,
  type SubscriptionActivity,
  type OfflineSubscriptionSummary,
} from '@/services/subscriptions'
import type { SubscriptionPlacement } from '@/services/orders'
import { waitForMock } from './mock-request'
import type { MockOrderStore } from './order-store'
import { projectSubscription } from './subscription-lifecycle'
import { createSessionSnapshots } from '@/services/private-offline'

export type PeriodPlacement =
  | { kind: 'allowed'; placement: SubscriptionPlacement; afterId?: string }
  | { kind: 'blocked' }

export function periodPlacement(
  periods: readonly SubscriptionView[],
  areaId: string,
): PeriodPlacement {
  const sameArea = periods.filter(
    ({ purchase }) => purchase.doctor.areaId === areaId,
  )
  const reserved = sameArea.some(
    ({ status }) =>
      status === 'queued' || status === 'suspended' || status === 'unavailable',
  )
  const predecessors = sameArea.filter(
    ({ status }) => isCurrentTreatment(status) || status === 'awaiting-start',
  )
  if (reserved || predecessors.length > 1) return { kind: 'blocked' }
  const previous = predecessors[0]
  return previous
    ? { kind: 'allowed', placement: 'queued', afterId: previous.id }
    : { kind: 'allowed', placement: 'awaiting-start' }
}

export function createMockSubscriptions({
  store,
  currentAccount,
  seed = () => [],
  now,
  nearExpiryDays,
  delay = 0,
  online = () => true,
  failOnce = false,
  medicalProgress,
  nutritionActivity,
}: {
  store: MockOrderStore
  currentAccount: () => string | undefined
  seed?: (owner: string) => readonly PurchasedSubscription[]
  now: () => number
  nearExpiryDays: number
  delay?: number
  online?: () => boolean
  failOnce?: boolean
  medicalProgress?: (
    record: PurchasedSubscription,
  ) => RecordProgress | undefined
  nutritionActivity?: (
    record: PurchasedSubscription,
  ) => Partial<SubscriptionActivity> | undefined
}): SubscriptionService & { clearSnapshots: () => void } {
  let failurePending = failOnce
  const snapshots = createSessionSnapshots<
    OfflineSubscriptionSummary['current']
  >('subscription-summary', currentAccount)
  function overview(owner: string): SubscriptionOverview | undefined {
    if (currentAccount() !== owner) return
    const records = [
      ...new Map(
        [
          ...seed(owner),
          ...store
            .read(owner)
            .flatMap(({ subscription }) =>
              subscription ? [subscription] : [],
            ),
        ]
          .filter(({ accountId }) => accountId === owner)
          .map((record) => [record.id, record]),
      ).values(),
    ]
    const time = now()
    // Resolve each reserved period against its explicit predecessor in the
    // same area. Ambiguous legacy schedules stay queued without dates.
    const resolved = new Map<string, SubscriptionView>()
    function resolve(
      record: PurchasedSubscription,
      visited = new Set<string>(),
    ): SubscriptionView {
      const cached = resolved.get(record.id)
      if (cached) return cached
      const previous = records.find(
        ({ id, purchase }) =>
          id === record.queuedAfterId &&
          purchase.doctor.areaId === record.purchase.doctor.areaId,
      )
      visited.add(record.id)
      const predecessor =
        previous &&
        !visited.has(previous.id) &&
        records.filter(({ queuedAfterId }) => queuedAfterId === previous.id)
          .length === 1
          ? resolve(previous, visited)
          : undefined
      const progress = medicalProgress?.(record)
      const nutrition = nutritionActivity?.(record)
      const resolvedRecord =
        progress || nutrition
          ? {
              ...record,
              activity: {
                record: { status: 'unavailable' as const },
                ...record.activity,
                ...nutrition,
                ...(progress && { record: progress }),
              },
            }
          : record
      const result = projectSubscription(
        resolvedRecord,
        time,
        nearExpiryDays,
        predecessor,
      )
      resolved.set(record.id, result)
      return result
    }
    const periods = records
      .map((record) => resolve(record))
      .sort((a, b) => b.confirmedAt.localeCompare(a.confirmedAt))
    const active = periods.filter(({ status }) => isCurrentTreatment(status))
    const waiting = periods.filter(({ status }) => status === 'awaiting-start')
    const current =
      active.length === 1
        ? active[0]
        : active.length === 0 && waiting.length === 1
          ? waiting[0]
          : undefined
    const queued = periods.find(
      ({ status, queuedAfterId }) =>
        status === 'queued' && current && queuedAfterId === current.id,
    )
    return { periods, current, queued }
  }
  async function list(owner: string, signal: AbortSignal) {
    await waitForMock(signal, delay)
    if (currentAccount() !== owner) return { kind: 'forbidden' } as const
    if (!online()) return { kind: 'offline' } as const
    if (failurePending) {
      failurePending = false
      return { kind: 'network' } as const
    }
    const data = overview(owner)
    if (data) {
      const current = data.current
      const period =
        current ?? (data.periods.length === 1 ? data.periods[0] : undefined)
      const verifiedAt = new Date(now()).toISOString()
      snapshots.store({
        owner,
        id: owner,
        version: verifiedAt,
        verifiedAt,
        value: period && {
          title: period.purchase.package.name,
          status: period.status,
          treatment: period.treatment,
        },
      })
    }
    return data
      ? ({ kind: 'ready', data } as const)
      : ({ kind: 'forbidden' } as const)
  }
  return {
    overview,
    clearSnapshots: snapshots.clear,
    offlineSummary(owner) {
      const summary = snapshots.read(owner, owner)
      return (
        summary && { verifiedAt: summary.verifiedAt, current: summary.value }
      )
    },
    list,
    async read(owner, id, signal) {
      const result = await list(owner, signal)
      if (result.kind !== 'ready') return result
      const data = result.data.periods.find((period) => period.id === id)
      return data ? { kind: 'ready', data } : { kind: 'unavailable' }
    },
  }
}
