import type { ReactNode } from 'react'
import {
  CalendarDays,
  ChevronLeft,
  Clock3,
  Utensils,
  type LucideIcon,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { usePatientLinkState } from '@/app/routes'
import {
  EmptyState,
  ErrorState,
  LoadingIndicator,
} from '@/components/feedback/Feedback'
import { Button, ButtonLink } from '@/components/ui/Actions'
import { Icon } from '@/components/ui/Icon'
import { ProgressRing } from '@/components/ui/Progress'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { HeroCard } from '@/components/ui/Surfaces'
import type { StatusTone } from '@/components/ui/status-tones'
import type { OrderResult } from '@/services/orders'
import type {
  EntitlementBalance,
  SubscriptionStatus,
  SubscriptionView,
  TreatmentWindow,
} from '@/services/subscriptions'
import { formatJalaliDate, persianNumber } from '@/utils/localization'
import './subscriptions.css'

export function CareDate({ value }: { value?: string }) {
  return value && Number.isFinite(Date.parse(value)) ? (
    <time dateTime={value}>{formatJalaliDate(new Date(value))}</time>
  ) : (
    <span>هنوز مشخص نشده</span>
  )
}

const labels = {
  'awaiting-start': ['در انتظار شروع', 'warning'],
  active: ['اشتراک فعال', 'success'],
  'near-expiry': ['نزدیک به پایان', 'warning'],
  expired: ['منقضی‌شده', 'neutral'],
  queued: ['در صف شروع', 'warning'],
  suspended: ['تعلیق‌شده', 'error'],
  cancelled: ['لغوشده', 'neutral'],
  unavailable: ['وضعیت در دسترس نیست', 'neutral'],
} as const satisfies Record<SubscriptionStatus, readonly [string, StatusTone]>

export function PeriodBadge({ status }: { status: SubscriptionStatus }) {
  const [label, tone] = labels[status]
  return (
    <StatusBadge
      tone={tone}
      icon={
        status === 'queued' || status === 'awaiting-start' ? Clock3 : undefined
      }
    >
      {label}
    </StatusBadge>
  )
}

export function PeriodIdentity({ period }: { period: SubscriptionView }) {
  return (
    <div className="hf-care-identity">
      <span className="hf-care-symbol">
        <Icon icon={Utensils} size={24} />
      </span>
      <div>
        <h2 className="text-section">{period.purchase.package.name}</h2>
        <p className="text-name">{period.purchase.doctor.name}</p>
        <p className="text-meta hf-muted">{period.purchase.doctor.title}</p>
      </div>
    </div>
  )
}

export function TreatmentDates({
  window,
  expected = false,
  remaining,
}: {
  window?: TreatmentWindow
  expected?: boolean
  remaining?: number
}) {
  return (
    <dl className="hf-care-dates">
      <div>
        <dt>
          <Icon icon={CalendarDays} size={16} />
          {expected ? 'شروع مورد انتظار' : 'شروع دوره'}
        </dt>
        <dd>
          <CareDate value={window?.startAt} />
        </dd>
      </div>
      <div>
        <dt>
          <Icon icon={CalendarDays} size={16} />
          {expected
            ? 'آخرین روز مورد انتظار'
            : window?.lastCoveredDate
              ? 'آخرین روز دوره'
              : 'تاریخ انقضا'}
        </dt>
        <dd>
          <CareDate value={window?.lastCoveredDate ?? window?.expiresAt} />
        </dd>
      </div>
      {remaining !== undefined && (
        <div>
          <dt>روزهای باقی‌مانده</dt>
          <dd className="hf-care-remaining">
            {persianNumber.format(remaining)} روز
          </dd>
        </div>
      )}
    </dl>
  )
}

export function PeriodOverview({
  period,
  mode,
}: {
  period: SubscriptionView
  mode: 'active' | 'dark' | 'queue-current'
}) {
  const elapsed = period.duration
  const label =
    elapsed &&
    `${persianNumber.format(elapsed.elapsedDays)} روز از ${persianNumber.format(elapsed.totalDays)} روز سپری شده`
  const progress = mode !== 'dark' && elapsed
  return (
    <HeroCard
      tone={mode === 'active' ? 'light' : 'charcoal'}
      curve={mode === 'active' ? false : 'subscription'}
      className="hf-care-overview"
    >
      <div className="hf-care-overview-top" data-progress={Boolean(progress)}>
        <div className="hf-care-overview-identity">
          <PeriodIdentity period={period} />
          <PeriodBadge status={period.status} />
        </div>
        {progress && (
          <ProgressRing
            label="زمان سپری‌شده"
            value={elapsed.elapsedDays}
            max={elapsed.totalDays}
            aria-describedby={
              mode === 'active' ? 'hf-treatment-elapsed' : undefined
            }
          />
        )}
      </div>
      {period.treatment && (
        <TreatmentDates
          window={period.treatment}
          remaining={progress ? elapsed.remainingDays : undefined}
        />
      )}
      {mode === 'active' && label && (
        <p className="hf-care-note" id="hf-treatment-elapsed">
          {label}
        </p>
      )}
      {period.status === 'awaiting-start' && (
        <p className="hf-care-waiting-copy">
          اشتراک شما ایجاد شده است. دورهٔ درمانی هنوز شروع نشده است.
        </p>
      )}
    </HeroCard>
  )
}

export function CareRow({
  title,
  description,
  icon,
  to,
  tone,
}: {
  title: string
  description?: string
  icon: LucideIcon
  to?: string
  tone?: 'primary' | 'pink' | 'warm' | 'neutral'
}) {
  const state = usePatientLinkState()
  const content = (
    <>
      <Icon icon={icon} size={24} />
      <span>
        <strong>{title}</strong>
        {description && (
          <span className="hf-care-row-description">{description}</span>
        )}
      </span>
      {to && <Icon icon={ChevronLeft} size={20} />}
    </>
  )
  return to ? (
    <Link className="hf-care-row" data-tone={tone} to={to} state={state}>
      {content}
    </Link>
  ) : (
    <div className="hf-care-row" data-tone={tone}>
      {content}
    </div>
  )
}

export function BalanceText({ balance }: { balance: EntitlementBalance }) {
  if (balance.kind !== 'known')
    return (
      <span>
        {balance.kind === 'invalid' ? 'مانده نامعتبر' : 'مانده در دسترس نیست'}
      </span>
    )
  return (
    <>
      <strong>
        {persianNumber.format(balance.remaining)} از{' '}
        {persianNumber.format(balance.total)} باقی‌مانده
      </strong>
      <span>{persianNumber.format(balance.consumed)} استفاده‌شده</span>
    </>
  )
}

export function CareFeedback({
  kind,
  retry,
  empty,
  action,
}: {
  kind: OrderResult<never>['kind'] | 'empty' | undefined
  retry: () => void
  empty: string
  action?: ReactNode
}) {
  if (!kind) return <LoadingIndicator label="در حال دریافت اطلاعات اشتراک…" />
  if (kind === 'empty' || kind === 'unavailable')
    return (
      <EmptyState
        headingLevel={2}
        title={empty}
        description="سوابق دوره‌های ثبت‌شده در حساب شما نگهداری می‌شوند."
        action={action}
      />
    )
  if (kind === 'forbidden')
    return (
      <ErrorState
        headingLevel={2}
        title="دسترسی به اطلاعات اشتراک امکان‌پذیر نیست"
        description="نشست حساب خود را بررسی کنید."
      />
    )
  return (
    <ErrorState
      headingLevel={2}
      title={
        kind === 'offline'
          ? 'اتصال اینترنت برقرار نیست'
          : 'دریافت اطلاعات اشتراک انجام نشد'
      }
      action={
        <Button variant="outline" onClick={retry}>
          تلاش مجدد
        </Button>
      }
    />
  )
}

export function CareButton({
  to,
  children,
  primary = false,
}: {
  to: string
  children: ReactNode
  primary?: boolean
}) {
  const state = usePatientLinkState()
  return (
    <ButtonLink
      className="hf-care-button"
      to={to}
      state={state}
      variant={primary ? 'primary' : 'outline'}
    >
      {children}
    </ButtonLink>
  )
}
