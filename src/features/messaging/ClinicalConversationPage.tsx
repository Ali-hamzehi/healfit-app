import { useCallback, useRef, useState } from 'react'
import {
  CalendarDays,
  CircleAlert,
  Clock3,
  Headset,
  Layers,
  RotateCw,
  UsersRound,
} from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { patientRoutes, subscriptionPath } from '@/app/routes'
import { Alert } from '@/components/feedback/Feedback'
import { Button } from '@/components/ui/Actions'
import { Icon } from '@/components/ui/Icon'
import { StatusBadge } from '@/components/ui/StatusBadge'
import type {
  ClinicalConversation,
  ClinicalMessagingService,
  PendingClinicalMessage,
  SelectedAttachment,
} from '@/services/clinical-messaging'
import { persianNumber } from '@/utils/localization'
import { messageDate, messageDateTime } from '@/utils/messaging-time'
import {
  ClinicalFile,
  ClinicalFileActions,
  SelectedClinicalFile,
} from './ClinicalAttachments'
import {
  Composer,
  MessageFeedback,
  MessageHistory,
  MessageLink,
  type Bubble,
} from './MessageUI'
import { careStatus } from './messaging-copy'
import { useClinicalFile } from './use-clinical-file'
import { useMessageQuery } from './use-message-query'
import type { MessagingDrafts } from './messaging-drafts'

const pendingLabels: Record<PendingClinicalMessage['phase'], string> = {
  queued: 'در صف ارسال',
  sending: 'در حال ارسال',
  failed: 'ارسال نشد',
  uncertain: 'نتیجهٔ ارسال هنوز مشخص نیست',
  restricted: 'پیام ارسال نشد؛ اجازهٔ ارسال برای این دوره در دسترس نیست.',
}

export type ClinicalProps = {
  owner: string
  service: ClinicalMessagingService
  patientName: string
  drafts: MessagingDrafts
}

function ClinicalHeader({
  conversation,
}: {
  conversation: ClinicalConversation
}) {
  const { period, schedule, participants, nextResponseAt } = conversation
  const send = period.access.sendTherapeuticMessage
  const end = period.treatment?.lastCoveredDate ?? period.treatment?.expiresAt
  const hours =
    period.purchase.package.responseWorkingHours ??
    schedule?.responseWorkingHours
  return (
    <section
      className="hf-msg-dark hf-conversation-header"
      aria-label="مشخصات دوره و تیم درمان"
      tabIndex={0}
    >
      <div className="hf-conversation-grid">
        <div>
          <h2>{period.purchase.doctor.name}</h2>
          <p>{period.purchase.doctor.title}</p>
          {participants.slice(1).map((author) => (
            <span className="hf-msg-inline" key={author.id}>
              <Icon icon={UsersRound} size={16} /> {author.name} · تیم درمان
            </span>
          ))}
        </div>
        <div>
          <p className="hf-msg-inline">
            <Icon icon={Layers} size={20} /> {period.purchase.package.name}
          </p>
          <StatusBadge tone={send ? 'success' : 'neutral'}>
            {careStatus(conversation)}
          </StatusBadge>
          {!send && end && period.status === 'expired' && (
            <p>
              {period.treatment?.lastCoveredDate
                ? 'آخرین روز دوره'
                : 'زمان پایان دوره'}{' '}
              ·{' '}
              {period.treatment?.lastCoveredDate
                ? messageDate(end)
                : messageDateTime(end)}
            </p>
          )}
        </div>
      </div>
      {send && (
        <div className="hf-conversation-grid hf-schedule-grid">
          <div>
            <strong className="hf-msg-inline">
              <Icon icon={CalendarDays} size={20} /> ساعات پاسخگویی
            </strong>
            <p>
              {schedule
                ? schedule.days + '، ' + schedule.hours
                : 'اطلاعات ساعات پاسخگویی در دسترس نیست.'}
            </p>
          </div>
          <div>
            <strong className="hf-msg-inline">
              <Icon icon={Clock3} size={20} /> زمان پاسخگویی
            </strong>
            <p>
              {hours === undefined
                ? 'زمان پاسخ اعلام نشده است.'
                : persianNumber.format(hours) + ' ساعت کاری'}
            </p>
          </div>
          {conversation.onLeave && (
            <p className="hf-next-response">
              مرخصی در برنامهٔ پاسخگویی ثبت شده است.
            </p>
          )}
          {nextResponseAt && (
            <p className="hf-next-response">
              آغاز نوبت بعدی پاسخگویی · {messageDateTime(nextResponseAt)}
            </p>
          )}
        </div>
      )}
    </section>
  )
}

function ReadOnlyNotice({
  conversation,
}: {
  conversation: ClinicalConversation
}) {
  const { period } = conversation
  const expired = period.status === 'expired'
  return (
    <section className="hf-history-notice">
      <Alert
        tone="warning"
        title={
          expired
            ? 'دورهٔ درمانی شما به پایان رسیده است.'
            : 'این گفتگو فقط خواندنی است.'
        }
      >
        <p>
          سوابق و پیوست‌ها در دسترس‌اند. برای ارسال پیام به اشتراک فعال دارای
          این خدمت نیاز دارید.
        </p>
        {expired && (
          <p>
            تیم درمان می‌تواند تا ۷۲ ساعت پس از انقضا به پیام‌های واجد شرایطِ
            قبلی پاسخ دهد.
          </p>
        )}
      </Alert>
      <div className="hf-msg-actions">
        {expired && (
          <MessageLink primary to={subscriptionPath('renewal', period.id)}>
            <Icon icon={RotateCw} size={20} /> تمدید اشتراک
          </MessageLink>
        )}
        <MessageLink to={patientRoutes.support.path}>
          <Icon icon={Headset} size={20} /> ارتباط با پشتیبانی
        </MessageLink>
      </div>
    </section>
  )
}

function PendingActions({
  item,
  service,
  owner,
  canSend,
  offline,
}: {
  item: PendingClinicalMessage
  service: ClinicalMessagingService
  owner: string
  canSend: boolean
  offline: boolean
}) {
  const recover = item.phase === 'uncertain'
  const removable = ['queued', 'restricted', 'failed'].includes(item.phase)
  return (
    <>
      <span
        role={
          item.phase === 'failed' || item.phase === 'restricted'
            ? 'status'
            : undefined
        }
        className="hf-outbox-status"
        data-phase={item.phase}
      >
        {pendingLabels[item.phase]}
      </span>
      {!offline &&
        (recover ||
          (canSend && ['failed', 'restricted'].includes(item.phase))) && (
          <Button
            variant="ghost"
            onClick={() => service.retry(owner, item.clientId)}
          >
            {recover ? 'بررسی وضعیت ارسال' : 'تلاش مجدد'}
          </Button>
        )}
      {removable && (
        <Button
          variant="ghost"
          onClick={() => {
            if (
              window.confirm(
                'این پیام هنوز ارسال نشده است. آن را کنار می‌گذارید؟',
              )
            )
              service.discard(owner, item.clientId)
          }}
        >
          کنار گذاشتن پیام ارسال‌نشده
        </Button>
      )}
    </>
  )
}

function ClinicalComposer({
  owner,
  service,
  drafts,
  subscription,
}: ClinicalProps & { subscription: string }) {
  const [text, setText] = useState(
    () => drafts.care.get(subscription)?.text ?? '',
  )
  const [issue, setIssue] = useState('')
  const submitted = useRef(false)
  const selection = useClinicalFile(
    drafts.care.get(subscription)?.attachment,
    (attachment) => {
      if (attachment) submitted.current = false
      drafts.care.set(subscription, {
        text: drafts.care.get(subscription)?.text ?? '',
        attachment,
      })
    },
  )
  function updateText(next: string) {
    submitted.current = false
    drafts.care.set(subscription, {
      ...drafts.care.get(subscription),
      text: next,
    })
    setText(next)
    setIssue('')
  }
  function submit() {
    if (
      submitted.current ||
      (!text.trim() && !selection.file) ||
      selection.busy ||
      selection.error
    )
      return
    submitted.current = true
    if (
      !service.enqueue(owner, subscription, {
        clientId: crypto.randomUUID(),
        text,
        attachment: selection.file,
      })
    ) {
      submitted.current = false
      setIssue('ارسال برای این گفتگو در دسترس نیست. پیش‌نویس شما محفوظ است.')
      return
    }
    selection.clear()
    drafts.care.delete(subscription)
    setText('')
    setIssue('')
  }
  return (
    <Composer
      label="ارسال پیام"
      placeholder="پیام خود را بنویسید…"
      text={text}
      onText={updateText}
      onSubmit={submit}
      disabled={
        (!text.trim() && !selection.file) ||
        selection.busy ||
        Boolean(selection.error)
      }
      actions={
        <ClinicalFileActions
          choose={(file, images) => void selection.choose(file, images)}
          disabled={selection.busy}
        />
      }
    >
      {issue && (
        <p role="alert" className="hf-msg-error">
          {issue}
        </p>
      )}
      <SelectedClinicalFile {...selection} />
    </Composer>
  )
}

function NoClinicalDraft({
  draft,
}: {
  draft?: { text: string; attachment?: SelectedAttachment }
}) {
  if (!draft?.text.trim() && !draft?.attachment) return null
  return (
    <Alert tone="warning" title="پیش‌نویس ارسال نشده است">
      {draft.text && <p className="hf-draft-text">{draft.text}</p>}
      {draft.attachment && <bdi>{draft.attachment.name}</bdi>}
    </Alert>
  )
}

export function ClinicalConversationPage(props: ClinicalProps) {
  const { owner, service, patientName, drafts } = props
  const [params] = useSearchParams()
  const [defaultSubscription] = useState(() =>
    service.currentSubscription(owner),
  )
  const requested = params.get('subscription') ?? defaultSubscription
  const requestedConversation = params.get('conversation')
  const load = useCallback(
    async (signal: AbortSignal) => {
      const id = requested
      if (!id) return { kind: 'unavailable' } as const
      if (
        requestedConversation &&
        !service
          .summaries(owner)
          ?.some(
            ({ id: conversation, period }) =>
              period.id === id && conversation === requestedConversation,
          )
      )
        return { kind: 'unavailable' } as const
      return service.read(owner, id, signal)
    },
    [owner, requested, requestedConversation, service],
  )
  const { result, retry } = useMessageQuery(load, service)
  const conversation =
    result?.kind === 'ready' || result?.kind === 'snapshot'
      ? result.data
      : undefined
  const offline = result?.kind === 'snapshot'
  const id = conversation?.period.id ?? requested
  const pending = id ? service.pending(owner, id) : []
  const emergency = (
    <div className="hf-emergency">
      <Icon icon={CircleAlert} size={24} /> این گفتگو جایگزین اورژانس نیست — ۱۱۵
    </div>
  )
  if (!conversation)
    return (
      <div className="hf-msg-stack">
        {emergency}
        <MessageFeedback
          kind={result?.kind}
          retry={retry}
          unavailable="این خدمت برای دورهٔ انتخاب‌شده در دسترس نیست"
          offline="در حال حاضر نسخهٔ آفلاین گفتگو در دسترس نیست."
        />
        {pending.map((item) => (
          <Alert key={item.clientId} title="پیام ارسال‌نشده" tone="warning">
            <p className="hf-draft-text">{item.text}</p>
            {item.attachment && <bdi>{item.attachment.name}</bdi>}
            <PendingActions
              item={item}
              owner={owner}
              service={service}
              canSend={false}
              offline={result?.kind === 'offline'}
            />
          </Alert>
        ))}
        <MessageLink to={patientRoutes.messages.path}>
          بازگشت به پیام‌ها
        </MessageLink>
      </div>
    )

  const period = conversation.period
  const canSend = period.access.sendTherapeuticMessage
  const messages: Bubble[] = conversation.messages.map((message) => ({
    ...message,
    role: message.author.role,
    author:
      message.author.name +
      {
        doctor: ' — پزشک',
        'care-team': ' — تیم درمان',
        system: '',
        patient: '',
      }[message.author.role],
    extra: message.attachment && (
      <ClinicalFile
        owner={owner}
        subscription={period.id}
        attachment={message.attachment}
        service={service}
      />
    ),
    status:
      message.author.role === 'patient' ? (
        <span>{message.readAt ? 'خوانده‌شده' : 'ارسال‌شده'}</span>
      ) : undefined,
  }))
  const seen = new Set(conversation.messages.map(({ clientId }) => clientId))
  for (const item of pending) {
    if (seen.has(item.clientId)) continue
    messages.push({
      id: item.clientId,
      role: 'patient',
      author: patientName,
      text: item.text,
      at: item.at,
      extra: item.attachment && <bdi>{item.attachment.name}</bdi>,
      status: (
        <PendingActions
          item={item}
          service={service}
          owner={owner}
          canSend={canSend}
          offline={offline}
        />
      ),
    })
  }
  return (
    <section className="hf-thread" aria-label="گفتگو با تیم درمان">
      <div className="hf-thread-top">
        <ClinicalHeader conversation={conversation} />
        {emergency}
        {offline && (
          <div className="hf-offline-label" role="status">
            آفلاین — آخرین به‌روزرسانی{' '}
            {messageDateTime(conversation.synchronizedAt)}
          </div>
        )}
      </div>
      <MessageHistory
        bubbles={messages}
        startAtBeginning={!canSend}
        footer={
          !canSend && (
            <>
              <NoClinicalDraft draft={drafts.care.get(period.id)} />
              <ReadOnlyNotice conversation={conversation} />
            </>
          )
        }
      />
      {canSend ? (
        <ClinicalComposer key={period.id} {...props} subscription={period.id} />
      ) : (
        <p className="hf-readonly-footer">
          ارسال پیام جدید در این گفتگو امکان‌پذیر نیست.
        </p>
      )}
    </section>
  )
}
