import { useState } from 'react'
import { X } from 'lucide-react'
import { Alert } from '@/components/feedback/Feedback'
import { Button, IconButton } from '@/components/ui/Actions'
import { messageDateTime } from '@/utils/messaging-time'
import type { Connectivity } from '@/services/connectivity'
import type { RemoteConfiguration } from '@/services/remote-configuration'
import { useApplicationUpdate } from './UpdateAction'
import type { ApplicationUpdate } from './use-service-worker'

export function OfflineNotice({
  syncedAt,
  compact,
}: {
  syncedAt?: string
  compact?: boolean
}) {
  const message = syncedAt
    ? 'آفلاین — آخرین به‌روزرسانی ' + messageDateTime(syncedAt)
    : 'آفلاین هستید.'
  if (compact)
    return (
      <div className="hf-offline-label" role="status">
        {message}
      </div>
    )
  return (
    <Alert tone="warning" announce="polite" className="hf-connectivity-notice">
      {message}
    </Alert>
  )
}

export function SystemNotices({
  connection,
  synchronizing,
  retry,
  announcement,
  update,
  showOffline = true,
}: {
  connection: ReturnType<Connectivity['snapshot']>['connection']
  synchronizing: boolean
  retry: () => void
  announcement?: RemoteConfiguration['announcement']
  update: ApplicationUpdate
  showOffline?: boolean
}) {
  const [dismissed, setDismissed] = useState<string>()
  const control = useApplicationUpdate(update)
  return (
    <>
      {connection === 'offline' && showOffline && (
        <Alert
          tone="warning"
          announce="polite"
          className="hf-connectivity-notice"
        >
          <div className="hf-system-banner-content">
            <span>آفلاین هستید.</span>
            <Button variant="ghost" onClick={retry}>
              بررسی اتصال
            </Button>
          </div>
        </Alert>
      )}
      {(connection === 'reconnecting' || synchronizing) && (
        <Alert announce="polite" className="hf-connectivity-notice">
          {connection === 'reconnecting'
            ? 'در حال بررسی اتصال…'
            : 'در حال همگام‌سازی پیام‌های در انتظار…'}
        </Alert>
      )}
      {announcement && announcement.id !== dismissed && (
        <Alert className="hf-system-notice" announce="polite">
          <div className="hf-system-banner-content">
            <span>{announcement.text}</span>
            <IconButton
              label="بستن اطلاعیه"
              icon={X}
              onClick={() => setDismissed(announcement.id)}
            />
          </div>
        </Alert>
      )}
      {update.state !== 'idle' && (
        <Alert
          title={
            update.state === 'ready'
              ? 'به‌روزرسانی آماده است'
              : 'به‌روزرسانی هیلفیت'
          }
          className="hf-system-notice"
          announce="polite"
        >
          {update.state === 'waiting' && <p>نسخه جدید در دسترس است</p>}
          {control.action}
          {control.feedback}
        </Alert>
      )}
      {control.dialog}
    </>
  )
}
