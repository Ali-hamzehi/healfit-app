import { useCallback, useState } from 'react'
import {
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom'
import {
  CalendarDays,
  Check,
  ChevronLeft,
  CircleAlert,
  Headset,
  Laptop,
  Layers,
  MessageCircle,
  Plus,
  RotateCcw,
  ShieldCheck,
  Stethoscope,
  Ticket,
  Wallet,
} from 'lucide-react'
import {
  patientRoutes,
  supportTicketPath,
  supportCreatePath,
  usePatientLinkState,
} from '@/app/routes'
import { Alert, EmptyState } from '@/components/feedback/Feedback'
import { Button, TextLink } from '@/components/ui/Actions'
import {
  Checkbox,
  FormField,
  Input,
  RadioGroup,
  Textarea,
} from '@/components/ui/Forms'
import { Icon } from '@/components/ui/Icon'
import { StatusBadge } from '@/components/ui/StatusBadge'
import {
  supportCategories,
  supportStatuses,
  type SupportCategory,
  type SupportReply,
  type SupportTicketService,
  type SupportTicketView,
} from '@/services/support-tickets'
import { messageDate, messageDateTime } from '@/utils/messaging-time'
import { patientReference } from '@/utils/localization'
import {
  Composer,
  MessageFeedback,
  MessageHistory,
  MessageLink,
} from './MessageUI'
import { useMessageQuery } from './use-message-query'
import { useTicketAction } from './use-ticket-action'
import type { MessagingDrafts, TicketEditor } from './messaging-drafts'

export type SupportProps = {
  owner: string
  service: SupportTicketService
  drafts: MessagingDrafts
  patientName: string
}

const filters = { all: 'همه', active: 'فعال', closed: 'بسته‌شده' } as const
const labels = {
  payment: { icon: Wallet, hint: 'سفارش و امور مالی' },
  technical: { icon: Laptop, hint: 'مشکلات ورود و دسترسی' },
  doctor: { icon: Stethoscope, hint: 'درخواست‌های مرتبط با پزشک' },
  refund: { icon: RotateCcw, hint: 'درخواست بررسی بازپرداخت' },
  other: { icon: MessageCircle, hint: 'سایر درخواست‌ها' },
  complaint: { icon: CircleAlert, hint: 'ثبت و پیگیری نارضایتی' },
} as const

function TicketReference({ reference }: { reference: string }) {
  return (
    <bdi dir="ltr" className="hf-ticket-reference">
      {reference}
    </bdi>
  )
}

function TicketStatus({ status }: { status: SupportTicketView['status'] }) {
  return (
    <StatusBadge
      tone={
        status === 'reviewing' || status === 'waiting' ? 'warning' : 'neutral'
      }
    >
      {supportStatuses[status]}
    </StatusBadge>
  )
}

function TicketCard({ ticket }: { ticket: SupportTicketView }) {
  const state = usePatientLinkState()
  const latest = ticket.replies.at(-1) ?? ticket.initial
  return (
    <li>
      <TextLink
        className="hf-ticket-card"
        to={supportTicketPath(ticket.id)}
        state={state}
        data-unread={Boolean(ticket.unread)}
      >
        <div className="hf-ticket-card-main">
          <div>
            <TicketReference reference={ticket.reference} />
            <h2>{ticket.subject || supportCategories[ticket.category]}</h2>
            <p className="hf-msg-inline text-meta">
              <Icon icon={Layers} size={16} />{' '}
              {supportCategories[ticket.category]}
            </p>
          </div>
          <div className="hf-ticket-card-meta">
            <TicketStatus status={ticket.status} />
            <time className="text-meta" dateTime={ticket.updatedAt}>
              {messageDateTime(ticket.updatedAt)}
            </time>
            {ticket.unread > 0 && (
              <span className="hf-ticket-unread">پاسخ جدید</span>
            )}
          </div>
        </div>
        <div className="hf-ticket-preview">
          <Icon icon={MessageCircle} size={20} />
          <p>{latest.text}</p>
          <Icon icon={ChevronLeft} size={20} directional />
        </div>
      </TextLink>
    </li>
  )
}

export function SupportTicketsPage({ owner, service }: SupportProps) {
  const [params, setParams] = useSearchParams()
  const filter = params.get('filter')
  const selected = filter === 'active' || filter === 'closed' ? filter : 'all'
  const load = useCallback(
    (signal: AbortSignal) => service.list(owner, signal),
    [owner, service],
  )
  const { result, retry } = useMessageQuery(load, service)
  const tickets = result?.kind === 'ready' ? result.data : undefined
  const filtered = tickets?.filter(
    ({ status }) =>
      selected === 'all' ||
      (selected === 'closed' ? status === 'closed' : status !== 'closed'),
  )
  return (
    <div className="hf-msg-stack">
      <div className="hf-msg-support-intro hf-msg-intro-icon">
        <span className="hf-msg-symbol">
          <Icon icon={Headset} size={24} />
        </span>
        <p>
          برای پیگیری خرید، پرداخت، مسائل فنی و درخواست‌های خود با ما در ارتباط
          باشید.
        </p>
      </div>
      <MessageLink
        primary
        className="hf-msg-block-link"
        to={patientRoutes.supportCreate.path}
      >
        <Icon icon={Plus} size={20} /> ثبت درخواست جدید
      </MessageLink>
      <div className="hf-support-availability">
        <Icon icon={Check} size={16} /> پشتیبانی برای کاربران بدون اشتراک فعال
        نیز در دسترس است.
      </div>
      <div
        className="hf-ticket-filters"
        role="group"
        aria-label="فیلتر درخواست‌ها"
      >
        {Object.entries(filters).map(([id, label]) => (
          <Button
            key={id}
            variant={selected === id ? 'primary' : 'outline'}
            aria-pressed={selected === id}
            onClick={() =>
              setParams(id === 'all' ? {} : { filter: id }, { replace: true })
            }
          >
            {label}
          </Button>
        ))}
      </div>
      {!filtered ? (
        <MessageFeedback kind={result?.kind} retry={retry} />
      ) : filtered.length ? (
        <ul className="hf-ticket-list" aria-label="درخواست‌های پشتیبانی">
          {filtered.map((ticket) => (
            <TicketCard key={ticket.id} ticket={ticket} />
          ))}
        </ul>
      ) : (
        <EmptyState
          headingLevel={2}
          title={
            tickets?.length
              ? 'در این دسته درخواستی ندارید.'
              : 'هنوز درخواست پشتیبانی ثبت نکرده‌اید.'
          }
          action={
            tickets?.length ? (
              <Button
                variant="outline"
                onClick={() => setParams({}, { replace: true })}
              >
                نمایش همه
              </Button>
            ) : undefined
          }
        />
      )}
      {Boolean(tickets?.length) && (
        <Alert tone="warning">
          تا ۷ روز بعد از بسته‌شدن، پاسخ شما همان درخواست را باز می‌کند. پس از
          آن می‌توانید درخواست تازه‌ای با ارجاع به درخواست قبلی ثبت کنید.
        </Alert>
      )}
      <Alert
        tone="error"
        title={
          <span className="hf-msg-inline">
            <Icon icon={ShieldCheck} size={20} /> حریم خصوصی
          </span>
        }
      >
        اطلاعات پروندهٔ پزشکی و گفتگوهای درمانی فقط در بخش مراقبت در دسترس است.
      </Alert>
    </div>
  )
}

function TicketCreateForm({
  owner,
  service,
  drafts,
  previous,
  order,
  initialCategory,
  accountRequest,
}: SupportProps & {
  previous?: { id: string; reference: string; category: SupportCategory }
  order?: string
  initialCategory?: SupportCategory
  accountRequest?: 'mobile' | 'deletion'
}) {
  const navigate = useNavigate()
  const origin = usePatientLinkState()
  const draftKey =
    'create:' +
    (previous?.id ?? '') +
    ':' +
    (order ?? '') +
    ':' +
    (initialCategory ?? '') +
    ':' +
    (accountRequest ?? '')
  const complaintLink = previous?.category === 'complaint'
  const [editor, setEditor] = useState<TicketEditor>(
    () =>
      drafts.tickets.get(draftKey) ?? {
        text: '',
        subject:
          accountRequest === 'mobile'
            ? 'تغییر شماره موبایل یا بازیابی حساب'
            : accountRequest === 'deletion'
              ? 'درخواست حذف حساب'
              : '',
        category: complaintLink
          ? 'complaint'
          : accountRequest
            ? 'other'
            : initialCategory,
      },
  )
  const includeOrder = editor.includeOrder ?? Boolean(order)
  function update(next: TicketEditor) {
    drafts.tickets.set(draftKey, next)
    setEditor(next)
  }
  const action = useTicketAction(owner, service, editor, update, (ticket) => {
    drafts.tickets.delete(draftKey)
    void navigate(supportTicketPath(ticket.id), {
      replace: true,
      state: { createdTicketId: ticket.id },
    })
  })
  const locked = Boolean(editor.operation)
  const hasOrder = Boolean(
    order && (editor.category === 'payment' || editor.category === 'refund'),
  )
  const valid = Boolean(editor.category && editor.text.trim())
  return (
    <form
      className="hf-ticket-form hf-msg-stack"
      onSubmit={(event) => {
        event.preventDefault()
        const { category, subject, text } = editor
        if (!category || !text.trim()) return
        void action.submit((operation, signal) =>
          service.create(
            owner,
            {
              operation,
              category,
              subject,
              text,
              previousId: previous?.id,
              orderId: hasOrder && includeOrder ? order : undefined,
            },
            signal,
          ),
        )
      }}
    >
      {previous && (
        <Alert title="درخواست تازه با ارجاع به درخواست قبلی">
          <TextLink to={supportTicketPath(previous.id)} state={origin}>
            مشاهدهٔ درخواست <TicketReference reference={previous.reference} />
          </TextLink>
        </Alert>
      )}
      <RadioGroup
        className="hf-ticket-categories"
        legend="موضوع درخواست شما چیست؟"
        required
        value={editor.category ?? ''}
        disabled={action.busy || locked}
        onValueChange={(value) =>
          update({ ...editor, category: value as SupportCategory })
        }
        options={Object.entries(supportCategories).map(([id, label]) => {
          const { icon, hint } = labels[id as SupportCategory]
          return {
            value: id,
            disabled: complaintLink && id !== 'complaint',
            label: (
              <>
                <Icon icon={icon} size={24} />
                <strong>{label}</strong>
                <small>{hint}</small>
              </>
            ),
          }
        })}
      />
      {editor.category === 'complaint' && (
        <Alert tone="warning">
          درخواست شکایت شما از طریق مسیر مدیریتی محدود بررسی می‌شود.
        </Alert>
      )}
      {editor.category === 'refund' && (
        <Alert tone="info">درخواست بازپرداخت برای بررسی ثبت می‌شود.</Alert>
      )}
      {hasOrder && order && (
        <Checkbox
          checked={includeOrder}
          disabled={locked || action.busy}
          onChange={(event) =>
            update({ ...editor, includeOrder: event.target.checked })
          }
          label={
            <>
              ارجاع به سفارش <bdi dir="ltr">{patientReference(order)}</bdi>{' '}
              (اختیاری)
            </>
          }
        />
      )}
      <FormField label="عنوان درخواست (اختیاری)">
        {(field) => (
          <Input
            {...field}
            placeholder="مثلاً پیگیری پرداخت سفارش"
            readOnly={locked || action.busy}
            value={editor.subject}
            onChange={(event) =>
              update({ ...editor, subject: event.target.value })
            }
          />
        )}
      </FormField>
      <FormField
        label="توضیحات درخواست"
        required
        error={
          editor.text.length && !editor.text.trim()
            ? 'توضیحات درخواست را وارد کنید.'
            : undefined
        }
      >
        {(field) => (
          <Textarea
            {...field}
            placeholder="لطفاً مشکل یا درخواست خود را توضیح دهید."
            rows={4}
            readOnly={locked || action.busy}
            value={editor.text}
            onChange={(event) =>
              update({ ...editor, text: event.target.value })
            }
          />
        )}
      </FormField>
      <Alert tone="warning">
        برای پرسش‌های درمانی از گفتگوی درمانی استفاده کنید. در پشتیبانی فقط
        اطلاعات لازم برای پیگیری درخواست را وارد کنید.
      </Alert>
      {action.error && (
        <Alert tone="error" announce="polite">
          {action.error}
        </Alert>
      )}
      <Button
        className="hf-msg-block-link"
        type="submit"
        disabled={!valid}
        loading={action.busy}
      >
        {action.busy
          ? 'در حال ثبت درخواست…'
          : locked
            ? 'بررسی وضعیت ثبت'
            : 'ثبت درخواست'}
      </Button>
    </form>
  )
}

export function SupportCreatePage(props: SupportProps) {
  const [params] = useSearchParams()
  const intent: unknown = useLocation().state?.accountRequest
  const accountRequest =
    intent === 'mobile' || intent === 'deletion' ? intent : undefined
  const previous = params.get('previous')
  const order = params.get('order')
  const category = params.get('category')
  const initial =
    category === 'payment' || category === 'refund' ? category : undefined
  const { service, owner } = props
  const load = useCallback(
    async (signal: AbortSignal) => {
      const prior = previous
        ? await service.readReference(owner, previous, signal)
        : undefined
      if (prior && prior.kind !== 'ready') return prior
      const orderId =
        order && initial && (await service.orderContext(owner, order, signal))
          ? order
          : undefined
      return {
        kind: 'ready',
        data: { previous: prior?.data, order: orderId },
      } as const
    },
    [initial, order, owner, previous, service],
  )
  const { result, retry } = useMessageQuery(load, service)
  return result?.kind === 'ready' ? (
    <TicketCreateForm
      key={
        result.data.previous?.id ??
        result.data.order ??
        accountRequest ??
        'fresh'
      }
      {...props}
      {...result.data}
      initialCategory={order && !result.data.order ? undefined : initial}
      accountRequest={accountRequest}
    />
  ) : (
    <MessageFeedback retry={retry} kind={result?.kind} />
  )
}

function TicketHeader({ ticket }: { ticket: SupportTicketView }) {
  return (
    <section
      className="hf-msg-dark hf-ticket-header"
      aria-label="مشخصات تیکت"
      tabIndex={0}
    >
      <div className="hf-hub-head">
        <div>
          <span className="hf-msg-inline">
            <Icon icon={Ticket} size={20} />
            <TicketReference reference={ticket.reference} />
          </span>
          <h2>{ticket.subject || supportCategories[ticket.category]}</h2>
        </div>
        <TicketStatus status={ticket.status} />
      </div>
      <dl>
        <div>
          <dt>دسته‌بندی</dt>
          <dd>{supportCategories[ticket.category]}</dd>
        </div>
        <div>
          <dt className="hf-msg-inline">
            <Icon icon={CalendarDays} size={16} /> تاریخ ثبت
          </dt>
          <dd>{messageDate(ticket.createdAt)}</dd>
        </div>
        <div>
          <dt>آخرین به‌روزرسانی</dt>
          <dd>{messageDateTime(ticket.updatedAt)}</dd>
        </div>
      </dl>
    </section>
  )
}

function TicketReplyForm({
  ticket,
  owner,
  drafts,
  service,
  patientName,
}: SupportProps & { ticket: SupportTicketView }) {
  const key = 'reply:' + ticket.id
  const [editor, setEditor] = useState<TicketEditor>(
    () => drafts.tickets.get(key) ?? { text: '', subject: '' },
  )
  function update(next: TicketEditor) {
    drafts.tickets.set(key, next)
    setEditor(next)
  }
  const action = useTicketAction(owner, service, editor, update, () => {
    drafts.tickets.delete(key)
    setEditor({ text: '', subject: '' })
  })
  const eligible = ticket.replyMode === 'reply' || ticket.replyMode === 'reopen'
  return (
    <Composer
      label={editor.operation ? 'بررسی وضعیت ارسال پاسخ' : 'ارسال پاسخ'}
      placeholder="پاسخ خود را بنویسید…"
      text={editor.text}
      onText={(text) => {
        if (!editor.operation) update({ ...editor, text })
      }}
      disabled={!editor.text.trim() || (!eligible && !editor.operation)}
      busy={action.busy}
      onSubmit={() =>
        void action.submit((operation, signal) =>
          service.reply(owner, ticket.id, operation, editor.text, signal),
        )
      }
    >
      {ticket.replyMode === 'reopen' && (
        <p className="hf-reopen-note">
          با ارسال پاسخ، همین درخواست دوباره باز می‌شود.
        </p>
      )}
      {editor.operation && !action.busy && (
        <p className="hf-reopen-note">
          {patientName}، نتیجهٔ ثبت پاسخ را بررسی کنید.
        </p>
      )}
      {action.error && (
        <p className="hf-msg-error" role="alert">
          {action.error}
        </p>
      )}
    </Composer>
  )
}

export function SupportTicketPage(props: SupportProps) {
  const { owner, service, patientName, drafts } = props
  const { ticketId = '' } = useParams()
  const { state } = useLocation()
  const origin = usePatientLinkState()
  const load = useCallback(
    (signal: AbortSignal) => service.read(owner, ticketId, signal),
    [owner, service, ticketId],
  )
  const { result, retry } = useMessageQuery(load, service)
  if (result?.kind !== 'ready')
    return <MessageFeedback kind={result?.kind} retry={retry} />
  const ticket = result.data
  const bubble = (reply: SupportReply) => ({
    ...reply,
    role:
      reply.author === 'patient' ? ('patient' as const) : ('support' as const),
    author:
      reply.author === 'patient'
        ? patientName
        : reply.author === 'operations-management'
          ? 'مدیریت عملیات'
          : 'پشتیبانی هیلفیت',
  })
  const linked = ticket.replyMode === 'linked'
  const editor = drafts.tickets.get('reply:' + ticket.id)
  return (
    <section
      className="hf-thread hf-support-thread"
      aria-label="درخواست پشتیبانی"
    >
      <div className="hf-thread-top">
        {state?.createdTicketId === ticket.id && (
          <Alert tone="success" announce="polite" title="درخواست شما ثبت شد." />
        )}
        <TicketHeader ticket={ticket} />
        {ticket.previous && (
          <TextLink to={supportTicketPath(ticket.previous.id)} state={origin}>
            درخواست قبلی{' '}
            <TicketReference reference={ticket.previous.reference} />
          </TextLink>
        )}
        {ticket.status === 'waiting' && (
          <Alert>لطفاً پاسخ خود را ارسال کنید.</Alert>
        )}
      </div>
      <MessageHistory
        bubbles={[ticket.initial, ...ticket.replies].map(bubble)}
        footer={
          linked && (
            <Alert
              tone="warning"
              title="مهلت بازگشایی این درخواست به پایان رسیده است."
            >
              {editor?.text.trim() && (
                <p className="hf-draft-text">{editor.text}</p>
              )}
              <MessageLink to={supportCreatePath({ previous: ticket.id })}>
                ثبت درخواست جدید
              </MessageLink>
            </Alert>
          )
        }
      />
      {(!linked && ticket.replyMode !== 'unavailable') || editor?.operation ? (
        <TicketReplyForm key={ticket.id} {...props} ticket={ticket} />
      ) : (
        ticket.replyMode === 'unavailable' && (
          <Alert tone="warning">
            زمان بسته‌شدن قابل تأیید نیست.{' '}
            <Button variant="outline" onClick={retry}>
              بررسی دوباره
            </Button>
          </Alert>
        )
      )}
    </section>
  )
}
