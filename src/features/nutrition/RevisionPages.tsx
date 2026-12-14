import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CalendarDays,
  CircleCheck,
  CookingPot,
  FileText,
  Leaf,
  Luggage,
  Pencil,
  ShoppingBasket,
} from 'lucide-react'
import { nutritionPath, patientRoutes, usePatientLinkState } from '@/app/routes'
import { Alert } from '@/components/feedback/Feedback'
import { Button, ButtonLink } from '@/components/ui/Actions'
import { FormField, RadioGroup, Textarea } from '@/components/ui/Forms'
import { Icon } from '@/components/ui/Icon'
import { Card, HeroCard, SectionHeader } from '@/components/ui/Surfaces'
import { BalanceText, CareDate } from '@/features/subscriptions/SubscriptionUI'
import {
  revisionReasons,
  type NutritionError,
  type NutritionLibrary,
  type RevisionReason,
  type RevisionRequest,
} from '@/services/nutrition'
import {
  NutritionFeedback,
  NutritionHeroArt,
  NutritionLink,
  TeamLink,
  VersionLabel,
} from './NutritionUI'
import {
  nutritionErrorCopy,
  useNutritionQuery,
  type NutritionContext,
} from './nutrition-view-state'

const reasons: readonly RevisionReason[] = [
  'intolerance',
  'hunger',
  'travel',
  'unavailable',
]
const icons = {
  intolerance: Leaf,
  hunger: CookingPot,
  travel: Luggage,
  unavailable: ShoppingBasket,
}
const reasonOptions = reasons.map((reason) => ({
  value: reason,
  label: (
    <>
      <Icon icon={icons[reason]} />
      {revisionReasons[reason]}
    </>
  ),
}))

export function RevisionPage({
  service,
  scope,
  versionId,
}: NutritionContext & { versionId: string }) {
  const navigate = useNavigate()
  const load = useCallback(
    (signal: AbortSignal) => service.library(scope, signal),
    [service, scope],
  )
  const { result, retry } = useNutritionQuery(service, load)
  const [reason, setReason] = useState('')
  const [explanation, setExplanation] = useState('')
  const [error, setError] = useState<NutritionError>()
  const [checking, setChecking] = useState(false)
  const [uncertain, setUncertain] = useState<string>()
  const inFlight = useRef<AbortController | null>(null)

  useEffect(
    () => () => {
      inFlight.current?.abort()
      inFlight.current = null
    },
    [scope, service],
  )

  const dirty = Boolean(reason || explanation)
  useEffect(() => {
    if (!dirty) return
    const warn = (event: Event) => {
      if (!window.confirm('تغییرات ارسال نشده‌اند. از صفحه خارج می‌شوید؟'))
        event.preventDefault()
    }
    const beforeUnload = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('hf:before-back', warn)
    window.addEventListener('beforeunload', beforeUnload)
    return () => {
      window.removeEventListener('hf:before-back', warn)
      window.removeEventListener('beforeunload', beforeUnload)
    }
  }, [dirty])

  const data = result?.kind === 'ready' ? result.data : undefined
  const operation = data?.unconfirmed?.operation ?? uncertain
  const period = data?.period
  const current = data?.current
  const stale = current?.id !== versionId || error === 'stale'
  const exhausted =
    period?.revisions.kind === 'known' && period.revisions.remaining === 0
  const editable = Boolean(
    period?.access.requestRevision &&
    current?.document.available &&
    !stale &&
    !operation,
  )
  const canSend =
    editable &&
    data?.connected &&
    reasons.some((item) => item === reason) &&
    Boolean(explanation.trim())

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!period || inFlight.current || (!canSend && !operation)) return
    const attempt = operation ?? crypto.randomUUID()
    const controller = new AbortController()
    inFlight.current = controller
    setChecking(true)
    setError(undefined)
    try {
      const ownedScope = { ...scope, subscriptionId: period.id }
      const response = operation
        ? await service.reconcile(ownedScope, attempt, controller.signal)
        : await service.submit(
            ownedScope,
            {
              versionId,
              operation: attempt,
              reason: reason as RevisionReason,
              explanation,
            },
            controller.signal,
          )
      if (controller.signal.aborted) return
      if (response.kind === 'ready') {
        void navigate(
          nutritionPath(
            'nutritionRevisionStatus',
            response.data.subscriptionId,
            response.data.id,
          ),
          { replace: true },
        )
      } else if (operation && response.kind === 'unavailable') {
        setUncertain(undefined)
        retry()
        setError('network')
      } else {
        if (response.kind === 'uncertain') {
          setUncertain(attempt)
          retry()
        }
        setError(response.kind)
      }
    } catch {
      if (!controller.signal.aborted) {
        setUncertain(attempt)
        setError('uncertain')
      }
    } finally {
      if (!controller.signal.aborted) {
        inFlight.current = null
        setChecking(false)
      }
    }
  }

  if (!data || !period)
    return (
      <NutritionFeedback
        kind={result?.kind === 'ready' ? undefined : result?.kind}
        retry={retry}
        subscription={scope.subscriptionId}
      />
    )

  const doctor = period.purchase.doctor
  return (
    <>
      <p className="hf-nut-lead">
        دلیل درخواست و توضیحات خود را برای تیم درمان وارد کنید.
      </p>
      <HeroCard className="hf-nut-summary" curve={false}>
        <NutritionHeroArt />
        <div className="hf-nut-row-title">
          <span className="hf-nut-symbol">
            <Icon icon={FileText} />
          </span>
          <div>
            <h2 className="text-section">
              {current && !stale ? (
                <>
                  برنامهٔ غذایی <VersionLabel version={current.version} />
                </>
              ) : (
                'برنامهٔ غذایی'
              )}
            </h2>
            <p>
              {doctor.name} · {doctor.title}
            </p>
            {current && !stale && (
              <p className="hf-nut-issue">
                <Icon icon={CalendarDays} size={16} />
                صدور <CareDate value={current.publication.at} />
              </p>
            )}
          </div>
        </div>
        <span className="hf-nut-summary-balance">
          <Icon icon={Pencil} /> سهمیهٔ اصلاح{' '}
          <BalanceText balance={period.revisions} />
        </span>
      </HeroCard>
      {stale && (
        <Alert
          tone="warning"
          title={
            current
              ? nutritionErrorCopy.stale
              : 'برنامهٔ فعلی برای اصلاح در دسترس نیست.'
          }
        />
      )}
      {stale && current?.document.available && (
        <div className="hf-nut-actions">
          <NutritionLink
            destination="nutritionViewer"
            subscription={period.id}
            id={current.id}
            primary
          >
            مشاهدهٔ نسخهٔ فعلی
          </NutritionLink>
          <NutritionLink subscription={period.id}>
            برنامه‌های غذایی
          </NutritionLink>
        </div>
      )}
      {exhausted && (
        <Alert tone="neutral" title={nutritionErrorCopy.exhausted} />
      )}
      {!stale && !exhausted && !editable && !operation && (
        <Alert
          tone="neutral"
          title="درخواست اصلاح برای این دوره در دسترس نیست."
        />
      )}
      {!data.connected && (
        <Alert tone="warning" title={nutritionErrorCopy.offline} />
      )}
      {(editable || operation) && (
        <form className="hf-nut-form" onSubmit={(event) => void send(event)}>
          <Card className="hf-nut-form-card">
            <RadioGroup
              legend="دلیل درخواست اصلاح"
              options={reasonOptions}
              value={reason}
              onValueChange={setReason}
              required={!operation}
              disabled={checking || Boolean(operation)}
            />
            <FormField label="توضیحات شما" required>
              {(field) => (
                <Textarea
                  {...field}
                  value={explanation}
                  onChange={(event) => setExplanation(event.target.value)}
                  rows={4}
                  disabled={checking || Boolean(operation)}
                />
              )}
            </FormField>
          </Card>
          <Alert tone="neutral" className="hf-nut-revision-notice">
            سهمیه با ثبت درخواست تغییر نمی‌کند. انتشار اصلاح یک واحد کم می‌کند.
            اصلاح خطای پزشک از سهمیه کم نمی‌کند.
          </Alert>
          {(error || operation) && (
            <Alert
              tone="error"
              announce="assertive"
              title={nutritionErrorCopy[error ?? 'uncertain']}
            />
          )}
          <div className="hf-nut-actions hf-nut-form-actions">
            {period.access.sendTherapeuticMessage && (
              <TeamLink subscription={period.id} />
            )}
            <Button
              type="submit"
              loading={checking}
              disabled={operation ? !data.connected : !canSend}
            >
              {operation ? 'بررسی وضعیت ثبت' : 'ثبت درخواست اصلاح'}
            </Button>
          </div>
        </form>
      )}
      {!editable && !operation && period.access.sendTherapeuticMessage && (
        <TeamLink subscription={period.id} />
      )}
    </>
  )
}

export function RevisionStatus({
  data,
  request,
}: {
  data: NutritionLibrary
  request: RevisionRequest
}) {
  const { period, current } = data
  const origin = usePatientLinkState()
  const published = Boolean(request.publishedVersionId)
  const result = [current, ...data.previous].find(
    (plan) => plan?.id === request.publishedVersionId,
  )
  return (
    <>
      <HeroCard className="hf-nut-result" curve="subscription">
        <span className="hf-nut-symbol">
          <Icon icon={published ? FileText : CircleCheck} size={24} />
        </span>
        <div>
          <h2 className="text-section">
            {published
              ? 'نتیجهٔ درخواست اصلاح منتشر شده است.'
              : 'درخواست اصلاح رژیم شما ثبت شد.'}
          </h2>
          {!published && (
            <p>درخواست شما برای بررسی به تیم درمان ارسال شده است.</p>
          )}
          {result && (
            <p>
              برنامهٔ اصلاح‌شده · <VersionLabel version={result.version} />
            </p>
          )}
        </div>
      </HeroCard>

      <Card className="hf-nut-request-detail">
        <SectionHeader title="جزئیات درخواست" />
        <dl>
          <div>
            <dt>شناسهٔ درخواست</dt>
            <dd>
              <bdi>{request.id}</bdi>
            </dd>
          </div>
          <div>
            <dt>تاریخ ثبت</dt>
            <dd>
              <CareDate value={request.submittedAt} />
            </dd>
          </div>
          <div>
            <dt>برنامهٔ درخواستی</dt>
            <dd>
              <VersionLabel version={request.requestedVersion} />
            </dd>
          </div>
          <div>
            <dt>پزشک</dt>
            <dd>
              {request.doctor.name}
              <span className="text-meta hf-muted">{request.doctor.title}</span>
            </dd>
          </div>
          <div>
            <dt>دلیل اصلاح</dt>
            <dd>{revisionReasons[request.reason]}</dd>
          </div>
          <div data-explanation>
            <dt>توضیحات شما</dt>
            <dd>{request.explanation}</dd>
          </div>
        </dl>
      </Card>
      <Card compact className="hf-nut-result-balance">
        <Icon icon={Pencil} />
        <div>
          <h2 className="text-name">سهمیهٔ فعلی اصلاح</h2>
          <BalanceText balance={period.revisions} />
        </div>
      </Card>
      {!published && (
        <Alert tone="neutral" className="hf-nut-revision-notice">
          ثبت درخواست سهمیهٔ اصلاح را تغییر نداده است.
        </Alert>
      )}
      <div className="hf-nut-actions hf-nut-result-actions">
        {current?.document.available && (
          <NutritionLink
            destination="nutritionViewer"
            subscription={period.id}
            id={current.id}
            primary
          >
            مشاهدهٔ برنامهٔ فعلی
          </NutritionLink>
        )}
        <ButtonLink
          variant="outline"
          to={patientRoutes.care.path}
          state={origin}
        >
          بازگشت به مراقبت من
        </ButtonLink>
      </div>
    </>
  )
}
