import { useState } from 'react'
import { medicalPath } from '@/app/routes'
import { Button, ButtonLink } from '@/components/ui/Actions'
import { FormField, Select } from '@/components/ui/Forms'
import { Card, SectionHeader } from '@/components/ui/Surfaces'
import { catalogDoctors, catalogPackages } from '@/mocks/catalog-fixtures'
import { createMedicalMemory } from '@/mocks/medical-memory'
import {
  alternativeIntake,
  emptyDraft,
  fictionalPdf,
  generalIntake,
} from '@/mocks/medical-fixtures'
import { snapshotPurchase } from '@/mocks/mock-orders'
import type {
  MedicalMockFailure,
  MedicalMockOperation,
} from '@/mocks/mock-medical-records'
import type {
  CompletionRequest,
  Draft,
  IntakeAssignment,
  MedicalConsent,
  RecordStatus,
  ReviewEvent,
  Submission,
} from '@/services/medical-records'
import type { PurchasedSubscription } from '@/services/subscriptions'
import { fieldValue, fieldsOf } from '@/features/medical-records/form-values'
import type { SubscriptionScenario } from './subscription-scenarios'

const scenarios = {
  consent: 'رضایت ثبت‌نشده',
  'valid-consent': 'رضایت جاری',
  'updated-consent': 'نسخهٔ جدید رضایت',
  'consent-error': 'خطا در دریافت متن رضایت',
  'accept-error': 'خطا در ثبت رضایت',
  overview: 'پروندهٔ نیمه‌کامل',
  intake: 'فرم چهار بخشی',
  alternative: 'فرم دو بخشی',
  'save-error': 'خطا و تلاش مجدد ذخیره',
  conflict: 'تداخل ویرایش',
  'submit-uncertain': 'نتیجهٔ نامشخص ارسال',
  submitted: 'پرونده ارسال‌شده',
  reviewing: 'در بررسی',
  request: 'درخواست تکمیل',
  'request-completed': 'موارد تکمیلی آمادهٔ ارسال',
  approved: 'پرونده تأییدشده',
  documents: 'کتابخانهٔ مدارک',
  empty: 'مدارک خالی',
  'upload-error': 'قطع آزمایشی بارگذاری',
  'upload-uncertain': 'نتیجهٔ نامشخص بارگذاری',
  historical: 'سابقهٔ فقط‌خواندنی',
  'in-person': 'اعلام بررسی حضوری',
  'expired-session': 'پایان نشست',
  denied: 'دسترسی نامجاز',
} as const
type ScenarioId = keyof typeof scenarios

export type MedicalScenario = {
  memory: ReturnType<typeof createMedicalMemory>
  consentVersion: string
  failure?: readonly [MedicalMockOperation, MedicalMockFailure]
  care: SubscriptionScenario
  expire?: true
  events?: readonly import('@/services/message-events').PatientEvent[]
}

function consent(owner: string, version: string): MedicalConsent {
  return {
    owner,
    type: 'medical',
    version,
    acceptedAt: '2026-12-12T10:00:00Z',
    device: 'browser-prototype',
    documents: { 'remote-care': version, 'health-data': version },
  }
}

function makeScenario(owner: string, scenario: ScenarioId): MedicalScenario {
  const historical = scenario === 'historical'
  const alternative = scenario === 'alternative'
  const purchasedAt = '2026-12-11T11:30:00Z'
  const publishedAt = historical ? '2026-12-12T11:30:00Z' : undefined
  const submittedAt = '2026-12-13T10:00:00Z'
  const reviewedAt = '2026-12-13T12:00:00Z'
  const requestedAt = '2026-12-14T09:00:00Z'
  const now = Date.parse(
    historical ? '2027-01-15T10:00:00Z' : '2026-12-14T12:00:00Z',
  )
  const template = alternative ? alternativeIntake : generalIntake
  const purchase = snapshotPurchase({
    doctor: catalogDoctors[0],
    offer: catalogPackages[alternative ? 1 : 0],
  })
  const subscriptionId = 'demo-sub-mahsa-current-01'
  const memory = createMedicalMemory()
  const record = memory.open(owner)
  if (!['consent', 'consent-error', 'accept-error'].includes(scenario))
    record.consents.push(consent(owner, 'v1'))
  const id = 'medical-assignment-' + owner
  const answers: Record<string, Draft['answers'][string]> = {}
  const partial = {
    height: '۱۶۸',
    weight: '۷۲',
    birthDate: '۱۳۷۵/۰۸/۲۱',
    gender: 'female',
    'health-history': 'پاسخ ساختگی برای آزمون',
    'medication-summary': 'اطلاعات نمونه',
    'sample-screening': 'no',
    allergies: 'پاسخ نمونه',
  }
  const status: RecordStatus =
    scenario === 'approved' || historical
      ? 'approved'
      : scenario === 'submitted'
        ? 'submitted'
        : ['request', 'request-completed'].includes(scenario)
          ? 'needs-completion'
          : scenario === 'reviewing' || scenario === 'in-person'
            ? 'reviewing'
            : 'incomplete'
  if (
    scenario !== 'alternative' &&
    !['consent', 'consent-error', 'accept-error'].includes(scenario)
  ) {
    const sample =
      status === 'incomplete'
        ? partial
        : {
            ...partial,
            'nutrition-goal': 'هدف نمونه',
            'sleep-note': 'پاسخ ساختگی',
          }
    for (const [fieldId, value] of Object.entries(sample))
      answers[fieldId] = {
        value,
        source: fieldId === 'height' ? 'assessment' : 'patient',
      }
  }
  const events: ReviewEvent[] =
    status === 'incomplete' ? [] : [{ status: 'submitted', at: submittedAt }]
  if (
    status === 'reviewing' ||
    status === 'approved' ||
    status === 'needs-completion'
  )
    events.push({ status: 'reviewing', at: reviewedAt })
  if (status === 'approved' || status === 'needs-completion')
    events.push({ status, at: requestedAt })
  const supplemental = scenario === 'request-completed'
  const requestId = 'demo-request-' + owner
  let request: CompletionRequest | undefined
  if (status === 'needs-completion')
    request = {
      id: requestId,
      at: requestedAt,
      message:
        'لطفاً اطلاعات درخواستی و فایل آزمایش نمونه را تکمیل کنید تا بررسی پرونده ادامه پیدا کند.',
      state: 'open',
      templateVersion: template.version,
      items: [
        {
          field: {
            id: 'more-information',
            label: 'اطلاعات داروهای مصرفی',
            description: 'فقط اطلاعات ساختگی مورد درخواست را وارد کنید.',
            type: 'multiline',
            required: true,
            order: 1,
          },
        },
        {
          field: {
            id: 'latest-lab',
            label: 'بارگذاری آخرین آزمایش',
            type: 'file',
            category: 'lab',
            required: true,
            order: 2,
          },
        },
      ],
      draft: supplemental
        ? {
            ...emptyDraft('request'),
            acknowledgedAt: requestedAt,
            answers: {
              'more-information': {
                value: 'پاسخ تکمیلی ساختگی',
                source: 'patient',
              },
              'latest-lab': {
                value: { documentId: 'demo-request-document' },
                source: 'patient',
              },
            },
          }
        : emptyDraft('request'),
      acknowledged: supplemental ? ['more-information', 'latest-lab'] : [],
    }
  const assignment: IntakeAssignment = {
    id,
    subscriptionId,
    template,
    status,
    events,
    request,
    completedAt: status === 'incomplete' ? undefined : submittedAt,
    draft: {
      ...emptyDraft(template.sections[0]?.id ?? ''),
      answers,
      acknowledgedAt: Object.keys(answers).length ? purchasedAt : undefined,
    },
    inPersonNotice:
      scenario === 'in-person'
        ? 'برای ادامهٔ مسیر، پزشک نیاز به بررسی حضوری اعلام کرده است.'
        : undefined,
  }
  record.assignments.set(subscriptionId, assignment)
  if (status !== 'incomplete') {
    const confirmed: Record<string, Submission['answers'][string]> = {}
    for (const field of fieldsOf(template)) {
      const raw = answers[field.id]
      const { value } = fieldValue(field, raw?.value)
      if (value !== undefined)
        confirmed[field.id] = { value, source: raw?.source ?? 'patient' }
    }
    record.history.push({
      id: 'demo-medical-submission',
      at: submittedAt,
      assignmentId: id,
      template,
      answers: confirmed,
    })
  }
  const synthetic = fictionalPdf()
  if (
    ['documents', 'upload-error', 'upload-uncertain', 'historical'].includes(
      scenario,
    )
  ) {
    for (const [index, category, title, date] of [
      [1, 'lab', 'آزمایش دوره‌ای نمونه', '1405-08-19'],
      [2, 'body', 'آنالیز بدن نمونه', '1405-08-10'],
      [3, 'prescription', 'نسخهٔ نمونه', '1405-07-29'],
    ] as const) {
      record.documents.push({
        meta: {
          id: 'demo-med-doc-' + index,
          type: 'application/pdf',
          bytes: synthetic.size,
          category,
          title,
          date,
        },
        blob: synthetic,
        subscriptionId,
      })
    }
  }
  if (supplemental)
    record.documents.push({
      meta: {
        id: 'demo-request-document',
        type: 'application/pdf',
        bytes: synthetic.size,
        category: 'lab',
        title: 'آزمایش نمونه',
      },
      blob: synthetic,
      subscriptionId,
      binding: [id, template.version, requestId, 'latest-lab'].join(':'),
    })
  const period: PurchasedSubscription = {
    id: subscriptionId,
    accountId: owner,
    orderId: 'demo-care-order-current',
    confirmedAt: purchasedAt,
    createdAt: purchasedAt,
    status: 'awaiting-start',
    purchase,
    activity: {
      record: { id: record.id, status: 'incomplete' },
      currentPlanId: publishedAt ? 'demo-care-plan' : null,
      plans: publishedAt
        ? [{ id: 'demo-care-plan', at: publishedAt, kind: 'initial' }]
        : [],
    },
  }
  const path =
    scenario === 'expired-session'
      ? medicalPath('medicalRecord', subscriptionId)
      : scenario === 'denied'
        ? medicalPath('medicalRecord', 'demo-unowned-medical-period')
        : scenario === 'consent' ||
            scenario === 'consent-error' ||
            scenario === 'accept-error' ||
            scenario === 'updated-consent' ||
            scenario === 'valid-consent'
          ? medicalPath('medicalConsent', subscriptionId, {
              next: 'medicalIntake',
              assignment: id,
            })
          : ['documents', 'empty', 'upload-error', 'upload-uncertain'].includes(
                scenario,
              )
            ? medicalPath('medicalDocuments', subscriptionId)
            : ['submitted', 'reviewing', 'approved', 'in-person'].includes(
                  scenario,
                )
              ? medicalPath('medicalReview', subscriptionId)
              : request
                ? medicalPath('medicalRequest', subscriptionId, {
                    request: requestId,
                  })
                : scenario === 'overview' || historical
                  ? medicalPath('medicalRecord', subscriptionId)
                  : medicalPath('medicalIntake', subscriptionId, {
                      assignment: id,
                    })
  const problems: Partial<Record<ScenarioId, MedicalScenario['failure']>> = {
    'consent-error': ['consent', 'network'],
    'accept-error': ['accept', 'network'],
    'save-error': ['save', 'network'],
    conflict: ['save', 'conflict'],
    'submit-uncertain': ['submit', 'uncertain'],
    'upload-error': ['upload', 'network'],
    'upload-uncertain': ['upload', 'uncertain'],
  }
  return {
    memory,
    consentVersion: scenario === 'updated-consent' ? 'v2' : 'v1',
    care: { now, records: [period], path },
    failure: problems[scenario],
    expire: scenario === 'expired-session' ? true : undefined,
    events: request
      ? [
          {
            id: 'medical-completion:' + request.id,
            kind: 'medical-completion',
            owner,
            at: request.at,
            targetId: request.id,
            subscriptionId,
          },
        ]
      : status === 'approved'
        ? [
            {
              id: 'medical-approved:' + id,
              kind: 'medical-approved',
              owner,
              at: requestedAt,
              targetId: subscriptionId,
            },
          ]
        : undefined,
  }
}

export default function MedicalScenariosPage({
  accountId,
  apply,
  reset,
}: {
  accountId?: string
  apply: (scenario: MedicalScenario) => void
  reset: () => void
}) {
  const [selected, setSelected] = useState<ScenarioId>('overview')
  return (
    <main className="app-viewport">
      <Card className="hf-med hf-med-stack">
        <SectionHeader title="سناریوهای توسعهٔ پرونده پزشکی" />
        {accountId ? (
          <>
            <FormField label="سناریوی پرونده">
              {(control) => (
                <Select
                  {...control}
                  value={selected}
                  onChange={(event) => {
                    if (Object.hasOwn(scenarios, event.target.value))
                      setSelected(event.target.value as ScenarioId)
                  }}
                >
                  {Object.entries(scenarios).map(([id, name]) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </Select>
              )}
            </FormField>
            <Button onClick={() => apply(makeScenario(accountId, selected))}>
              مشاهدهٔ سناریوی پرونده
            </Button>
            <Button variant="outline" onClick={reset}>
              بازنشانی سناریوی پرونده
            </Button>
          </>
        ) : (
          <ButtonLink to="/auth">ورود به حساب ساختگی</ButtonLink>
        )}
      </Card>
    </main>
  )
}
