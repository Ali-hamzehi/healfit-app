import { useCallback, useEffect, useRef, useState } from 'react'
import { Eye, File, FileImage, FileText, UploadCloud } from 'lucide-react'
import {
  Alert,
  EmptyState,
  LoadingIndicator,
} from '@/components/feedback/Feedback'
import { Button } from '@/components/ui/Actions'
import { FilePicker, FormField, Input, Select } from '@/components/ui/Forms'
import { Icon } from '@/components/ui/Icon'
import { BottomSheet, Dialog } from '@/components/ui/Overlays'
import { Card, SectionHeader } from '@/components/ui/Surfaces'
import type {
  DocumentCategory,
  DraftTarget,
  MedicalDocument,
} from '@/services/medical-records'
import { persianNumber, toPersianDigits } from '@/utils/localization'
import { useStageQuery } from '@/features/doctors/use-stage-query'
import { medicalFileAccept, prepareMedicalFile } from './document-files'
import { useDraftLeaveWarning } from './use-medical-draft'
import {
  HistoricNotice,
  MedicalFeedback,
  MedicalRow,
  type MedicalProps,
} from './MedicalUI'

const categories: Readonly<Record<DocumentCategory, string>> = {
  lab: 'آزمایش',
  body: 'آنالیز بدن',
  imaging: 'تصویربرداری',
  prescription: 'نسخه',
  other: 'سایر',
}
const controls = Object.entries(categories) as [DocumentCategory, string][]
const fileErrors = {
  type: 'فرمت فایل مجاز نیست.',
  size: 'حجم فایل بیشتر از ۱۰ مگابایت است.',
  processing: 'فایل قابل پردازش نیست.',
}
const uploadWarning =
  'مدرک هنوز بارگذاری نشده است. فایل انتخاب‌شده کنار گذاشته شود؟'

export function MedicalUpload({
  service,
  context,
  binding,
  fixedCategory,
  onRegistered,
  label = 'افزودن مدرک پزشکی',
}: MedicalProps & {
  binding?: DraftTarget & { fieldId: string }
  fixedCategory?: DocumentCategory
  onRegistered: (doc: MedicalDocument) => void
  label?: string
}) {
  const [open, setOpen] = useState(false)
  const [category, setCategory] = useState<DocumentCategory>(
    fixedCategory ?? 'lab',
  )
  const [date, setDate] = useState('')
  const [file, setFile] = useState<File>()
  const [prepared, setPrepared] = useState<Blob>()
  const [phase, setPhase] = useState<
    'idle' | 'preparing' | 'uploading' | 'failed'
  >('idle')
  const [error, setError] = useState('')
  const operation = useRef<string>(undefined)
  const inFlight = useRef<AbortController>(null)
  const selection = useRef(0)
  const busy = phase === 'preparing' || phase === 'uploading'
  useDraftLeaveWarning(open && Boolean(file), uploadWarning)
  useEffect(
    () => () => {
      inFlight.current?.abort()
      selection.current++
    },
    [],
  )

  function reset(newOpen: boolean) {
    if (busy) return
    if (!newOpen && file && !window.confirm(uploadWarning)) return
    setOpen(newOpen)
    if (!newOpen) {
      setPhase('idle')
      setFile(undefined)
      setPrepared(undefined)
      setDate('')
      setError('')
      operation.current = undefined
    }
  }

  async function selectFile(next?: File) {
    const selected = ++selection.current
    setFile(next)
    setPrepared(undefined)
    setError('')
    operation.current = undefined
    setPhase(next ? 'preparing' : 'idle')
    if (!next) return
    const result = await prepareMedicalFile(next).catch(() => ({
      kind: 'processing' as const,
    }))
    if (selected !== selection.current) return
    if (result.kind === 'ready') setPrepared(result.blob)
    else setError(fileErrors[result.kind])
    setPhase('idle')
  }

  async function send() {
    if (!prepared || inFlight.current) return
    const controller = new AbortController()
    inFlight.current = controller
    setPhase('uploading')
    setError('')
    try {
      const result = await service.upload(
        context,
        {
          binding,
          category,
          date,
          file: prepared,
          operation: (operation.current ??= crypto.randomUUID()),
        },
        controller.signal,
      )
      if (controller.signal.aborted) return
      if (result.kind === 'ready') {
        onRegistered(result.data)
        setFile(undefined)
        setPrepared(undefined)
        setDate('')
        operation.current = undefined
        setPhase('idle')
        setOpen(false)
      } else {
        setPhase('failed')
        setError(
          result.kind === 'invalid'
            ? 'اعتبار فایل یا تاریخ مدرک را بررسی کنید.'
            : result.kind === 'forbidden' || result.kind === 'consent'
              ? 'دسترسی ثبت این مدرک در دسترس نیست.'
              : 'بارگذاری انجام نشد. می‌توانید دوباره تلاش کنید.',
        )
      }
    } catch {
      if (!controller.signal.aborted) {
        setPhase('failed')
        setError('بارگذاری انجام نشد. می‌توانید دوباره تلاش کنید.')
      }
    } finally {
      if (inFlight.current === controller) inFlight.current = null
    }
  }

  return (
    <>
      <Button className="hf-med-button" onClick={() => reset(true)}>
        <Icon icon={UploadCloud} />
        {label}
      </Button>
      <BottomSheet
        open={open}
        onOpenChange={reset}
        title={label}
        dismissible={!busy}
      >
        <form
          className="hf-med-stack"
          onSubmit={(event) => {
            event.preventDefault()
            void send()
          }}
        >
          <p>JPG، PNG یا PDF · حداکثر ۱۰ مگابایت</p>
          {!fixedCategory && (
            <FormField label="دستهٔ مدرک">
              {(control) => (
                <Select
                  {...control}
                  disabled={busy}
                  value={category}
                  onChange={(event) => {
                    const value = event.target.value
                    if (Object.hasOwn(categories, value)) {
                      setCategory(value as DocumentCategory)
                      operation.current = undefined
                    }
                  }}
                >
                  {controls.map(([id, name]) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </Select>
              )}
            </FormField>
          )}
          <FormField label="تاریخ مدرک" hint="اختیاری · نمونه ۱۴۰۵/۰۹/۲۰">
            {(control) => (
              <Input
                {...control}
                disabled={busy}
                value={date}
                inputMode="numeric"
                onChange={(event) => {
                  setDate(event.target.value)
                  operation.current = undefined
                }}
              />
            )}
          </FormField>
          <FormField
            label="انتخاب فایل"
            hint="فقط فایل ساختگی برای آزمون انتخاب کنید."
            error={error || undefined}
            required
          >
            {(control) => (
              <FilePicker
                {...control}
                accept={medicalFileAccept}
                disabled={phase === 'uploading'}
                onChange={(event) => void selectFile(event.target.files?.[0])}
                caption={file?.name ?? 'فایلی انتخاب نشده است'}
                label={
                  <>
                    <Icon icon={UploadCloud} />
                    انتخاب فایل
                  </>
                }
              />
            )}
          </FormField>
          {busy && (
            <LoadingIndicator
              label={
                phase === 'preparing'
                  ? 'در حال بررسی فایل…'
                  : 'در حال بارگذاری…'
              }
            />
          )}
          {phase !== 'uploading' && (
            <Button type="submit" disabled={busy || !prepared}>
              {phase === 'failed' ? 'تلاش مجدد' : 'ثبت مدرک'}
            </Button>
          )}
        </form>
      </BottomSheet>
    </>
  )
}

function PreviewContent({
  service,
  context,
  doc,
}: MedicalProps & { doc: MedicalDocument }) {
  const [url, setUrl] = useState<string>()
  const load = useCallback(
    (signal: AbortSignal) => service.preview(context, doc.id, signal),
    [context, doc.id, service],
  )
  const { result, retry } = useStageQuery(load)
  const blob = result?.kind === 'ready' ? result.data : undefined
  useEffect(() => {
    if (!blob) return
    const temporary = URL.createObjectURL(blob)
    // The effect owns the temporary file for this opened preview.
    const frame = requestAnimationFrame(() => setUrl(temporary))
    return () => {
      cancelAnimationFrame(frame)
      URL.revokeObjectURL(temporary)
    }
  }, [blob])
  if (result?.kind !== 'ready')
    return <MedicalFeedback kind={result?.kind} retry={retry} />
  if (!url) return <LoadingIndicator />
  return doc.type === 'application/pdf' ? (
    <a
      className="hf-button"
      target="_blank"
      rel="noopener noreferrer"
      href={url}
    >
      بازکردن فایل PDF
    </a>
  ) : (
    <img className="hf-med-preview" src={url} alt={doc.title} />
  )
}

export function DocumentLibrary({
  service,
  context,
  view,
}: MedicalProps & {
  view: import('@/services/medical-records').MedicalView
}) {
  const [filter, setFilter] = useState<DocumentCategory | 'all'>('all')
  const [preview, setPreview] = useState<MedicalDocument>()
  const [registered, setRegistered] = useState<MedicalDocument[]>([])
  const documents = [
    ...new Map(
      [...registered, ...view.documents].map((document) => [
        document.id,
        document,
      ]),
    ).values(),
  ].filter(({ category }) => filter === 'all' || filter === category)
  return (
    <>
      <p className="hf-muted">مدیریت و مشاهدهٔ مدارک سلامت شما</p>
      {view.permissions.historical && <HistoricNotice />}
      {view.permissions.upload && (
        <MedicalUpload
          service={service}
          context={context}
          onRegistered={(document) => {
            setFilter('all')
            setRegistered((previous) => [document, ...previous])
          }}
        />
      )}
      <div className="hf-med-filters" aria-label="فیلتر مدارک">
        {([['all', 'همه مدارک'], ...controls] as const).map(([id, label]) => (
          <Button
            key={id}
            variant={id === filter ? 'primary' : 'outline'}
            aria-pressed={id === filter}
            onClick={() => setFilter(id)}
          >
            {label}
          </Button>
        ))}
      </div>
      {view.permissions.upload && (
        <Card className="hf-med-tint hf-med-upload-info">
          <Icon icon={File} size={24} />
          <div>
            <h2 className="text-section">بارگذاری مدرک پزشکی</h2>
            <p>JPG، PNG یا PDF · حداکثر ۱۰ مگابایت برای هر فایل</p>
          </div>
        </Card>
      )}
      {registered.length > 0 && (
        <Alert tone="success" announce="polite">
          مدرک ثبت شد.
        </Alert>
      )}
      <SectionHeader
        title="کتابخانه مدارک من"
        action={<span>{persianNumber.format(documents.length)} مدرک</span>}
      />
      {documents.length === 0 ? (
        <EmptyState
          title={
            filter === 'all'
              ? 'هنوز مدرک پزشکی ثبت نکرده‌اید.'
              : 'مدرکی در این دسته ندارید.'
          }
          description={null}
          action={
            filter !== 'all' && (
              <Button variant="outline" onClick={() => setFilter('all')}>
                مشاهده همه مدارک
              </Button>
            )
          }
        />
      ) : (
        documents.map((doc) => (
          <MedicalRow
            key={doc.id}
            icon={doc.type === 'application/pdf' ? FileText : FileImage}
            title={doc.title}
            description={
              <>
                {categories[doc.category]} ·{' '}
                {doc.type === 'application/pdf'
                  ? 'PDF'
                  : doc.type === 'image/png'
                    ? 'PNG'
                    : 'JPG'}{' '}
                ·{' '}
                {persianNumber.format(Math.max(1, Math.ceil(doc.bytes / 1000)))}{' '}
                کیلوبایت
                <br />
                {doc.date ? (
                  <bdi dir="ltr">
                    {toPersianDigits(doc.date.replaceAll('-', '/'))}
                  </bdi>
                ) : (
                  'تاریخ مدرک ثبت نشده'
                )}
              </>
            }
            onClick={() => setPreview(doc)}
            trailing={
              <span className="hf-med-preview-action">
                <Icon icon={Eye} size={20} />
                مشاهده
              </span>
            }
          />
        ))
      )}
      <Dialog
        open={Boolean(preview)}
        onOpenChange={(open) => {
          if (!open) setPreview(undefined)
        }}
        title="مشاهده مدرک پزشکی"
      >
        {preview && (
          <PreviewContent service={service} context={context} doc={preview} />
        )}
      </Dialog>
    </>
  )
}
