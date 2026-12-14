import type { NutritionEvent, NutritionVersion } from '@/services/nutrition'
import {
  isCurrentTreatment,
  type SubscriptionView,
} from '@/services/subscriptions'
import {
  emptyNutritionPeriod,
  type NutritionMemory,
} from '@/mocks/nutrition-memory'

export function publishNutrition(
  memory: NutritionMemory,
  period: SubscriptionView,
  version: NutritionVersion,
  now: number,
  requestId?: string,
) {
  const { accountId, id } = period
  const data = memory.read(accountId, id) ?? emptyNutritionPeriod()
  const kind = version.publication.kind
  const issued = Date.parse(version.publication.at)
  const request =
    requestId &&
    [...data.requests.values()].find((item) => item.id === requestId)
  const valid =
    version.subscriptionId === id &&
    version.id === version.publication.id &&
    issued >= Date.parse(period.confirmedAt) &&
    issued <= now &&
    (period.status === 'awaiting-start' || isCurrentTreatment(period.status))
  if (!valid || data.versions.some((item) => item.id === version.id))
    return false
  const initialPlans = data.versions.filter(
    (item) => item.publication.kind === 'initial',
  )
  const planAlreadyPublished = initialPlans.some(
    (item) => item.planId === version.planId,
  )
  if (
    kind === 'initial' &&
    (period.plans.kind !== 'known' ||
      !period.plans.remaining ||
      initialPlans.length >= period.plans.total ||
      planAlreadyPublished)
  )
    return false
  if (
    kind !== 'initial' &&
    (!isCurrentTreatment(period.status) || !planAlreadyPublished)
  )
    return false
  if (
    kind === 'revision' &&
    (period.revisions.kind !== 'known' ||
      !period.revisions.remaining ||
      data.versions.filter((item) => item.publication.kind === 'revision')
        .length >= period.revisions.total)
  )
    return false
  if (
    requestId &&
    (kind === 'initial' ||
      !request ||
      request.publishedVersionId ||
      request.versionId !== data.currentVersionId)
  )
    return false
  const events: NutritionEvent[] = [
    {
      id: 'publication:' + version.id,
      at: version.publication.at,
      kind:
        kind === 'initial'
          ? initialPlans.length
            ? 'additional-plan-publication'
            : 'first-publication'
          : 'revised-publication',
      versionId: version.id,
    },
  ]
  const requests = new Map(data.requests)
  if (request) {
    requests.set(
      request.operation,
      Object.freeze({ ...request, publishedVersionId: version.id }),
    )
    events.push({
      id: 'revision-published:' + request.id + ':' + version.id,
      at: version.publication.at,
      kind: 'revision-published',
      versionId: version.id,
      requestId: request.id,
    })
  }
  const published = Object.freeze({
    ...version,
    publication: Object.freeze({ ...version.publication }),
    document: Object.freeze({ ...version.document }),
  })
  memory.set(accountId, id, {
    ...data,
    currentVersionId: version.id,
    versions: [...data.versions, published],
    requests,
    events: [...data.events, ...events],
  })
  return true
}

export function recallNutrition(
  memory: NutritionMemory,
  owner: string,
  period: string,
  versionId: string,
  now?: number,
) {
  const data = memory.read(owner, period)
  if (
    !data ||
    !data.versions.some(({ id }) => id === versionId) ||
    data.recalled.has(versionId)
  )
    return false
  memory.set(owner, period, {
    ...data,
    recalled: new Set([...data.recalled, versionId]),
    currentVersionId:
      data.currentVersionId === versionId ? null : data.currentVersionId,
    events: [
      ...data.events,
      {
        id: 'recall:' + versionId,
        kind: 'recall',
        versionId,
        at: now === undefined ? undefined : new Date(now).toISOString(),
      },
    ],
  })
  return true
}
