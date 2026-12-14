import type {
  NutritionEvent,
  NutritionVersion,
  RevisionRequest,
} from '@/services/nutrition'
import type {
  PurchasedSubscription,
  SubscriptionActivity,
} from '@/services/subscriptions'

export type NutritionPeriod = {
  versions: readonly NutritionVersion[]
  currentVersionId: string | null
  recalled: ReadonlySet<string>
  requests: Map<string, RevisionRequest>
  unconfirmedOperation?: string
  events: readonly NutritionEvent[]
}

export function createNutritionMemory() {
  const patients = new Map<string, Map<string, NutritionPeriod>>()
  const listeners = new Set<() => void>()

  function read(owner: string, id: string) {
    return patients.get(owner)?.get(id)
  }

  return {
    read,
    set(owner: string, id: string, result: NutritionPeriod, notify = true) {
      const periods = patients.get(owner) ?? new Map<string, NutritionPeriod>()
      periods.set(id, result)
      patients.set(owner, periods)
      if (notify) for (const listener of listeners) listener()
    },
    watch(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    activity(
      record: PurchasedSubscription,
    ): Partial<SubscriptionActivity> | undefined {
      const period = read(record.accountId, record.id)
      if (!period) return
      return {
        currentPlanId: period.currentVersionId,
        plans: period.versions.map(({ publication, id }) =>
          period.recalled.has(id)
            ? { ...publication, recalled: true }
            : publication,
        ),
      }
    },
  }
}

export type NutritionMemory = ReturnType<typeof createNutritionMemory>

export function emptyNutritionPeriod(): NutritionPeriod {
  return {
    versions: [],
    currentVersionId: null,
    recalled: new Set(),
    requests: new Map(),
    events: [],
  }
}

export function sampleVersion(
  subscriptionId: string,
  id: string,
  version: number,
  at: string,
  kind: NutritionVersion['publication']['kind'],
  options: {
    mime?: NutritionVersion['document']['mime']
    missing?: boolean
    validUntil?: string
    instructions?: string
  } = {},
): NutritionVersion {
  return Object.freeze({
    id,
    planId: 'nutrition-' + subscriptionId,
    subscriptionId,
    version,
    publication: Object.freeze({ id, at, kind, version }),
    validFrom: at,
    validUntil: options.validUntil,
    document: Object.freeze({
      id: 'document-' + id,
      mime: options.mime ?? 'application/pdf',
      available: !options.missing,
    }),
    instructions: options.instructions,
  })
}
