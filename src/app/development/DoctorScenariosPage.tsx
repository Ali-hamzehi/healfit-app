import { useState } from 'react'
import { Button, ButtonLink } from '@/components/ui/Actions'
import { FormField, Select } from '@/components/ui/Forms'
import { Card } from '@/components/ui/Surfaces'
import {
  authRoutes,
  packagePath,
  patientRoutes,
  referralPath,
} from '@/app/routes'
import { catalogDoctors, catalogPackages } from '@/mocks/catalog-fixtures'
import { createMockCatalog } from '@/mocks/mock-catalog'
import { createMockReferral, type ReferralFixture } from '@/mocks/mock-referral'
import type { CatalogService } from '@/services/catalog'
import type { ReferralService } from '@/services/referral'

const scenarios = {
  directory: 'فهرست پزشکان',
  full: 'پروفایل پزشک تکمیل‌ظرفیت',
  'full-package': 'پکیج عمومی با ظرفیت تکمیل',
  'stopped-package': 'پکیج متوقف‌شده',
  'limited-doctor': 'پزشک با پذیرش محدود',
  'missing-image': 'تصویر در دسترس نیست',
  'long-labels': 'نام و عنوان بلند برای آزمون چیدمان',
  'empty-directory': 'فهرست خالی',
  'catalog-error': 'خطای بارگذاری فهرست',
  form: 'فرم درخواست راهنمایی',
  registered: 'ثبت‌شده',
  'under-review': 'در بررسی',
  'sent-one': 'یک پیشنهاد',
  'sent-two': 'دو پیشنهاد',
  'sent-empty': 'پیشنهاد خالی',
  closed: 'بسته‌شده',
  'stale-recommendation': 'پیشنهاد با نسخهٔ قدیمی',
  'invalid-recommendation': 'پیشنهاد با پکیج حذف‌شده',
  'submission-error': 'خطای قابل بازیابی ثبت درخواست',
  'submission-uncertain': 'نتیجهٔ نامشخص ثبت درخواست',
  'referral-error': 'خطای بارگذاری درخواست',
  'guardian-denied': 'محدودیت سنی یا سرپرست',
  'same-area-denied': 'محدودیت اشتراک هم‌حوزه',
} as const
type Scenario = keyof typeof scenarios

const firstPackage = catalogPackages[0]
const packageDestination = packagePath(firstPackage.doctorId, firstPackage.id)
const recommendations = catalogPackages.map((offer, index) => ({
  id: 'demo-ref-rec-0' + (index + 1),
  doctorId: offer.doctorId,
  packageId: offer.id,
  version: offer.version,
}))
const sent: ReferralFixture = {
  id: 'ref-demo-01',
  status: 'sent',
  suggestions: recommendations,
}
const referralExamples: Partial<Record<Scenario, ReferralFixture>> = {
  registered: { id: sent.id, status: 'registered' },
  'under-review': { id: sent.id, status: 'under-review' },
  closed: { id: sent.id, status: 'closed' },
  'sent-one': { ...sent, suggestions: recommendations.slice(0, 1) },
  'sent-two': sent,
  'sent-empty': { ...sent, suggestions: [] },
  'stale-recommendation': sent,
  'invalid-recommendation': sent,
  'referral-error': { id: sent.id, status: 'under-review' },
}

export type DoctorPreview = {
  catalog: CatalogService
  referral?: ReferralService
  path: string
}

function buildPreview(
  scenario: Scenario,
  accountId: string | undefined,
  currentAccount: () => string | undefined,
): DoctorPreview {
  let catalogFailed = false
  let submissionFailed = false
  let referralFailed = false
  const catalog = createMockCatalog({
    delay: 220,
    doctors: () => {
      if (scenario === 'empty-directory') return []
      return catalogDoctors.map((doctor) =>
        doctor.id !== firstPackage.doctorId
          ? doctor
          : {
              ...doctor,
              name:
                scenario === 'long-labels'
                  ? doctor.name + ' آزمایشنمایشنامبلندفارسی'
                  : doctor.name,
              title:
                scenario === 'long-labels'
                  ? doctor.title + ' · نمونهٔ متن بلند برای آزمون چیدمان'
                  : doctor.title,
              acceptance:
                scenario === 'full-package'
                  ? 'full'
                  : scenario === 'limited-doctor'
                    ? 'limited'
                    : doctor.acceptance,
              portrait:
                scenario === 'missing-image'
                  ? '/assets/doctors/missing.png'
                  : doctor.portrait,
            },
      )
    },
    packages: () =>
      catalogPackages.map((offer) =>
        offer.id !== firstPackage.id
          ? offer
          : {
              ...offer,
              publication:
                scenario === 'stopped-package' ||
                scenario === 'invalid-recommendation'
                  ? 'stopped'
                  : offer.publication,
              version:
                scenario === 'stale-recommendation' ? 'v2' : offer.version,
            },
      ),
    problem: () => {
      if (!navigator.onLine) return 'offline'
      if (scenario === 'catalog-error' && !catalogFailed) {
        catalogFailed = true
        return 'network'
      }
    },
    patientRestriction: () =>
      scenario === 'guardian-denied'
        ? 'age-guardian'
        : scenario === 'same-area-denied'
          ? 'same-area'
          : undefined,
  })
  const fixture = referralExamples[scenario]
  const referral = accountId
    ? createMockReferral({
        currentAccount,
        delay: 270,
        online: () => navigator.onLine,
        seed: (owner) => (owner === accountId ? fixture : undefined),
        submissionProblem: () => {
          if (submissionFailed) return
          submissionFailed = true
          if (scenario === 'submission-error') return 'network'
          if (scenario === 'submission-uncertain') return 'uncertain'
        },
        readProblem: () => {
          if (scenario === 'referral-error' && !referralFailed) {
            referralFailed = true
            return 'network'
          }
        },
      })
    : undefined
  let path: string = patientRoutes.doctors.path
  if (fixture)
    path = referralPath(
      fixture.status === 'sent' ? 'referralRecommendations' : 'referralStatus',
      fixture.id,
    )
  else if (
    ['form', 'submission-error', 'submission-uncertain'].includes(scenario)
  )
    path = patientRoutes.doctorReferral.path
  else if (
    [
      'full-package',
      'stopped-package',
      'guardian-denied',
      'same-area-denied',
    ].includes(scenario)
  )
    path = packageDestination
  else if (scenario === 'full') path = '/doctors/' + catalogDoctors[2].id
  else if (scenario === 'limited-doctor')
    path = '/doctors/' + firstPackage.doctorId
  return { catalog, referral, path }
}

export default function DoctorScenariosPage({
  accountId,
  currentAccount,
  onPreview,
  onReset,
}: {
  accountId?: string
  currentAccount: () => string | undefined
  onPreview: (preview: DoctorPreview) => void
  onReset: () => void
}) {
  const [scenario, setScenario] = useState<Scenario>('directory')
  const requiresAccount =
    Boolean(referralExamples[scenario]) ||
    [
      'form',
      'submission-error',
      'submission-uncertain',
      'guardian-denied',
      'same-area-denied',
    ].includes(scenario)
  return (
    <main className="app-viewport">
      <Card className="mx-auto max-w-lg space-y-4">
        <h1 className="text-page-title">سناریوهای توسعهٔ پزشکان و ارجاع</h1>
        <p>
          سناریوهای خصوصی با حساب ساختگی کامل در دسترس‌اند. بارگذاری مجدد انتخاب
          را پاک می‌کند.
        </p>
        <FormField label="سناریوی نمونه">
          {(field) => (
            <Select
              {...field}
              value={scenario}
              onChange={(event) => {
                const value = event.currentTarget.value
                if (Object.hasOwn(scenarios, value))
                  setScenario(value as Scenario)
              }}
            >
              {Object.entries(scenarios).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </Select>
          )}
        </FormField>
        <div className="flex flex-wrap gap-2">
          {requiresAccount && !accountId ? (
            <ButtonLink to={authRoutes.mobile.path}>
              ورود با حساب نمونه
            </ButtonLink>
          ) : (
            <Button
              onClick={() =>
                onPreview(buildPreview(scenario, accountId, currentAccount))
              }
            >
              نمایش سناریو
            </Button>
          )}
          <Button variant="outline" onClick={onReset}>
            بازگشت به کاتالوگ
          </Button>
        </div>
      </Card>
    </main>
  )
}
