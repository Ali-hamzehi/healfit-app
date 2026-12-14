import { useCallback } from 'react'
import { CalendarDays, Clock3, Headset, House, Sparkles } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { patientRoutes, referralPath, usePatientLinkState } from '@/app/routes'
import { Alert, EmptyState } from '@/components/feedback/Feedback'
import { ButtonLink } from '@/components/ui/Actions'
import { Icon } from '@/components/ui/Icon'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Card, HeroCard } from '@/components/ui/Surfaces'
import type { CatalogService } from '@/services/catalog'
import type { ReferralService, ReferralStatus } from '@/services/referral'
import {
  DoctorIdentity,
  PackageLink,
  PackageOfferBody,
  ProfileLink,
  StageState,
} from './CatalogUI'
import { denialText } from './catalog-content'
import { useStageQuery } from './use-stage-query'

const statusCopy: Record<
  ReferralStatus,
  { label: string; title: string; info: string }
> = {
  registered: {
    label: 'ثبت‌شده',
    title: 'درخواست شما ثبت شد',
    info: 'از همین صفحه می‌توانید وضعیت درخواست راهنمایی را پیگیری کنید.',
  },
  'under-review': {
    label: 'در بررسی',
    title: 'درخواست شما در حال بررسی است',
    info: 'کارشناسان هیل‌فیت درخواست شما را بررسی می‌کنند. پس از آماده‌شدن پیشنهاد، از طریق اعلان مطلع می‌شوید.',
  },
  sent: {
    label: 'پیشنهاد ارسال شد',
    title: 'پیشنهادهای شما آماده است',
    info: 'پیشنهادهای کارشناس هیل‌فیت را می‌توانید در صفحهٔ پیشنهادها ببینید.',
  },
  closed: {
    label: 'بسته‌شده',
    title: 'این درخواست بسته شده است',
    info: 'وضعیت نهایی درخواست در این صفحه قابل مشاهده است.',
  },
}

type ReferralProps = { accountId: string; service: ReferralService }
export function ReferralStatusPage({
  accountId,
  service,
  recommendationsEnabled = true,
}: ReferralProps & { recommendationsEnabled?: boolean }) {
  const [params] = useSearchParams()
  const referralId = params.get('referral')
  const origin = usePatientLinkState()
  const load = useCallback(
    (signal: AbortSignal) => service.get(accountId, referralId, signal),
    [accountId, referralId, service],
  )
  const { result, retry } = useStageQuery(load)
  if (result?.kind !== 'ready')
    return (
      <StageState
        kind={result?.kind}
        retry={retry}
        unavailable="درخواست ارجاع در دسترس نیست"
        back={patientRoutes.home.path}
      />
    )
  const request = result.data
  const copy = statusCopy[request.status]
  const showRecommendations =
    request.status === 'sent' && recommendationsEnabled
  return (
    <div className="hf-stage hf-referral-status">
      <HeroCard className="hf-referral-status-hero" curve="subscription">
        <Icon icon={Headset} size={24} />
        <StatusBadge
          tone="info"
          icon={Clock3}
          className="hf-referral-status-pill"
        >
          {copy.label}
        </StatusBadge>
        <h2>{copy.title}</h2>
        <p>
          {request.status === 'sent' && !recommendationsEnabled
            ? 'مشاهدهٔ پیشنهادها موقتاً در دسترس نیست.'
            : copy.info}
        </p>
        <p className="hf-referral-id">
          شناسهٔ درخواست <bdi>{request.id}</bdi>
        </p>
      </HeroCard>
      {request.status !== 'closed' && (
        <p className="hf-referral-timing">
          <Icon icon={CalendarDays} size={20} />
          {request.responseLabel ?? 'زمان پاسخ هنوز اعلام نشده است.'}
        </p>
      )}
      {showRecommendations && (
        <ButtonLink
          state={origin}
          to={referralPath('referralRecommendations', request.id)}
        >
          <Icon icon={Sparkles} /> مشاهده پیشنهادها
        </ButtonLink>
      )}
      <ButtonLink
        variant={showRecommendations ? 'outline' : 'primary'}
        to={patientRoutes.home.path}
      >
        بازگشت به خانه <Icon icon={House} size={20} />
      </ButtonLink>
    </div>
  )
}

export function RecommendationsPage({
  accountId,
  service,
  catalog,
}: ReferralProps & { catalog: CatalogService }) {
  const [params] = useSearchParams()
  const referralId = params.get('referral')
  const origin = usePatientLinkState()
  const load = useCallback(
    (signal: AbortSignal) =>
      service.recommendations(accountId, referralId, catalog, signal),
    [accountId, catalog, referralId, service],
  )
  const { result, retry } = useStageQuery(load)
  if (result?.kind !== 'ready')
    return (
      <StageState
        kind={result?.kind}
        retry={retry}
        unavailable="پیشنهادهای این درخواست در دسترس نیست"
        back={patientRoutes.home.path}
      />
    )

  const { request, items } = result.data
  if (request.status !== 'sent')
    return (
      <div className="hf-stage">
        <EmptyState
          headingLevel={2}
          title={statusCopy[request.status].title}
          description={null}
          action={
            <ButtonLink
              to={referralPath('referralStatus', request.id)}
              state={origin}
              variant="outline"
            >
              مشاهده وضعیت درخواست
            </ButtonLink>
          }
        />
      </div>
    )

  return (
    <div className="hf-stage hf-recommendations">
      <p className="hf-recommendation-attribution">
        پیشنهادهای کارشناس هیل‌فیت
      </p>
      {items?.length ? (
        <ul>
          {items.map((item) => (
            <li key={item.id}>
              {'unavailable' in item ? (
                <EmptyState
                  headingLevel={2}
                  title="این پیشنهاد دیگر در دسترس نیست"
                  description={null}
                />
              ) : (
                <Card className="hf-recommendation-card" compact>
                  <DoctorIdentity doctor={item.offer.doctor} />
                  <PackageOfferBody offer={item.offer.offer} showServices />
                  {item.changedVersion && (
                    <Alert tone="warning">
                      {denialText['version-changed']}
                    </Alert>
                  )}
                  {item.offer.eligibility.kind === 'denied' && (
                    <Alert tone="warning">
                      {denialText[item.offer.eligibility.reason]}
                    </Alert>
                  )}
                  <div className="hf-catalog-actions">
                    <PackageLink entry={item.offer}>
                      {item.changedVersion ? 'مشاهده نسخهٔ فعلی' : 'جزئیات پکیج'}
                    </PackageLink>
                    <ProfileLink doctor={item.offer.doctor} variant="outline" />
                  </div>
                </Card>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          headingLevel={2}
          title="پیشنهاد قابل نمایش در دسترس نیست"
          description={null}
        />
      )}
    </div>
  )
}
