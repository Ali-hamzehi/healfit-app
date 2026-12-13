import { useCallback } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { CalendarDays, History, Layers, Utensils } from 'lucide-react'
import { checkoutPath, patientRoutes, subscriptionPath } from '@/app/routes'
import { Alert } from '@/components/feedback/Feedback'
import { Icon } from '@/components/ui/Icon'
import { Card, HeroCard, SectionHeader } from '@/components/ui/Surfaces'
import { DestinationPage } from '@/app/DestinationPage'
import { denialText } from '@/features/doctors/catalog-content'
import { useStageQuery } from '@/features/doctors/use-stage-query'
import type { CatalogService } from '@/services/catalog'
import type { OrderService } from '@/services/orders'
import {
  isCurrentTreatment,
  type SubscriptionService,
  type SubscriptionView,
} from '@/services/subscriptions'
import { formatToman, persianNumber } from '@/utils/localization'
import { MyCare, QueuedCare } from './MyCare'
import {
  CareButton,
  CareFeedback,
  CareRow,
  PeriodBadge,
  PeriodIdentity,
  TreatmentDates,
} from './SubscriptionUI'

type Props = { service: SubscriptionService; accountId: string }
type ClinicalDestination =
  'medicalConsent' | 'medicalRecord' | 'nutritionPlan' | 'careConversation'

function useCareList({ service, accountId }: Props) {
  const load = useCallback(
    (signal: AbortSignal) => service.list(accountId, signal),
    [accountId, service],
  )
  return useStageQuery(load)
}

function useCareRecord({ service, accountId }: Props, id: string) {
  const load = useCallback(
    (signal: AbortSignal) => service.read(accountId, id, signal),
    [accountId, id, service],
  )
  return useStageQuery(load)
}

const historyAction = (
  <CareButton to={patientRoutes.history.path}>سوابق اشتراک‌ها</CareButton>
)
const catalogAction = (
  <CareButton to={patientRoutes.doctors.path}>پزشکان و پکیج‌ها</CareButton>
)
const unavailableTitle = 'این دوره در حساب شما در دسترس نیست'

export function MyCarePage(props: Props) {
  const { result, retry } = useCareList(props)
  const overview = result?.kind === 'ready' ? result.data : undefined
  const period =
    overview?.current ??
    (overview?.periods.length === 1 ? overview.periods[0] : undefined)
  return (
    <div className="hf-care">
      {period ? (
        <MyCare period={period} queued={overview?.queued} />
      ) : (
        <CareFeedback
          kind={result?.kind === 'ready' ? 'empty' : result?.kind}
          retry={retry}
          empty={
            overview?.periods.length
              ? 'دوره‌ها در سوابق اشتراک‌ها در دسترس‌اند'
              : 'هنوز دوره‌ای ثبت نشده است'
          }
          action={overview?.periods.length ? historyAction : catalogAction}
        />
      )}
    </div>
  )
}

export function SubscriptionDetailsPage(props: Props) {
  const { subscriptionId = '' } = useParams()
  const { result, retry } = useCareRecord(props, subscriptionId)
  const overview =
    result?.kind === 'ready'
      ? props.service.overview(props.accountId)
      : undefined
  return (
    <div className="hf-care">
      {result?.kind === 'ready' ? (
        result.data.status === 'queued' ? (
          <QueuedCare
            current={overview?.periods.find(
              ({ id, status }) =>
                id === result.data.queuedAfterId && isCurrentTreatment(status),
            )}
            queued={result.data}
          />
        ) : (
          <MyCare
            period={result.data}
            queued={
              overview?.queued?.queuedAfterId === result.data.id
                ? overview.queued
                : undefined
            }
          />
        )
      ) : (
        <CareFeedback
          kind={result?.kind}
          retry={retry}
          empty={unavailableTitle}
          action={historyAction}
        />
      )}
      {result?.kind === 'ready' &&
        Number.isSafeInteger(result.data.purchase.price.amount) &&
        result.data.purchase.price.amount >= 0 && (
          <Card className="hf-care-terms" compact>
            <details>
              <summary>شرایط خرید این دوره</summary>
              <p>
                قیمت ثبت‌شدهٔ پکیج ·{' '}
                {formatToman(result.data.purchase.price.amount)}
              </p>
            </details>
          </Card>
        )}
    </div>
  )
}

function HistoryPeriod({
  period,
  group,
}: {
  period: SubscriptionView
  group: string
}) {
  return (
    <HeroCard
      tone={group === 'current' ? 'charcoal' : 'light'}
      curve={group === 'current' ? 'subscription' : false}
      className="hf-care-history-card"
    >
      <div className="hf-care-history-identity">
        <PeriodIdentity period={period} />
        <PeriodBadge status={period.status} />
      </div>
      {period.status === 'queued' || period.treatment ? (
        <TreatmentDates
          window={period.expected ?? period.treatment}
          expected={period.status === 'queued'}
        />
      ) : (
        <p className="text-meta hf-muted">تاریخ شروع دوره ثبت نشده است.</p>
      )}
      {group === 'current' && period.duration && (
        <p className="text-name">
          {persianNumber.format(period.duration.remainingDays)} روز باقی‌مانده
        </p>
      )}
      <CareButton to={subscriptionPath('subscriptionDetails', period.id)}>
        مشاهده جزئیات دوره{' '}
        <span className="sr-only">
          {' '}
          {period.purchase.package.name}، {period.purchase.doctor.name}
        </span>
      </CareButton>
    </HeroCard>
  )
}

const historyGroups = [
  {
    id: 'current',
    title: 'دوره فعلی',
    icon: CalendarDays,
    includes: (period: SubscriptionView) => isCurrentTreatment(period.status),
  },
  {
    id: 'next',
    title: 'دوره بعدی',
    icon: Layers,
    includes: (period: SubscriptionView) => period.status === 'queued',
  },
  {
    id: 'waiting',
    title: 'دوره‌های در انتظار شروع',
    icon: CalendarDays,
    includes: (period: SubscriptionView) => period.status === 'awaiting-start',
  },
  {
    id: 'past',
    title: 'دوره‌های گذشته',
    icon: History,
    includes: (period: SubscriptionView) => period.status === 'expired',
  },
  {
    id: 'other',
    title: 'سایر دوره‌ها',
    icon: History,
    includes: (period: SubscriptionView) =>
      ['suspended', 'cancelled', 'unavailable'].includes(period.status),
  },
] as const

export function SubscriptionHistoryPage(props: Props) {
  const { result, retry } = useCareList(props)
  const periods = result?.kind === 'ready' ? result.data.periods : []
  return (
    <div className="hf-care">
      {periods.length === 0 ? (
        <CareFeedback
          kind={result?.kind === 'ready' ? 'empty' : result?.kind}
          retry={retry}
          empty="هنوز سابقهٔ اشتراکی ندارید"
          action={catalogAction}
        />
      ) : (
        <>
          <p className="text-body hf-muted">
            مشاهدهٔ دوره‌های درمانی و سوابق مراقبت شما
          </p>
          <div className="hf-care-timeline">
            {historyGroups.map(({ id, title, icon, includes }) => {
              const group = periods.filter(includes)
              if (group.length === 0) return null
              return (
                <section
                  key={id}
                  className="hf-care-timeline-group"
                  data-group={id}
                >
                  <h2>
                    <Icon icon={icon} size={20} />
                    {title}
                  </h2>
                  <ul>
                    {group.map((period) => (
                      <li key={period.id}>
                        <HistoryPeriod period={period} group={id} />
                      </li>
                    ))}
                  </ul>
                </section>
              )
            })}
          </div>
          {periods.some(
            ({ access }) =>
              access.readPlanHistory ||
              access.readMedicalHistory ||
              access.readConversations,
          ) && (
            <Alert tone="info">
              سوابق درمانی مجاز دوره‌های گذشته همچنان در دسترس‌اند.
            </Alert>
          )}
        </>
      )}
    </div>
  )
}

type RenewalProps = Props & { catalog: CatalogService; orders: OrderService }

function RenewalOffer({
  period,
  accountId,
  catalog,
  orders,
}: Omit<RenewalProps, 'service'> & { period: SubscriptionView }) {
  const { doctor, package: previous } = period.purchase
  const load = useCallback(
    async (signal: AbortSignal) => {
      const viewer = { kind: 'patient', accountId } as const
      const [profile, directory] = await Promise.all([
        catalog.profile(doctor.id, viewer, signal),
        catalog.search(
          { query: '', specialty: doctor.areaId, expertise: '' },
          signal,
        ),
      ])
      if (profile.kind === 'network' || profile.kind === 'offline')
        return profile
      const packages = profile.kind === 'ready' ? profile.data.packages : []
      const published = packages.find(({ offer }) => offer.id === previous.id)
      const review = published
        ? await orders.review(
            accountId,
            {
              doctorId: doctor.id,
              packageId: previous.id,
              version: published.offer.version,
              renewalOfId: period.id,
            },
            signal,
          )
        : { kind: 'unavailable' as const }
      const profiles =
        directory.kind === 'ready'
          ? await Promise.all(
              directory.data.doctors
                .filter(({ id }) => id !== doctor.id)
                .map(({ id }) => catalog.profile(id, viewer, signal)),
            )
          : []
      const otherPackages = profiles.flatMap((entry) =>
        entry.kind === 'ready' ? entry.data.packages : [],
      )
      const alternatives = [...packages, ...otherPackages].filter(
        ({ offer, eligibility }) =>
          offer.id !== previous.id && eligibility.kind === 'eligible',
      )
      return { kind: 'ready' as const, review, alternatives }
    },
    [
      accountId,
      catalog,
      doctor.areaId,
      doctor.id,
      orders,
      period.id,
      previous.id,
    ],
  )
  const { result, retry } = useStageQuery(load)
  const review = result?.kind === 'ready' ? result.review : result
  const alternatives =
    result?.kind === 'ready' &&
    result.alternatives.length > 0 &&
    !(
      review?.kind === 'denied' && review.reason === 'subscription-conflict'
    ) ? (
      <Card className="hf-care-prerequisite">
        <SectionHeader title="پکیج‌های دیگر در همین حوزه" />
        {result.alternatives.map(({ offer, doctor }) => (
          <CareRow
            key={doctor.id + ':' + offer.id}
            title={offer.name}
            description={
              doctor.name + ' · ' + formatToman(offer.basePriceToman)
            }
            icon={Utensils}
            to={checkoutPath(doctor.id, offer.id, offer.version, period.id)}
          />
        ))}
      </Card>
    ) : null
  if (review?.kind === 'denied')
    return (
      <>
        <Alert tone="warning" title="تمدید این پکیج در دسترس نیست">
          {review.reason === 'terms-changed'
            ? 'شرایط فروش تغییر کرده است. اطلاعات پکیج را دوباره بررسی کنید.'
            : review.reason === 'subscription-conflict'
              ? 'با وضعیت فعلی دوره‌ها، خرید دورهٔ بعد در دسترس نیست.'
              : denialText[review.reason]}
        </Alert>
        {alternatives}
        {catalogAction}
      </>
    )
  if (review?.kind !== 'ready')
    return (
      <>
        <CareFeedback
          kind={review?.kind}
          retry={retry}
          empty="نسخهٔ قابل خرید این پکیج در دسترس نیست"
          action={catalogAction}
        />
        {alternatives}
      </>
    )
  const { purchase, selection, placement } = review.data
  return (
    <>
      <Card className="hf-care-prerequisite">
        <SectionHeader title="شرایط خرید دورهٔ بعد" />
        <h3 className="text-section">{purchase.package.name}</h3>
        <p>
          {purchase.doctor.name} ·{' '}
          <strong>{formatToman(purchase.price.amount)}</strong>
        </p>
        <p>
          {placement === 'queued'
            ? 'پس از تأیید پرداخت، این خرید برای دورهٔ بعد در صف قرار می‌گیرد.'
            : 'پس از تأیید پرداخت، وضعیت دورهٔ تازه در مراقبت من نمایش داده می‌شود.'}
        </p>
        {purchase.package.renewalFollowUp && (
          <p>این پکیج برای تمدید فرم پیگیری کوتاه دارد.</p>
        )}
        <CareButton
          primary
          to={checkoutPath(
            selection.doctorId,
            selection.packageId,
            selection.version,
            period.id,
          )}
        >
          بررسی سفارش دورهٔ بعد
        </CareButton>
      </Card>
      {alternatives}
      {catalogAction}
    </>
  )
}

export function RenewalPage(props: RenewalProps) {
  const [params] = useSearchParams()
  const id = params.get('subscription')
  const { result, retry } = useCareList(props)
  const data = result?.kind === 'ready' ? result.data : undefined
  const period = id
    ? data?.periods.find((entry) => entry.id === id)
    : data?.current
  const queued = data?.periods.find(
    (entry) =>
      period && entry.status === 'queued' && entry.queuedAfterId === period.id,
  )
  return (
    <div className="hf-care">
      {period && queued ? (
        <QueuedCare
          current={isCurrentTreatment(period.status) ? period : undefined}
          queued={queued}
        />
      ) : period &&
        (isCurrentTreatment(period.status) || period.status === 'expired') ? (
        <RenewalOffer {...props} period={period} />
      ) : (
        <CareFeedback
          kind={result?.kind === 'ready' ? 'unavailable' : result?.kind}
          retry={retry}
          empty={unavailableTitle}
          action={historyAction}
        />
      )}
    </div>
  )
}

function ClinicalRecordBoundary({
  destination,
  id,
  ...props
}: Props & { destination: ClinicalDestination; id: string }) {
  const { result, retry } = useCareRecord(props, id)
  const period = result?.kind === 'ready' ? result.data : undefined
  const access = period?.access
  const openForIntake =
    period &&
    (period.status === 'awaiting-start' || isCurrentTreatment(period.status)) &&
    ['consent-required', 'incomplete', 'needs-completion'].includes(
      period.record.status,
    )
  const allowed =
    destination === 'medicalConsent'
      ? openForIntake && period.record.status === 'consent-required'
      : destination === 'medicalRecord'
        ? openForIntake || access?.readMedicalHistory
        : destination === 'nutritionPlan'
          ? access?.viewCurrentPlan || access?.readPlanHistory
          : access?.sendTherapeuticMessage || access?.readConversations
  if (!allowed)
    return (
      <CareFeedback
        kind={result?.kind === 'ready' ? 'unavailable' : result?.kind}
        retry={retry}
        empty="این خدمت برای دورهٔ انتخاب‌شده در دسترس نیست"
        action={historyAction}
      />
    )
  return (
    <div className="hf-care">
      {destination === 'careConversation' &&
        !access?.sendTherapeuticMessage && (
          <Alert title="گفتگوهای قبلی فقط خواندنی هستند">
            ارسال پیام درمانی جدید برای این دوره بسته است.
          </Alert>
        )}
      {destination === 'nutritionPlan' && !access?.viewCurrentPlan && (
        <Alert title="دسترسی به برنامه‌های قبلی">
          برنامه‌های منتشرشده و مجاز این دوره در سوابق نگهداری می‌شوند.
        </Alert>
      )}
      <DestinationPage destination={destination} />
    </div>
  )
}

export function ClinicalPlaceholder({
  destination,
  ...props
}: Props & { destination: ClinicalDestination }) {
  const [params] = useSearchParams()
  const id = params.get('subscription')
  return id ? (
    <ClinicalRecordBoundary {...props} destination={destination} id={id} />
  ) : (
    <DestinationPage destination={destination} />
  )
}
