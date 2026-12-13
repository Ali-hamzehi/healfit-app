import type { ReactNode } from 'react'
import { CalendarDays, ClipboardList, CreditCard, Package } from 'lucide-react'
import { patientRoutes } from '@/app/routes'
import {
  Alert,
  EmptyState,
  ErrorState,
  LoadingIndicator,
} from '@/components/feedback/Feedback'
import { Button, ButtonLink } from '@/components/ui/Actions'
import { Icon } from '@/components/ui/Icon'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Card, HeroCard, SectionHeader } from '@/components/ui/Surfaces'
import {
  entitlementItems,
  numberText,
} from '@/features/doctors/catalog-content'
import type { OrderView, PurchaseSnapshot } from '@/services/orders'
import type { SubscriptionStatus } from '@/services/subscriptions'
import { patientOrderStatus } from '@/services/orders'
import {
  formatJalaliDate,
  formatToman,
  toPersianDigits,
} from '@/utils/localization'
import { orderStatus, paymentText } from './order-copy'

export function OrderState({
  kind,
  retry,
  back,
  emptyTitle,
}: {
  kind?: string
  retry: () => void
  back: string
  emptyTitle: string
}) {
  if (!kind) return <LoadingIndicator />
  if (kind === 'network' || kind === 'offline')
    return (
      <ErrorState
        headingLevel={2}
        title={
          kind === 'offline'
            ? 'اتصال اینترنت برقرار نیست'
            : 'بارگذاری سفارش انجام نشد'
        }
        action={
          <Button variant="outline" onClick={retry}>
            تلاش مجدد
          </Button>
        }
      />
    )
  return (
    <EmptyState
      headingLevel={2}
      title={emptyTitle}
      description="سوابق سفارش‌ها از حساب شما قابل دسترسی است."
      action={
        <ButtonLink to={back} variant="outline">
          {back === patientRoutes.account.path
            ? 'بازگشت به حساب'
            : 'بازگشت به سفارش‌ها'}
        </ButtonLink>
      }
    />
  )
}

export function PurchaseSummary({
  purchase,
  locked = false,
}: {
  purchase: PurchaseSnapshot
  locked?: boolean
}) {
  const { doctor, price, entitlements, package: selected } = purchase
  const services = entitlementItems({ entitlements })
  return (
    <>
      <HeroCard className="hf-order-hero" curve="subscription">
        <div className="hf-order-hero-heading">
          <span className="hf-order-symbol">
            <Icon icon={Package} size={24} />
          </span>
          <div>
            <h2 className="text-plan-title">{selected.name}</h2>
            <p>{doctor.name}</p>
            <p className="hf-muted">{doctor.title}</p>
          </div>
        </div>
        <dl className="hf-order-hero-facts">
          <div>
            <dt>مدت دوره</dt>
            <dd>{numberText(selected.days)} روز</dd>
          </div>
          <div>
            <dt>نسخهٔ پکیج</dt>
            <dd>
              <bdi>{toPersianDigits(selected.version)}</bdi>
            </dd>
          </div>
          <div>
            <dt>{locked ? 'مبلغ ثبت‌شده' : 'قیمت پایهٔ پکیج'}</dt>
            <dd>{formatToman(price.amount)}</dd>
          </div>
        </dl>
      </HeroCard>
      <Card className="hf-order-section">
        <SectionHeader
          title={
            <>
              <Icon icon={ClipboardList} /> خدمات پکیج
            </>
          }
        />
        {services.length ? (
          <ul className="hf-order-services">
            {services.map(({ key, label, icon }) => (
              <li key={key}>
                <Icon icon={icon} size={20} /> {label}
              </li>
            ))}
          </ul>
        ) : (
          <p>خدمتی در این نسخه تعریف نشده است.</p>
        )}
      </Card>
    </>
  )
}

export function OrderStatusBadge({ entry }: { entry: OrderView }) {
  const { tone, label } = orderStatus(entry)
  return <StatusBadge tone={tone}>{label}</StatusBadge>
}

export function OrderRecordSummary({
  entry,
  title,
  action,
}: {
  entry: OrderView
  title?: ReactNode
  action?: ReactNode
}) {
  const { order, payment } = entry
  const labels = {
    placed: 'ثبت‌شده',
    cancelled: 'لغوشده',
    expired: 'منقضی‌شده',
  }
  return (
    <Card className="hf-order-summary">
      <div className="hf-order-meta-heading">
        <h2 className="text-section">{title ?? 'خلاصهٔ سفارش'}</h2>
        <OrderStatusBadge entry={entry} />
      </div>
      <dl className="hf-order-meta">
        <div>
          <dt>شناسهٔ سفارش</dt>
          <dd>
            <bdi dir="ltr">{order.id}</bdi>
          </dd>
        </div>
        <div>
          <dt>
            <Icon icon={CalendarDays} size={16} /> تاریخ ثبت
          </dt>
          <dd>
            <time dateTime={order.createdAt}>
              {formatJalaliDate(new Date(order.createdAt))}
            </time>
          </dd>
        </div>
        <div>
          <dt>وضعیت سفارش</dt>
          <dd>{labels[order.state]}</dd>
        </div>
        <div>
          <dt>
            <Icon icon={CreditCard} size={16} /> وضعیت پرداخت
          </dt>
          <dd>{paymentText[payment.status]}</dd>
        </div>
        {order.expiresAt &&
          order.state === 'placed' &&
          payment.status !== 'confirmed' && (
            <div>
              <dt>مهلت ثبت‌شده</dt>
              <dd>{formatJalaliDate(new Date(order.expiresAt))}</dd>
            </div>
          )}
      </dl>
      {action}
    </Card>
  )
}

export function OrderPaymentNotice({
  entry,
  retry,
  subscriptionStatus,
}: {
  entry: OrderView
  retry: () => void
  subscriptionStatus?: SubscriptionStatus
}) {
  const state = patientOrderStatus(entry)
  const careStatus = subscriptionStatus ?? entry.subscription?.status
  if (state === 'awaiting-method')
    return (
      <Alert tone="info" title="روش پرداخت هنوز تعیین نشده است">
        <p>امکان پرداخت در این نسخه در دسترس نیست.</p>
      </Alert>
    )
  if (state === 'confirmed')
    return (
      <Alert tone="success" title="پرداخت تأیید شد">
        <p>نتیجهٔ ثبت‌شده در این نمونه شبیه‌سازی شده است.</p>
        {entry.subscription ? (
          <p>
            {careStatus === 'queued'
              ? 'دورهٔ خریداری‌شده در صف دورهٔ بعد است.'
              : careStatus === 'awaiting-start'
                ? 'اشتراک خریداری‌شده در انتظار پیش‌نیازهای شروع دوره است.'
                : 'وضعیت فعلی این اشتراک در صفحهٔ دوره قابل پیگیری است.'}
          </p>
        ) : (
          <>
            <p>اشتراک در حال فعال‌سازی است.</p>
            <Button variant="outline" onClick={retry}>
              بررسی دوبارهٔ وضعیت اشتراک
            </Button>
          </>
        )}
      </Alert>
    )
  if (state === 'pending')
    return (
      <Alert tone="warning" title="پرداخت در انتظار نتیجه">
        <p>وضعیت این تلاش در نمونه شبیه‌سازی شده است.</p>
      </Alert>
    )
  if (state === 'unsuccessful')
    return (
      <Alert tone="error" title="پرداخت ناموفق بود">
        <p>
          این نتیجه در نمونه شبیه‌سازی شده است. امکان پرداخت در این نسخه در
          دسترس نیست.
        </p>
      </Alert>
    )
  return (
    <Alert tone="neutral" title={orderStatus(entry).label}>
      <p>سوابق سفارش در حساب شما نگه داشته می‌شود.</p>
    </Alert>
  )
}
