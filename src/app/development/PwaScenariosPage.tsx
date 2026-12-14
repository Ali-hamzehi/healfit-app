import { Button, ButtonLink } from '@/components/ui/Actions'
import { Card } from '@/components/ui/Surfaces'
import type { ConfigurationFixture } from '@/mocks/mock-remote-configuration'
import { applicationVersion } from '@/services/remote-configuration'
import { patientRoutes } from '../routes'
import type { InstallationPreview } from '../pwa/InstallationGuide'
import { browserNotificationCapability } from '../pwa/installation'
import type { WorkerStatus } from '../pwa/use-service-worker'

export type PwaScenario = {
  path: string
  installation?: InstallationPreview
  online?: boolean
  configuration?: ConfigurationFixture
  update?: WorkerStatus
  restrict?: boolean
  expire?: boolean
  prime?: boolean
  recoverOnRetry?: boolean
  reconnecting?: boolean
}

const nextVersion = applicationVersion.replace(/\d+$/, (patch) =>
  String(Number(patch) + 1),
)
const mandatory = { minimumVersion: nextVersion, latestVersion: nextVersion }
const maintenance = {
  message: 'بخشی از خدمات برای نگهداری موقتاً متوقف شده است.',
}
const install = patientRoutes.installation.path

const cases: readonly (PwaScenario & {
  label: string
  needsAccount?: boolean
})[] = [
  { label: 'نصب در دسترس', path: install, installation: 'available' },
  { label: 'نصب در دسترس نیست', path: install, installation: 'unavailable' },
  { label: 'راهنمای اندروید', path: install, installation: 'android' },
  { label: 'راهنمای آیفون و آیپد', path: install, installation: 'ios' },
  { label: 'نمای نصب‌شده', path: install, installation: 'installed' },
  { label: 'آفلاین در پوستهٔ عمومی', path: '/auth', online: false },
  {
    label: 'آفلاین با خلاصهٔ مجاز نشست',
    path: '/care',
    prime: true,
    online: false,
    needsAccount: true,
  },
  {
    label: 'آفلاین بدون نسخهٔ گفتگو',
    path: '/messages/care',
    online: false,
    needsAccount: true,
  },
  { label: 'بررسی دوبارهٔ اتصال', path: '/auth', reconnecting: true },
  {
    label: 'خطای پیکربندی',
    path: '/auth',
    configuration: 'unavailable',
    recoverOnRetry: true,
  },
  {
    label: 'خطای شبکه',
    path: '/auth',
    configuration: 'network',
    recoverOnRetry: true,
  },
  { label: 'نسخهٔ اختیاری آماده', path: '/auth', update: 'waiting' },
  { label: 'خطای به‌روزرسانی', path: '/auth', update: 'failed' },
  {
    label: 'به‌روزرسانی اجباری',
    path: '/account/orders',
    configuration: mandatory,
    update: 'waiting',
  },
  {
    label: 'نگهداری با زمان بازگشت',
    path: '/',
    configuration: {
      maintenance: { ...maintenance, expectedReturnAt: '2026-12-24T11:30:00Z' },
    },
  },
  {
    label: 'نگهداری بدون زمان بازگشت',
    path: '/',
    configuration: { maintenance },
  },
  {
    label: 'بازیابی پس از نگهداری',
    path: '/',
    configuration: { maintenance },
    recoverOnRetry: true,
  },
  {
    label: 'اطلاعیهٔ سراسری',
    path: '/auth',
    configuration: {
      announcement: {
        id: 'notice-demo',
        text: 'راهنمای نصب هیلفیت از بخش حساب من قابل مشاهده است.',
      },
    },
  },
  {
    label: 'پیشنهاد پزشک غیرفعال',
    path: patientRoutes.referralRecommendations.path,
    configuration: { flags: { doctorRecommendations: false } },
    needsAccount: true,
  },
  {
    label: 'محدودیت حساب',
    path: '/account/orders',
    restrict: true,
    needsAccount: true,
  },
  { label: 'رفع محدودیت و ورود دوباره', path: '/auth', restrict: false },
  { label: 'انقضای نشست', path: '/account', expire: true, needsAccount: true },
  {
    label: 'هم‌زمانی به‌روزرسانی و نگهداری',
    path: '/messages/support',
    configuration: { ...mandatory, maintenance },
  },
]

export default function PwaScenariosPage({
  account,
  apply,
}: {
  account: boolean
  apply: (scenario: PwaScenario) => Promise<void>
}) {
  const capability = browserNotificationCapability()
  return (
    <main className="hf-system">
      <h1 className="text-page-title">سناریوهای توسعهٔ PWA</h1>
      <p>
        این کنترل‌ها وضعیت نمایشی می‌سازند. آزمون ثبت Service Worker، نصب واقعی
        و قطع اتصال در پیش‌نمایش تولید جداست.
      </p>
      {!account && <ButtonLink to="/auth">ورود برای سناریوهای حساب</ButtonLink>}
      <Card className="hf-system-details">
        <p>
          مجوز اعلان مرورگر <bdi>{capability.permission}</bdi> · قابلیت Push{' '}
          {capability.pushSupported ? 'موجود' : 'در دسترس نیست'}
        </p>
        <div className="hf-system-actions">
          {cases.map(({ label, needsAccount, ...scenario }) => (
            <Button
              key={label}
              variant="outline"
              disabled={needsAccount && !account}
              onClick={() => void apply(scenario)}
            >
              {label}
            </Button>
          ))}
        </div>
      </Card>
    </main>
  )
}
