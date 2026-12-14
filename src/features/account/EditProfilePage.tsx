import { useState, useRef } from 'react'
import { useBeforeUnload, useBlocker, useNavigate } from 'react-router-dom'
import { Phone } from 'lucide-react'
import { patientRoutes } from '@/app/routes'
import { Alert } from '@/components/feedback/Feedback'
import { Button } from '@/components/ui/Actions'
import { FormField, Input, Select } from '@/components/ui/Forms'
import { Icon } from '@/components/ui/Icon'
import { Dialog } from '@/components/ui/Overlays'
import { useAuthAction } from '@/features/authentication/auth-hooks'
import { AuthError } from '@/features/authentication/AuthFeedback'
import {
  BirthDateEntry,
  ProfileGoalEntry,
} from '@/features/authentication/ProfilePage'
import { validateProfile } from '@/features/authentication/validation'
import type {
  Account,
  AuthenticationService,
  Profile,
} from '@/services/authentication'
import { toPersianDigits } from '@/utils/localization'
import { MobileRecovery } from './AccountPages'

export function EditProfilePage({
  account,
  service,
}: {
  account: Account
  service: AuthenticationService
}) {
  const [profile, setProfile] = useState(account.profile)
  const [revision, setRevision] = useState(account.profileRevision ?? 0)
  const [recovery, setRecovery] = useState(false)
  const acknowledged = useRef(false)
  const action = useAuthAction()
  const navigate = useNavigate()
  const validation = validateProfile(profile)
  const dirty = Object.keys(profile).some(
    (key) =>
      validation.value[key as keyof Profile] !==
      account.profile[key as keyof Profile],
  )
  const invalid = Object.keys(validation.errors).length > 0
  const conflict = revision !== (account.profileRevision ?? 0)
  const mobile = service.registeredMobile(account.id)
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty &&
      !acknowledged.current &&
      currentLocation.pathname !== nextLocation.pathname &&
      nextLocation.pathname !== '/auth' &&
      nextLocation.pathname !== '/auth/restricted' &&
      nextLocation.pathname !== '/onboarding/consent',
  )
  useBeforeUnload((event) => {
    if (!dirty || acknowledged.current) return
    event.preventDefault()
    event.returnValue = ''
  })

  function change<K extends keyof Profile>(field: K, value: Profile[K]) {
    setProfile((current) => ({ ...current, [field]: value }))
    action.clearError()
  }

  return (
    <div className="hf-account">
      <form
        className="hf-account-edit"
        noValidate
        onSubmit={async (event) => {
          event.preventDefault()
          if (!dirty || invalid || conflict) return
          if (
            await action.run((signal) =>
              service.updateProfile(
                account.id,
                validation.value,
                revision,
                signal,
              ),
            )
          ) {
            acknowledged.current = true
            void navigate(patientRoutes.account.path, {
              replace: true,
              state: { profileSaved: true },
            })
          }
        }}
      >
        <fieldset className="hf-account-edit" disabled={action.pending}>
          {(['firstName', 'lastName'] as const).map((field) => (
            <FormField
              key={field}
              label={field === 'firstName' ? 'نام' : 'نام خانوادگی'}
              required={field === 'firstName'}
              error={validation.errors[field]}
            >
              {(props) => (
                <Input
                  {...props}
                  autoComplete={
                    field === 'firstName' ? 'given-name' : 'family-name'
                  }
                  value={profile[field]}
                  onChange={(event) => change(field, event.target.value)}
                />
              )}
            </FormField>
          ))}
          <div className="hf-account-fields">
            <FormField label="جنسیت">
              {(props) => (
                <Select
                  {...props}
                  value={profile.gender}
                  onChange={(event) =>
                    change('gender', event.target.value as Profile['gender'])
                  }
                >
                  <option value="">انتخاب جنسیت</option>
                  <option value="female">زن</option>
                  <option value="male">مرد</option>
                </Select>
              )}
            </FormField>
            <BirthDateEntry
              label="تاریخ تولد (شمسی)"
              value={profile.birthDate}
              error={validation.errors.birthDate}
              disabled={action.pending}
              onChange={(value) => change('birthDate', value)}
            />
          </div>
          <ProfileGoalEntry
            value={profile.goal}
            onChange={(value) => change('goal', value)}
            error={validation.errors.goal}
            accountEdit
          />
          <FormField label="شماره موبایل">
            {(props) => (
              <Input
                {...props}
                readOnly
                dir="ltr"
                value={mobile ? toPersianDigits(mobile) : 'در دسترس نیست'}
              />
            )}
          </FormField>
          <Button variant="secondary" onClick={() => setRecovery(true)}>
            <Icon icon={Phone} />
            درخواست تغییر شماره موبایل
          </Button>
        </fieldset>
        {conflict ? (
          <Alert tone="warning" announce="polite">
            اطلاعات حساب در این فاصله تغییر کرده است.
            <Button
              variant="outline"
              onClick={() => {
                setRevision(account.profileRevision ?? 0)
                setProfile(account.profile)
                action.clearError()
              }}
            >
              بارگذاری نسخهٔ جدید و کنار گذاشتن تغییرات
            </Button>
          </Alert>
        ) : action.error?.reason === 'network' ? (
          <Alert tone="error" announce="assertive">
            ذخیره تغییرات انجام نشد. برای تلاش مجدد، «ذخیره تغییرات» را بزنید.
          </Alert>
        ) : (
          <AuthError reason={action.error?.reason} />
        )}
        <div className="hf-account-actions">
          <Button
            type="submit"
            loading={action.pending}
            disabled={!dirty || invalid || conflict}
          >
            {action.pending ? 'در حال ذخیره…' : 'ذخیره تغییرات'}
          </Button>
          <Button
            variant="outline"
            disabled={action.pending}
            onClick={() =>
              void navigate(patientRoutes.account.path, { replace: true })
            }
          >
            انصراف
          </Button>
        </div>
      </form>
      <MobileRecovery
        open={recovery && blocker.state !== 'blocked'}
        onOpenChange={setRecovery}
      />
      <Dialog
        open={blocker.state === 'blocked'}
        onOpenChange={(open) => {
          if (!open) blocker.reset?.()
        }}
        title="تغییرات ذخیره نشده‌اند"
        description="اگر از صفحه خارج شوید، این ویرایش‌ها از دست می‌روند."
      >
        <div className="hf-account-actions">
          <Button variant="outline" onClick={() => blocker.reset?.()}>
            ادامه ویرایش
          </Button>
          <Button variant="destructive" onClick={() => blocker.proceed?.()}>
            خروج بدون ذخیره
          </Button>
        </div>
      </Dialog>
    </div>
  )
}
