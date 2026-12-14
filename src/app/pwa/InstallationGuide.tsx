import {
  useInstallation,
  installationPlatform,
  type InstallationPlatform,
} from './installation'
import { Alert } from '@/components/feedback/Feedback'
import { Button, ButtonLink } from '@/components/ui/Actions'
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
            <ol>
              <li>
                هیلفیت را در Safari باز کنید و منوی اشتراک‌گذاری را بزنید.
              </li>
              <li>
                گزینهٔ افزودن به صفحهٔ اصلی (<bdi>Add to Home Screen</bdi>) را
                پیدا کنید. اگر در فهرست نیست، بخش ویرایش گزینه‌ها را بررسی کنید.
              </li>
              <li>
                اگر گزینهٔ بازکردن به‌صورت وب‌اپ نمایش داده شد، آن را فعال کنید و
                افزودن را تأیید کنید.
              </li>
            </ol>
          ) : (
            <p>
              اگر دکمهٔ نصب در این صفحه فعال نیست، در نوار نشانی یا منوی مرورگر
              دنبال «نصب برنامه» یا «افزودن به صفحهٔ اصلی» بگردید. این گزینه به
              مرورگر و دستگاه بستگی دارد.
            </p>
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
