import { Dialog } from '@/components/ui/Overlays'

export type DisplayConsentDocument = {
  title: string
  version: string
  text: string
}

export function ConsentDocumentDialog({
  document,
  onClose,
}: {
  document?: DisplayConsentDocument
  onClose: () => void
}) {
  return (
    <Dialog
      open={Boolean(document)}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={document?.title ?? 'متن رضایت‌نامه'}
      description="متن نمونهٔ نمایشی، در انتظار تأیید حقوقی"
    >
      {document && (
        <div>
          <p>
            نسخهٔ سند <bdi dir="ltr">{document.version}</bdi>
          </p>
          <p>{document.text}</p>
        </div>
      )}
    </Dialog>
  )
}
