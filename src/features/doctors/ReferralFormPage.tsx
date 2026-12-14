import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ClipboardList,
  Coins,
  Dumbbell,
  Ellipsis,
  Headset,
  HeartPulse,
  Scale,
  Target,
  UsersRound,
} from 'lucide-react'
import { referralPath, usePatientLinkState } from '@/app/routes'
import { Alert } from '@/components/feedback/Feedback'
import { Button } from '@/components/ui/Actions'
import { FormField, Select, Textarea } from '@/components/ui/Forms'
import { Icon } from '@/components/ui/Icon'
import type { Goal } from '@/services/authentication'
import type {
  ReferralInput,
  ReferralService,
  ReferralSubmission,
} from '@/services/referral'
import { goalNames } from '@/utils/profile-goals'

const goalIcons = {
  'weight-loss': Scale,
  'weight-gain': Scale,
  sports: Dumbbell,
  metabolic: HeartPulse,
  bariatric: ClipboardList,
  other: Ellipsis,
}
const emptyInput: ReferralInput = {
  goal: '',
  conditions: '',
  budget: '',
  gender: '',
}

export function ReferralFormPage({
  accountId,
  service,
}: {
  accountId: string
  service: ReferralService
}) {
  const navigate = useNavigate()
  const origin = usePatientLinkState()
  const [values, setValues] = useState(emptyInput)
  const [pending, setPending] = useState(false)
  const [result, setResult] = useState<ReferralSubmission>()
  const [reconcileError, setReconcileError] = useState('')
  const form = useRef<HTMLFormElement>(null)
  const attempt = useRef<string>(undefined)
  const active = useRef<AbortController>(null)
  const config = service.configuration
  const invalid = result?.kind === 'invalid' ? result.fields : undefined
  const uncertain = result?.kind === 'uncertain'

  useEffect(() => () => active.current?.abort(), [])
  useEffect(() => {
    if (invalid)
      form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [invalid])

  function update<K extends keyof ReferralInput>(
    key: K,
    value: ReferralInput[K],
  ) {
    setValues((previous) => ({ ...previous, [key]: value }))
    if (invalid?.[key])
      setResult({ kind: 'invalid', fields: { ...invalid, [key]: undefined } })
  }

  async function submit(reconcile = false) {
    if (active.current || (uncertain && !reconcile)) return
    const controller = new AbortController()
    active.current = controller
    attempt.current ??= crypto.randomUUID()
    setPending(true)
    setReconcileError('')
    if (!reconcile) setResult(undefined)
    try {
      const currentAttempt = attempt.current
      const next = reconcile
        ? await service.reconcile(accountId, currentAttempt, controller.signal)
        : await service.submit(
            accountId,
            currentAttempt,
            values,
            controller.signal,
          )
      if (controller.signal.aborted) return
      if (next.kind === 'ready') {
        void navigate(referralPath('referralStatus', next.data.id), {
          state: origin,
        })
      } else if (reconcile && next.kind !== 'unavailable') {
        setReconcileError('بررسی وضعیت انجام نشد. دوباره وضعیت را بررسی کنید.')
      } else if (next.kind === 'unavailable') {
        setResult({ kind: 'network' })
      } else {
        setResult(next)
      }
    } catch {
      if (!controller.signal.aborted) {
        if (reconcile)
          setReconcileError(
            'بررسی وضعیت انجام نشد. دوباره وضعیت را بررسی کنید.',
          )
        else setResult({ kind: 'uncertain' })
      }
    } finally {
      active.current = null
      if (!controller.signal.aborted) setPending(false)
    }
  }

  const goalLegend = 'هدف اصلی شما چیست؟'
  const genderLegend = 'ترجیح جنسیت پزشک'
  return (
    <div className="hf-stage">
      <div className="hf-referral-intro">
        <Icon icon={Headset} size={24} />
        <p>
          با پاسخ به چند سؤال کوتاه، کارشناسان هیل‌فیت برای انتخاب پزشک
          راهنمایی‌تان می‌کنند.
        </p>
      </div>

      <form
        className="hf-referral-form"
        ref={form}
        onSubmit={(event) => {
          event.preventDefault()
          void submit()
        }}
      >
        <fieldset
          disabled={pending || uncertain}
          aria-describedby={invalid?.goal ? 'referral-goal-error' : undefined}
        >
          <legend>
            <Icon icon={Target} /> {goalLegend}
            {config.required.includes('goal') && ' *'}
          </legend>
          <div className="hf-referral-goals">
            {config.goals.map((goal: Goal) => (
              <label key={goal} className="hf-referral-choice">
                <input
                  aria-invalid={Boolean(invalid?.goal) || undefined}
                  aria-describedby={
                    invalid?.goal ? 'referral-goal-error' : undefined
                  }
                  type="radio"
                  name="goal"
                  value={goal}
                  checked={values.goal === goal}
                  onChange={() => update('goal', goal)}
                />
                <span>
                  <Icon icon={goalIcons[goal]} size={24} /> {goalNames[goal]}
                </span>
              </label>
            ))}
          </div>
          {invalid?.goal && (
            <p className="hf-stage-field-error" id="referral-goal-error">
              {invalid.goal}
            </p>
          )}
        </fieldset>

        <FormField
          label={
            <>
              <Icon icon={ClipboardList} /> شرایط خاص
            </>
          }
          error={invalid?.conditions}
        >
          {(field) => (
            <Textarea
              {...field}
              rows={2}
              placeholder="اگر نکته‌ای برای انتخاب پزشک دارید، بنویسید."
              value={values.conditions}
              disabled={pending || uncertain}
              onChange={(event) =>
                update('conditions', event.currentTarget.value)
              }
            />
          )}
        </FormField>

        <FormField
          label={
            <>
              <Icon icon={Coins} /> بودجه مدنظر شما
            </>
          }
          error={invalid?.budget}
          required={config.required.includes('budget')}
        >
          {(field) => (
            <Select
              {...field}
              required={false}
              value={values.budget}
              disabled={pending || uncertain}
              onChange={(event) => update('budget', event.currentTarget.value)}
            >
              <option value="">انتخاب بودجه به تومان</option>
              {config.budgets.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </Select>
          )}
        </FormField>

        <fieldset
          disabled={pending || uncertain}
          aria-describedby={
            invalid?.gender ? 'referral-gender-error' : undefined
          }
        >
          <legend>
            <Icon icon={UsersRound} /> {genderLegend}
            {config.required.includes('gender') && ' *'}
          </legend>
          <div className="hf-referral-genders">
            {config.genders.map(({ id, label }) => (
              <label key={id} className="hf-referral-choice">
                <input
                  aria-invalid={Boolean(invalid?.gender) || undefined}
                  aria-describedby={
                    invalid?.gender ? 'referral-gender-error' : undefined
                  }
                  type="radio"
                  name="gender"
                  value={id}
                  checked={values.gender === id}
                  onChange={() => update('gender', id)}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
          {invalid?.gender && (
            <p className="hf-stage-field-error" id="referral-gender-error">
              {invalid.gender}
            </p>
          )}
        </fieldset>

        {uncertain ? (
          <Alert
            tone="warning"
            announce="assertive"
            title="نتیجهٔ ثبت درخواست هنوز مشخص نیست"
          >
            {reconcileError && <p role="status">{reconcileError}</p>}
            <Button
              type="button"
              variant="outline"
              loading={pending}
              onClick={() => void submit(true)}
            >
              بررسی وضعیت ثبت
            </Button>
          </Alert>
        ) : (
          <>
            {result?.kind === 'network' && (
              <Alert
                tone="error"
                announce="assertive"
                title="ثبت درخواست انجام نشد"
              >
                می‌توانید دوباره تلاش کنید.
              </Alert>
            )}
            {result?.kind === 'offline' && (
              <Alert
                tone="warning"
                announce="assertive"
                title="اتصال اینترنت برقرار نیست"
              >
                پس از اتصال دوباره تلاش کنید.
              </Alert>
            )}
            {result?.kind === 'forbidden' && (
              <Alert
                tone="error"
                announce="assertive"
                title="دسترسی به ثبت درخواست امکان‌پذیر نیست"
              />
            )}
            {invalid && Object.values(invalid).some(Boolean) && (
              <Alert tone="error" announce="assertive">
                موارد مشخص‌شده را بررسی کنید.
              </Alert>
            )}
            <Button
              type="submit"
              loading={pending}
              disabled={result?.kind === 'forbidden'}
            >
              {pending
                ? 'در حال ثبت درخواست…'
                : result?.kind === 'network'
                  ? 'تلاش مجدد'
                  : 'ثبت درخواست راهنمایی'}
            </Button>
          </>
        )}
        <p className="hf-referral-free">
          برای ثبت درخواست، نیازی به خرید اشتراک نیست.
        </p>
      </form>
    </div>
  )
}
import './doctors.css'
