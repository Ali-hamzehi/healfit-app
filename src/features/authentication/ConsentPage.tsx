import { useState } from 'react'
import { ChevronLeft, FileText, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/Actions'
import { Checkbox } from '@/components/ui/Forms'
import { Icon } from '@/components/ui/Icon'
import { Dialog } from '@/components/ui/Overlays'
import {
  mandatoryConsents,
  type Account,
  type AuthenticationService,
  type ConsentDocument,
  type MandatoryConsent,
} from '@/services/authentication'
import { useAuthAction } from './auth-hooks'
import { AuthError } from './AuthFeedback'

export function ConsentPage({
  service,
  account,
}: {
  service: AuthenticationService
  account: Account
}) {
  const action = useAuthAction()
  const [opened, setOpened] = useState<MandatoryConsent>()
  const [accepted, setAccepted] = useState<
    Partial<Record<MandatoryConsent, string>>
  >({})
  const [marketing, setMarketing] = useState(false)
  const documents = service.getConsentDocuments()
  const renewal = account.consents.some(
    ({ type, accepted }) => type !== 'marketing' && accepted,
  )
  const pending = documents.filter(
    ({ type, version }) =>
      !account.consents.some(
        (record) =>
          record.type === type && record.version === version && record.accepted,
      ),
  )
  const available = mandatoryConsents.every((type) =>
    documents.some((doc) => doc.type === type),
  )
  const ready =
    available &&
    pending.length > 0 &&
    pending.every(({ type, version }) => accepted[type] === version)
  const document = documents.find(({ type }) => type === opened)

  function setAcceptance({ type, version }: ConsentDocument, checked: boolean) {
    setAccepted((current) => ({
      ...current,
      [type]: checked ? version : undefined,
    }))
  }

  return (
    <div className="hf-auth-body hf-consent">
      <p className="text-muted">
        {renewal
          ? 'برای ادامه، نسخهٔ جدید سند را مطالعه کنید و بپذیرید.'
          : 'پیش از تکمیل ثبت‌نام، قوانین استفاده و سیاست حریم خصوصی هیلفیت را مطالعه کنید.'}
      </p>
      <div className="hf-auth-docs">
        {pending.map((doc) => (
          <Button
            key={doc.type}
            variant="outline"
            onClick={() => setOpened(doc.type)}
            className="hf-auth-doc"
          >
            <Icon
              icon={doc.type === 'terms' ? FileText : ShieldCheck}
              size={24}
            />
            <span>{doc.title}</span>
            <Icon icon={ChevronLeft} size={20} />
          </Button>
        ))}
      </div>
      <Dialog
        open={Boolean(document)}
        onOpenChange={(open) => {
          if (!open) setOpened(undefined)
        }}
        title={document?.title}
        description="متن نمونهٔ نمایشی"
      >
        <p>
          نسخهٔ سند <bdi dir="ltr">{document?.version}</bdi>
        </p>
        <p>{document?.text}</p>
      </Dialog>
      <form
        className="hf-auth-form"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          if (ready)
            void action.run((signal) =>
              service.submitConsents(
                { mandatory: accepted, marketing },
                signal,
              ),
            )
        }}
      >
        <fieldset className="hf-auth-consent-options" disabled={action.pending}>
          <legend className="sr-only">انتخاب رضایت‌ها</legend>
          {pending.map((doc) => (
            <div className="hf-auth-mandatory" key={doc.type}>
              <Checkbox
                required
                label={doc.title + ' را مطالعه کرده‌ام و می‌پذیرم.'}
                checked={accepted[doc.type] === doc.version}
                onChange={(event) => setAcceptance(doc, event.target.checked)}
              />
            </div>
          ))}
          {!renewal && (
            <Checkbox
              label={
                <>
                  مایلم پیام‌های بازاریابی و پیشنهادهای هیلفیت را دریافت کنم.
                  <small>اختیاری</small>
                </>
              }
              checked={marketing}
              onChange={(event) => setMarketing(event.target.checked)}
            />
          )}
        </fieldset>
        {!available && (
          <p role="alert" className="hf-field-error">
            دریافت متن قوانین انجام نشد.
          </p>
        )}
        <AuthError reason={action.error?.reason} />
        <Button
          type="submit"
          className="hf-auth-primary"
          disabled={!ready}
          loading={action.pending}
        >
          {action.pending
            ? 'در حال ثبت…'
            : renewal
              ? 'پذیرش و ادامه'
              : 'تکمیل ثبت‌نام'}
        </Button>
      </form>
      <p className="hf-auth-note">
        متن قوانین و سیاست حریم خصوصی در این نمونه نمایشی است و پیش از انتشار
        باید تأیید حقوقی شود.
      </p>
    </div>
  )
}
