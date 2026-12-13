import type { ReactNode } from 'react'
import { ChevronLeft, type LucideIcon } from 'lucide-react'
import { usePatientLinkState } from '@/app/routes'
import {
  Alert,
  EmptyState,
  ErrorState,
  LoadingIndicator,
} from '@/components/feedback/Feedback'
import { Button, ButtonLink } from '@/components/ui/Actions'
import { Icon } from '@/components/ui/Icon'
import { StatusBadge } from '@/components/ui/StatusBadge'
import type {
  MedicalContext,
  MedicalFailure,
  MedicalRecordsService,
  RecordStatus,
} from '@/services/medical-records'
import {
  formatJalaliDate,
  persianNumber,
  toPersianDigits,
} from '@/utils/localization'
import type { StatusTone } from '@/components/ui/status-tones'

export type MedicalProps = {
  service: MedicalRecordsService
  context: MedicalContext
}

const states = {
  incomplete: ['ناقص', 'warning'],
  submitted: ['ارسال‌شده', 'info'],
  reviewing: ['در بررسی', 'warning'],
  'needs-completion': ['نیازمند تکمیل', 'error'],
  approved: ['تأییدشده', 'success'],
} as const satisfies Record<RecordStatus, readonly [string, StatusTone]>

export function ReviewBadge({ status }: { status: RecordStatus }) {
  const [label, tone] = states[status]
  return <StatusBadge tone={tone}>{label}</StatusBadge>
}

export function RecordDate({ at }: { at?: string }) {
  return at && Number.isFinite(Date.parse(at)) ? (
    <time dateTime={at}>{formatJalaliDate(new Date(at))}</time>
  ) : (
    <span>تاریخ ثبت نشده</span>
  )
}

export function Count({ done, total }: { done: number; total: number }) {
  return (
    <>
      {persianNumber.format(done)} از {persianNumber.format(total)}
    </>
  )
}

export function ClinicalId({ id }: { id: string }) {
  return <bdi dir="ltr">{toPersianDigits(id)}</bdi>
}

export function MedicalLink({
  to,
  children,
  primary = false,
}: {
  to: string
  children: ReactNode
  primary?: boolean
}) {
  const origin = usePatientLinkState()
  return (
    <ButtonLink
      className="hf-med-button"
      variant={primary ? 'primary' : 'outline'}
      to={to}
      state={origin}
    >
      {children}
    </ButtonLink>
  )
}

export function MedicalRow({
  icon,
  title,
  description,
  to,
  onClick,
  trailing,
}: {
  icon: LucideIcon
  title: string
  description?: ReactNode
  to?: string
  onClick?: () => void
  trailing?: ReactNode
}) {
  const origin = usePatientLinkState()
  const content = (
    <>
      <span className="hf-med-symbol">
        <Icon icon={icon} size={24} />
      </span>
      <span className="hf-med-row-text">
        <strong>{title}</strong>
        {description && <span className="hf-muted">{description}</span>}
      </span>
      {trailing ?? ((to || onClick) && <Icon icon={ChevronLeft} size={20} />)}
    </>
  )
  if (to)
    return (
      <ButtonLink variant="ghost" className="hf-med-row" state={origin} to={to}>
        {content}
      </ButtonLink>
    )
  if (onClick)
    return (
      <Button variant="ghost" className="hf-med-row" onClick={onClick}>
        {content}
      </Button>
    )
  return <div className="hf-med-row">{content}</div>
}

export function MedicalFeedback({
  kind,
  retry,
}: {
  kind?: MedicalFailure['kind']
  retry: () => void
}) {
  if (!kind) return <LoadingIndicator label="در حال دریافت اطلاعات پرونده…" />
  if (kind === 'forbidden' || kind === 'unavailable')
    return (
      <EmptyState
        headingLevel={2}
        title="این اطلاعات پرونده در دسترس نیست"
        description="می‌توانید از مراقبت من به دوره‌های حساب خود برگردید."
      />
    )
  return (
    <ErrorState
      headingLevel={2}
      title={
        kind === 'offline'
          ? 'اتصال اینترنت برقرار نیست'
          : 'دریافت اطلاعات انجام نشد'
      }
      action={
        <Button variant="outline" onClick={retry}>
          تلاش مجدد
        </Button>
      }
    />
  )
}

export function HistoricNotice() {
  return (
    <Alert tone="info" title="پروندهٔ تاریخی، فقط خواندنی">
      سوابق ثبت‌شدهٔ این دوره قابل مشاهده‌اند.
    </Alert>
  )
}
