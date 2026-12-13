// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DirectoryPage } from '@/features/doctors/DirectoryPage'
import { intendedPatientPath } from '@/features/authentication/auth-routing'
import { withReferralHome } from '@/features/home/referral-home'
import {
  catalogDoctors,
  catalogPackages,
  type DoctorFixture,
} from '@/mocks/catalog-fixtures'
import { createMockCatalog } from '@/mocks/mock-catalog'
import { createMockHome } from '@/mocks/mock-home'
import {
  createMockReferral,
  demoReferralConfig,
  type ReferralFixture,
} from '@/mocks/mock-referral'
import type {
  CatalogService,
  CatalogViewer,
  PackageOffer,
} from '@/services/catalog'
import { referralStatuses, type ReferralInput } from '@/services/referral'

const [mahsa, arman, nazanin] = catalogDoctors
const [monthly, longer] = catalogPackages
const member = {
  kind: 'patient',
  accountId: 'demo-onboarding-user-01',
} as const
const guest: CatalogViewer = { kind: 'guest' }
const blank = { query: '', specialty: '', expertise: '' }
const signal = () => new AbortController().signal
const input: ReferralInput = {
  goal: 'weight-loss',
  budget: '',
  conditions: 'نمونهٔ محرمانه',
  gender: 'any',
}
const recommendation = (offer: PackageOffer) => ({
  id: 'rec-' + offer.id,
  doctorId: offer.doctorId,
  packageId: offer.id,
  version: offer.version,
})

afterEach(() => {
  cleanup()
  sessionStorage.clear()
})

describe('public catalog', () => {
  it('filters publication and credentials at the adapter and retains full profiles', async () => {
    const service = createMockCatalog({
      doctors: () => [
        ...catalogDoctors,
        { ...arman, id: 'unverified', verified: false },
        { ...arman, id: 'unpublished', published: false },
      ],
    })
    const response = await service.search(blank, signal())
    expect(
      response.kind === 'ready' && response.data.doctors.map(({ id }) => id),
    ).toEqual([mahsa.id, arman.id, nazanin.id])
    for (const id of ['unverified', 'unpublished']) {
      expect(await service.profile(id, guest, signal())).toEqual({
        kind: 'unavailable',
      })
      expect(
        await service.packageDetails(id, monthly.id, guest, signal()),
      ).toEqual({ kind: 'unavailable' })
    }
    expect(await service.profile(nazanin.id, guest, signal())).toMatchObject({
      kind: 'ready',
      data: { doctor: { id: nazanin.id, acceptance: 'full' } },
    })
  })

  it('normalizes search spellings, marks, joiners and digits and applies one filter on each axis', async () => {
    const service = createMockCatalog({
      doctors: () => [
        ...catalogDoctors,
        { ...nazanin, id: 'sample-number', name: 'نمونهٔ ۲۳' },
      ],
    })
    for (const [filters, expected] of [
      [{ ...blank, query: '  دُكتر مهسا رضايي ' }, [mahsa.id]],
      [{ ...blank, query: 'نمونه‌ ٢۳' }, ['sample-number']],
      [{ ...blank, specialty: 'sports', expertise: 'athletes' }, [arman.id]],
      [{ ...blank, specialty: 'sports', expertise: 'diabetes' }, []],
    ] as const) {
      const result = await service.search(filters, signal())
      expect(
        result.kind === 'ready' && result.data.doctors.map(({ id }) => id),
      ).toEqual(expected)
    }
  })

  it('uses the same fictional doctor, price, version and entitlements on all catalog reads', async () => {
    const service = createMockCatalog()
    const result = await service.profile(mahsa.id, guest, signal())
    expect(result.kind).toBe('ready')
    if (result.kind !== 'ready') return
    expect(
      result.data.packages.map(({ offer }) => [
        offer.days,
        offer.basePriceToman,
        offer.entitlements,
      ]),
    ).toEqual([
      [30, 1250000, { plans: 1, revisions: 2, messaging: true }],
      [60, 2300000, { plans: 2, revisions: 4, messaging: true }],
    ])
    for (const entry of result.data.packages) {
      expect(
        await service.packageDetails(mahsa.id, entry.offer.id, guest, signal()),
      ).toEqual({ kind: 'ready', data: entry })
      expect(entry.eligibility).toEqual({ kind: 'sign-in' })
      expect(entry.doctor.id).toBe(mahsa.id)
    }
    expect(
      await service.packageDetails(arman.id, monthly.id, guest, signal()),
    ).toEqual({ kind: 'unavailable' })
  })

  it.each(['draft', 'pending', 'archived', 'stopped'] as const)(
    'excludes %s offers from lists and direct links',
    async (publication) => {
      const service = createMockCatalog({
        packages: () => [{ ...monthly, publication }],
      })
      expect(await service.profile(mahsa.id, member, signal())).toMatchObject({
        kind: 'ready',
        data: { packages: [] },
      })
      expect(
        await service.packageDetails(mahsa.id, monthly.id, member, signal()),
      ).toEqual({ kind: 'unavailable' })
      expect(
        await service.checkIntent(
          mahsa.id,
          monthly.id,
          monthly.version,
          member,
          signal(),
        ),
      ).toMatchObject({
        kind: 'ready',
        data: {
          kind: 'denied',
          reason: publication === 'stopped' ? 'stopped' : 'unpublished',
        },
      })
    },
  )

  it('rechecks version, capacity and account restrictions at the checkout boundary', async () => {
    let doctors: readonly DoctorFixture[] = catalogDoctors
    let offer = { ...monthly, version: monthly.version as string }
    let denial: 'same-area' | 'age-guardian' | undefined
    const service = createMockCatalog({
      doctors: () => doctors,
      packages: () => [offer],
      patientRestriction: () => denial,
    })
    const intent = (version: string, viewer = member as CatalogViewer) =>
      service.checkIntent(mahsa.id, monthly.id, version, viewer, signal())
    expect(await intent('v1', guest)).toMatchObject({
      data: { kind: 'sign-in' },
    })
    expect(await intent('v1')).toMatchObject({ data: { kind: 'eligible' } })
    denial = 'age-guardian'
    expect(await intent('v1')).toMatchObject({
      data: { kind: 'denied', reason: 'age-guardian' },
    })
    denial = 'same-area'
    expect(await intent('v1')).toMatchObject({
      data: { kind: 'denied', reason: 'same-area' },
    })
    offer = { ...offer, version: 'v2' }
    expect(await intent('v1')).toMatchObject({
      data: { kind: 'denied', reason: 'version-changed' },
    })
    doctors = [{ ...mahsa, acceptance: 'full' }]
    expect(await intent('v2')).toMatchObject({
      data: { kind: 'denied', reason: 'full' },
    })
    expect(
      await service.packageDetails(mahsa.id, monthly.id, member, signal()),
    ).toMatchObject({
      kind: 'ready',
      data: { eligibility: { kind: 'denied', reason: 'full' } },
    })
  })

  it('only carries authorized checkout and referral context through sign-in', () => {
    const checkout =
      '/doctors/' + mahsa.id + '/packages/' + monthly.id + '/checkout'
    expect(intendedPatientPath(checkout + '?version=v1&unknown=private')).toBe(
      checkout + '?version=v1',
    )
    expect(
      intendedPatientPath('/doctors/referral/status?referral=ref-demo-01'),
    ).toBe('/doctors/referral/status?referral=ref-demo-01')
    expect(intendedPatientPath(checkout + '?version=%2F%2Fexample.org')).toBe(
      checkout,
    )
    expect(intendedPatientPath('/doctors/%2F..')).toBe('/')
    expect(intendedPatientPath('/messages?x=1')).toBe('/')
  })

  it('never restores an older directory response after a newer search results', async () => {
    let release: (() => void) | undefined
    const base = createMockCatalog()
    const search = vi.fn<CatalogService['search']>(
      async (filters, requestSignal) => {
        if (!filters.query) {
          const old = await base.search(filters, signal())
          await new Promise<void>((resolve) => {
            release = resolve
          })
          return old
        }
        return base.search(filters, requestSignal)
      },
    )
    render(
      <MemoryRouter initialEntries={['/doctors']}>
        <DirectoryPage catalog={{ ...base, search }} />
      </MemoryRouter>,
    )
    await waitFor(() => expect(release).toBeDefined())
    fireEvent.change(screen.getByRole('textbox', { name: 'جست‌وجوی پزشک' }), {
      target: { value: 'آرمان' },
    })
    await screen.findByText(arman.name)
    await act(async () => release?.())
    expect(screen.queryByText(mahsa.name)).toBeNull()
  })
})

describe('private referral', () => {
  it('validates configured fields and deduplicates concurrent submissions of one attempt', async () => {
    const service = createMockReferral({
      currentAccount: () => member.accountId,
      config: { ...demoReferralConfig, required: ['budget'] },
    })
    expect(
      await service.submit(member.accountId, 'one', input, signal()),
    ).toMatchObject({
      kind: 'invalid',
      fields: { budget: expect.any(String) },
    })
    const send = () =>
      service.submit(
        member.accountId,
        'one',
        { ...input, budget: 'flexible' },
        signal(),
      )
    const [first, second] = await Promise.all([send(), send()])
    expect(first).toMatchObject({
      kind: 'ready',
      data: { id: expect.any(String), status: 'registered' },
    })
    expect(second).toEqual(first)
    expect(JSON.stringify(first)).not.toContain(input.conditions)
  })

  it('reconciles an uncertain committed attempt and keeps drafts out of stored metadata', async () => {
    const service = createMockReferral({
      currentAccount: () => member.accountId,
      submissionProblem: () => 'uncertain',
      storage: sessionStorage,
    })
    expect(
      await service.submit(member.accountId, 'one', input, signal()),
    ).toEqual({ kind: 'uncertain' })
    const recovered = await service.reconcile(member.accountId, 'one', signal())
    expect(recovered).toMatchObject({
      kind: 'ready',
      data: { status: 'registered' },
    })
    expect(JSON.stringify({ ...sessionStorage })).not.toContain(
      input.conditions,
    )
    const reloaded = createMockReferral({
      currentAccount: () => member.accountId,
      storage: sessionStorage,
    })
    expect(await reloaded.get(member.accountId, null, signal())).toEqual(
      recovered,
    )
  })

  it('prevents cross-account access and projects the authoritative state into Home', async () => {
    let active: string | undefined = member.accountId
    const service = createMockReferral({ currentAccount: () => active })
    const response = await service.submit(
      member.accountId,
      'hello',
      input,
      signal(),
    )
    expect(response.kind).toBe('ready')
    if (response.kind !== 'ready') return
    const home = withReferralHome(createMockHome(), service)
    expect(await home.load(member.accountId, signal())).toMatchObject({
      kind: 'ready',
      snapshot: { referralId: response.data.id, referralStatus: 'registered' },
    })
    for (active of [undefined, 'demo-patient-01']) {
      expect(service.latest(member.accountId)).toBeUndefined()
      expect(
        await service.get(member.accountId, response.data.id, signal()),
      ).toEqual({ kind: 'forbidden' })
      expect(
        await service.get('demo-patient-01', response.data.id, signal()),
      ).toEqual({ kind: active ? 'unavailable' : 'forbidden' })
    }
    expect(await home.load('demo-patient-01', signal())).toMatchObject({
      snapshot: { doctor: { id: 'demo-doctor-home-01' } },
    })
  })

  it.each(referralStatuses)(
    'returns %s without inventing timing or a transition',
    async (status) => {
      const service = createMockReferral({
        currentAccount: () => member.accountId,
        seed: () => ({ id: 'ref-demo-01', status }),
      })
      expect(
        await service.get(member.accountId, 'ref-demo-01', signal()),
      ).toMatchObject({
        kind: 'ready',
        data: { id: 'ref-demo-01', status, responseLabel: undefined },
      })
      if (status !== 'sent')
        expect(
          service.notificationFor(member.accountId, 'ref-demo-01'),
        ).toBeUndefined()
    },
  )

  it('preserves ordered recommendations from different doctors when a second package is supplied by the test', async () => {
    const alternate = { ...longer, doctorId: arman.id }
    const suggestions = [recommendation(alternate), recommendation(monthly)]
    const service = createMockReferral({
      currentAccount: () => member.accountId,
      seed: () => ({ id: 'ref-demo-01', status: 'sent', suggestions }),
    })
    const catalog = createMockCatalog({ packages: () => [monthly, alternate] })
    const result = await service.recommendations(
      member.accountId,
      'ref-demo-01',
      catalog,
      signal(),
    )
    expect(result).toMatchObject({
      kind: 'ready',
      data: {
        items: [
          { offer: { doctor: { id: arman.id }, offer: { id: alternate.id } } },
          { offer: { doctor: { id: mahsa.id }, offer: { id: monthly.id } } },
        ],
      },
    })
  })

  it('returns stale and missing recommendations without reviving unavailable purchase and emits only generic event metadata', async () => {
    const fixture: ReferralFixture = {
      id: 'ref-demo-01',
      status: 'sent',
      suggestions: [
        recommendation(monthly),
        {
          id: 'rec-2',
          doctorId: mahsa.id,
          packageId: longer.id,
          version: longer.version,
        },
      ],
    }
    const service = createMockReferral({
      currentAccount: () => member.accountId,
      seed: () => fixture,
    })
    const catalog = createMockCatalog({
      doctors: () => [{ ...mahsa, acceptance: 'full' }],
      packages: () => [
        { ...monthly, version: 'v2' },
        { ...longer, publication: 'stopped' },
      ],
    })
    expect(
      await service.recommendations(
        member.accountId,
        fixture.id,
        catalog,
        signal(),
      ),
    ).toMatchObject({
      kind: 'ready',
      data: {
        items: [
          {
            offer: { eligibility: { kind: 'denied', reason: 'full' } },
            changedVersion: true,
          },
          { id: 'rec-2', unavailable: true },
        ],
      },
    })
    const event = service.notificationFor(member.accountId, fixture.id)
    expect(event).toEqual(service.notificationFor(member.accountId, fixture.id))
    expect(event).toEqual({
      id: 'referral-recommendations:ref-demo-01',
      kind: 'referral-recommendations',
      referralId: fixture.id,
      message: 'پیشنهادهای هیل‌فیت برای شما آماده است.',
    })
    expect(service.notificationFor('someone-else', fixture.id)).toBeUndefined()
  })
})
