import {
  useInstallation,
  installationPlatform,
  type InstallationPlatform,
} from './installation'
import { Ellipsis, MonitorDown, PlusSquare, Share } from 'lucide-react'
import { Alert } from '@/components/feedback/Feedback'
import { Button, ButtonLink } from '@/components/ui/Actions'
import { Icon } from '@/components/ui/Icon'
import { patientRoutes } from '../routes'
import { SystemScreen } from './SystemScreen'

export type InstallationPreview =
  'available' | 'unavailable' | 'installed' | 'ios' | 'android'

export function InstallationGuide({
  account,
  preview,
}: {
  account: boolean
  preview?: InstallationPreview
}) {
  const native = useInstallation()
  const platform: InstallationPlatform =
    preview === 'ios' || preview === 'android'
      ? preview
      : installationPlatform()
  const simulation = import.meta.env.DEV && preview
  const status = simulation
    ? preview === 'installed'
      ? 'installed'
      : preview === 'available'
        ? 'available'
        : 'unavailable'
    : native.status
  return (
    <SystemScreen
      title="راهنمای نصب هیلفیت"
      description="با نصب هیلفیت، از صفحهٔ اصلی دستگاه به خدمات تغذیه و پیگیری دوره دسترسی پیدا می‌کنید. استفاده در مرورگر هم امکان‌پذیر است."
      actions={
        <>
          {status === 'available' && (
            <Button
              onClick={() => void native.install()}
              disabled={Boolean(simulation)}
            >
              نصب هیلفیت
            </Button>
          )}
          <ButtonLink
            variant={status === 'available' ? 'outline' : 'primary'}
            to={account ? patientRoutes.account.path : '/'}
          >
            بازگشت به برنامه
          </ButtonLink>
        </>
      }
    >
      {simulation && (
        <Alert tone="neutral">نمای آزمایشی قابلیت نصب مرورگر</Alert>
      )}
      {status === 'installed' ? (
        <Alert tone="success" announce="polite">
          دسترسی نصب‌شدهٔ هیلفیت در این مرورگر شناسایی شد.
        </Alert>
      ) : (
        <>
          <h2>
            {platform === 'ios'
              ? 'نصب در Safari آیفون یا آیپد'
              : platform === 'android'
                ? 'نصب در مرورگر اندروید'
                : 'نصب از مرورگر'}
          </h2>
          {platform === 'ios' ? (
            <ol className="hf-install-steps">
              <li>
                <Icon icon={Share} /> هیلفیت را در Safari باز کنید و
                اشتراک‌گذاری را بزنید.
              </li>
              <li>
                <Icon icon={PlusSquare} /> گزینهٔ افزودن به صفحهٔ اصلی (
                <bdi>Add to Home Screen</bdi>) را پیدا کنید. اگر در فهرست نیست،
                بخش ویرایش گزینه‌ها را بررسی کنید.
              </li>
              <li>
                <Icon icon={MonitorDown} /> افزودن را تأیید کنید. اگر گزینهٔ
                بازکردن به‌صورت وب‌اپ نمایش داده شد، آن را فعال کنید.
              </li>
            </ol>
          ) : (
            <ol className="hf-install-steps">
              <li>
                <Icon icon={Ellipsis} /> منوی مرورگر یا گزینهٔ نصب کنار نوار
                نشانی را باز کنید.
              </li>
              <li>
                <Icon icon={MonitorDown} /> «نصب برنامه» یا «افزودن به صفحهٔ
                اصلی» را انتخاب کنید.
              </li>
              <li>
                <Icon icon={PlusSquare} /> افزودن را تأیید کنید. نمایش این گزینه
                به مرورگر و دستگاه بستگی دارد.
              </li>
            </ol>
          )}
          {status === 'prompting' && (
            <Alert announce="polite">پنجرهٔ نصب مرورگر باز است.</Alert>
          )}
          {status === 'accepted' && (
            <Alert announce="polite">
              درخواست نصب در مرورگر تأیید شد. برای بازکردن هیلفیت، فهرست
              برنامه‌ها یا صفحهٔ اصلی را بررسی کنید.
            </Alert>
          )}
          {status === 'dismissed' && (
            <Alert announce="polite">
              پنجرهٔ نصب بسته شد. می‌توانید استفاده از هیلفیت را در مرورگر ادامه
              دهید.
            </Alert>
          )}
        </>
      )}
    </SystemScreen>
  )
}
