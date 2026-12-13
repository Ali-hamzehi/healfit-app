import { useState } from 'react'
import {
  ArrowLeft,
  ChevronRight,
  CircleCheck,
  Info,
  SlidersHorizontal,
} from 'lucide-react'
import { Button, IconButton, TextLink } from '@/components/ui/Actions'
import { AppIcon, BrandLogo } from '@/components/ui/Brand'
import { Icon } from '@/components/ui/Icon'
import { ProgressBar, ProgressRing } from '@/components/ui/Progress'
import { StatusBadge } from '@/components/ui/StatusBadge'
import type { StatusTone } from '@/components/ui/status-tones'
import {
  Card,
  Divider,
  HeroCard,
  SectionHeader,
} from '@/components/ui/Surfaces'
import { formatJalaliDate, formatToman } from '@/utils/localization'
import { FeedbackExamples } from './FeedbackExamples'
import type { ShowcaseOverlay } from './FeedbackExamples'
import { FormExamples } from './FormExamples'
import './showcase.css'

const sections = [
  ['tokens', 'توکن‌ها'],
  ['actions', 'دکمه‌ها'],
  ['forms', 'فرم‌ها'],
  ['surfaces', 'کارت و وضعیت'],
  ['feedback', 'بازخورد و پنجره'],
] as const

const colors = [
  ['crimson', 'قرمز برند'],
  ['action', 'اقدام اصلی'],
  ['action-pressed', 'اقدام فشرده'],
  ['burgundy', 'زرشکی'],
  ['dark-red', 'قرمز تیره'],
  ['canvas', 'زمینه'],
  ['surface', 'سطح'],
  ['soft-red', 'قرمز ملایم'],
  ['soft-red-pressed', 'ملایم فشرده'],
  ['charcoal', 'زغالی'],
  ['nav', 'بستر ناوبری'],
  ['ink', 'متن اصلی'],
  ['muted', 'متن فرعی'],
  ['on-dark', 'متن روی تیره'],
  ['on-dark-muted', 'متن فرعی روی تیره'],
  ['border-light', 'جداکنندهٔ روشن'],
  ['border-dark', 'جداکنندهٔ تیره'],
  ['border-control', 'مرز کنترل'],
  ['progress-track', 'مسیر پیشرفت'],
  ['progress-elapsed', 'زمان سپری‌شده'],
  ['focus', 'فوکوس روشن'],
  ['focus-dark', 'فوکوس تیره'],
  ['warning-text', 'متن هشدار'],
  ['warning-surface', 'سطح هشدار'],
  ['error-text', 'متن خطا'],
  ['error-surface', 'سطح خطا'],
  ['disabled-text', 'متن غیرفعال'],
  ['success-text', 'متن موفقیت'],
  ['success-surface', 'سطح موفقیت'],
  ['neutral-text', 'متن خنثی'],
  ['neutral-surface', 'سطح خنثی'],
] as const

const typography = [
  ['text-page-title', 'عنوان صفحه'],
  ['text-remaining-days', 'عدد برجسته'],
  ['text-plan-title', 'عنوان برنامه'],
  ['text-section', 'عنوان بخش'],
  ['text-name', 'نام و برچسب'],
  ['text-body', 'متن اصلی'],
  ['text-cta', 'متن اقدام'],
  ['text-meta', 'اطلاعات فرعی'],
  ['text-status', 'متن وضعیت'],
  ['text-hint', 'متن راهنما'],
  ['text-nav', 'عنوان مقصد'],
  ['text-nav-selected', 'مقصد انتخاب‌شده'],
  ['text-price', 'قیمت'],
  ['text-hero-price', 'قیمت برجسته'],
  ['text-quantity', 'تعداد خدمات'],
] as const

const statusExamples = [
  ['success', 'ثبت شد'],
  ['warning', 'نیاز به بررسی'],
  ['error', 'ناموفق'],
  ['neutral', 'بایگانی‌شده'],
  ['info', 'اطلاع‌رسانی'],
] as const satisfies readonly (readonly [StatusTone, string])[]

function TokenExamples() {
  const nf = new Intl.NumberFormat('fa-IR')

  return (
    <section id="tokens" className="ds-section">
      <SectionHeader title="رنگ، تایپوگرافی و فاصله" />
      <div className="ds-grid">
        <Card className="ds-stack">
          <h3 className="text-name">رنگ‌های کاربردی</h3>
          <ul className="ds-swatches">
            {colors.map(([token, label]) => (
              <li key={token}>
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: 'var(--color-' + token + ')' }}
                />
                <span>{label}</span>
                <code dir="ltr">{token}</code>
              </li>
            ))}
          </ul>
        </Card>
        <div className="ds-stack">
          <Card className="ds-stack">
            <h3 className="text-name">سلسله‌مراتب متن</h3>
            <ul className="ds-type">
              {typography.map(([role, label]) => (
                <li key={role}>
                  <span className={role}>{label}</span>
                  <code dir="ltr">{role.slice(5)}</code>
                </li>
              ))}
            </ul>
            <Divider />
            <p className="text-meta">
              <time dateTime="2026-03-21">
                {formatJalaliDate(new Date('2026-03-21T00:00:00Z'))}
              </time>
              {' · '}
              {formatToman(1_250_037)}
            </p>
          </Card>
          <Card className="ds-stack">
            <h3 className="text-name">فاصله‌ها · پیکسل</h3>
            <ul className="ds-spacing">
              {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((step) => (
                <li key={step}>
                  <span
                    aria-hidden="true"
                    style={{ inlineSize: 'var(--space-' + step + ')' }}
                  />
                  {nf.format(step * 4)}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </section>
  )
}

type ActionExamplesProps = {
  openDialog: () => void
  openSheet: () => void
  showToast: () => void
}

function ActionExamples({
  openDialog,
  openSheet,
  showToast,
}: ActionExamplesProps) {
  return (
    <section id="actions" className="ds-section">
      <SectionHeader title="دکمه‌ها و پیوندها" />
      <Card className="ds-stack">
        <div className="ds-actions">
          <Button
            onClick={() => document.getElementById('form-phone')?.focus()}
          >
            ورود اطلاعات نمونه
          </Button>
          <Button variant="secondary" onClick={openDialog}>
            دیدن نمونهٔ تأیید
          </Button>
          <Button variant="outline" onClick={openSheet}>
            دیدن گزینه‌ها
          </Button>
          <Button variant="ghost" onClick={showToast}>
            نمایش پیام
          </Button>
          <Button variant="destructive" onClick={openDialog}>
            پاک کردن نمونه
          </Button>
          <Button disabled>غیرفعال</Button>
          <Button loading>در حال ذخیره</Button>
        </div>
        <Divider />
        <div className="ds-actions">
          <IconButton
            icon={SlidersHorizontal}
            variant="outline"
            label="گزینه‌ها"
            onClick={openSheet}
          />
          <TextLink href="#overview">
            <Icon icon={ArrowLeft} directional /> بازگشت به بالای صفحه
          </TextLink>
          <TextLink href="#feedback">
            مشاهدهٔ نمونه‌های بازخورد{' '}
            <Icon icon={ChevronRight} size={16} directional />
          </TextLink>
        </div>
      </Card>
    </section>
  )
}

function SurfaceExamples() {
  return (
    <section id="surfaces" className="ds-section">
      <SectionHeader title="کارت، وضعیت و زمان سپری‌شده" />
      <div className="ds-grid">
        <Card compact className="ds-stack">
          <h3 className="text-name">وضعیت بررسی</h3>
          <div className="ds-actions">
            {statusExamples.map(([tone, label]) => (
              <StatusBadge key={tone} tone={tone}>
                {label}
              </StatusBadge>
            ))}
          </div>
          <Divider />
          <ProgressRing
            label="زمان سپری‌شده از دورهٔ نمونه"
            value={12}
            max={30}
          />
        </Card>
        <HeroCard className="ds-surface-hero">
          <div className="ds-stack">
            <h3 className="text-plan-title">دورهٔ نمونه</h3>
            <p className="hf-muted">نمایش زمان سپری‌شده از دوره</p>
            <ProgressBar label="زمان سپری‌شده" value={12} max={30} />
          </div>
        </HeroCard>
      </div>
    </section>
  )
}

export default function DesignSystemPage() {
  const [overlay, setOverlay] = useState<ShowcaseOverlay>(null)
  const [toast, setToast] = useState<string>()

  return (
    <main className="app-viewport ds-page" id="overview">
      <div className="ds-container">
        <header className="ds-header">
          <BrandLogo />
          <TextLink to="/">صفحهٔ پایه</TextLink>
        </header>
        <HeroCard className="ds-intro">
          <div className="ds-intro-copy">
            <AppIcon alt="" />
            <h1 className="text-page-title">سامانهٔ طراحی هیلفیت</h1>
            <p className="hf-muted">مؤلفه‌های مشترک · پیش‌نمایش توسعه</p>
          </div>
          <div className="ds-intro-meta">
            <StatusBadge tone="info">Expressive Balance</StatusBadge>
            <span className="hf-muted text-meta">
              <Icon icon={Info} size={16} /> فارسی و راست‌چین
            </span>
            <span className="hf-muted text-meta">
              <Icon icon={CircleCheck} size={16} /> دارایی‌های اصلی برند
            </span>
          </div>
        </HeroCard>
        <nav className="ds-index" aria-label="بخش‌های سامانهٔ طراحی">
          {sections.map(([id, label]) => (
            <TextLink key={id} href={'#' + id}>
              {label}
            </TextLink>
          ))}
        </nav>
        <div className="ds-content">
          <TokenExamples />
          <ActionExamples
            openDialog={() => setOverlay('dialog')}
            openSheet={() => setOverlay('sheet')}
            showToast={() => setToast('نمونه ذخیره شد.')}
          />
          <FormExamples />
          <SurfaceExamples />
          <FeedbackExamples
            overlay={overlay}
            onOverlayChange={setOverlay}
            toast={toast}
            onToastChange={setToast}
          />
        </div>
      </div>
    </main>
  )
}
