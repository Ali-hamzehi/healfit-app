import { useCallback, useMemo } from 'react'
import {
  Navigate,
  useLocation,
  useParams,
  useSearchParams,
} from 'react-router-dom'
import { CalendarDays, UserRound } from 'lucide-react'
import { medicalPath, type MedicalDestination } from '@/app/routes'
import { Alert } from '@/components/feedback/Feedback'
import { Icon } from '@/components/ui/Icon'
import { HeroCard } from '@/components/ui/Surfaces'
import { useStageQuery } from '@/features/doctors/use-stage-query'
import type { MedicalRecordsService } from '@/services/medical-records'
import { MedicalConsentPage } from './MedicalConsent'
import {
  ClinicalId,
  HistoricNotice,
  MedicalFeedback,
  MedicalLink,
  RecordDate,
  ReviewBadge,
} from './MedicalUI'
import { DocumentLibrary } from './MedicalUpload'
import { IntakeEditor } from './IntakeEditor'
import { RecordHistory, RecordOverview, RecordReview } from './RecordViews'

function consentDestination(value?: string | null): MedicalDestination {
  switch (value) {
    case 'medicalIntake':
    case 'medicalDocuments':
    case 'medicalReview':
    case 'medicalRequest':
    case 'medicalHistory':
      return value
    default:
      return 'medicalRecord'
  }
}

export function MedicalRoute({
  owner,
  service,
  destination,
}: {
  owner: string
  service: MedicalRecordsService
  destination: MedicalDestination | 'medicalConsent'
}) {
  const [query] = useSearchParams()
  const { requestId } = useParams()
  const { key } = useLocation()
  const subscriptionId = query.get('subscription') ?? undefined
  const assignment = query.get('assignment') ?? undefined
  const section = query.get('section') ?? undefined
  const intendedRequest = requestId ?? query.get('request') ?? undefined
  const context = useMemo(
    () => ({ owner, subscriptionId }),
    [owner, subscriptionId],
  )
  return destination === 'medicalConsent' ? (
    <MedicalConsentPage
      key={key}
      context={context}
      service={service}
      next={consentDestination(query.get('next'))}
      assignment={assignment}
      section={section}
      requestId={intendedRequest}
    />
  ) : (
    <MedicalWorkspace
      key={key}
      context={context}
      service={service}
      destination={destination}
      assignmentId={assignment}
      section={section}
      requestId={intendedRequest}
    />
  )
}

function MedicalWorkspace({
  service,
  context,
  destination,
  assignmentId,
  section,
  requestId,
}: {
  service: MedicalRecordsService
  context: import('@/services/medical-records').MedicalContext
  destination: MedicalDestination
  assignmentId?: string
  section?: string
  requestId?: string
}) {
  const load = useCallback(
    (signal: AbortSignal) => service.read(context, signal),
    [context, service],
  )
  const { result, retry } = useStageQuery(
    load,
    0,
    destination !== 'medicalIntake' &&
      destination !== 'medicalRequest' &&
      destination !== 'medicalDocuments',
  )
  if (result?.kind === 'consent')
    return (
      <Navigate
        replace
        to={medicalPath('medicalConsent', context.subscriptionId, {
          next: destination,
          assignment: assignmentId,
          section,
          request: requestId,
        })}
      />
    )
  if (result?.kind !== 'ready')
    return (
      <div className="hf-med">
        <MedicalFeedback kind={result?.kind} retry={retry} />
      </div>
    )

  const view = result.data
  const assignment = view.assignment
  const historical = medicalPath('medicalHistory', view.subscriptionId)
  const review = medicalPath('medicalReview', view.subscriptionId)
  const request = assignment?.request
  return (
    <div className="hf-med">
      {destination === 'medicalRecord' ? (
        <RecordOverview view={view} />
      ) : destination === 'medicalDocuments' ? (
        <DocumentLibrary view={view} service={service} context={context} />
      ) : destination === 'medicalReview' ? (
        <RecordReview view={view} />
      ) : destination === 'medicalHistory' ? (
        <RecordHistory view={view} />
      ) : destination === 'medicalIntake' ? (
        view.permissions.intake &&
        assignment &&
        (!assignmentId || assignmentId === assignment.id) &&
        (!section ||
          assignment.template.sections.some(({ id }) => id === section)) ? (
          <IntakeEditor
            service={service}
            context={context}
            assignment={assignment}
            sectionId={section}
            reload={retry}
          />
        ) : (
          <>
            {view.permissions.historical ? (
              <HistoricNotice />
            ) : (
              <Alert tone="info">این تخصیص برای ویرایش در دسترس نیست.</Alert>
            )}
            <MedicalLink to={view.permissions.historical ? historical : review}>
              مشاهده اطلاعات ثبت‌شده
            </MedicalLink>
          </>
        )
      ) : assignment &&
        request?.id === requestId &&
        request?.state === 'open' &&
        assignment.status === 'needs-completion' &&
        !view.permissions.historical ? (
        <>
          <p className="hf-muted">اطلاعات یا مدارک درخواستی را تکمیل کنید.</p>
          <HeroCard className="hf-med-request-hero" curve={false}>
            <div className="hf-med-review-meta">
              <div>
                <Icon icon={UserRound} />
                <span>
                  <strong>{view.doctor.name}</strong>
                  <br />
                  {view.doctor.title}
                </span>
              </div>
              <ReviewBadge status="needs-completion" />
            </div>
            <p>
              <Icon icon={CalendarDays} size={16} /> تاریخ درخواست ·{' '}
              <RecordDate at={request.at} />
            </p>
            <p className="text-meta">
              شناسه درخواست · <ClinicalId id={request.id} />
            </p>
          </HeroCard>
          <Alert tone="info">{request.message}</Alert>
          <IntakeEditor
            service={service}
            context={context}
            assignment={assignment}
            request={request}
            reload={retry}
          />
          <Alert tone="warning">
            زمان انتظار آماده‌سازی برنامه در مدت تکمیل موارد درخواستی محاسبه
            نمی‌شود.
          </Alert>
        </>
      ) : (
        <>
          <Alert tone="info" title="این درخواست برای تکمیل در دسترس نیست">
            آخرین وضعیت پرونده را بررسی کنید.
          </Alert>
          <MedicalLink to={review}>مشاهده وضعیت بررسی</MedicalLink>
        </>
      )}
    </div>
  )
}
import './medical-records.css'
