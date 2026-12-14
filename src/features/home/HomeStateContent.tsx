import {
  CalendarX,
  ClipboardList,
  Clock3,
  FileText,
  HeartHandshake,
  Hourglass,
  Target,
  Timer,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import { Icon } from '@/components/ui/Icon'
import { ProgressBar } from '@/components/ui/Progress'
import { HeroCard } from '@/components/ui/Surfaces'
import type { Profile } from '@/services/authentication'
import type { HomeSnapshot } from '@/services/home'
import {
  formatToman,
  patientReference,
  toPersianDigits,
} from '@/utils/localization'
import { goalNames } from '@/utils/profile-goals'
import { CommunicationStrip, NutritionPlanPreview } from './ActiveHomeContent'
import { HomeActionLink } from './HomeActionLink'
import { homeActions, homeReferralAction } from './home-actions'
import type { ReferralStatus } from '@/services/referral'
import { DoctorSummary, SubscriptionHero } from './SubscriptionHero'

type CardVariant =
  | Exclude<HomeSnapshot['state']['kind'], 'active' | 'expiry'>
  | 'near'
  | 'expired'

const statePresentation: Record<
  CardVariant,
  { title: string; icon: LucideIcon; description?: string }
> = {
  'newly-onboarded': {
    title: 'به هیل‌فیت خوش آمدید',
    icon: HeartHandshake,
    description:
      'برای شروع می‌توانید پزشکان را مرور کنید یا برای انتخاب پزشک راهنمایی بگیرید.',
  },
  free: { title: 'پزشکان مناسب هدف شما', icon: Target },
  'awaiting-recommendation': {
    title: 'درخواست شما در حال بررسی است',
    icon: Hourglass,
    description: 'نتیجهٔ بررسی را می‌توانید از بخش پیگیری درخواست ببینید.',
  },
  unpaid: { title: 'سفارش منتظر پرداخت است', icon: Wallet },
  'payment-review': {
    title: 'پرداخت شما در حال بررسی است',
    icon: Clock3,
    description: 'وضعیت بررسی از جزئیات سفارش قابل پیگیری است.',
  },
  'incomplete-record': {
    title: 'برای شروع، پرونده را کامل کنید',
    icon: ClipboardList,
  },
  'awaiting-plan': {
    title: 'پزشک در حال آماده‌سازی برنامه شماست',
    icon: FileText,
    description: 'آموزش هفتهٔ اول در این نسخه هنوز در دسترس نیست.',
  },
  suspended: {
    title: 'دوره شما تعلیق شده است',
    icon: CalendarX,
    description: 'سوابق مجاز این دوره در حساب شما در دسترس است.',
  },
  cancelled: {
    title: 'دوره شما لغو شده است',
    icon: CalendarX,
    description: 'می‌توانید وضعیت دوره را در سوابق اشتراک‌ها ببینید.',
  },
  near: { title: 'دوره شما رو به پایان است', icon: Timer },
  expired: {
    title: 'دوره شما تمام شد',
    icon: CalendarX,
    description: 'ارسال پیام درمانی جدید برای این دوره بسته است.',
  },
}

const referralTitles: Record<ReferralStatus, string> = {
  registered: 'درخواست شما ثبت شد',
  'under-review': 'درخواست شما در حال بررسی است',
  sent: 'پیشنهادهای شما آماده است',
  closed: 'درخواست راهنمایی شما بسته شده است',
}

function HomeReferralSummary({
  home,
  cached,
}: {
  home: HomeSnapshot
  cached: boolean
}) {
  const action = homeReferralAction(home)
  if (
    cached ||
    !action ||
    !home.referralStatus ||
    home.state.kind === 'awaiting-recommendation'
  )
    return null
  return (
    <HeroCard tone="light" curve={false} className="hf-home-state-card">
      <h2 className="text-section">{referralTitles[home.referralStatus]}</h2>
      <HomeActionLink action={action} />
    </HeroCard>
  )
}

function StateReference({ label, value }: { label: string; value: string }) {
  return (
    <dl className="hf-home-state-detail">
      <dt className="text-meta hf-muted">{label}</dt>
      <dd className="text-name">
        <bdi dir="ltr">{value}</bdi>
      </dd>
    </dl>
  )
}

function HomeStateActionCard({
  home,
  variant,
  goal,
  cached,
}: {
  home: HomeSnapshot
  variant: CardVariant
  goal?: Profile['goal']
  cached: boolean
}) {
  const { order, record, doctor, subscription } = home
  const { primary, secondary, team, currentPlan } = homeActions(home)
  const presentation = statePresentation[variant]
  const days = subscription?.daysUntilExpiry
  const nearDays =
    variant === 'near' &&
    typeof days === 'number' &&
    Number.isSafeInteger(days) &&
    days > 0
      ? toPersianDigits(String(days))
      : undefined
  const showDoctor =
    doctor &&
    (variant === 'incomplete-record' ||
      variant === 'awaiting-plan' ||
      variant === 'near')
  const showIntake =
    variant === 'incomplete-record' &&
    record?.status === 'incomplete' &&
    Number.isSafeInteger(record.completed) &&
    Number.isSafeInteger(record.total) &&
    record.completed >= 0 &&
    record.total > 0 &&
    record.completed <= record.total

  return (
    <>
      <HeroCard
        tone={variant === 'unpaid' || variant === 'near' ? 'charcoal' : 'light'}
        curve={variant === 'newly-onboarded' ? 'subscription' : false}
        data-home-state={variant}
        className="hf-home-state-card"
      >
        <div className="hf-home-state-heading">
          <span className="hf-home-state-icon">
            <Icon icon={presentation.icon} size={24} />
          </span>
          <h2 className="text-plan-title">
            {nearDays ? (
              <>
                دوره شما <strong>{nearDays} روز</strong> دیگر تمام می‌شود
              </>
            ) : variant === 'awaiting-recommendation' && home.referralStatus ? (
              referralTitles[home.referralStatus]
            ) : (
              presentation.title
            )}
          </h2>
        </div>
        {presentation.description &&
          (variant !== 'awaiting-recommendation' ||
            !home.referralStatus ||
            home.referralStatus === 'under-review') && (
            <p className="hf-home-state-description text-body hf-muted">
              {presentation.description}
            </p>
          )}
        {variant === 'free' && goal && (
          <dl className="hf-home-state-detail">
            <dt className="text-meta hf-muted">هدف ثبت‌شده</dt>
            <dd className="text-name">{goalNames[goal]}</dd>
          </dl>
        )}
        {variant === 'awaiting-recommendation' && home.referralId && (
          <StateReference label="شناسهٔ درخواست" value={home.referralId} />
        )}
        {variant === 'unpaid' && order?.status === 'unpaid' && (
          <div className="hf-home-order-summary">
            {Number.isSafeInteger(order.amountToman) &&
              order.amountToman >= 0 && (
                <dl className="hf-home-order-amount">
                  <dt className="text-meta hf-muted">مبلغ قابل پرداخت</dt>
                  <dd className="text-remaining-days">
                    {formatToman(order.amountToman)}
                  </dd>
                </dl>
              )}
            <StateReference
              label="شمارهٔ سفارش"
              value={patientReference(order.id)}
            />
          </div>
        )}
        {variant === 'payment-review' && order && (
          <StateReference
            label="شمارهٔ سفارش"
            value={patientReference(order.id)}
          />
        )}
        {showIntake && (
          <ProgressBar
            className="hf-home-intake"
            dir="rtl"
            label="تکمیل پرونده پزشکی"
            value={record.completed}
            max={record.total}
            valueText={
              toPersianDigits(String(record.completed)) +
              ' از ' +
              toPersianDigits(String(record.total))
            }
          />
        )}
        {showDoctor && <DoctorSummary doctor={doctor} />}
        {variant === 'expired' && home.canViewHistory && (
          <p className="text-body">
            سوابق دوره و گفتگوهای قبلی همچنان قابل مشاهده‌اند.
          </p>
        )}
        {!cached && (primary || secondary || currentPlan) && (
          <div className="hf-home-state-actions">
            {primary && <HomeActionLink action={primary} primary />}
            {(secondary || currentPlan) && (
              <div className="hf-home-state-secondary">
                {currentPlan && <HomeActionLink action={currentPlan} />}
                {secondary && <HomeActionLink action={secondary} />}
              </div>
            )}
          </div>
        )}
      </HeroCard>
      {team && (
        <CommunicationStrip
          unread={home.messaging.unread}
          action={cached ? undefined : team}
        />
      )}
    </>
  )
}

export function HomeStateContent({
  home,
  cached,
  goal,
  showPhoto,
}: {
  home: HomeSnapshot
  cached: boolean
  goal?: Profile['goal']
  showPhoto: boolean
}) {
  if (home.state.kind !== 'active') {
    const variant =
      home.state.kind === 'expiry' ? home.state.variant : home.state.kind
    return (
      <>
        <HomeStateActionCard
          home={home}
          variant={variant}
          goal={goal}
          cached={cached}
        />
        <HomeReferralSummary home={home} cached={cached} />
      </>
    )
  }

  const { primary, team } = homeActions(home)
  const { subscription, doctor, plan, messaging } = home

  return (
    <>
      <SubscriptionHero duration={subscription?.duration} doctor={doctor} />
      <NutritionPlanPreview
        plan={plan}
        action={cached ? undefined : primary}
        showPhoto={showPhoto}
      />
      <CommunicationStrip
        unread={messaging.unread}
        action={cached ? undefined : team}
        restricted={!messaging.canSend && messaging.unread === undefined}
      />
      <HomeReferralSummary home={home} cached={cached} />
    </>
  )
}
