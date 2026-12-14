// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { configurationGate, createConnectivity } from '@/services/connectivity'
import {
  applicationVersion,
  compareVersions,
  type RemoteConfiguration,
  type RemoteConfigurationService,
} from '@/services/remote-configuration'
import { createSessionSnapshots } from '@/services/private-offline'
import { createMockAuthentication } from '@/mocks/mock-authentication'

const normal: RemoteConfiguration = {
  minimumVersion: '0.13.0',
  latestVersion: '0.13.0',
  maintenance: null,
  announcement: null,
  flags: { doctorRecommendations: true },
}

describe('remote policy and connectivity', () => {
  it('orders numeric version components and rejects unsafe version formats', () => {
    expect(compareVersions('0.9.0', '0.10.0')).toBe(-1)
    expect(compareVersions('0.13.0', '0.10.0')).toBe(1)
    expect(compareVersions('0.13.0', '0.13.0')).toBe(0)
    expect(() => compareVersions('0.13', '0.13.0')).toThrow()
    expect(() => compareVersions('0.9007199254740993.0', '0.13.0')).toThrow()
  })

  it('prioritizes incompatibility over maintenance and keeps a known block during stale configuration', async () => {
    let unavailable = false
    const nextVersion = applicationVersion.replace(/\d+$/, (patch) =>
      String(Number(patch) + 1),
    )
    const connectivity = createConnectivity({
      read: async () =>
        unavailable
          ? { kind: 'unavailable' }
          : {
              kind: 'ready',
              data: {
                ...normal,
                minimumVersion: nextVersion,
                latestVersion: nextVersion,
                maintenance: { message: 'متن اعلام‌شده' },
              },
            },
    })
    expect(configurationGate(connectivity.snapshot())).toBe('startup')
    await connectivity.retry()
    const observed = connectivity.snapshot().verifiedAt
    expect(configurationGate(connectivity.snapshot())).toBe('update')
    expect(connectivity.allowsProtected()).toBe(false)
    unavailable = true
    await connectivity.retry()
    expect(connectivity.snapshot()).toMatchObject({
      connection: 'unavailable',
      fresh: false,
      verifiedAt: observed,
    })
    expect(configurationGate(connectivity.snapshot())).toBe('update')
    await connectivity.setSimulatedConnection(false)
    expect(connectivity.snapshot()).toMatchObject({
      connection: 'offline',
      fresh: false,
      verifiedAt: observed,
    })
    expect(configurationGate(connectivity.snapshot())).toBe('update')
    const stop = connectivity.start()
    stop()
  })

  it('ignores late policy results and recovers after explicit retry', async () => {
    type Result = Awaited<ReturnType<RemoteConfigurationService['read']>>
    const pending: Array<(result: Result) => void> = []
    const connectivity = createConnectivity({
      read: () => new Promise((resolve) => pending.push(resolve)),
    })
    const earlier = connectivity.retry()
    expect(connectivity.snapshot().connection).toBe('reconnecting')
    expect(connectivity.online()).toBe(false)
    const later = connectivity.retry()
    pending[1]!({ kind: 'network' })
    await later
    pending[0]!({ kind: 'ready', data: normal })
    await earlier
    expect(connectivity.snapshot()).toMatchObject({
      connection: 'network-error',
      fresh: false,
    })
    expect(connectivity.snapshot().verifiedAt).toBeUndefined()
    const recovery = connectivity.retry()
    pending[2]!({ kind: 'ready', data: normal })
    await recovery
    expect(connectivity.online()).toBe(true)
    expect(connectivity.snapshot().verifiedAt).toBeTypeOf('number')
    const stop = connectivity.start()
    stop()
  })
})

it('only reads a snapshot for the live account and exact version and honors recall', () => {
  let owner: string | undefined = 'patient-a'
  const copies = createSessionSnapshots<Blob>('current-plan', () => owner)
  const verifiedAt = '2026-12-14T06:00:00Z'
  const data = new Blob(['fictional'], { type: 'application/pdf' })
  copies.store({ owner, id: 'period', version: 'v2', verifiedAt, value: data })
  expect(copies.read(owner, 'period', 'v1')).toBeUndefined()
  expect(copies.read(owner, 'period', 'v2')).toEqual({
    owner,
    id: 'period',
    version: 'v2',
    resource: 'current-plan',
    verifiedAt,
    value: data,
  })
  owner = 'patient-b'
  expect(copies.read('patient-a', 'period')).toBeUndefined()
  expect(copies.read(owner, 'period')).toBeUndefined()
  owner = 'patient-a'
  copies.revoke('period')
  expect(copies.read(owner, 'period')).toBeUndefined()
  copies.store({ owner, id: 'period', version: 'v3', verifiedAt, value: data })
  copies.clear()
  expect(copies.read(owner, 'period')).toBeUndefined()
})

it('revokes an actively restricted mock session and requires new authentication after recovery', async () => {
  let restricted = false
  let now = Date.now()
  const auth = createMockAuthentication({
    now: () => now,
    restriction: () => (restricted ? { duration: 'temporary' } : undefined),
  })
  async function signIn(code: string) {
    await auth.requestOtp('09123456789')
    const state = auth.restoreSession()
    if (state.kind !== 'guest' || !state.challenge)
      throw new Error('Expected challenge')
    await auth.verifyOtp(state.challenge.id, code)
  }
  await signIn('246810')
  const original = auth.resolveAccount()
  expect(original?.profileComplete).toBe(true)
  restricted = true
  auth.refreshSession()
  expect(auth.restoreSession()).toEqual({
    kind: 'restricted',
    restriction: { duration: 'temporary' },
  })
  expect(auth.resolveAccount()).toBeUndefined()
  restricted = false
  auth.refreshSession()
  expect(auth.restoreSession().kind).toBe('guest')
  now += 60_001
  await signIn('246811')
  expect(auth.resolveAccount()).toEqual(original)
})
