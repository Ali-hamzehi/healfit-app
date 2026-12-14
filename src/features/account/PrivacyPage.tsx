import { useState } from 'react'
import {
  ChevronLeft,
  FileText,
  Megaphone,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react'
import { Alert } from '@/components/feedback/Feedback'
import { Button } from '@/components/ui/Actions'
import { Icon } from '@/components/ui/Icon'
import { Dialog } from '@/components/ui/Overlays'
import {
  ConsentDocumentDialog,
  type DisplayConsentDocument,
} from '@/features/authentication/ConsentDocumentDialog'
import { useAuthAction } from '@/features/authentication/auth-hooks'
import { AuthError } from '@/features/authentication/AuthFeedback'
import type { Account, AuthenticationService } from '@/services/authentication'
import type { MedicalRecordsService } from '@/services/medical-records'
import { messageDate } from '@/utils/messaging-time'
import { toPersianDigits } from '@/utils/localization'
import { AccountSupportLink } from './AccountPages'

function DocumentRow({
  document,
  acceptedAt,
  onOpen,
}: {
  document: DisplayConsentDocument
  acceptedAt?: string
  onOpen: (document: DisplayConsentDocument) => void
}) {
  const version = /v(\d+)$/.exec(document.version)?.[1] ?? document.version
  return (
    <Button
      className="hf-account-row hf-consent-document"
      variant="outline"
      onClick={() => onOpen(document)}
    >
      <Icon icon={FileText} size={24} />
      <span>
        {document.title}
        <small>
          نسخه <bdi dir="ltr">{toPersianDigits(version)}</bdi> ·{' '}
          {acceptedAt
            ? 'پذیرفته شده در ' + messageDate(acceptedAt)
            : 'پذیرفته نشده'}
        </small>
      </span>
      <Icon icon={ChevronLeft} />
    </Button>
  )
}

export function PrivacyPage({
  account,
  service,
  medical,
}: {
  account: Account
  service: AuthenticationService
  medical: MedicalRecordsService
}) {
  const [document, setDocument] = useState<DisplayConsentDocument>()
  const [confirm, setConfirm] = useState(false)
  const action = useAuthAction()
  const medicalStatus = medical.consentStatus(account.id)
  const eligible = service.marketingEligible(account.id)
  const marketingDocument = service.marketingDocument(account.id)
  const marketing = account.consents
    .filter(({ type }) => type === 'marketing')
    .at(-1)
  return (
    <div className="hf-account hf-account-privacy">
      <section>
        <h2>
          <Icon icon={ShieldCheck} size={24} />
          رضایت‌نامه‌های ثبت‌نام (الزامی)
        </h2>
        <p>پذیرش قوانین استفاده و سیاست حریم خصوصی برای ثبت‌نام الزامی است.</p>
        {service.getConsentDocuments().map((doc) => (
          <DocumentRow
            key={doc.type}
            document={doc}
            onOpen={setDocument}
            acceptedAt={
              account.consents
                .filter(
                  ({ type, version, accepted }) =>
                    type === doc.type && version === doc.version && accepted,
                )
                .at(-1)?.recordedAt
            }
          />
        ))}
      </section>
      <section>
        <h2>
          <Icon icon={Stethoscope} size={24} />
          رضایت‌نامه خدمات پزشکی
        </h2>
        <p>پذیرش این اسناد پیش از ورود به نخستین فرم پزشکی الزامی است.</p>
        {medicalStatus?.updated && (
          <Alert tone="warning">
            نسخهٔ جدید هنگام ورود به فرم پزشکی برای پذیرش نمایش داده می‌شود.
          </Alert>
        )}
        {medicalStatus?.documents.map(({ id, title, version, body }) => (
          <DocumentRow
            key={id}
            document={{ title, version, text: body }}
            onOpen={setDocument}
            acceptedAt={
              medicalStatus.acceptance?.documents[id] === version
                ? medicalStatus.acceptance.acceptedAt
                : undefined
            }
          />
        ))}
      </section>
      <section>
        <h2>
          <Icon icon={Megaphone} size={24} />
          پیام‌های بازاریابی و پیشنهادها
        </h2>
        <p>دریافت خبرها، پیشنهادها و اطلاع‌رسانی‌های اختیاری.</p>
        <Alert tone={eligible ? 'success' : 'info'} announce="polite">
          {eligible ? 'رضایت شما فعال است.' : 'رضایت بازاریابی فعال نیست.'}
          {marketing && (
            <small className="hf-account-consent-date">
              {marketing.accepted ? 'تاریخ پذیرش' : 'آخرین ثبت وضعیت'} ·{' '}
              {messageDate(marketing.recordedAt)}
            </small>
          )}
        </Alert>
        {marketingDocument && (
          <Button
            className="hf-account-text-button"
            variant="ghost"
            onClick={() => setDocument(marketingDocument)}
          >
            مشاهده متن نمونه ·{' '}
            <bdi dir="ltr">{toPersianDigits(marketingDocument.version)}</bdi>
          </Button>
        )}
        {eligible && (
          <Button
            variant="outline"
            className="hf-account-withdraw"
            onClick={() => {
              action.clearError()
              setConfirm(true)
            }}
          >
            لغو رضایت بازاریابی
          </Button>
        )}
        <p className="hf-account-help">
          لغو رضایت، اعلان‌های ضروری حساب، سفارش و خدمات درمانی را متوقف
          نمی‌کند.
        </p>
      </section>
      <AccountSupportLink request="deletion" />
      <ConsentDocumentDialog
        document={document}
        onClose={() => setDocument(undefined)}
      />
      <Dialog
        open={confirm}
        onOpenChange={(open) => setConfirm(open)}
        dismissible={!action.pending}
        title="رضایت بازاریابی لغو شود؟"
        description="پس از ثبت درخواست، دریافت پیشنهادها و پیام‌های بازاریابی متوقف می‌شود."
      >
        <AuthError reason={action.error?.reason} />
        <div className="hf-account-actions">
          <Button
            loading={action.pending}
            variant="destructive"
            onClick={async () => {
              if (
                await action.run((signal) =>
                  service.withdrawMarketing(account.id, signal),
                )
              )
                setConfirm(false)
            }}
          >
            تأیید لغو رضایت
          </Button>
          <Button
            variant="outline"
            disabled={action.pending}
            onClick={() => setConfirm(false)}
          >
            انصراف
          </Button>
        </div>
      </Dialog>
    </div>
  )
}
