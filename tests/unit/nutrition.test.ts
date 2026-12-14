import { describe, expect, it, vi } from 'vitest'
import {
  publishNutrition,
  recallNutrition,
} from '@/app/development/nutrition-events'
import { catalogDoctors, catalogPackages } from '@/mocks/catalog-fixtures'
import { createMockNutrition } from '@/mocks/mock-nutrition'
import { snapshotPurchase } from '@/mocks/mock-orders'
import { createMockSubscriptions } from '@/mocks/mock-subscriptions'
import {
  createNutritionMemory,
  emptyNutritionPeriod,
  sampleVersion,
} from '@/mocks/nutrition-memory'
import { createMockOrderStore } from '@/mocks/order-store'
import { subscriptionDay } from '@/mocks/subscription-lifecycle'
import type { NutritionResult, RevisionInput } from '@/services/nutrition'
import type {
  PurchasedSubscription,
  SubscriptionActivity,
} from '@/services/subscriptions'

const owner = 'fictional-owner'
const subscriptionId = 'fictional-period'
const scope = { owner, subscriptionId }
const signal = () => new AbortController().signal
const confirmedAt = '2026-12-11T11:30:00Z'
const issued = '2026-12-11T20:30:00Z'
const checkedAt = Date.parse('2026-12-24T09:15:00Z')
const v1 = sampleVersion(subscriptionId, 'initial-test', 1, issued, 'initial')
const v2 = sampleVersion(
  subscriptionId,
  'revision-test',
  2,
  '2026-12-19T07:05:00Z',
  'revision',
)
const v3 = sampleVersion(
  subscriptionId,
  'third-test',
  3,
  '2026-12-24T09:00:00Z',
  'revision',
)
const draft: RevisionInput = {
  operation: 'test-operation',
  versionId: v2.id,
  reason: 'travel',
  explanation: 'متن ساختگی\nسطر دوم',
}

function fixture(
  options: {
    versions?: readonly (typeof v1)[]
    pointer?: string | null
    record?: SubscriptionActivity['record']
    outcome?: SubscriptionActivity['outcome']
    fault?: 'uncertain' | 'network' | 'reference-expired'
    loadFile?: Parameters<typeof createMockNutrition>[0]['loadFile']
    clock?: () => number
    secondPackage?: boolean
  } = {},
) {
  let account: string | undefined = owner
  let now = checkedAt
  let connected = true
  const memory = createNutritionMemory()
  const record: PurchasedSubscription = {
    id: subscriptionId,
    accountId: owner,
    orderId: 'fictional-order',
    status: 'awaiting-start',
    purchase: snapshotPurchase({
      doctor: catalogDoctors[0],
      offer: options.secondPackage ? catalogPackages[1] : catalogPackages[0],
    }),
    confirmedAt,
    activity: {
      record: options.record ?? {
        status: 'complete',
        completedAt: confirmedAt,
      },
      outcome: options.outcome,
    },
  }
  memory.set(owner, subscriptionId, {
    ...emptyNutritionPeriod(),
    versions: options.versions ?? [v1, v2],
    currentVersionId: options.pointer === undefined ? v2.id : options.pointer,
  })
  const subscriptions = createMockSubscriptions({
    store: createMockOrderStore(),
    currentAccount: () => account,
    now: () => now,
    seed: (id) => (id === owner ? [record] : []),
    nearExpiryDays: 7,
    nutritionActivity: memory.activity,
  })
  const service = createMockNutrition({
    memory,
    subscriptions,
    currentAccount: () => account,
    legacyRecord: () => undefined,
    loadFile:
      options.loadFile ??
      (async (mime) => new Blob(['synthetic'], { type: mime })),
    now: () => now,
    online: () => connected,
    makeId: () => 'mock-id',
    fault: options.fault,
    referenceClock: options.clock ?? (() => checkedAt),
  })
  return {
    service,
    memory,
    setOwner: (id?: string) => {
      account = id
    },
    setTime: (date: number) => {
      now = date
    },
    setOnline: (value: boolean) => {
      connected = value
    },
    period: () => subscriptions.overview(owner)!.periods[0]!,
    library: () => service.library(scope, signal()).then(requireReady),
    view: (id = v2.id) => service.document(scope, id, 'view', signal()),
    submit: (input = draft) => service.submit(scope, input, signal()),
  }
}

function requireReady<T>(result: NutritionResult<T>) {
  if (result.kind !== 'ready') throw new Error(result.kind)
  return result.data
}

describe('nutrition documents and authorization', () => {
  it('resolves the explicit version even when a later version exists and never promotes one on its own', async () => {
    const f = fixture({ pointer: v1.id })
    expect(await f.library()).toMatchObject({ current: v1, previous: [v2] })
    expect(requireReady(await f.view()).version).toBe(v2)
    expect((await f.library()).current).toBe(v1)
    const unpointed = fixture({ pointer: null })
    expect(await unpointed.library()).toMatchObject({
      current: undefined,
      previous: [v2, v1],
    })
  })

  it('preserves subscription balances across viewing, download and idempotent submissions', async () => {
    const f = fixture()
    const before = f.period()
    expect(await f.view()).toMatchObject({ kind: 'ready' })
    expect(
      await f.service.document(scope, v2.id, 'download', signal()),
    ).toMatchObject({ kind: 'ready' })
    const [first, repeated] = await Promise.all([f.submit(), f.submit()])
    const request = requireReady(first)
    expect(repeated).toEqual(first)
    expect(request).toMatchObject({
      ...draft,
      requestedVersion: 2,
      doctor: { id: catalogDoctors[0].id },
    })
    expect(await f.submit({ ...draft, reason: 'hunger' })).toEqual({
      kind: 'invalid',
    })
    expect((await f.library()).requests).toEqual([request])
    expect(f.period().plans).toEqual(before.plans)
    expect(f.period().revisions).toEqual(before.revisions)
  })

  it('rejects stale versions, blank text, and non-authoritative writes even when a balance exists', async () => {
    const f = fixture()
    expect(await f.submit({ ...draft, explanation: '  \n ' })).toEqual({
      kind: 'invalid',
    })
    expect(await f.submit({ ...draft, versionId: v1.id })).toEqual({
      kind: 'stale',
    })
    const missing = sampleVersion(
      subscriptionId,
      v2.id,
      2,
      v2.publication.at,
      'revision',
      { missing: true },
    )
    const restricted = fixture({ versions: [v1, missing] })
    expect(await restricted.submit()).toEqual({ kind: 'forbidden' })
    expect(await restricted.view()).toEqual({ kind: 'missing' })
    const suspended = fixture({ outcome: 'suspended' })
    expect(suspended.period().revisions).toMatchObject({ remaining: 1 })
    expect((await suspended.library()).previous).toEqual([v2, v1])
    expect(await suspended.submit()).toEqual({ kind: 'stale' })
    expect(await suspended.view()).toMatchObject({ kind: 'ready' })
  })

  it('keeps authorized historical files readable after expiry and isolates account data', async () => {
    const f = fixture()
    expect(await f.submit()).toMatchObject({ kind: 'ready' })
    f.setTime(Date.parse(issued) + 35 * subscriptionDay)
    expect(await f.library()).toMatchObject({
      condition: 'historical',
      current: undefined,
      previous: [v2, v1],
    })
    expect(await f.view()).toMatchObject({ kind: 'ready' })
    expect(await f.submit({ ...draft, operation: 'new-operation' })).toEqual({
      kind: 'stale',
    })
    f.setOwner('different-owner')
    expect(await f.view()).toEqual({ kind: 'forbidden' })
    expect(
      await f.service.library({ ...scope, owner: 'different-owner' }, signal()),
    ).toEqual({ kind: 'unavailable' })
    expect(await f.service.reconcile(scope, draft.operation, signal())).toEqual(
      { kind: 'forbidden' },
    )
  })

  it('rechecks ownership and recall while an authorized file read is in flight', async () => {
    let finish!: (file: Blob) => void
    const loadFile = vi.fn(
      () =>
        new Promise<Blob>((resolve) => {
          finish = resolve
        }),
    )
    const f = fixture({ loadFile })
    const pending = f.view()
    await vi.waitFor(() => expect(loadFile).toHaveBeenCalledOnce())
    const event = vi.fn()
    const unwatch = f.service.watch(event)
    expect(recallNutrition(f.memory, owner, subscriptionId, v2.id)).toBe(true)
    expect(event).toHaveBeenCalledOnce()
    finish(new Blob(['synthetic'], { type: 'application/pdf' }))
    expect(await pending).toEqual({ kind: 'recalled' })
    expect(await f.library()).toMatchObject({
      current: undefined,
      previous: [v1],
      condition: 'recalled',
    })
    expect(f.period().revisions).toMatchObject({ consumed: 1 })
    expect(recallNutrition(f.memory, owner, subscriptionId, v2.id)).toBe(false)
    unwatch()
    expect(f.memory.read(owner, subscriptionId)?.events).toEqual([
      { id: 'recall:' + v2.id, kind: 'recall', versionId: v2.id },
    ])
    const second = f.view(v1.id)
    await vi.waitFor(() => expect(loadFile).toHaveBeenCalledTimes(2))
    f.setOwner(undefined)
    finish(new Blob(['synthetic'], { type: 'application/pdf' }))
    expect(await second).toEqual({ kind: 'forbidden' })
  })

  it('only serves an authorized in-memory current copy offline and clears it on revoked access', async () => {
    const f = fixture()
    f.setOnline(false)
    expect(await f.view()).toEqual({ kind: 'offline-no-copy' })
    expect((await f.library()).offline).toEqual({ kind: 'none' })
    f.setOnline(true)
    expect(await f.view()).toMatchObject({
      kind: 'ready',
      data: { offline: false },
    })
    f.setOnline(false)
    expect(await f.view()).toMatchObject({
      kind: 'ready',
      data: { offline: true },
    })
    expect(await f.view(v1.id)).toEqual({ kind: 'offline-no-copy' })
    expect(
      await f.service.document(scope, v2.id, 'download', signal()),
    ).toEqual({ kind: 'offline' })
    f.setOwner(undefined)
    expect(await f.view()).toEqual({ kind: 'forbidden' })
    f.setOwner(owner)
    expect(await f.view()).toEqual({ kind: 'offline-no-copy' })
    f.setOnline(true)
    await f.view()
    recallNutrition(f.memory, owner, subscriptionId, v2.id)
    expect(await f.view()).toEqual({ kind: 'recalled' })
    expect((await f.library()).offline).toEqual({ kind: 'none' })
  })

  it('refreshes an expired reference with valid authorization and distinguishes expiration from recall', async () => {
    const renewed = fixture({ fault: 'reference-expired' })
    expect(await renewed.view()).toMatchObject({
      kind: 'ready',
      data: { syncedAt: new Date(checkedAt).toISOString() },
    })
    let millis = checkedAt
    const expired = fixture({
      clock: () => millis,
      loadFile: async (mime) => {
        millis += 31_000
        return new Blob(['synthetic'], { type: mime })
      },
    })
    expect(await expired.view()).toEqual({ kind: 'reference-expired' })
    expect((await expired.library()).current).toBe(v2)
  })
})

describe('simulated nutrition publication and revision outcome', () => {
  it('starts on the first authorized publication after record approval, once, and preserves immutable history', async () => {
    const f = fixture({ versions: [], pointer: null })
    expect(f.period()).toMatchObject({
      status: 'awaiting-start',
      treatment: undefined,
    })
    expect(publishNutrition(f.memory, f.period(), v1, checkedAt)).toBe(true)
    expect(publishNutrition(f.memory, f.period(), v1, checkedAt)).toBe(false)
    expect(f.period()).toMatchObject({
      status: 'active',
      treatment: { startAt: new Date(issued).toISOString() },
      plans: { consumed: 1, remaining: 0 },
    })
    expect(Object.isFrozen((await f.library()).current?.document)).toBe(true)
    expect(f.memory.read(owner, subscriptionId)?.events).toEqual([
      {
        id: 'publication:' + v1.id,
        at: v1.publication.at,
        kind: 'first-publication',
        versionId: v1.id,
      },
    ])
  })

  it('does not restart a period already started by its configured automatic rule', () => {
    const f = fixture({
      versions: [],
      pointer: null,
      record: { status: 'incomplete' },
    })
    const date = Date.parse(confirmedAt) + 17 * subscriptionDay
    f.setTime(date)
    const before = f.period().treatment
    expect(before).toBeDefined()
    const initial = sampleVersion(
      subscriptionId,
      'after-auto-start',
      1,
      new Date(date - 1).toISOString(),
      'initial',
    )
    expect(publishNutrition(f.memory, f.period(), initial, date)).toBe(true)
    expect(f.period().treatment).toEqual(before)
    expect(f.period().plans).toMatchObject({ consumed: 1 })
  })

  it('can publish a second logical plan for the matching entitlement without restarting treatment', async () => {
    const f = fixture({ versions: [v1], pointer: v1.id, secondPackage: true })
    const original = f.period().treatment
    const publication = sampleVersion(
      subscriptionId,
      'additional-test',
      1,
      v2.publication.at,
      'initial',
    )
    const additional = { ...publication, planId: 'distinct-logical-plan' }
    expect(publishNutrition(f.memory, f.period(), additional, checkedAt)).toBe(
      true,
    )
    expect(f.period().treatment).toEqual(original)
    expect(f.period().plans).toMatchObject({ remaining: 0, consumed: 2 })
    expect(await f.library()).toMatchObject({
      current: additional,
      previous: [v1],
    })
  })

  it('consumes ordinary publication once, links its request, keeps the end date, and permits mock correction with zero remaining', async () => {
    const f = fixture()
    const request = requireReady(await f.submit())
    const prior = f.period()
    expect(publishNutrition(f.memory, prior, v3, checkedAt, request.id)).toBe(
      true,
    )
    expect(publishNutrition(f.memory, prior, v3, checkedAt, request.id)).toBe(
      false,
    )
    const nextVersion = sampleVersion(
      subscriptionId,
      'fourth-test',
      4,
      v3.publication.at,
      'revision',
    )
    expect(publishNutrition(f.memory, prior, nextVersion, checkedAt)).toBe(
      false,
    )
    expect(f.period().treatment).toEqual(prior.treatment)
    expect(f.period().revisions).toMatchObject({ consumed: 2, remaining: 0 })
    expect(await f.library()).toMatchObject({
      current: v3,
      previous: [v2, v1],
      requests: [{ ...request, publishedVersionId: v3.id }],
    })
    expect(
      await f.submit({ ...draft, operation: 'extra', versionId: v3.id }),
    ).toEqual({ kind: 'exhausted' })
    const correction = sampleVersion(
      subscriptionId,
      'error-correction',
      4,
      v3.publication.at,
      'doctor-correction',
    )
    expect(publishNutrition(f.memory, f.period(), correction, checkedAt)).toBe(
      true,
    )
    expect(f.period().revisions).toMatchObject({ consumed: 2, remaining: 0 })
    expect(f.period().treatment).toEqual(prior.treatment)
    expect(
      f.memory.read(owner, subscriptionId)?.events.map(({ kind }) => kind),
    ).toEqual([
      'revised-publication',
      'revision-published',
      'revised-publication',
    ])
  })

  it('recovers uncertain submission by operation identity and preserves the exact draft after a known failure', async () => {
    const f = fixture({ fault: 'uncertain' })
    expect(await f.submit()).toEqual({ kind: 'uncertain' })
    expect(
      await f.submit({ ...draft, operation: 'accidental-second-attempt' }),
    ).toEqual({ kind: 'uncertain' })
    const waiting = await f.library()
    expect(waiting.unconfirmed).toEqual({
      operation: draft.operation,
      versionId: draft.versionId,
    })
    expect(waiting.requests).toHaveLength(0)
    const recovered = requireReady(
      await f.service.reconcile(scope, draft.operation, signal()),
    )
    expect(recovered).toMatchObject(draft)
    expect((await f.library()).requests).toEqual([recovered])
    expect((await f.library()).unconfirmed).toBeUndefined()
    const recoverable = fixture({ fault: 'network' })
    expect(await recoverable.submit()).toEqual({ kind: 'network' })
    expect((await recoverable.library()).requests).toHaveLength(0)
    expect(requireReady(await recoverable.submit())).toMatchObject(draft)
  })
})
