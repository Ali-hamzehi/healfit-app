import { Button, TextLink } from '@/components/ui/Actions'
import { Card } from '@/components/ui/Surfaces'
import { patientRoutes, usePatientLinkState } from './routes'
import type { PatientRouteId } from './routes'

type PlaceholderRoute = Exclude<PatientRouteId, 'home'>

const placeholderDetails = {
  doctors: {
    description: 'فهرست پزشکان و پکیج‌ها در مرحلهٔ مربوط اضافه می‌شود.',
  },
  care: {
    description: 'نمای مراقبت و جزئیات اشتراک در مرحلهٔ مربوط اضافه می‌شود.',
    links: ['history'],
  },
  messages: {
    description: 'این صفحه برای بررسی مسیر پیام‌هاست.',
    links: ['careConversation', 'support'],
  },
  education: {
    description: 'طراحی بصری بخش آموزش به مرحلهٔ بعدی طراحی موکول شده است.',
  },
  account: {
    description: 'این صفحه برای بررسی مسیرهای حساب من است.',
    links: ['orders', 'history'],
  },
  notifications: { description: 'فهرست اعلان‌ها در مرحلهٔ مربوط اضافه می‌شود.' },
  orders: {
    description: 'سوابق سفارش‌ها و پرداخت‌ها در مرحلهٔ مربوط اضافه می‌شوند.',
  },
  history: {
    description:
      'مسیر سوابق اشتراک‌ها مستقل از وضعیت اشتراک فعلی در دسترس است.',
  },
  support: {
    description: 'فهرست درخواست‌های پشتیبانی در مرحلهٔ مربوط اضافه می‌شود.',
  },
  careConversation: {
    description: 'این نمونه، چیدمان متمرکز گفتگوی درمانی را نشان می‌دهد.',
  },
} satisfies Record<
  PlaceholderRoute,
  { description: string; links?: PatientRouteId[] }
>

export function DestinationPage({
  destination,
  onSignOut,
}: {
  destination: PlaceholderRoute
  onSignOut?: () => void
}) {
  const state = usePatientLinkState()
  const details = placeholderDetails[destination]

  return (
    <Card className="hf-placeholder">
      <h2 className="text-section">نمای موقت</h2>
      <p className="text-body text-muted">{details.description}</p>
      {'links' in details && (
        <ul className="hf-placeholder-links">
          {details.links.map((id) => (
            <li key={id}>
              <TextLink to={patientRoutes[id].path} state={state}>
                {patientRoutes[id].title}
              </TextLink>
            </li>
          ))}
        </ul>
      )}
      {onSignOut && (
        <Button variant="outline" onClick={onSignOut}>
          خروج از حساب
        </Button>
      )}
    </Card>
  )
}

export function NotFoundPage() {
  return (
    <Card className="hf-placeholder">
      <p className="text-body text-muted">
        این نشانی در دسترس نیست. از دکمهٔ بازگشت یا ناوبری اصلی استفاده کنید.
      </p>
    </Card>
  )
}
