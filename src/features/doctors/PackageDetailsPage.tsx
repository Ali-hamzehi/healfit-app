import { useCallback, useLayoutEffect, useRef } from 'react'
import {
  CalendarDays,
  Clock3,
  CreditCard,
  Info,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react'
import { useParams, useSearchParams } from 'react-router-dom'
import { checkoutPath, packagePath, usePatientLinkState } from '@/app/routes'
import { Alert } from '@/components/feedback/Feedback'
import { ButtonLink } from '@/components/ui/Actions'
import { Icon } from '@/components/ui/Icon'
import { Card, HeroCard, SectionHeader } from '@/components/ui/Surfaces'
import type {
  CatalogService,
  CatalogViewer,
  PublicOffer,
} from '@/services/catalog'
import { formatToman, toPersianDigits } from '@/utils/localization'
import { DoctorPortrait, StageState } from './CatalogUI'
import { denialText, entitlementItems, numberText } from './catalog-content'
import { useStageQuery } from './use-stage-query'

const journey = [
  'انتخاب پکیج و ثبت سفارش',
  'کارت‌به‌کارت و ثبت اطلاعات واریز',
  'بررسی و تأیید پرداخت',
  'تکمیل پروندهٔ پزشکی',
  'انتشار اولین برنامه غذایی و شروع دوره',
]

function PurchaseBar({ entry }: { entry: PublicOffer }) {
  const origin = usePatientLinkState()
  const barRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const bar = barRef.current
    const page = bar?.parentElement
    if (!bar || !page) return
    const measure = () =>
      page.style.setProperty(
        '--stage-purchase-height',
        bar.getBoundingClientRect().height + 'px',
      )
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(bar)
    return () => {
      observer.disconnect()
      page.style.removeProperty('--stage-purchase-height')
    }
  }, [])

  const { offer, eligibility } = entry
  return (
    <div ref={barRef} className="hf-purchase-bar" aria-label="ادامهٔ خرید">
      <div>
        <p>قیمت پکیج</p>
        <strong>{formatToman(offer.basePriceToman)}</strong>
      </div>
      <ButtonLink
        state={origin}
        to={checkoutPath(entry.doctor.id, offer.id, offer.version)}
      >
        {eligibility.kind === 'sign-in'
          ? 'ورود برای ادامهٔ خرید'
          : 'ادامهٔ ثبت سفارش'}
      </ButtonLink>
    </div>
  )
}

export function PackageDetailsPage({
  catalog,
  viewer,
}: {
  catalog: CatalogService
  viewer: CatalogViewer
}) {
  const { doctorId = '', packageId = '' } = useParams()
  const load = useCallback(
    (signal: AbortSignal) =>
      catalog.packageDetails(doctorId, packageId, viewer, signal),
    [catalog, doctorId, packageId, viewer],
  )
  const { result, retry } = useStageQuery(load)
  if (result?.kind !== 'ready')
    return (
      <StageState
        kind={result?.kind}
        retry={retry}
        unavailable="این پکیج در حال حاضر در دسترس نیست"
      />
    )

  const { doctor, offer, eligibility } = result.data
  const entitlements = entitlementItems(offer)
  return (
    <div
      className="hf-stage hf-package-details"
      data-purchase={eligibility.kind !== 'denied' || undefined}
    >
      <HeroCard className="hf-package-hero" curve="subscription">
        {offer.photo && (
          <div
            className="hf-package-hero-photo"
            aria-hidden="true"
            style={{ backgroundImage: 'url(' + offer.photo + ')' }}
          />
        )}
        <div className="hf-package-hero-main">
          <DoctorPortrait name={doctor.name} src={doctor.portrait} />
          <div>
            <h2>{offer.name}</h2>
            <p className="hf-package-doctor">{doctor.name}</p>
            <p>{doctor.title}</p>
          </div>
        </div>
        <div className="hf-package-hero-meta">
          <span>
            <Icon icon={CalendarDays} size={16} /> {numberText(offer.days)} روز
          </span>
          <strong>{formatToman(offer.basePriceToman)}</strong>
        </div>
        <p className="hf-package-version">
          نسخهٔ فعلی <bdi>{toPersianDigits(offer.version)}</bdi>
        </p>
      </HeroCard>

      {eligibility.kind === 'denied' && (
        <Alert tone="warning" title="امکان ادامهٔ خرید وجود ندارد">
          <p>{denialText[eligibility.reason]}</p>
        </Alert>
      )}
      <section
        className="hf-profile-section"
        aria-labelledby="included-services"
      >
        <SectionHeader
          headingId="included-services"
          className="hf-stage-section-title"
          title="آنچه دریافت می‌کنید"
        />
        {entitlements.length > 0 ? (
          <ul className="hf-package-entitlements">
            {entitlements.map(({ key, label, icon }) => (
              <li key={key}>
                <Icon icon={icon} size={24} />
                <strong>{label}</strong>
              </li>
            ))}
          </ul>
        ) : (
          <p>خدمتی در این نسخهٔ پکیج تعریف نشده است.</p>
        )}
      </section>
      <Card compact>
        <SectionHeader
          title={
            <>
              <Icon icon={CreditCard} /> پرداخت کارت‌به‌کارت
            </>
          }
        />
        <p>
          پس از ثبت سفارش، راهنمای واریز و ثبت اطلاعات پرداخت نمایش داده می‌شود.
          پرداخت پس از بررسی واریز تأیید می‌شود.
        </p>
      </Card>
      <HeroCard className="hf-package-journey" curve="subscription">
        <SectionHeader title="مسیر شروع دوره شما" />
        <ol>
          {journey.map((step, index) => (
            <li key={step}>
              <span aria-hidden="true">{numberText(index + 1)}</span>
              {step}
            </li>
          ))}
        </ol>
        <Alert tone="info" className="hf-auto-start">
          اگر پرونده تا {numberText(offer.autoStartDays)} روز پس از تأیید پرداخت
          تکمیل نشود، دوره به‌صورت خودکار شروع می‌شود. یادآوری {numberText(3)} و{' '}
          {numberText(1)} روز پیش از شروع خودکار انجام می‌شود.
        </Alert>
      </HeroCard>
      <Card compact>
        <SectionHeader
          title={
            <>
              <Icon icon={Clock3} /> شرایط پاسخگویی
            </>
          }
        />
        <div className="hf-package-response">
          <p>
            {doctor.schedule ? (
              <>
                <strong>ساعات پاسخگویی</strong>
                {doctor.schedule.days}، {doctor.schedule.hours}
              </>
            ) : (
              'ساعات پاسخگویی اعلام نشده است.'
            )}
          </p>
          <p>
            {offer.responseWorkingHours !== undefined ? (
              <>
                <strong>زمان پاسخ تنظیم‌شدهٔ نمونه</strong>
                {numberText(offer.responseWorkingHours)} ساعت کاری
              </>
            ) : (
              'زمان پاسخ اعلام نشده است.'
            )}
          </p>
        </div>
      </Card>
      <Card compact>
        <SectionHeader
          title={
            <>
              <Icon icon={RefreshCw} /> شرایط تمدید
            </>
          }
        />
        <p>
          تمدید خودکار انجام نمی‌شود. در صورت خرید زودهنگام، دورهٔ بعد در صف قرار
          می‌گیرد.
        </p>
      </Card>
      <Card compact>
        <SectionHeader
          title={
            <>
              <Icon icon={ShieldCheck} /> شرایط لغو و بازپرداخت
            </>
          }
        />
        <p>
          لغو سفارش در انتظار پرداخت، پیش از ثبت پرداخت امکان‌پذیر است. سیاست
          بازپرداخت در انتظار تأیید است.
        </p>
      </Card>
      {eligibility.kind !== 'denied' && <PurchaseBar entry={result.data} />}
    </div>
  )
}

export function CheckoutIntentPage({
  catalog,
  viewer,
}: {
  catalog: CatalogService
  viewer: CatalogViewer
}) {
  const { doctorId = '', packageId = '' } = useParams()
  const [params] = useSearchParams()
  const version = params.get('version') ?? ''
  const load = useCallback(
    (signal: AbortSignal) =>
      catalog.checkIntent(doctorId, packageId, version, viewer, signal),
    [catalog, doctorId, packageId, viewer, version],
  )
  const { result, retry } = useStageQuery(load)
  const origin = usePatientLinkState()
  if (result?.kind !== 'ready')
    return <StageState kind={result?.kind} retry={retry} />
  const eligibility = result.data

  return (
    <div className="hf-stage">
      <Card className="hf-checkout-intent">
        <SectionHeader
          title={
            <>
              <Icon icon={Info} /> پیش‌نمایش ثبت سفارش
            </>
          }
        />
        {eligibility.kind === 'eligible' ? (
          <p>ثبت سفارش و پرداخت در مرحلهٔ ۰۷ در دسترس خواهد بود.</p>
        ) : (
          <Alert tone="warning" title="ادامهٔ خرید در دسترس نیست">
            {eligibility.kind === 'denied'
              ? denialText[eligibility.reason]
              : 'برای ادامه وارد حساب شوید.'}
          </Alert>
        )}
        <ButtonLink
          variant="outline"
          state={origin}
          to={packagePath(doctorId, packageId)}
        >
          بازبینی جزئیات پکیج
        </ButtonLink>
      </Card>
    </div>
  )
}
