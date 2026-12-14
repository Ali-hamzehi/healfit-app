import type {
  NutritionDocument,
  NutritionLibrary,
  NutritionScope,
  NutritionService,
  NutritionVersion,
} from '@/services/nutrition'
import { revisionReasons } from '@/services/nutrition'
import { createSessionSnapshots } from '@/services/private-offline'
import type {
  PurchasedSubscription,
  SubscriptionService,
} from '@/services/subscriptions'
import { waitForMock } from './mock-request'
import {
  emptyNutritionPeriod,
  sampleVersion,
  type NutritionMemory,
} from './nutrition-memory'

type FileLoader = (
  mime: NutritionVersion['document']['mime'],
  signal: AbortSignal,
) => Promise<Blob>
type Fault = 'network' | 'uncertain' | 'reference-expired' | 'download-error'

const ready = <T>(data: T) => ({ kind: 'ready' as const, data })
const error = <K extends string>(kind: K) => ({ kind })

// Stage 08 and 09 used publication summaries. Adapt existing fictional records
// without writing another subscription or inferring the current document.
export function legacyPlanDocuments(record: PurchasedSubscription | undefined) {
  const versions = record
    ? (record.activity?.plans ?? []).map((publication, index) =>
        sampleVersion(
          record.id,
          publication.id,
          publication.version ?? index + 1,
          publication.at,
          publication.kind,
        ),
      )
    : []
  return {
    ...emptyNutritionPeriod(),
    currentVersionId: record?.activity?.currentPlanId ?? null,
    versions,
    recalled: new Set(
      record?.activity?.plans
        ?.filter(({ recalled }) => recalled)
        .map(({ id }) => id),
    ),
  }
}

export function createMockNutrition({
  memory,
  subscriptions,
  currentAccount,
  legacyRecord,
  loadFile,
  now,
  online = () => true,
  delay = 0,
  fault,
  makeId = () => crypto.randomUUID(),
  cacheInMemory = true,
  referenceClock = Date.now,
}: {
  memory: NutritionMemory
  subscriptions: SubscriptionService
  currentAccount: () => string | undefined
  legacyRecord: (scope: NutritionScope) => PurchasedSubscription | undefined
  loadFile: FileLoader
  now: () => number
  online?: () => boolean
  delay?: number
  fault?: Fault
  makeId?: () => string
  cacheInMemory?: boolean
  referenceClock?: () => number
}): NutritionService & { clearFiles: () => void } {
  let pendingFault = fault
  const snapshots = createSessionSnapshots<NutritionDocument>(
    'current-plan',
    currentAccount,
  )
  let latest: { owner: string; period: string; version: string } | undefined
  const clearFiles = () => {
    latest = undefined
    snapshots.clear()
  }
  const time = () => new Date(now()).toISOString()

  function resolve(scope: NutritionScope) {
    if (currentAccount() !== scope.owner) {
      clearFiles()
      return error('forbidden')
    }
    const overview = subscriptions.overview(scope.owner)
    const period = scope.subscriptionId
      ? overview?.periods.find(({ id }) => id === scope.subscriptionId)
      : (overview?.current ??
        (overview?.periods.length === 1 ? overview.periods[0] : undefined))
    if (!period) return error('unavailable')
    const entry = memory.read(scope.owner, period.id)
    const data =
      entry ??
      legacyPlanDocuments(legacyRecord({ ...scope, subscriptionId: period.id }))
    const pointer = data.currentVersionId
    const versions = data.versions.filter(
      ({ publication }) => Date.parse(publication.at) <= now(),
    )
    const authorized = versions.filter(({ id }) => !data.recalled.has(id))
    const current = period.access.viewCurrentPlan
      ? authorized.find(({ id }) => id === pointer)
      : undefined
    if (
      latest &&
      (latest.owner !== scope.owner ||
        (latest.period === period.id &&
          (latest.version !== current?.id || !current.document.available)))
    )
      clearFiles()
    return { kind: 'access' as const, period, data, current, authorized }
  }

  function authorize(scope: NutritionScope, versionId: string) {
    const view = resolve(scope)
    if (view.kind !== 'access') return view
    if (view.data.recalled.has(versionId)) return error('recalled')
    const version = view.authorized.find(({ id }) => id === versionId)
    if (!version) return error('unavailable')
    if (!view.period.access.readPlanHistory && view.current?.id !== versionId)
      return error('forbidden')
    if (!version.document.available) return error('missing')
    const { id, name, title } = view.period.purchase.doctor
    return {
      kind: 'ready' as const,
      data: version,
      doctor: { id, name, title },
    }
  }

  return {
    watch: memory.watch,
    clearFiles,
    async library(scope, signal) {
      await waitForMock(signal, delay)
      const view = resolve(scope)
      if (view.kind !== 'access') return view
      const { period, current, authorized, data } = view
      const { unconfirmedOperation } = data
      const unconfirmed = unconfirmedOperation
        ? data.requests.get(unconfirmedOperation)
        : undefined
      const connected = online()
      const currentCopy =
        current && snapshots.read(scope.owner, period.id, current.id)
      const condition: NutritionLibrary['condition'] = current
        ? current.document.available
          ? 'current'
          : 'unavailable'
        : data.recalled.size && !data.currentVersionId
          ? 'recalled'
          : period.access.readPlanHistory
            ? 'historical'
            : period.status === 'awaiting-start' ||
                period.status === 'active' ||
                period.status === 'near-expiry'
              ? 'waiting'
              : 'restricted'
      return ready({
        period,
        current,
        previous: period.access.readPlanHistory
          ? authorized.filter(({ id }) => id !== current?.id).reverse()
          : [],
        condition,
        requests: [...data.requests.values()]
          .filter(({ operation }) => operation !== unconfirmedOperation)
          .reverse(),
        unconfirmed: unconfirmed && {
          operation: unconfirmed.operation,
          versionId: unconfirmed.versionId,
        },
        offline: currentCopy
          ? {
              kind: 'memory',
              versionId: currentCopy.version,
              syncedAt: currentCopy.verifiedAt,
            }
          : { kind: 'none' },
        connected,
      })
    },
    async document(scope, versionId, purpose, signal) {
      await waitForMock(signal, delay)
      const access = authorize(scope, versionId)
      if (access.kind !== 'ready') return access
      if (!online()) {
        if (purpose === 'download') return error('offline')
        const copy = snapshots.read(
          scope.owner,
          access.data.subscriptionId,
          versionId,
        )
        return copy
          ? ready({ ...copy.value, offline: true })
          : error('offline-no-copy')
      }
      if (purpose === 'download' && pendingFault === 'download-error') {
        pendingFault = undefined
        return error('network')
      }

      // File locations remain internal. Renew one expired access reference
      // only after checking the exact version and session again.
      const issue = () => ({
        documentId: access.data.document.id,
        expiresAt: referenceClock() + 30_000,
      })
      let reference = issue()
      if (pendingFault === 'reference-expired') {
        pendingFault = undefined
        reference.expiresAt = referenceClock() - 1
      }
      if (referenceClock() >= reference.expiresAt) {
        const renewed = authorize(scope, versionId)
        if (renewed.kind !== 'ready') return renewed
        reference = issue()
      }
      if (referenceClock() >= reference.expiresAt)
        return error('reference-expired')
      const blob = await loadFile(access.data.document.mime, signal)
      signal.throwIfAborted()
      const verified = authorize(scope, versionId)
      if (verified.kind !== 'ready') return verified
      if (!online()) return error('offline')
      if (referenceClock() >= reference.expiresAt)
        return error('reference-expired')
      if (
        reference.documentId !== verified.data.document.id ||
        blob.type !== verified.data.document.mime ||
        !blob.size
      )
        return error('missing')
      const ext =
        blob.type === 'application/pdf'
          ? 'pdf'
          : blob.type === 'image/png'
            ? 'png'
            : 'jpg'
      const document = {
        version: verified.data,
        doctor: verified.doctor,
        blob,
        filename: 'healfit-sample.' + ext,
        offline: false,
        syncedAt: new Date(referenceClock()).toISOString(),
      }
      const view = resolve(scope)
      if (
        cacheInMemory &&
        purpose === 'view' &&
        view.kind === 'access' &&
        view.current?.id === versionId
      ) {
        clearFiles()
        latest = {
          owner: scope.owner,
          period: view.period.id,
          version: versionId,
        }
        snapshots.store({
          owner: scope.owner,
          id: view.period.id,
          version: versionId,
          value: document,
          verifiedAt: document.syncedAt,
        })
      }
      return ready(document)
    },
    async submit(scope, input, signal) {
      await waitForMock(signal, delay)
      if (currentAccount() !== scope.owner) return error('forbidden')
      if (!online()) return error('offline')
      const view = resolve(scope)
      if (view.kind !== 'access') return view
      const { period, current, data } = view
      if (data.unconfirmedOperation) return error('uncertain')
      const existing = data.requests.get(input.operation)
      if (existing)
        return existing.versionId === input.versionId &&
          existing.reason === input.reason &&
          existing.explanation === input.explanation
          ? ready(existing)
          : error('invalid')
      if (
        !Object.hasOwn(revisionReasons, input.reason) ||
        !input.explanation.trim() ||
        !input.operation
      )
        return error('invalid')
      if (!current || current.id !== input.versionId) return error('stale')
      if (period.revisions.kind === 'known' && period.revisions.remaining === 0)
        return error('exhausted')
      if (!current.document.available || !period.access.requestRevision)
        return error('forbidden')
      if (pendingFault === 'network') {
        pendingFault = undefined
        return error('network')
      }
      const request = Object.freeze({
        ...input,
        id: 'revision-' + makeId(),
        subscriptionId: period.id,
        submittedAt: time(),
        requestedVersion: current.version,
        doctor: Object.freeze({
          id: period.purchase.doctor.id,
          name: period.purchase.doctor.name,
          title: period.purchase.doctor.title,
        }),
      })
      const requests = new Map(data.requests).set(input.operation, request)
      const uncertain = pendingFault === 'uncertain'
      memory.set(
        scope.owner,
        period.id,
        {
          ...data,
          currentVersionId: current.id,
          requests,
          unconfirmedOperation: uncertain ? input.operation : undefined,
        },
        false,
      )
      if (uncertain) {
        pendingFault = undefined
        return error('uncertain')
      }
      return ready(request)
    },
    async reconcile(scope, operation, signal) {
      await waitForMock(signal, delay)
      if (currentAccount() !== scope.owner) return error('forbidden')
      if (!online()) return error('offline')
      const view = resolve(scope)
      if (view.kind !== 'access') return view
      const request = view.data.requests.get(operation)
      if (view.data.unconfirmedOperation === operation)
        memory.set(
          scope.owner,
          view.period.id,
          {
            ...view.data,
            unconfirmedOperation: undefined,
          },
          false,
        )
      return request ? ready(request) : error('unavailable')
    },
  }
}
