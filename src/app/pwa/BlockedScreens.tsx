import { Alert, LoadingIndicator } from '@/components/feedback/Feedback'
import { Button, ButtonLink } from '@/components/ui/Actions'
import { AuthSupport } from '@/features/authentication/AuthFeedback'
import { authMessages } from '@/features/authentication/auth-messages'
import type { Connectivity } from '@/services/connectivity'
import type { AccountRestriction } from '@/services/authentication'
import { messageDateTime } from '@/utils/messaging-time'
import { authRoutes, patientRoutes } from '../routes'
import { SystemScreen } from './SystemScreen'
import { OfflineNotice } from './SystemNotice'
import { useApplicationUpdate } from './UpdateAction'
import type { ApplicationUpdate } from './use-service-worker'

export function BlockedScreen({
  reason,
  system,
  retry,
  update,
}: {
  reason: 'startup' | 'update' | 'maintenance' | 'service' | 'offline'
  system: ReturnType<Connectivity['snapshot']>
  retry: () => void
  update: ApplicationUpdate
}) {
  const control = useApplicationUpdate(update, true)
  const maintenance = system.configuration?.maintenance
  if (reason === 'startup')
    return (
      <main className="hf-system">
        <LoadingIndicator label="در حال آماده‌سازی هیلفیت…" />
      </main>
    )
  if (reason === 'update')
    return (
      <SystemScreen
        title="به‌روزرسانی لازم است"
        description="برای ادامهٔ استفاده از هیلفیت، باید نسخهٔ سازگار برنامه را بارگذاری کنید."
        actions={
          <>
            {control.action}
            <Button variant="outline" onClick={retry}>
              بررسی دوبارهٔ وضعیت
            </Button>
          </>
        }
      >
        {!system.fresh && (
          <p>آخرین وضعیت سازگاری هنوز دوباره تأیید نشده است.</p>
        )}
        {system.connection === 'offline' && <OfflineNotice />}
        {control.feedback}
        {control.dialog}
        <p>
          اگر مرورگر امکان به‌روزرسانی را ندارد، پس از برقراری اتصال نسخهٔ وب را
          با مرورگری به‌روز باز کنید.
        </p>
      </SystemScreen>
    )
  if (reason === 'maintenance' && maintenance)
    return (
      <SystemScreen
        title="هیلفیت در حال نگهداری است"
        description={maintenance.message}
        actions={
          <Button
            onClick={retry}
            loading={system.connection === 'reconnecting'}
          >
            بررسی دوبارهٔ وضعیت
          </Button>
        }
      >
        {maintenance.expectedReturnAt && (
          <p>
            زمان اعلام‌شدهٔ بازگشت{' '}
            <strong>{messageDateTime(maintenance.expectedReturnAt)}</strong>
          </p>
        )}
        {!system.fresh && <p>وضعیت فعلی هنوز دوباره تأیید نشده است.</p>}
        {system.connection === 'offline' && <OfflineNotice />}
      </SystemScreen>
    )
  const offline = reason === 'offline'
  const networkError = system.connection === 'network-error'
  return (
    <SystemScreen
      title={
        offline
          ? 'به اینترنت متصل نیستید'
          : networkError
            ? 'ارتباط با هیلفیت برقرار نشد'
            : 'سرویس هیلفیت در دسترس نیست'
      }
      description={
        offline
          ? 'برای ورود یا دسترسی به اطلاعات حساب، اتصال اینترنت را برقرار کنید.'
          : 'پس از برقراری ارتباط با سرویس، می‌توانید کارتان را ادامه دهید.'
      }
      actions={
        <>
          <Button onClick={retry}>تلاش مجدد</Button>
          <ButtonLink to={patientRoutes.installation.path} variant="outline">
            راهنمای نصب هیلفیت
          </ButtonLink>
        </>
      }
    >
      {offline && <OfflineNotice />}
      {networkError && (
        <p>مرورگر اتصال شبکه دارد، اما پاسخ معتبر از سرویس دریافت نشد.</p>
      )}
    </SystemScreen>
  )
}

export function RestrictedScreen({
  restriction,
  lostUnsent,
  signOut,
}: {
  restriction: AccountRestriction
  lostUnsent: boolean
  signOut: () => void
}) {
  return (
    <SystemScreen
      title={authRoutes.restricted.title}
      description="امکان استفاده از خدمات حساب در حال حاضر وجود ندارد."
      actions={
        <>
          <AuthSupport />
          <Button variant="outline" onClick={signOut}>
            بازگشت به ورود
          </Button>
        </>
      }
    >
      <Alert tone="error" announce="assertive">
        {authMessages.restricted}
      </Alert>
      {restriction.duration === 'temporary' && <p>محدودیت موقت است.</p>}
      {restriction.duration === 'permanent' && <p>محدودیت دائمی است.</p>}
      {lostUnsent && (
        <p>نشست پایان یافت. موارد ارسال‌نشده از حافظهٔ این نشست پاک شدند.</p>
      )}
    </SystemScreen>
  )
}
