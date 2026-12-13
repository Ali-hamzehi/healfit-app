import {
  Activity,
  CalendarDays,
  ClipboardList,
  FileText,
  History,
  Layers,
  UserRound,
  UploadCloud,
} from 'lucide-react'
import { medicalPath, patientRoutes, subscriptionPath } from '@/app/routes'
import { Alert, EmptyState } from '@/components/feedback/Feedback'
import { Icon } from '@/components/ui/Icon'
import { ProgressRing } from '@/components/ui/Progress'
import { Card, HeroCard, SectionHeader } from '@/components/ui/Surfaces'
import type {
  FieldDefinition,
  MedicalView,
  RecordStatus,
  Submission,
} from '@/services/medical-records'
import { persianNumber, toPersianDigits } from '@/utils/localization'
import { completion, sectionsOf } from './form-values'
import {
  ClinicalId,
  Count,
  HistoricNotice,
  MedicalLink,
  MedicalRow,
  RecordDate,
  ReviewBadge,
} from './MedicalUI'

const reviewText: Record<RecordStatus, string> = {
  incomplete: 'پرونده پزشکی شما در حال تکمیل است.',
  submitted: 'پرونده پزشکی شما ارسال شد.',
  reviewing: 'پرونده پزشکی شما در حال بررسی است.',
  'needs-completion': 'پرونده شما نیازمند تکمیل است.',
  approved: 'پرونده پزشکی شما تأیید شده است.',
}

export function RecordOverview({ view }: { view: MedicalView }) {
  const { assignment, subscriptionId, counts, permissions } = view
  const inbox = medicalPath('medicalHistory', subscriptionId)
  const request = assignment?.request
  const next = permissions.historical
    ? inbox
    : request?.state === 'open' && assignment?.status === 'needs-completion'
      ? medicalPath('medicalRequest', subscriptionId, { request: request.id })
      : permissions.intake && assignment
        ? medicalPath('medicalIntake', subscriptionId, {
            assignment: assignment.id,
          })
        : medicalPath('medicalReview', subscriptionId)
  const status = assignment?.status
  return (
    <>
      <p className="hf-muted">مدیریت اطلاعات سلامت، فرم‌ها و مدارک پزشکی</p>
      {permissions.historical && <HistoricNotice />}
      <HeroCard className="hf-med-overview" curve={false}>
        <div className="hf-med-overview-grid">
          <div className="hf-med-stack">
            <h2 className="text-section">وضعیت پرونده پزشکی</h2>
            {status && <ReviewBadge status={status} />}
            {counts && (
              <>
                <p>
                  اطلاعات ضروری · <Count {...counts.required} />
                </p>
                <p>
                  اطلاعات اختیاری · <Count {...counts.optional} />
                </p>
              </>
            )}
          </div>
          {counts && counts.required.total > 0 && (
            <ProgressRing
              label="تکمیل اطلاعات ضروری"
              value={counts.required.done}
              max={counts.required.total}
            />
          )}
        </div>
      </HeroCard>
      {!assignment && !permissions.historical && (
        <Alert tone="info">هنوز فرمی برای این دوره تخصیص داده نشده است.</Alert>
      )}
      {assignment && (
        <Card className="hf-med-tint hf-med-stack">
          <SectionHeader
            title="اقدام بعدی"
            action={<Icon icon={Activity} size={24} />}
          />
          <p>
            {permissions.intake
              ? 'اطلاعات موردنیاز پرونده را تکمیل کنید.'
              : reviewText[assignment.status]}
          </p>
          <MedicalLink primary to={next}>
            {permissions.historical
              ? 'مشاهده سوابق'
              : permissions.intake
                ? 'ادامه تکمیل پرونده'
                : request?.state === 'open'
                  ? 'مشاهده درخواست تکمیل'
                  : 'مشاهده وضعیت بررسی'}
          </MedicalLink>
        </Card>
      )}
      {assignment && !permissions.historical && (
        <>
          <SectionHeader
            title="بخش‌های پرونده پزشکی"
            action={<Icon icon={Layers} size={24} />}
          />
          <div className="hf-med-stack">
            {sectionsOf(assignment.template).map((section) => {
              const count = completion(section.fields, assignment.draft, true)
              const status =
                count.total > 0 && count.done === count.total
                  ? 'تکمیل‌شده'
                  : count.done > 0
                    ? 'در حال تکمیل'
                    : count.total
                      ? 'تکمیل‌نشده'
                      : 'بخش اختیاری'
              return (
                <MedicalRow
                  key={section.id}
                  icon={ClipboardList}
                  title={section.title}
                  description={status}
                  to={
                    permissions.intake
                      ? medicalPath('medicalIntake', subscriptionId, {
                          assignment: assignment.id,
                          section: section.id,
                        })
                      : undefined
                  }
                />
              )
            })}
          </div>
        </>
      )}
      <MedicalRow
        icon={UploadCloud}
        title="مدارک پزشکی من"
        description={
          permissions.upload ? 'مشاهده و افزودن مدارک' : 'مشاهدهٔ مدارک ثبت‌شده'
        }
        to={medicalPath('medicalDocuments', subscriptionId)}
      />
      <MedicalRow
        icon={History}
        title="سوابق پرونده"
        description="مشاهدهٔ اطلاعات ثبت‌شده"
        to={inbox}
      />
      {permissions.plan && (
        <MedicalRow
          icon={ClipboardList}
          title="برنامه‌های غذایی"
          description="برنامه‌های منتشرشده"
          to={subscriptionPath('nutritionPlan', subscriptionId)}
        />
      )}
    </>
  )
}

export function RecordReview({ view }: { view: MedicalView }) {
  const { assignment, subscriptionId, permissions } = view
  if (!assignment)
    return (
      <>
        {permissions.historical && <HistoricNotice />}
        <EmptyState
          headingLevel={2}
          description={null}
          title="وضعیت بررسی برای این دوره ثبت نشده است"
        />
        <MedicalLink to={medicalPath('medicalHistory', subscriptionId)}>
          مشاهده سوابق
        </MedicalLink>
      </>
    )
  const latest = view.history.find(
    (entry) => entry.assignmentId === assignment.id && !entry.supplemental,
  )
  const request = assignment.request
  return (
    <>
      <p className="hf-muted">پیگیری وضعیت پرونده پزشکی شما</p>
      {permissions.historical && <HistoricNotice />}
      <HeroCard className="hf-med-review-hero" curve="subscription">
        <ReviewBadge status={assignment.status} />
        <h2 className="text-section">{reviewText[assignment.status]}</h2>
        <div className="hf-med-review-meta">
          <div>
            <Icon icon={UserRound} />
            <span>
              <strong>{view.doctor.name}</strong>
              <br />
              {view.doctor.title}
            </span>
          </div>
          {latest && (
            <div>
              <Icon icon={CalendarDays} />
              <span>
                تاریخ ارسال
                <br />
                <RecordDate at={latest.at} />
              </span>
            </div>
          )}
        </div>
      </HeroCard>
      {assignment.inPersonNotice && (
        <Alert tone="warning" title="درخواست بررسی حضوری پزشک">
          {assignment.inPersonNotice}
        </Alert>
      )}
      {latest && (
        <Card className="hf-med-tint hf-med-stack">
          <SectionHeader
            title="فرم‌های ارسال‌شده"
            action={<Icon icon={ClipboardList} size={24} />}
          />
          <p>
            {latest.template.title} · نسخه{' '}
            <ClinicalId id={latest.template.version} />
          </p>
          <p className="text-meta">
            {sectionsOf(latest.template)
              .map(({ title }) => title)
              .join('، ')}
          </p>
        </Card>
      )}
      {assignment.events.length > 0 && (
        <section className="hf-med-stack">
          <SectionHeader title="روند بررسی پرونده" />
          <ol className="hf-med-review-events">
            {assignment.events.map((event, index) => (
              <li
                key={event.at + '-' + index}
                aria-current={
                  index === assignment.events.length - 1 ? 'step' : undefined
                }
              >
                {event.supplemental ? (
                  <strong>ارسال اطلاعات تکمیلی</strong>
                ) : (
                  <ReviewBadge status={event.status} />
                )}
                <span className="text-meta">
                  <RecordDate at={event.at} />
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}
      {assignment.status === 'reviewing' && (
        <Alert tone="warning">
          در صورت نیاز به اطلاعات بیشتر، درخواست تکمیل در همین بخش نمایش داده
          می‌شود.
        </Alert>
      )}
      {request?.state === 'open' && !permissions.historical && (
        <MedicalLink
          primary
          to={medicalPath('medicalRequest', subscriptionId, {
            request: request.id,
          })}
        >
          مشاهده درخواست تکمیل
        </MedicalLink>
      )}
      {permissions.intake && (
        <MedicalLink
          primary
          to={medicalPath('medicalIntake', subscriptionId, {
            assignment: assignment.id,
          })}
        >
          ادامه تکمیل پرونده
        </MedicalLink>
      )}
      {latest && (
        <MedicalLink primary to={medicalPath('medicalHistory', subscriptionId)}>
          مشاهده اطلاعات ثبت‌شده
        </MedicalLink>
      )}
      <MedicalLink to={patientRoutes.care.path}>
        بازگشت به مراقبت من
      </MedicalLink>
    </>
  )
}

function viewAnswer(
  snapshot: Submission,
  fieldId: string,
  field?: FieldDefinition,
) {
  const value = snapshot.answers[fieldId]?.value
  if (typeof value === 'number')
    return [persianNumber.format(value), field?.type === 'number' && field.unit]
      .filter(Boolean)
      .join(' ')
  if (typeof value === 'object' && 'documentId' in value) return 'مدرک ثبت‌شده'
  if (field?.type === 'single' || field?.type === 'multiple')
    return (Array.isArray(value) ? value : [value])
      .map((id) => field.options.find((item) => item.id === id)?.label ?? '')
      .filter(Boolean)
      .join('، ')
  return typeof value === 'string'
    ? field?.type === 'date'
      ? toPersianDigits(value.replaceAll('-', '/'))
      : value
    : ''
}

export function RecordHistory({ view }: { view: MedicalView }) {
  const sources = {
    patient: 'بیمار',
    'care-team': 'تیم درمان',
    clinic: 'کلینیک حضوری',
    assessment: 'سنجش آزاد',
  }
  return (
    <>
      <HistoricNotice />
      {view.history.length === 0 && (
        <EmptyState
          headingLevel={2}
          title="هنوز اطلاعات ارسالی در سوابق ثبت نشده است"
          description={null}
        />
      )}
      {view.history.map((entry) => {
        const definitions =
          entry.requestedFields ??
          sectionsOf(entry.template).flatMap(({ fields }) => fields)
        return (
          <Card key={entry.id} className="hf-med-stack">
            <SectionHeader
              title={
                entry.supplemental ? 'اطلاعات تکمیلی' : entry.template.title
              }
              action={<Icon icon={FileText} />}
            />
            <p className="text-meta">
              نسخه <ClinicalId id={entry.template.version} /> ·{' '}
              <RecordDate at={entry.at} />
            </p>
            <dl className="hf-med-history-list">
              {Object.entries(entry.answers).map(([id, answer]) => {
                const field = definitions.find((field) => field.id === id)
                return (
                  <div key={id}>
                    <dt>{field?.label ?? 'اطلاعات تکمیلی ثبت‌شده'}</dt>
                    <dd>{viewAnswer(entry, id, field)}</dd>
                    <dd className="text-meta hf-muted">
                      منبع: {sources[answer.source]}
                    </dd>
                  </div>
                )
              })}
            </dl>
          </Card>
        )
      })}
    </>
  )
}
