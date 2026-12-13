import { describe, expect, it } from 'vitest'
import { createMockAuthentication } from '@/mocks/mock-authentication'
import {
  demoConsentDocuments,
  fictionalProfile,
} from '@/mocks/authentication-fixtures'
import { emptyProfile } from '@/services/authentication'
import {
  normalizeMobile,
  remainingSeconds,
  validateProfile,
} from '@/features/authentication/validation'
import {
  authRedirect,
  intendedPatientPath,
} from '@/features/authentication/auth-routing'
import { parseJalaliBirthDate } from '@/utils/jalali'

const start = Date.UTC(2026, 11, 13)
const mobile = '09120000000'

function setup() {
  let now = start
  let data: string | null = null
  const options = {
    now: () => now,
    storage: {
      getItem: () => data,
      setItem: (_key: string, value: string) => {
        data = value
      },
    },
  }
  return {
    service: createMockAuthentication(options),
    restore: () => createMockAuthentication(options),
    advance: (amount: number) => {
      now += amount
    },
  }
}

function challenge(service: ReturnType<typeof createMockAuthentication>) {
  const state = service.restoreSession()
  if (state.kind !== 'guest' || !state.challenge)
    throw new Error('Expected challenge')
  return state.challenge
}

async function login(
  service: ReturnType<typeof createMockAuthentication>,
  phone = mobile,
  code = '246810',
) {
  expect(await service.requestOtp(phone)).toEqual({ ok: true })
  return service.verifyOtp(challenge(service).id, code)
}

describe('authentication inputs', () => {
  it.each(['۰۹۱۲۰۰۰۰۰۰۰', '٠٩١٢٠٠٠٠٠٠٠', '+۹۸ ۹۱۲-۰۰۰۰۰۰۰', '09120000000'])(
    'normalizes %s to one identity',
    (value) => {
      expect(normalizeMobile(value)).toBe(mobile)
    },
  )
  it.each([
    '0912000000',
    '091200000000',
    '+9809120000000',
    '08120000000',
    '0912a000000',
  ])('rejects %s', (value) => {
    expect(normalizeMobile(value)).toBeUndefined()
  })
  it('validates birth dates using Tehran civil days and leap Esfand', () => {
    expect(parseJalaliBirthDate('۱۳۹۹/۱۲/۳۰', start)).toEqual({
      value: '1399-12-30',
    })
    expect(parseJalaliBirthDate('۱۴۰۰/۱۲/۳۰', start)).toHaveProperty('error')
    expect(parseJalaliBirthDate('۱۴۰۳/۱۲/۳۰', start)).toEqual({
      value: '1403-12-30',
    })
    expect(parseJalaliBirthDate('۱۴۰۲/۰۷/۳۱', start)).toHaveProperty('error')
    expect(parseJalaliBirthDate('۱۴۰۵/۰۹/۲۲', start)).toEqual({
      value: '1405-09-22',
    })
    expect(parseJalaliBirthDate('۱۴۰۵/۰۹/۲۳', start)).toHaveProperty(
      'error',
      'تاریخ تولد نمی‌تواند در آینده باشد.',
    )
  })
  it('requires name and goal while allowing optional fields to remain empty', () => {
    expect(Object.keys(validateProfile(emptyProfile, start).errors)).toEqual([
      'firstName',
      'goal',
    ])
    const draft = {
      ...emptyProfile,
      firstName: ' سارا ',
      goal: 'sports' as const,
    }
    expect(validateProfile(draft, start)).toEqual({
      errors: {},
      value: { ...draft, firstName: 'سارا' },
    })
  })
  it('derives elapsed time even if updates were suspended', () => {
    expect(remainingSeconds(start + 120_000, start + 13_001)).toBe(107)
    expect(remainingSeconds(start + 60_000, start + 60_000)).toBe(0)
    expect(remainingSeconds(start + 120_000, start + 180_000)).toBe(0)
  })
})

describe('mock challenges', () => {
  it('accepts a normalized OTP once and consumes the challenge', async () => {
    const { service } = setup()
    await service.requestOtp('+989120000000')
    const first = challenge(service)
    expect(first).toMatchObject({
      phone: mobile,
      expiresAt: start + 120_000,
      resendAt: start + 60_000,
    })
    expect(await service.verifyOtp(first.id, '۲۴۶٨١٠')).toEqual({ ok: true })
    expect(await service.verifyOtp(first.id, '246810')).toMatchObject({
      reason: 'superseded',
    })
  })
  it('invalidates after five incorrect tries', async () => {
    const { service } = setup()
    await service.requestOtp(mobile)
    const { id } = challenge(service)
    for (let attempt = 0; attempt < 4; attempt++)
      expect(await service.verifyOtp(id, '123456')).toMatchObject({
        reason: 'incorrect-code',
      })
    expect(await service.verifyOtp(id, '123456')).toMatchObject({
      reason: 'attempts',
    })
    expect(challenge(service).invalidated).toBe(true)
    expect(await service.verifyOtp(id, '246810')).toMatchObject({
      reason: 'attempts',
    })
  })
  it('rejects expired and superseded challenges and does not reset expiry on failed resend', async () => {
    const { service, advance } = setup()
    await service.requestOtp(mobile)
    const first = challenge(service)
    expect(await service.resendOtp(first.id)).toMatchObject({
      reason: 'cooldown',
      retryAt: start + 60_000,
    })
    expect(challenge(service)).toEqual(first)
    advance(60_000)
    expect(await service.resendOtp(first.id)).toEqual({ ok: true })
    const second = challenge(service)
    expect(await service.verifyOtp(first.id, '246810')).toMatchObject({
      reason: 'superseded',
    })
    expect(await service.verifyOtp(second.id, '246810')).toMatchObject({
      reason: 'incorrect-code',
    })
    advance(120_000)
    expect(await service.verifyOtp(second.id, '246811')).toMatchObject({
      reason: 'expired-code',
    })
  })
  it('blocks request four until the rolling window reopens, including after reload and phone correction', async () => {
    const { service, advance, restore } = setup()
    await service.requestOtp(mobile)
    advance(60_000)
    await service.resendOtp(challenge(service).id)
    advance(60_000)
    await service.resendOtp(challenge(service).id)
    expect(challenge(service).resendAt).toBe(start + 600_000)
    service.editPhone()
    const reloaded = restore()
    expect(await reloaded.requestOtp('+989120000000')).toEqual({
      ok: false,
      reason: 'rate',
      retryAt: start + 600_000,
    })
    advance(480_000)
    expect(await reloaded.requestOtp(mobile)).toEqual({ ok: true })
    expect(
      await reloaded.verifyOtp(challenge(reloaded).id, '246811'),
    ).toMatchObject({ reason: 'incorrect-code' })
  })
  it('ignores a delayed request after phone correction or abort', async () => {
    const resolvers: (() => void)[] = []
    const service = createMockAuthentication({
      wait: () => new Promise((resolve) => resolvers.push(resolve)),
    })
    const stale = service.requestOtp(mobile)
    service.editPhone()
    const current = service.requestOtp('09123456789')
    resolvers[1]?.()
    await current
    resolvers[0]?.()
    expect(await stale).toMatchObject({ reason: 'superseded' })
    expect(challenge(service).phone).toBe('09123456789')
    const controller = new AbortController()
    const verify = service.verifyOtp(
      challenge(service).id,
      '246810',
      controller.signal,
    )
    controller.abort()
    resolvers[2]?.()
    expect(await verify).toMatchObject({ reason: 'superseded' })
    expect(service.resolveAccount()).toBeUndefined()
  })
  it('distinguishes SMS, network and offline outcomes', async () => {
    const { service } = setup()
    expect(await service.requestOtp('09120000005')).toMatchObject({
      reason: 'sms',
    })
    expect(await service.requestOtp('09120000006')).toMatchObject({
      reason: 'network',
    })
    expect(
      await createMockAuthentication({ online: () => false }).requestOtp(
        mobile,
      ),
    ).toMatchObject({ reason: 'offline' })
  })

  it('counts attempts that reach the SMS service even when dispatch fails', async () => {
    const { service } = setup()
    for (let attempt = 0; attempt < 3; attempt++)
      expect(await service.requestOtp('09120000005')).toMatchObject({
        reason: 'sms',
      })
    expect(await service.requestOtp('09120000005')).toEqual({
      ok: false,
      reason: 'rate',
      retryAt: start + 600_000,
    })
  })
})

describe('sessions and prerequisites', () => {
  it('requires profile and matching mandatory documents and records declined marketing', async () => {
    const { service } = setup()
    await login(service)
    const mandatory = Object.fromEntries(
      demoConsentDocuments.map(({ type, version }) => [type, version]),
    )
    expect(service.resolveOnboarding(service.resolveAccount()!)).toBe('profile')
    const incomplete = { ...fictionalProfile, goal: '' } as const
    expect(service.saveProfileDraft(incomplete)).toBe(true)
    expect(await service.updateInitialProfile(incomplete)).toMatchObject({
      reason: 'invalid-profile',
    })
    expect(service.resolveAccount()).toMatchObject({
      profile: incomplete,
      profileComplete: false,
    })
    expect(await service.submitConsents({ mandatory })).toMatchObject({
      reason: 'invalid-consent',
    })
    await service.updateInitialProfile(fictionalProfile)
    expect(service.resolveOnboarding(service.resolveAccount()!)).toBe('consent')
    expect(
      await service.submitConsents({
        mandatory: { terms: mandatory.terms },
        marketing: true,
      }),
    ).toMatchObject({ reason: 'invalid-consent' })
    expect(await service.submitConsents({ mandatory })).toEqual({ ok: true })
    const account = service.resolveAccount()!
    expect(service.resolveOnboarding(account)).toBe('complete')
    expect(account.consents).toContainEqual({
      accountId: account.id,
      type: 'marketing',
      version: 'demo-marketing-v1',
      accepted: false,
      recordedAt: new Date(start).toISOString(),
    })
  })
  it('renews only the version that changed without asking for marketing again', async () => {
    const { service } = setup()
    await login(service, '09120000003')
    expect(service.resolveOnboarding(service.resolveAccount()!)).toBe('consent')
    expect(
      await service.submitConsents({ mandatory: { terms: 'demo-terms-v1' } }),
    ).toMatchObject({ reason: 'invalid-consent' })
    expect(
      await service.submitConsents({ mandatory: { terms: 'demo-terms-v2' } }),
    ).toEqual({ ok: true })
    expect(
      service.resolveAccount()!.consents.map(({ version }) => version),
    ).toEqual(['demo-terms-v1', 'demo-privacy-v1', 'demo-terms-v2'])
  })
  it('restores a draft on reload and after signing out and back in', async () => {
    const { service, advance, restore } = setup()
    await login(service, '09120000002')
    service.saveProfileDraft({ ...emptyProfile, firstName: 'نیلوفر' })
    const reloaded = restore()
    expect(reloaded.resolveAccount()?.profile.firstName).toBe('نیلوفر')
    reloaded.signOut()
    advance(60_000)
    await login(reloaded, '09120000002', '246811')
    expect(reloaded.resolveAccount()?.profile.firstName).toBe('نیلوفر')
    expect(reloaded.resolveOnboarding(reloaded.resolveAccount()!)).toBe(
      'profile',
    )
  })
  it('expires a session live and during restore, and refuses a restricted account', async () => {
    const { service, advance, restore } = setup()
    await login(service, '09120000007')
    expect(restore().resolveAccount()).toBeDefined()
    advance(15_000)
    expect(restore().restoreSession()).toEqual({ kind: 'guest', expired: true })
    service.refreshSession()
    expect(service.resolveAccount()).toBeUndefined()
    expect(await login(service, '09120000004')).toMatchObject({
      reason: 'restricted',
    })
    expect(service.restoreSession().kind).toBe('restricted')
  })
  it('allows only known exact patient return paths and centralizes the guard', async () => {
    const { service } = setup()
    for (const unsafe of [
      '//example.org',
      'https://example.org',
      '/auth',
      '/__navigation',
      '/messages?x=1',
      '/\\example.org',
    ])
      expect(intendedPatientPath(unsafe)).toBe('/')
    expect(intendedPatientPath('/messages')).toBe('/messages')
    const next = (path: string, intended = '/messages') =>
      authRedirect(path, service.restoreSession(), service, intended, false)
    expect(next('/onboarding/consent')).toBe('/auth')
    expect(next('/notifications')).toBe('/auth')
    await login(service)
    expect(next('/onboarding/consent')).toBe('/onboarding/profile')
    service.signOut()
    await login(service, '09123456789')
    expect(next('/auth/verify')).toBe('/messages')
    expect(next('/auth/verify', '//example.org')).toBe('/')
    expect(next('/notifications')).toBeUndefined()
  })
})
