import { useState } from 'react'
import {
  Activity,
  CalendarDays,
  Dumbbell,
  Ellipsis,
  HeartPulse,
  Scale,
  Target,
  UserRound,
} from 'lucide-react'
import { Button } from '@/components/ui/Actions'
import { FormField, Input, RadioGroup } from '@/components/ui/Forms'
import { Icon } from '@/components/ui/Icon'
import { Dialog } from '@/components/ui/Overlays'
import {
  goals,
  type AuthenticationService,
  type Profile,
} from '@/services/authentication'
import { parseJalaliBirthDate } from '@/utils/jalali'
import { normalizeDigits, toPersianDigits } from '@/utils/localization'
import { goalNames } from '@/utils/profile-goals'
import { useAuthAction } from './auth-hooks'
import { AuthError } from './AuthFeedback'
import { validateProfile } from './validation'

const goalIcons = [Target, Scale, Dumbbell, HeartPulse, Activity, Ellipsis]
const goalOptions = goals.map((value, index) => ({
  value,
  label: (
    <>
      <Icon icon={goalIcons[index] ?? Target} size={24} />
      {goalNames[value]}
    </>
  ),
}))
const genderOptions = [
  {
    value: 'female',
    label: (
      <>
        <Icon icon={UserRound} size={20} />
        زن
      </>
    ),
  },
  {
    value: 'male',
    label: (
      <>
        <Icon icon={UserRound} size={20} />
        مرد
      </>
    ),
  },
]
const birthParts = ['سال', 'ماه', 'روز']

export function ProfileGoalEntry({
  value,
  onChange,
  error,
  accountEdit,
}: {
  value: Profile['goal']
  onChange: (value: Profile['goal']) => void
  error?: string
  accountEdit?: boolean
}) {
  return (
    <>
      <RadioGroup
        id="profile-goal"
        legend={
          accountEdit ? 'هدف اصلی شما از همراهی با هیلفیت چیست؟' : 'هدف اصلی'
        }
        required
        className={
          accountEdit ? 'hf-auth-goals hf-account-goals' : 'hf-auth-goals'
        }
        value={value}
        options={goalOptions}
        onValueChange={(selected) => onChange(selected as Profile['goal'])}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error ? 'profile-goal-error' : undefined}
      />
      {error && (
        <p id="profile-goal-error" className="hf-field-error" role="alert">
          {error}
        </p>
      )}
    </>
  )
}

export function BirthDateEntry({
  label = 'تاریخ تولد',
  value,
  error,
  disabled,
  onChange,
}: {
  label?: string
  value: string
  error?: string
  disabled: boolean
  onChange: (value: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [parts, setParts] = useState<string[]>([])
  const [message, setMessage] = useState<string>()
  return (
    <>
      <FormField label={label} error={error}>
        {(field) => (
          <Button
            {...field}
            variant="outline"
            className="hf-birth-trigger"
            disabled={disabled}
            onClick={() => {
              setParts(value ? value.split(/[-/]/) : ['', '', ''])
              setMessage(undefined)
              setOpen(true)
            }}
          >
            <Icon icon={CalendarDays} size={20} />
            {value ? (
              <bdi dir="ltr">{toPersianDigits(value.replaceAll('-', '/'))}</bdi>
            ) : (
              'انتخاب تاریخ شمسی'
            )}
          </Button>
        )}
      </FormField>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="انتخاب تاریخ تولد"
        description="سال، ماه و روز را به تاریخ شمسی وارد کنید."
      >
        <form
          className="hf-auth-form"
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            const parsed = parseJalaliBirthDate(parts.join('/'))
            if ('error' in parsed) setMessage(parsed.error)
            else {
              onChange(parsed.value)
              setOpen(false)
            }
          }}
        >
          <div className="hf-birth-parts">
            {birthParts.map((label, index) => (
              <FormField
                key={label}
                label={label}
                describedBy={message ? 'birth-dialog-error' : undefined}
              >
                {(field) => (
                  <Input
                    {...field}
                    dir="ltr"
                    inputMode="numeric"
                    value={toPersianDigits(parts[index] ?? '')}
                    placeholder={['۱۳۷۵', '۰۸', '۲۱'][index]}
                    onChange={(event) => {
                      const digit = normalizeDigits(event.currentTarget.value)
                      if (
                        !/^\d{0,4}$/.test(digit) ||
                        (index > 0 && digit.length > 2)
                      )
                        return
                      setParts((current) =>
                        current.map((part, at) =>
                          at === index ? digit : part,
                        ),
                      )
                      setMessage(undefined)
                    }}
                  />
                )}
              </FormField>
            ))}
          </div>
          {message && (
            <p id="birth-dialog-error" className="hf-field-error" role="alert">
              {message}
            </p>
          )}
          <Button type="submit">تأیید تاریخ</Button>
          {value && (
            <Button
              variant="ghost"
              onClick={() => {
                onChange('')
                setOpen(false)
              }}
            >
              پاک کردن تاریخ
            </Button>
          )}
        </form>
      </Dialog>
    </>
  )
}

export function ProfilePage({
  service,
  initial,
  onContinue,
}: {
  service: AuthenticationService
  initial: Profile
  onContinue: () => void
}) {
  const [profile, setProfile] = useState(initial)
  const [errors, setErrors] = useState<Partial<Record<keyof Profile, string>>>(
    {},
  )
  const action = useAuthAction()

  function change<K extends keyof Profile>(field: K, value: Profile[K]) {
    const next = { ...profile, [field]: value }
    setProfile(next)
    setErrors({ ...errors, [field]: undefined })
    service.saveProfileDraft(next)
  }

  return (
    <div className="hf-auth-body hf-profile">
      <p className="text-muted">
        این اطلاعات کمک می‌کند تجربهٔ هیلفیت با هدف شما هماهنگ‌تر باشد.
      </p>
      <form
        className="hf-auth-form"
        noValidate
        onSubmit={async (event) => {
          event.preventDefault()
          const validation = validateProfile(profile)
          setErrors(validation.errors)
          const first = Object.keys(validation.errors)[0]
          if (first) {
            const field = event.currentTarget.querySelector<HTMLElement>(
              first === 'goal' ? '#profile-goal input' : '#profile-' + first,
            )
            field?.focus()
            return
          }
          if (
            await action.run((signal) =>
              service.updateInitialProfile(validation.value, signal),
            )
          )
            onContinue()
        }}
      >
        <fieldset className="hf-auth-form" disabled={action.pending}>
          {(['firstName', 'lastName'] as const).map((field, index) => (
            <FormField
              key={field}
              id={'profile-' + field}
              label={index === 0 ? 'نام' : 'نام خانوادگی'}
              required={index === 0}
              error={errors[field]}
            >
              {(props) => (
                <div className="hf-auth-icon-input">
                  <Icon icon={UserRound} size={20} />
                  <Input
                    {...props}
                    autoComplete={index === 0 ? 'given-name' : 'family-name'}
                    placeholder={
                      index === 0
                        ? 'نام خود را وارد کنید'
                        : 'نام خانوادگی خود را وارد کنید'
                    }
                    value={profile[field]}
                    onChange={(event) => change(field, event.target.value)}
                  />
                </div>
              )}
            </FormField>
          ))}
          <RadioGroup
            legend="جنسیت"
            className="hf-auth-gender"
            value={profile.gender}
            options={genderOptions}
            onValueChange={(value) =>
              change('gender', value as Profile['gender'])
            }
          />
          <BirthDateEntry
            value={profile.birthDate}
            error={errors.birthDate}
            disabled={action.pending}
            onChange={(value) => change('birthDate', value)}
          />
          <ProfileGoalEntry
            value={profile.goal}
            onChange={(value) => change('goal', value)}
            error={errors.goal}
          />
        </fieldset>
        <AuthError reason={action.error?.reason} />
        <Button
          type="submit"
          className="hf-auth-primary"
          loading={action.pending}
        >
          {action.pending ? 'در حال ذخیره…' : 'ذخیره و ادامه'}
        </Button>
      </form>
      <p className="hf-auth-note">
        می‌توانید اطلاعات را در همین زبانه به‌صورت ناقص ذخیره و بعداً تکمیل کنید.
      </p>
    </div>
  )
}
