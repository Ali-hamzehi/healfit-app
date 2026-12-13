import { useState } from 'react'
import { Headset } from 'lucide-react'
import { Button } from '@/components/ui/Actions'
import { Dialog } from '@/components/ui/Overlays'
import { Icon } from '@/components/ui/Icon'
import { Alert } from '@/components/feedback/Feedback'
import type { AuthFailure } from '@/services/authentication'

import { authMessages } from './auth-messages'

export function AuthError({ reason }: { reason?: AuthFailure }) {
  return (
    reason && (
      <Alert tone="error" announce="assertive">
        {authMessages[reason]}
      </Alert>
    )
  )
}

export function AuthSupport() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button
        variant="ghost"
        className="hf-auth-support"
        onClick={() => setOpen(true)}
      >
        <Icon icon={Headset} size={24} />
        تماس با پشتیبانی
      </Button>
      <Dialog open={open} onOpenChange={setOpen} title="پشتیبانی هیلفیت">
        <p>
          راه تماس برای این نمونه تنظیم نشده است. برای رفع مشکل ورود یا ارسال
          کد، با مسئول اجرای نمونه تماس بگیرید.
        </p>
      </Dialog>
    </>
  )
}
