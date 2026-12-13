import { useRef, useState } from 'react'
import { Clock, Info, Pencil, Smartphone, Timer } from 'lucide-react'
import { Button } from '@/components/ui/Actions'
import { FormField, Input } from '@/components/ui/Forms'
import { Icon } from '@/components/ui/Icon'
import { Card } from '@/components/ui/Surfaces'
import { Toast } from '@/components/feedback/Feedback'
import { normalizeDigits, toPersianDigits } from '@/utils/localization'
import type {
  AuthenticationService,
  Challenge,
} from '@/services/authentication'
import { AuthError, AuthSupport } from './AuthFeedback'
import { authMessages } from './auth-messages'
import { useAuthAction, useDeadlineClock } from './auth-hooks'
import { normalizeMobile, remainingSeconds } from './validation'

function countdown(seconds: number) {
  return toPersianDigits(
    [Math.floor(seconds / 60), seconds % 60]
      .map((n) => String(n).padStart(2, '0'))
      .join(':'),
  )
}

export function MobilePage({
  service,
  phone,
  expired,
}: {
  service: AuthenticationService
  phone?: string
  expired?: boolean
}) {
  const [value, setValue] = useState(toPersianDigits(phone ?? ''))
  const [touched, setTouched] = useState(false)
  const [submittedPhone, setSubmittedPhone] = useState<string>()
  const action = useAuthAction()
  const now = useDeadlineClock(Boolean(action.error?.retryAt))
  const wait = remainingSeconds(action.error?.retryAt ?? 0, now)
  const valid = normalizeMobile(value)
  const invalid = touched && value.trim() && !valid

  return (
    <div className="hf-auth-body hf-auth-welcome">
      <span className="hf-auth-tagline">زندگی در تعادل</span>
      <p className="text-muted">
        برای ورود یا ثبت‌نام، شماره موبایل خود را وارد کنید.
      </p>
      <form
        className="hf-auth-form"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          if (valid && !wait) {
            setSubmittedPhone(valid)
            void action.run((signal) => service.requestOtp(valid, signal))
          }
        }}
      >
        <FormField
          label="شماره موبایل"
          error={invalid ? authMessages['invalid-phone'] : undefined}
        >
          {(field) => (
            <div className="hf-auth-icon-input">
              <Icon icon={Smartphone} size={24} />
              <Input
                {...field}
                type="tel"
                dir="ltr"
                inputMode="tel"
                autoComplete="tel"
                placeholder="۰۹۱۲•••••••"
                value={value}
                onBlur={() => setTouched(true)}
                readOnly={action.pending}
                onChange={(event) => {
                  setValue(event.target.value)
                  if (normalizeMobile(event.target.value) !== submittedPhone)
                    action.clearError()
                }}
              />
            </div>
          )}
        </FormField>
        <AuthError
          reason={
            action.error?.reason ?? (expired ? 'expired-session' : undefined)
          }
        />
        {!!wait && (
          <p className="hf-hint">
            امکان درخواست دوباره تا <bdi dir="ltr">{countdown(wait)}</bdi>
          </p>
        )}
        <Button
          type="submit"
          className="hf-auth-primary"
          disabled={!valid || wait > 0}
          loading={action.pending}
        >
          {action.pending ? 'در حال ارسال کد…' : 'دریافت کد تأیید'}
        </Button>
      </form>
      <AuthSupport />
      <p className="hf-auth-note">
        نسخهٔ نمایشی. فقط از اطلاعات ساختگی استفاده کنید.
      </p>
      <div className="hf-auth-nutrition" aria-hidden="true">
        <img
          src={
            import.meta.env.BASE_URL +
            'assets/authentication/nutrition-reference.jpg'
          }
          alt=""
        />
      </div>
    </div>
  )
}

export function VerificationPage({
  service,
  challenge,
}: {
  service: AuthenticationService
  challenge: Challenge
}) {
  const [input, setInput] = useState({ id: challenge.id, code: '', caret: 0 })
  const code = input.id === challenge.id ? input.code : ''
  const [resent, setResent] = useState(false)
  const [operation, setOperation] = useState<'verify' | 'resend'>('verify')
  const fieldRef = useRef<HTMLInputElement>(null)
  const action = useAuthAction()
  const now = useDeadlineClock(true)
  const remaining = remainingSeconds(challenge.expiresAt, now)
  const untilResend = Math.max(challenge.resendAt, action.error?.retryAt ?? 0)
  const resend = remainingSeconds(untilResend, now)
  const rate = untilResend > challenge.expiresAt && resend > 0
  const reason = challenge.invalidated
    ? 'attempts'
    : remaining === 0
      ? 'expired-code'
      : action.error?.reason
  const invalid =
    reason === 'incorrect-code' ||
    reason === 'expired-code' ||
    reason === 'attempts'

  function enter(value: string, caret: number) {
    setInput({ id: challenge.id, code: value, caret })
    setResent(false)
    action.clearError()
  }

  return (
    <div className="hf-auth-body hf-auth-verification">
      <p className="text-muted">کد شش‌رقمی برای شماره موبایل زیر آماده است.</p>
      <div className="hf-auth-destination">
        <div>
          <Icon icon={Smartphone} size={24} />
          <bdi dir="ltr">{toPersianDigits(challenge.phone)}</bdi>
        </div>
        <Button variant="ghost" onClick={service.editPhone}>
          <Icon icon={Pencil} size={16} />
          ویرایش شماره موبایل
        </Button>
      </div>
      <form
        className="hf-auth-form"
        noValidate
        onSubmit={async (event) => {
          event.preventDefault()
          if (
            code.length !== 6 ||
            challenge.invalidated ||
            Date.now() >= challenge.expiresAt ||
            action.pending
          )
            return
          setOperation('verify')
          const ok = await action.run((signal) =>
            service.verifyOtp(challenge.id, code, signal),
          )
          if (!ok) fieldRef.current?.focus()
        }}
      >
        <FormField
          label={<span className="sr-only">کد تأیید شش‌رقمی</span>}
          error={invalid && reason ? authMessages[reason] : undefined}
        >
          {(field) => (
            <div
              className="hf-otp-field"
              dir="ltr"
              data-invalid={invalid || undefined}
            >
              <div aria-hidden="true" className="hf-otp-slots">
                {Array.from({ length: 6 }, (_, index) => (
                  <span
                    key={index}
                    data-caret={index === Math.min(input.caret, 5) || undefined}
                  >
                    {toPersianDigits(code[index] ?? '–')}
                  </span>
                ))}
              </div>
              <Input
                {...field}
                ref={fieldRef}
                value={code}
                dir="ltr"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                spellCheck={false}
                aria-label="کد تأیید شش‌رقمی"
                readOnly={action.pending}
                onChange={(event) => {
                  const value = normalizeDigits(event.target.value)
                  if (/^\d{0,6}$/.test(value))
                    enter(value, event.target.selectionStart ?? value.length)
                }}
                onSelect={(event) => {
                  const caret =
                    event.currentTarget.selectionStart ?? code.length
                  setInput((value) => ({
                    id: challenge.id,
                    code: value.id === challenge.id ? value.code : '',
                    caret,
                  }))
                }}
                onPaste={(event) => {
                  event.preventDefault()
                  if (action.pending) return
                  const pasted = normalizeDigits(
                    event.clipboardData.getData('text'),
                  ).trim()
                  if (/^\d{6}$/.test(pasted)) {
                    enter(pasted, 6)
                    requestAnimationFrame(() =>
                      fieldRef.current?.setSelectionRange(6, 6),
                    )
                  }
                }}
              />
            </div>
          )}
        </FormField>
        <AuthError
          reason={
            invalid && operation === 'verify' ? undefined : action.error?.reason
          }
        />
        <Button
          type="submit"
          className="hf-auth-primary"
          disabled={
            code.length !== 6 ||
            !remaining ||
            challenge.invalidated ||
            action.pending
          }
          loading={action.pending && operation === 'verify'}
        >
          {action.pending && operation === 'verify'
            ? 'در حال بررسی کد…'
            : 'تأیید و ادامه'}
        </Button>
      </form>
      <Card compact className="hf-auth-timers">
        <div>
          <Icon icon={Timer} size={24} />
          <span>
            اعتبار کد
            <bdi dir="ltr">
              {countdown(challenge.invalidated ? 0 : remaining)}
            </bdi>
          </span>
        </div>
        <div>
          <Icon icon={Clock} size={24} />
          <span>
            ارسال مجدد تا<bdi dir="ltr">{countdown(resend)}</bdi>
          </span>
        </div>
      </Card>
      <div className="sr-only" role="status">
        {resend === 0 ? 'ارسال مجدد کد در دسترس است.' : ''}
      </div>
      <Button
        variant="outline"
        className="hf-auth-primary"
        disabled={resend > 0 || action.pending}
        loading={action.pending && operation === 'resend'}
        onClick={async () => {
          if (Date.now() < untilResend || action.pending) return
          setOperation('resend')
          if (
            await action.run((signal) =>
              service.resendOtp(challenge.id, signal),
            )
          ) {
            setResent(true)
            fieldRef.current?.focus()
          }
        }}
      >
        ارسال مجدد کد
      </Button>
      <Toast
        tone="success"
        message={resent ? 'کد جدید در نمونه آماده است.' : undefined}
        onDismiss={() => setResent(false)}
      />
      <Card compact className="hf-auth-guidance">
        <Icon icon={Info} size={20} />
        <p>
          {rate
            ? 'سقف درخواست در این بازه پر شده است.'
            : 'پس از پنج تلاش ناموفق، باید کد جدید درخواست کنید.'}
        </p>
      </Card>
      <AuthSupport />
    </div>
  )
}
