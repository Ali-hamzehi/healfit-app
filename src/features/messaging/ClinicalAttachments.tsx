import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Download, FileImage, FileText, Paperclip, X } from 'lucide-react'
import { Button, IconButton } from '@/components/ui/Actions'
import { FilePicker } from '@/components/ui/Forms'
import { Dialog } from '@/components/ui/Overlays'
import { Icon } from '@/components/ui/Icon'
import { LoadingIndicator } from '@/components/feedback/Feedback'
import type {
  ClinicalAttachment,
  ClinicalMessagingService,
  SelectedAttachment,
} from '@/services/clinical-messaging'
import { persianNumber } from '@/utils/localization'
import { clinicalAttachmentPolicy } from '@/utils/messaging-files'
import { useMessageQuery } from './use-message-query'
import { MessageFeedback } from './MessageUI'

function useBlobUrl(blob?: Blob) {
  const [entry, setEntry] = useState<{ blob: Blob; url: string }>()
  useEffect(() => {
    if (!blob) return
    const url = URL.createObjectURL(blob)
    const frame = requestAnimationFrame(() => setEntry({ blob, url }))
    return () => {
      cancelAnimationFrame(frame)
      URL.revokeObjectURL(url)
    }
  }, [blob])
  return entry?.blob === blob ? entry?.url : undefined
}

function FileDescription({
  name,
  blob,
}: {
  name: string
  blob: { type: string; size: number }
}) {
  return (
    <span className="hf-file-description">
      <Icon
        icon={blob.type.startsWith('image/') ? FileImage : FileText}
        size={24}
      />
      <span>
        <bdi>{name}</bdi>
        <small>
          {persianNumber.format(Math.max(1, Math.ceil(blob.size / 1000)))}{' '}
          کیلوبایت
        </small>
      </span>
    </span>
  )
}

function AttachmentViewer({
  owner,
  subscription,
  attachment,
  service,
  close,
}: {
  owner: string
  subscription: string
  attachment: ClinicalAttachment
  service: ClinicalMessagingService
  close: () => void
}) {
  const load = useCallback(
    (signal: AbortSignal) =>
      service.attachment(owner, subscription, attachment.id, signal),
    [attachment.id, owner, service, subscription],
  )
  const { result, retry } = useMessageQuery(load, service)
  const blob = result?.kind === 'ready' ? result.data : undefined
  const url = useBlobUrl(blob)
  return (
    <Dialog open onOpenChange={close} title="پیوست گفتگو">
      {!blob ? (
        <MessageFeedback
          kind={result?.kind}
          retry={retry}
          unavailable="به این فایل دسترسی ندارید"
          offline="پیوست‌ها پس از برقراری اتصال در دسترس‌اند."
        />
      ) : (
        <>
          <FileDescription name={attachment.name} blob={blob} />
          {url && blob.type.startsWith('image/') && (
            <img
              className="hf-msg-preview-image"
              src={url}
              alt="پیش‌نمایش پیوست گفتگو"
            />
          )}
          {url && (
            <a
              className="hf-button"
              data-variant="primary"
              href={url}
              download={attachment.name}
            >
              <Icon icon={Download} /> دریافت فایل
            </a>
          )}
        </>
      )}
    </Dialog>
  )
}

export function ClinicalFile({
  owner,
  subscription,
  attachment,
  service,
}: {
  owner: string
  subscription: string
  attachment: ClinicalAttachment
  service: ClinicalMessagingService
}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button
        className="hf-msg-file"
        variant="ghost"
        onClick={() => setOpen(true)}
      >
        <FileDescription
          name={attachment.name}
          blob={{ type: attachment.mime, size: attachment.size }}
        />
      </Button>
      {open && (
        <AttachmentViewer
          owner={owner}
          subscription={subscription}
          attachment={attachment}
          service={service}
          close={() => setOpen(false)}
        />
      )}
    </>
  )
}

export function ClinicalFileActions({
  choose,
  disabled,
}: {
  choose: (file: File, imagesOnly: boolean) => void
  disabled: boolean
}) {
  const baseId = useId()
  const [open, setOpen] = useState(false)
  const opener = useRef<HTMLButtonElement>(null)
  return (
    <div className="hf-file-actions">
      <IconButton
        ref={opener}
        icon={Paperclip}
        label="افزودن پیوست"
        aria-expanded={open}
        aria-controls={open ? baseId : undefined}
        onClick={() => setOpen(!open)}
        disabled={disabled}
      />
      {open && (
        <div className="hf-file-options" id={baseId}>
          {([true, false] as const).map((images) => {
            const label = images ? 'انتخاب تصویر' : 'انتخاب فایل'
            return (
              <FilePicker
                key={label}
                id={baseId + String(images)}
                aria-label={label}
                label={
                  <>
                    <Icon icon={images ? FileImage : FileText} /> {label}
                  </>
                }
                accept={
                  images
                    ? clinicalAttachmentPolicy.images
                    : clinicalAttachmentPolicy.accept
                }
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0]
                  if (!file) return
                  opener.current?.focus()
                  setOpen(false)
                  choose(file, images)
                }}
              />
            )
          })}
        </div>
      )}
    </div>
  )
}

export function SelectedClinicalFile({
  file,
  clear,
  busy,
  error,
}: {
  file?: SelectedAttachment
  clear: () => void
  busy: boolean
  error: string
}) {
  const url = useBlobUrl(
    file?.blob.type.startsWith('image/') ? file.blob : undefined,
  )
  if (busy) return <LoadingIndicator label="در حال آماده‌سازی پیوست…" />
  return (
    <>
      {error && (
        <div className="hf-pending-file">
          <p className="hf-msg-error" role="alert">
            {error}
          </p>
          <IconButton icon={X} label="پاک کردن خطای پیوست" onClick={clear} />
        </div>
      )}
      {file && (
        <div className="hf-pending-file">
          {url && <img src={url} alt="پیش‌نمایش تصویر انتخاب‌شده" />}
          <FileDescription name={file.name} blob={file.blob} />
          <IconButton icon={X} label="حذف پیوست انتخاب‌شده" onClick={clear} />
        </div>
      )}
    </>
  )
}
