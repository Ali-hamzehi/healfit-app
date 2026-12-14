import { describe, expect, it } from 'vitest'
import {
  demoConsentDocuments,
  fictionalAccount,
  fictionalProfile,
} from '@/mocks/authentication-fixtures'
import { createMockAuthentication } from '@/mocks/mock-authentication'
import { createMockNotifications } from '@/mocks/mock-notifications'
import { createMockMessageEvents } from '@/mocks/message-channel'
import { createMockCatalog } from '@/mocks/mock-catalog'
import { createMockOrders } from '@/mocks/mock-orders'
import { createMockOrderStore } from '@/mocks/order-store'
import { createMockMedicalRecords } from '@/mocks/mock-medical-records'
import { createMockSubscriptions } from '@/mocks/mock-subscriptions'
import { createBrowserMedicalMemory } from '@/mocks/medical-memory'
import { catalogPackages } from '@/mocks/catalog-fixtures'
import { subscriptionsFor } from '@/mocks/subscription-fixtures'
import { simulateOrderPayment } from '@/app/development/mock-payment-outcomes'
import { ageAt } from '@/utils/jalali'
import { notificationGroup } from '@/features/notifications/time'
import type { AuthenticationService } from '@/services/authentication'
import type { PatientEvent } from '@/services/message-events'

const phone = '09123456789'
const owner = fictionalAccount(phone)!.id
const other = fictionalAccount('09120000000')!.id
const now = Date.parse('2026-12-21T08:00:00Z')
const time = new Date(now).toISOString()
const signal = () => new AbortController().signal
const clinicalEvent = (id: string, account = owner): PatientEvent => ({
  id,
  kind: 'clinical-incoming',
  owner: account,
  targetId: 'private-period',
  at: time,
})

async function login(service: AuthenticationService, mobile = phone) {
  expect(await service.requestOtp(mobile)).toEqual({ ok: true })
  const state = service.restoreSession()
  if (state.kind !== 'guest' || !state.challenge) throw new Error('Missing OTP')
  expect(await service.verifyOtp(state.challenge.id, '246810')).toEqual({
    ok: true,
  })
}

describe('shared account profile and consent', () => {
  it('updates the signed-in account after acknowledgement and rejects cross-account writes and stale revisions', async () => {
    let failed = true
    const service = createMockAuthentication({
      now: () => now,
      profileProblem: () => {
        if (!failed) return false
        failed = false
        return true
      },
    })
    await login(service)
    const next = {
      ...fictionalProfile,
      firstName: '  آوا  ',
      lastName: '',
      gender: '' as const,
      birthDate: '',
    }
    expect(await service.updateProfile(other, next, 0)).toMatchObject({
      ok: false,
    })
    expect(service.registeredMobile(other)).toBeUndefined()
    expect(await service.updateProfile(owner, next, 0)).toEqual({
      ok: false,
      reason: 'network',
    })
    expect(service.resolveAccount()?.profile).toEqual(fictionalProfile)
    expect(await service.updateProfile(owner, next, 0)).toEqual({ ok: true })
    expect(service.resolveAccount()).toMatchObject({
      id: owner,
      profileRevision: 1,
      profile: { firstName: 'آوا', lastName: '' },
    })
    expect(service.registeredMobile(owner)).toBe(phone)
    expect(await service.updateProfile(owner, fictionalProfile, 0)).toEqual({
      ok: false,
      reason: 'profile-conflict',
    })
    expect(
      await service.updateProfile(owner, { ...next, firstName: '' }, 1),
    ).toEqual({ ok: false, reason: 'invalid-profile' })
  })

  it('cancels a delayed profile response across logout and account switching', async () => {
    let finish: (() => void) | undefined
    let delay = false
    const service = createMockAuthentication({
      now: () => now,
      wait: () =>
        delay
          ? new Promise((resolve) => {
              finish = resolve
            })
          : Promise.resolve(),
    })
    await login(service)
    delay = true
    const update = service.updateProfile(
      owner,
      { ...fictionalProfile, firstName: 'آوا' },
      0,
    )
    service.signOut()
    delay = false
    await login(service, '09120000000')
    finish?.()
    expect(await update).toMatchObject({ ok: false, reason: 'superseded' })
    expect(service.resolveAccount()).toMatchObject({
      id: other,
      profile: { firstName: '' },
    })
  })

  it('keeps medical consent and submitted history independent of profile and optional marketing updates', async () => {
    const auth = createMockAuthentication({ now: () => now })
    await login(auth)
    const medicalMemory = createBrowserMedicalMemory()
    const memory = medicalMemory.open(owner)
    const snapshot = {
      id: 'snapshot-old',
      at: time,
      assignmentId: 'original',
      template: { id: 'template', version: 'v1', title: 'نمونه', sections: [] },
      answers: {
        birthDate: {
          value: fictionalProfile.birthDate,
          source: 'patient' as const,
        },
      },
    }
    memory.history.push(snapshot)
    const currentAccount = () => auth.resolveAccount()?.id
    const subscriptions = createMockSubscriptions({
      currentAccount,
      store: createMockOrderStore(),
      now: () => now,
      nearExpiryDays: 7,
      seed: subscriptionsFor,
    })
    const medical = createMockMedicalRecords({
      memory: medicalMemory,
      currentAccount,
      subscriptions,
      now: () => now,
      profile: () => auth.resolveAccount()?.profile,
    })
    expect(medical.consentStatus(other)).toBeUndefined()
    expect(medical.consentStatus(owner)?.current).toBe(true)
    const registration = auth
      .resolveAccount()!
      .consents.filter(({ type }) => type !== 'marketing')
    expect(auth.marketingEligible(owner)).toBe(true)
    expect(await auth.withdrawMarketing(other)).toMatchObject({ ok: false })
    expect(await auth.withdrawMarketing(owner)).toEqual({ ok: true })
    expect(await auth.withdrawMarketing(owner)).toEqual({ ok: true })
    expect(auth.marketingEligible(owner)).toBe(false)
    expect(
      auth
        .resolveAccount()!
        .consents.filter(({ type }) => type === 'marketing')
        .map(({ accepted }) => accepted),
    ).toEqual([true, false])
    expect(
      auth
        .resolveAccount()!
        .consents.filter(({ type }) => type !== 'marketing'),
    ).toEqual(registration)
    await auth.updateProfile(
      owner,
      { ...fictionalProfile, birthDate: '۱۳۸۰/۰۱/۰۱' },
      0,
    )
    const record = await medical.read({ owner }, signal())
    expect(record).toMatchObject({
      kind: 'ready',
      data: { history: [snapshot] },
    })
    expect(medical.consentStatus(owner)?.current).toBe(true)
  })

  it('returns to mandatory reacceptance without re-enabling marketing', async () => {
    let latest = demoConsentDocuments
    const auth = createMockAuthentication({
      now: () => now,
      documentSource: () => latest,
    })
    await login(auth)
    await auth.withdrawMarketing(owner)
    latest = latest.map((doc) =>
      doc.type === 'terms' ? { ...doc, version: 'demo-terms-v3' } : doc,
    )
    auth.recheckDocuments()
    expect(auth.resolveOnboarding(auth.resolveAccount()!)).toBe('consent')
    expect(
      await auth.submitConsents({
        mandatory: { terms: 'demo-terms-v3' },
        marketing: true,
      }),
    ).toEqual({ ok: true })
    expect(auth.resolveOnboarding(auth.resolveAccount()!)).toBe('complete')
    expect(auth.marketingEligible(owner)).toBe(false)
  })

  it('retains the purchase restriction when editing or removing a known minor birth date', async () => {
    const auth = createMockAuthentication({ now: () => now })
    await login(auth)
    await auth.updateProfile(
      owner,
      { ...fictionalProfile, birthDate: '1394-01-02' },
      0,
    )
    await auth.updateProfile(owner, { ...fictionalProfile, birthDate: '' }, 1)
    expect(auth.resolveAccount()?.profile.birthDate).toBe('')
    const purchaseRestriction = () =>
      (ageAt(auth.purchaseBirthDate(owner) ?? '', now) ?? 18) < 18
        ? ('age-guardian' as const)
        : undefined
    const orders = createMockOrders({
      store: createMockOrderStore(),
      catalog: createMockCatalog(),
      currentAccount: () => owner,
      policy: { purchaseRestriction },
    })
    const offer = catalogPackages[0]
    expect(
      await orders.review(
        owner,
        {
          doctorId: offer.doctorId,
          packageId: offer.id,
          version: offer.version,
        },
        signal(),
      ),
    ).toEqual({ kind: 'denied', reason: 'age-guardian' })
  })
})

describe('account-scoped notification service', () => {
  it('deduplicates replayed source events per account and exposes generic external text only', async () => {
    const channel = createMockMessageEvents()
    const inbox = createMockNotifications({
      owner,
      now: () => now,
      authorized: () => true,
    })
    channel.subscribe(inbox.receive)
    channel.publish(clinicalEvent('same'))
    channel.publish(clinicalEvent('same'))
    channel.publish(clinicalEvent('same', other))
    expect(channel.eventsFor(other)).toHaveLength(1)
    expect(await inbox.service.list(owner)).toMatchObject({
      kind: 'ready',
      data: { unread: 1 },
    })
    const items = inbox.service.snapshot(owner)!.items
    expect(items).toHaveLength(1)
    expect(items[0]!.deliveryPolicy.externalText).not.toMatch(
      /درمان|private-period|کلینیک/,
    )
    expect(items[0]!.deliveryPolicy.critical).toBe(true)
    expect(await inbox.service.list(other)).toEqual({ kind: 'forbidden' })
    expect(await inbox.service.markRead(other, items[0]!.id)).toEqual({
      kind: 'forbidden',
    })
    expect(inbox.service.destination(other, items[0]!.id)).toEqual({
      kind: 'forbidden',
    })
    inbox.close()
    expect(inbox.service.snapshot(owner)).toBeUndefined()
  })

  it('leaves concurrent arrivals unread and keeps acknowledged read timestamps idempotent', async () => {
    let clock = now
    const inbox = createMockNotifications({
      owner,
      now: () => clock,
      authorized: () => true,
    })
    inbox.receive(clinicalEvent('one'))
    await inbox.service.list(owner)
    const all = inbox.service.markAllRead(owner, ['notice:one', 'notice:two'])
    inbox.receive(clinicalEvent('two'))
    expect(await all).toMatchObject({ kind: 'ready', data: { unread: 1 } })
    expect(await inbox.service.markRead(owner, 'notice:two')).toMatchObject({
      kind: 'ready',
      data: { unread: 0 },
    })
    clock += 1000
    await inbox.service.markRead(owner, 'notice:two')
    expect(
      inbox.service.snapshot(owner)?.items.find(({ id }) => id === 'notice:two')
        ?.readAt,
    ).toBe(time)
  })

  it('retains the verified snapshot on error and offline, then reconciles on reconnect', async () => {
    let online = true
    let authorized = true
    let failure = true
    const inbox = createMockNotifications({
      owner,
      now: () => now,
      authorized: () => authorized,
      online: () => online,
      fault: (operation) => operation === 'read' && failure,
    })
    inbox.receive(clinicalEvent('one'))
    await inbox.service.list(owner)
    const verified = inbox.service.snapshot(owner)
    expect(await inbox.service.markRead(owner, 'notice:one')).toEqual({
      kind: 'network',
    })
    online = false
    inbox.receive(clinicalEvent('two'))
    expect(await inbox.service.list(owner)).toEqual({ kind: 'offline' })
    expect(inbox.service.snapshot(owner)).toBe(verified)
    online = true
    failure = false
    expect(await inbox.service.list(owner)).toMatchObject({
      kind: 'ready',
      data: { unread: 2 },
    })
    const mutation = inbox.service.markRead(owner, 'notice:one')
    authorized = false
    expect(await mutation).toEqual({ kind: 'forbidden' })
    expect(inbox.service.snapshot(owner)).toBeUndefined()
  })

  it('creates notices from acknowledged neutral payment outcomes without starting the subscription', async () => {
    const store = createMockOrderStore(undefined, true)
    const catalog = createMockCatalog()
    const currentAccount = () => owner
    const orders = createMockOrders({
      store,
      catalog,
      currentAccount,
      now: () => now,
    })
    const offer = catalogPackages[0]
    const review = await orders.review(
      owner,
      { doctorId: offer.doctorId, packageId: offer.id, version: offer.version },
      signal(),
    )
    if (review.kind !== 'ready') throw new Error(review.kind)
    const order = await orders.create(owner, 'op', review.data, signal())
    if (order.kind !== 'ready') throw new Error(order.kind)
    const inbox = createMockNotifications({
      owner,
      now: () => now,
      authorized: () => true,
    })
    let sequence = 0
    const context = {
      store,
      accountId: owner,
      currentAccount,
      orderId: order.data.order.id,
      now: () => new Date(now),
      id: () => String(++sequence),
      publish: inbox.receive,
    }
    expect(simulateOrderPayment({ ...context, status: 'pending' })).toBe(
      'applied',
    )
    expect(simulateOrderPayment({ ...context, status: 'unsuccessful' })).toBe(
      'applied',
    )
    expect(simulateOrderPayment({ ...context, status: 'confirmed' })).toBe(
      'applied',
    )
    expect(simulateOrderPayment({ ...context, status: 'confirmed' })).toBe(
      'unchanged',
    )
    await inbox.service.list(owner)
    expect(
      inbox.service.snapshot(owner)?.items.map(({ type }) => type),
    ).toEqual([
      'payment-unsuccessful',
      'payment-confirmed',
      'subscription-created',
    ])
    const owned = await orders.read(owner, context.orderId, signal())
    expect(owned).toMatchObject({
      kind: 'ready',
      data: { subscription: { status: 'awaiting-start' } },
    })
  })

  it('groups actual dates across Tehran midnight', () => {
    const midnight = Date.parse('2026-12-20T20:30:01Z')
    expect(notificationGroup('2026-12-20T20:29:59Z', midnight)).toBe('دیروز')
    expect(notificationGroup('2026-12-20T20:30:00Z', midnight)).toBe('امروز')
    expect(notificationGroup('2026-12-19T20:29:59Z', midnight)).toBe(
      'اعلان‌های قبلی',
    )
  })
})
