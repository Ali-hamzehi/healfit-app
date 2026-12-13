import type {
  CatalogService,
  CatalogViewer,
  Doctor,
  Eligibility,
  PackageOffer,
  PurchaseDenial,
} from '@/services/catalog'
import { normalizeDigits } from '@/utils/localization'
import {
  catalogDoctors,
  catalogPackages,
  quickSpecialties,
  type DoctorFixture,
  type PackageFixture,
} from './catalog-fixtures'
import { waitForMock } from './mock-request'

function searchText(value: string) {
  return normalizeDigits(value.normalize('NFKC'))
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[\p{M}\u0640\u200c\u200d\s]/gu, '')
    .toLowerCase()
}

export function createMockCatalog({
  doctors = () => catalogDoctors,
  packages = () => catalogPackages,
  patientRestriction = () => undefined,
  problem = () => undefined,
  delay = 0,
}: {
  doctors?: () => readonly DoctorFixture[]
  packages?: () => readonly PackageFixture[]
  patientRestriction?: (
    accountId: string,
    offer: PackageOffer,
  ) => PurchaseDenial | undefined
  problem?: () => 'network' | 'offline' | undefined
  delay?: number
} = {}): CatalogService {
  function publicDoctors(): Doctor[] {
    return doctors().flatMap(({ published, verified, ...doctor }) =>
      published && verified ? [doctor] : [],
    )
  }

  function eligibility(
    doctor: Doctor,
    offer: PackageOffer,
    viewer: CatalogViewer,
  ): Eligibility {
    if (doctor.acceptance === 'full' || doctor.acceptance === 'closed')
      return { kind: 'denied', reason: doctor.acceptance }
    if (
      !Number.isSafeInteger(offer.basePriceToman) ||
      offer.basePriceToman < 0 ||
      !Number.isSafeInteger(offer.days) ||
      offer.days <= 0 ||
      (offer.autoStartDays !== undefined &&
        (!Number.isSafeInteger(offer.autoStartDays) ||
          offer.autoStartDays <= 0)) ||
      !Number.isSafeInteger(offer.entitlements.plans) ||
      offer.entitlements.plans < 0 ||
      !Number.isSafeInteger(offer.entitlements.revisions) ||
      offer.entitlements.revisions < 0 ||
      typeof offer.entitlements.messaging !== 'boolean' ||
      !offer.version
    )
      return { kind: 'denied', reason: 'invalid-offer' }
    if (viewer.kind === 'guest') return { kind: 'sign-in' }
    const reason = patientRestriction(viewer.accountId, offer)
    return reason ? { kind: 'denied', reason } : { kind: 'eligible' }
  }

  function publicOffer(
    doctor: Doctor,
    fixture: PackageFixture,
    viewer: CatalogViewer,
  ) {
    const { publication, detailsWhenUnavailable, ...offer } = fixture
    if (publication !== 'published') return
    const access = eligibility(doctor, offer, viewer)
    if (
      access.kind === 'denied' &&
      (access.reason === 'invalid-offer' ||
        ((access.reason === 'full' || access.reason === 'closed') &&
          !detailsWhenUnavailable))
    )
      return
    return { doctor, offer, eligibility: access }
  }

  return {
    async search({ query, specialty, expertise }, signal) {
      await waitForMock(signal, delay)
      const kind = problem()
      if (kind) return { kind }
      const visible = publicDoctors()
      const specialties = [
        ...new Map(
          visible.map(({ specialty }) => [specialty.id, specialty]),
        ).values(),
      ]
      const areas = [
        ...new Map(
          visible.flatMap(({ expertise }) =>
            expertise.map((area) => [area.id, area] as const),
          ),
        ).values(),
      ]
      const term = searchText(query)
      return {
        kind: 'ready',
        data: {
          options: { specialties, expertise: areas, quickSpecialties },
          directoryEmpty: visible.length === 0,
          doctors: visible.filter(
            (doctor) =>
              searchText(doctor.name).includes(term) &&
              (!specialty || doctor.specialty.id === specialty) &&
              (!expertise ||
                doctor.expertise.some(({ id }) => id === expertise)),
          ),
        },
      }
    },
    async profile(doctorId, viewer, signal) {
      await waitForMock(signal, delay)
      const kind = problem()
      if (kind) return { kind }
      const doctor = publicDoctors().find(({ id }) => id === doctorId)
      if (!doctor) return { kind: 'unavailable' }
      return {
        kind: 'ready',
        data: {
          doctor,
          packages: packages()
            .filter(({ doctorId: owner }) => owner === doctorId)
            .flatMap((offer) => {
              const result = publicOffer(doctor, offer, viewer)
              return result ? [result] : []
            }),
        },
      }
    },
    async packageDetails(doctorId, packageId, viewer, signal) {
      await waitForMock(signal, delay)
      const kind = problem()
      if (kind) return { kind }
      const doctor = publicDoctors().find(({ id }) => id === doctorId)
      const fixture = packages().find(
        ({ id, doctorId: owner }) => id === packageId && owner === doctorId,
      )
      const data = doctor && fixture && publicOffer(doctor, fixture, viewer)
      return data ? { kind: 'ready', data } : { kind: 'unavailable' }
    },
    async checkIntent(doctorId, packageId, version, viewer, signal) {
      await waitForMock(signal, delay)
      const kind = problem()
      if (kind) return { kind }
      const doctor = publicDoctors().find(({ id }) => id === doctorId)
      const fixture = packages().find(
        ({ id, doctorId: owner }) => id === packageId && owner === doctorId,
      )
      if (!doctor || !fixture || fixture.publication !== 'published') {
        return {
          kind: 'ready',
          data: {
            kind: 'denied',
            reason:
              fixture?.publication === 'stopped' && doctor
                ? 'stopped'
                : 'unpublished',
          },
        }
      }
      const data: Eligibility =
        version === fixture.version
          ? eligibility(doctor, fixture, viewer)
          : { kind: 'denied', reason: 'version-changed' }
      return { kind: 'ready', data }
    },
  }
}
