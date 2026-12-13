import { useCallback, useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { ClipboardCheck, FileText, Shield } from 'lucide-react'
import { medicalPath, type MedicalDestination } from '@/app/routes'
import { Alert } from '@/components/feedback/Feedback'
import { Button } from '@/components/ui/Actions'
import { Checkbox } from '@/components/ui/Forms'
import { Icon } from '@/components/ui/Icon'
import { Dialog } from '@/components/ui/Overlays'
import { Card, HeroCard } from '@/components/ui/Surfaces'
import { useStageQuery } from '@/features/doctors/use-stage-query'
import type { ConsentBundle, ConsentDocument } from '@/services/medical-records'
import {
  ClinicalId,
  MedicalFeedback,
  MedicalRow,
  type MedicalProps,
} from './MedicalUI'

type Props = MedicalProps & {
  next: MedicalDestination
  assignment?: string
  section?: string
  requestId?: string
}

export function MedicalConsentPage(props: Props) {
  const { context, service, next, assignment, section, requestId } = props
  const load = useCallback(
    (signal: AbortSignal) => service.consent(context, signal),
    [context, service],
  )
  const { result, retry } = useStageQuery(load)
  const destination = medicalPath(next, context.subscriptionId, {
    assignment,
    section,
    request: requestId,
  })
  if (result?.kind === 'ready' && result.data.current)
    return <Navigate to={destination} replace />
  return (
    <div className="hf-med">
      {result?.kind === 'ready' ? (
        <ConsentContent
          key={result.data.version}
          {...props}
          bundle={result.data}
          destination={destination}
          refresh={retry}
        />
      ) : (
        <MedicalFeedback kind={result?.kind} retry={retry} />
      )}
    </div>
  )
}

function ConsentContent({
  bundle,
  destination,
  refresh,
  ...props
}: Props & {
  bundle: ConsentBundle
  destination: string
  refresh: () => void
}) {
  const { context, service } = props
  const [accepted, setAccepted] = useState(false)
  const [opened, setOpened] = useState<ConsentDocument>()
  const [issue, setIssue] = useState('')
  const [busy, setBusy] = useState(false)
  const pending = useRef<AbortController>(null)
  const navigate = useNavigate()
  const available =
    bundle.documents.some(
      ({ id, version }) => id === 'remote-care' && Boolean(version),
    ) &&
    bundle.documents.some(
      ({ id, version }) => id === 'health-data' && Boolean(version),
    )
  useEffect(() => () => pending.current?.abort(), [])

  async function accept() {
    if (!accepted || !available || pending.current) return
    const controller = new AbortController()
    pending.current = controller
    setBusy(true)
    setIssue('')
    try {
      const result = await service.accept(context, bundle, controller.signal)
      if (controller.signal.aborted) return
      if (result.kind === 'ready') void navigate(destination, { replace: true })
      else if (result.kind === 'conflict') {
        setAccepted(false)
        refresh()
      } else setIssue('ثبت رضایت انجام نشد. دوباره تلاش کنید.')
    } catch {
      if (!controller.signal.aborted)
        setIssue('ثبت رضایت انجام نشد. دوباره تلاش کنید.')
    } finally {
      if (pending.current === controller) pending.current = null
      if (!controller.signal.aborted) setBusy(false)
    }
  }

  return (
    <>
      <HeroCard className="hf-med-consent-hero" curve="subscription">
        <Icon icon={ClipboardCheck} size={24} />
        <p>
          پیش از تکمیل پرونده پزشکی، شرایط دریافت خدمات از راه دور و پردازش
          اطلاعات سلامت خود را مطالعه کنید.
        </p>
      </HeroCard>
      {bundle.updated && (
        <Alert tone="warning">متن رضایت‌نامه به‌روزرسانی شده است.</Alert>
      )}
      <div className="hf-med-stack">
        {bundle.documents.map((doc) => (
          <MedicalRow
            key={doc.id}
            icon={doc.id === 'remote-care' ? FileText : Shield}
            title={doc.title}
            description={
              <>
                مشاهده متن کامل · نسخه <ClinicalId id={doc.version} />
              </>
            }
            onClick={() => setOpened(doc)}
          />
        ))}
      </div>
      <Card className="hf-med-tint">
        <Checkbox
          label="رضایت‌نامه خدمات از راه دور و شرایط پردازش اطلاعات سلامت را مطالعه کرده‌ام و می‌پذیرم."
          disabled={!available || busy}
          checked={accepted}
          onChange={(event) => setAccepted(event.target.checked)}
        />
        <p className="text-hint hf-muted">الزامی برای ورود به فرم پزشکی</p>
      </Card>
      {issue && (
        <Alert tone="error" announce="assertive">
          {issue}
        </Alert>
      )}
      <Button
        className="hf-med-button"
        disabled={!accepted || !available}
        loading={busy}
        onClick={() => void accept()}
      >
        {busy ? 'در حال ثبت رضایت…' : 'پذیرش و ادامه'}
      </Button>
      <Alert tone="info">متن نمونه، نیازمند تأیید حقوقی و پزشکی.</Alert>
      <Dialog
        open={Boolean(opened)}
        onOpenChange={(open) => {
          if (!open) setOpened(undefined)
        }}
        title={opened?.title ?? 'متن رضایت‌نامه'}
      >
        {opened && (
          <div className="hf-med-stack">
            <p>
              نسخه <ClinicalId id={opened.version} />
            </p>
            <p>{opened.body}</p>
          </div>
        )}
      </Dialog>
    </>
  )
}
