import { useState } from 'react'
import { Alert } from '@/components/feedback/Feedback'
import { Button } from '@/components/ui/Actions'
import { Dialog } from '@/components/ui/Overlays'
import type { ApplicationUpdate } from './use-service-worker'

export function useApplicationUpdate(
  update: ApplicationUpdate,
  mandatory = false,
) {
  const [confirm, setConfirm] = useState(false)
  const { state } = update
  const action = (
    <Button
      variant={mandatory ? 'primary' : 'ghost'}
      loading={state === 'checking'}
      onClick={() => {
        if (state === 'ready') setConfirm(true)
        else if (state === 'waiting' || state === 'other-tabs')
          update.activate()
        else void update.check()
      }}
    >
      {state === 'ready'
        ? 'بارگذاری نسخهٔ جدید'
        : state === 'waiting'
          ? 'آماده‌سازی نسخهٔ جدید'
          : 'بررسی به‌روزرسانی'}
    </Button>
  )
  const feedback =
    state === 'other-tabs' ? (
      <Alert tone="warning" announce="polite">
        پس از ذخیره یا ارسال کارتان، زبانه‌های دیگر هیلفیت را ببندید و دوباره
        تلاش کنید.
      </Alert>
    ) : state === 'failed' ? (
      <Alert tone="warning" announce="polite">
        نسخهٔ قابل بارگذاری پیدا نشد. اتصال را بررسی کنید و دوباره تلاش کنید.
      </Alert>
    ) : undefined
  return {
    action,
    feedback,
    dialog: (
      <Dialog
        open={confirm && state === 'ready'}
        onOpenChange={setConfirm}
        title="نسخهٔ جدید بارگذاری شود؟"
        description="بارگذاری دوباره، ورودی‌ها، پیوست‌ها و پیام‌های تأییدنشدهٔ ذخیره‌شده فقط در حافظهٔ این نشست را پاک می‌کند."
      >
        <div className="hf-system-actions">
          <Button variant="outline" onClick={() => setConfirm(false)}>
            {mandatory ? 'فعلاً بارگذاری نشود' : 'بازگشت به کار و ارسال موارد'}
          </Button>
          <Button onClick={update.reload}>تأیید بارگذاری دوباره</Button>
        </div>
      </Dialog>
    ),
  }
}
