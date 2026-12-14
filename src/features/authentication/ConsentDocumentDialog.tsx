import { Dialog } from '@/components/ui/Overlays'
import { consentVersionLabel } from '@/utils/localization'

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
          <p>{consentVersionLabel(document.version)}</p>
          <p>{document.text}</p>
        </div>
      )}
    </Dialog>
  )
}
