import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ClipboardList, Cloud, Send } from 'lucide-react'
import { medicalPath, patientRoutes } from '@/app/routes'
import { Alert } from '@/components/feedback/Feedback'
import { Button } from '@/components/ui/Actions'
import { Icon } from '@/components/ui/Icon'
import { Dialog } from '@/components/ui/Overlays'
import { ProgressBar } from '@/components/ui/Progress'
import { Card, SectionHeader } from '@/components/ui/Surfaces'
import type {
  CompletionRequest,
  FieldDefinition,
  IntakeAssignment,
} from '@/services/medical-records'
import { persianNumber } from '@/utils/localization'
import { DynamicFields } from './DynamicFields'
import { fieldValue, fieldsOf, sectionsOf, completion } from './form-values'
import { Count, MedicalLink, type MedicalProps } from './MedicalUI'
import { useDraftLeaveWarning, useMedicalDraft } from './use-medical-draft'

const time = new Intl.DateTimeFormat('fa-IR', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Tehran',
})

export function IntakeEditor({
  service,
  context,
  assignment,
  request,
  sectionId,
  reload,
}: MedicalProps & {
  assignment: IntakeAssignment
  request?: CompletionRequest
  sectionId?: string
  reload: () => void
}) {
  const target = useMemo(
    () => ({
      assignmentId: assignment.id,
      templateVersion: assignment.template.version,
      requestId: request?.id,
    }),
    [assignment.id, assignment.template.version, request?.id],
  )
  const sections = sectionsOf(assignment.template)
  const allFields = request
    ? request.items.map(({ field, instruction }) =>
        instruction
          ? {
              ...field,
              description: [field.description, instruction]
                .filter(Boolean)
                .join(' · '),
            }
          : field,
      )
    : fieldsOf(assignment.template)
  const [step, setStep] = useState(() =>
    Math.max(
      0,
      sections.findIndex(
        ({ id }) => id === (sectionId ?? assignment.draft.sectionId),
      ),
    ),
  )
  const section = sections[step]
  const currentSection = request ? request.draft.sectionId : (section?.id ?? '')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [focus, setFocus] = useState('')
  const [confirm, setConfirm] = useState(false)
  const [submission, setSubmission] = useState<
    'idle' | 'sending' | 'uncertain' | 'failed'
  >('idle')
  const operation = useRef<string>(undefined)
  const pending = useRef<AbortController>(null)
  const navigate = useNavigate()
  const { values, change, persist, status, dirty, ack } = useMedicalDraft({
    service,
    context,
    target,
    initial: request?.draft ?? assignment.draft,
  })
  const busy = status === 'saving' || submission === 'sending'
  const blocked =
    status === 'conflict' ||
    status === 'denied' ||
    submission === 'uncertain' ||
    submission === 'sending'
  useDraftLeaveWarning(dirty)
  useEffect(() => () => pending.current?.abort(), [])
  useEffect(() => {
    if (status !== 'editing' || !dirty || blocked) return
    const timer = window.setTimeout(() => {
      void persist(currentSection)
    }, 800)
    return () => window.clearTimeout(timer)
  }, [blocked, currentSection, dirty, persist, status, values])
  useEffect(() => {
    if (!focus) return
    const field = document.querySelector<HTMLElement>(
      '[data-med-field="' + CSS.escape(focus) + '"]',
    )
    field?.scrollIntoView({ block: 'center' })
    field
      ?.querySelector<HTMLElement>('input, textarea, button')
      ?.focus({ preventScroll: true })
  }, [focus, step])

  function validate(fields: readonly FieldDefinition[]) {
    const issues = Object.fromEntries(
      fields.flatMap((field) => {
        const { error } = fieldValue(field, values[field.id])
        return error ? [[field.id, error]] : []
      }),
    )
    setErrors(issues)
    const first = Object.keys(issues)[0]
    if (first && !request) {
      const index = sections.findIndex(({ fields }) =>
        fields.some(({ id }) => id === first),
      )
      if (index >= 0) setStep(index)
    }
    setFocus(first ?? '')
    return !first
  }

  async function move(next: number) {
    const destination = sections[next]
    if (!destination || (next > step && !validate(section?.fields ?? [])))
      return
    if (await persist(destination.id)) {
      setStep(next)
      setErrors({})
      window.scrollTo(0, 0)
    }
  }

  async function exit() {
    if (!dirty || (await persist(currentSection)))
      void navigate(
        medicalPath(
          request ? 'medicalReview' : 'medicalRecord',
          assignment.subscriptionId,
        ),
      )
  }

  async function send(reconcile = false) {
    if (pending.current) return
    setConfirm(false)
    const controller = new AbortController()
    pending.current = controller
    const key = (operation.current ??= crypto.randomUUID())
    setSubmission('sending')
    try {
      const saved = reconcile || !dirty ? ack : await persist(currentSection)
      if (controller.signal.aborted) return
      if (!saved) {
        setSubmission('idle')
        return
      }
      const result = reconcile
        ? await service.submission(context, key, controller.signal)
        : await service.submit(
            context,
            { ...target, operation: key, expectedRevision: saved.revision },
            controller.signal,
          )
      if (controller.signal.aborted) return
      if (result.kind === 'ready') {
        void navigate(medicalPath('medicalReview', assignment.subscriptionId), {
          replace: true,
        })
      } else {
        setSubmission(
          result.kind === 'uncertain' ||
            (reconcile && result.kind !== 'unavailable')
            ? 'uncertain'
            : 'failed',
        )
      }
    } catch {
      if (!controller.signal.aborted) setSubmission('uncertain')
    } finally {
      if (pending.current === controller) pending.current = null
    }
  }

  if (!section && !request)
    return <Alert tone="warning">بخش قابل تکمیلی در این فرم وجود ندارد.</Alert>
  const required = completion(allFields, ack, true)
  const requestReady =
    request &&
    allFields.length > 0 &&
    allFields.every(
      (field) => !fieldValue(field, ack.answers[field.id]?.value).error,
    ) &&
    !dirty
  const last = step === sections.length - 1
  return (
    <>
      {!request && (
        <>
          <p className="hf-muted">لطفاً اطلاعات درخواستی را با دقت وارد کنید.</p>
          <p className="text-name">
            مرحله {persianNumber.format(step + 1)} از{' '}
            {persianNumber.format(sections.length)}
          </p>
          <ol className="hf-med-steps" aria-label="مرحله‌های فرم">
            {sections.map(({ id, title }, index) => (
              <li key={id} aria-current={index === step ? 'step' : undefined}>
                <span>{persianNumber.format(index + 1)}</span>
                {title}
              </li>
            ))}
          </ol>
        </>
      )}
      <Card className="hf-med-field-card">
        <SectionHeader
          title={request ? 'موارد درخواستی' : section?.title}
          action={<Icon icon={ClipboardList} size={24} />}
        />
        <fieldset disabled={blocked}>
          <DynamicFields
            service={service}
            context={context}
            fields={request ? allFields : (section?.fields ?? [])}
            values={values}
            prior={ack.answers}
            errors={errors}
            target={target}
            checklist={Boolean(request)}
            onChange={(id, value) => {
              change(id, value)
              setErrors((previous) => ({ ...previous, [id]: '' }))
            }}
          />
        </fieldset>
      </Card>
      {!request && required.total > 0 && (
        <Card className="hf-med-progress">
          <ProgressBar
            label="پیشرفت تکمیل فرم"
            value={required.done}
            max={required.total}
            valueText={
              persianNumber.format(required.done) +
              ' از ' +
              persianNumber.format(required.total) +
              ' فیلد ضروری ذخیره شده'
            }
          />
        </Card>
      )}
      {request && (
        <Alert tone="info">
          اطلاعات ثبت‌شدهٔ قبلی حفظ شده است. فقط موارد درخواستی نیاز به تکمیل
          دارند.
        </Alert>
      )}
      <p className="hf-med-save-status text-hint" role="status">
        <Icon icon={Cloud} size={16} />
        {status === 'saving'
          ? 'در حال ذخیره…'
          : status === 'saved'
            ? 'ذخیره شد' +
              (ack.acknowledgedAt
                ? ' · ' + time.format(new Date(ack.acknowledgedAt))
                : '')
            : status === 'failed'
              ? 'ذخیره انجام نشد.'
              : status === 'denied'
                ? 'دسترسی ذخیرهٔ پرونده برقرار نیست.'
                : status === 'conflict'
                  ? 'اطلاعات در دستگاه دیگری تغییر کرده است. تغییرات را بررسی کنید.'
                  : dirty
                    ? 'تغییرات ذخیره نشده'
                    : 'فرم آمادهٔ تکمیل است.'}
      </p>
      {status === 'failed' && (
        <Button variant="outline" onClick={() => void persist(currentSection)}>
          تلاش مجدد
        </Button>
      )}
      {status === 'conflict' && (
        <Button
          variant="outline"
          onClick={() => {
            if (
              window.confirm(
                'نسخهٔ ثبت‌شده دوباره بارگیری می‌شود. تغییرات تأییدنشدهٔ فعلی کنار گذاشته می‌شود.',
              )
            )
              reload()
          }}
        >
          بارگیری نسخهٔ ثبت‌شده
        </Button>
      )}
      {submission === 'uncertain' && (
        <Alert tone="warning" title="نتیجهٔ ارسال هنوز مشخص نیست">
          <Button variant="outline" onClick={() => void send(true)}>
            بررسی نتیجهٔ ارسال
          </Button>
        </Alert>
      )}
      {submission === 'failed' && (
        <Alert tone="warning">
          ارسال اطلاعات انجام نشد. وضعیت پرونده را بررسی و دوباره تلاش کنید.
        </Alert>
      )}
      <div className={request ? 'hf-med-stack' : 'hf-med-actions'}>
        {!request && step > 0 && (
          <Button
            variant="outline"
            disabled={busy || blocked}
            onClick={() => void move(step - 1)}
          >
            مرحله قبل
          </Button>
        )}
        {!request && !last ? (
          <Button
            disabled={busy || blocked}
            onClick={() => void move(step + 1)}
          >
            مرحله بعدی
          </Button>
        ) : (
          <Button
            disabled={busy || blocked || Boolean(request && !requestReady)}
            onClick={() => {
              if (validate(allFields)) setConfirm(true)
            }}
          >
            <Icon icon={Send} />
            {request ? 'ارسال اطلاعات تکمیلی' : 'ارسال پرونده برای بررسی'}
          </Button>
        )}
        {!request ? (
          <Button
            variant="outline"
            disabled={busy || blocked}
            onClick={() => void exit()}
          >
            ذخیره و خروج
          </Button>
        ) : (
          <MedicalLink to={patientRoutes.care.path}>
            بازگشت به مراقبت من
          </MedicalLink>
        )}
      </div>
      {request && (
        <p className="text-hint">
          <Count
            done={
              allFields.filter(
                (field) =>
                  fieldValue(field, ack.answers[field.id]?.value).value !==
                  undefined,
              ).length
            }
            total={allFields.length}
          />{' '}
          مورد ثبت‌شده
        </p>
      )}
      <Dialog
        open={confirm}
        onOpenChange={setConfirm}
        title={request ? 'تأیید ارسال اطلاعات تکمیلی' : 'تأیید ارسال پرونده'}
      >
        <div className="hf-med-stack">
          <p>اطلاعات پس از ارسال در صف بررسی قرار می‌گیرند.</p>
          <Button onClick={() => void send()} disabled={busy}>
            ارسال برای بررسی
          </Button>
          <Button variant="outline" onClick={() => setConfirm(false)}>
            بازگشت به فرم
          </Button>
        </div>
      </Dialog>
    </>
  )
}
