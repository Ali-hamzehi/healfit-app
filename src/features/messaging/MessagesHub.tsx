import { useCallback } from 'react'
import {
  Archive,
  CalendarDays,
  ChevronLeft,
  Headset,
  History,
  MessagesSquare,
  UsersRound,
} from 'lucide-react'
import { patientRoutes, subscriptionPath } from '@/app/routes'
import { Card, BrandCurve } from '@/components/ui/Surfaces'
import { Icon } from '@/components/ui/Icon'
import { StatusBadge } from '@/components/ui/StatusBadge'
import type {
  ClinicalMessagingService,
  ClinicalSummary,
} from '@/services/clinical-messaging'
import type { SupportTicketService } from '@/services/support-tickets'
import { persianNumber } from '@/utils/localization'
import {
  messageDate,
  messageDateTime,
  messageTime,
} from '@/utils/messaging-time'
import { careStatus } from './messaging-copy'
import { MessageFeedback, MessageLink } from './MessageUI'
import { useMessageQuery } from './use-message-query'

function CurrentCard({ summary }: { summary: ClinicalSummary }) {
  const { period, latest, unread } = summary
  return (
    <section className="hf-msg-dark hf-hub-hero">
      <BrandCurve variant="subscription" className="hf-hub-curve" />
      <div className="hf-hub-art" aria-hidden="true" />
      <div className="hf-hub-head">
        <h2 className="hf-msg-inline">
          <Icon icon={MessagesSquare} /> گفتگوی درمانی
        </h2>
        {unread > 0 && (
          <span className="hf-unread-label">
            {persianNumber.format(unread)} پیام خوانده‌نشده
          </span>
        )}
      </div>
      <div className="hf-hub-doctor">
        <h3>{period.purchase.doctor.name}</h3>
        <p>{period.purchase.doctor.title}</p>
        <p className="hf-msg-inline">
          <Icon icon={UsersRound} size={16} /> تیم درمان
        </p>
        <p className="hf-msg-inline">
          <Icon icon={CalendarDays} size={16} /> {period.purchase.package.name}
        </p>
        <StatusBadge tone="success">{careStatus(summary)}</StatusBadge>
      </div>
      <div className="hf-hub-latest">
        <p>
          {latest ? latest.text || 'پیوست گفتگو' : 'هنوز پیامی ثبت نشده است.'}
        </p>
        {latest && (
          <time dateTime={latest.at} title={messageDateTime(latest.at)}>
            {messageDate(latest.at) === messageDate(summary.synchronizedAt)
              ? messageTime(latest.at)
              : messageDateTime(latest.at)}
          </time>
        )}
      </div>
      <MessageLink
        primary
        label="ادامه گفتگو — گفتگوی درمانی"
        className="hf-msg-block-link"
        to={subscriptionPath('careConversation', period.id)}
      >
        ادامه گفتگو <Icon icon={ChevronLeft} directional size={20} />
      </MessageLink>
    </section>
  )
}

function PreviousCard({ summary }: { summary: ClinicalSummary }) {
  const { period } = summary
  const end = period.treatment?.lastCoveredDate ?? period.treatment?.expiresAt
  return (
    <Card className="hf-hub-history">
      <div className="hf-hub-head">
        <h3 className="hf-msg-inline">
          <Icon icon={Archive} /> {period.purchase.package.name}
        </h3>
        <StatusBadge tone="neutral">{careStatus(summary)}</StatusBadge>
      </div>
      <p>
        {period.purchase.doctor.name} · {period.purchase.doctor.title}
      </p>
      {end && period.status === 'expired' && (
        <p className="text-meta">
          پایان دوره ·{' '}
          {period.treatment?.lastCoveredDate
            ? messageDate(end)
            : messageDateTime(end)}
        </p>
      )}
      {summary.unread > 0 && (
        <span className="hf-unread-label">
          {persianNumber.format(summary.unread)} پیام خوانده‌نشده
        </span>
      )}
      <MessageLink to={subscriptionPath('careConversation', period.id)}>
        مشاهده گفتگو
      </MessageLink>
    </Card>
  )
}

export function MessagesHub({
  owner,
  clinical,
  support,
}: {
  owner: string
  clinical: ClinicalMessagingService
  support: SupportTicketService
}) {
  const getClinical = useCallback(
    (signal: AbortSignal) => clinical.list(owner, signal),
    [clinical, owner],
  )
  const getSupport = useCallback(
    (signal: AbortSignal) => support.list(owner, signal),
    [owner, support],
  )
  const care = useMessageQuery(getClinical, clinical)
  const tickets = useMessageQuery(getSupport, support)
  const records = care.result?.kind === 'ready' ? care.result.data : undefined
  const current = records?.filter(
    ({ period }) => period.access.sendTherapeuticMessage,
  )
  const previous = records?.filter(
    ({ period }) => !period.access.sendTherapeuticMessage,
  )
  const counts =
    tickets.result?.kind === 'ready'
      ? {
          open: tickets.result.data.filter(({ status }) => status !== 'closed')
            .length,
          unread: tickets.result.data.filter(({ unread }) => unread > 0).length,
        }
      : undefined
  return (
    <div className="hf-msg-stack">
      <section className="hf-msg-stack" aria-label="گفتگو با تیم درمان">
        {current?.length ? (
          current.map((summary) => (
            <CurrentCard key={summary.period.id} summary={summary} />
          ))
        ) : !current ? (
          <MessageFeedback kind={care.result?.kind} retry={care.retry} />
        ) : (
          <Card className="hf-hub-empty">
            <h2 className="hf-msg-inline">
              <Icon icon={MessagesSquare} /> گفتگو با تیم درمان
            </h2>
            <p>در حال حاضر گفتگوی درمانی فعالی ندارید.</p>
            {!previous?.length && (
              <p className="text-muted">
                گفتگوی درمانی با اشتراک دارای این خدمت در دسترس است.
              </p>
            )}
          </Card>
        )}
      </section>
      <section
        className="hf-msg-support-intro hf-msg-stack"
        aria-label="پشتیبانی عمومی"
      >
        <h2 className="hf-msg-inline">
          <Icon icon={Headset} /> پشتیبانی عمومی
        </h2>
        <p>خرید، پرداخت، مسائل فنی و پیگیری درخواست‌ها</p>
        <div className="hf-msg-actions">
          <MessageLink
            to={patientRoutes.support.path}
            label="مشاهده تیکت‌ها — پشتیبانی هیلفیت"
          >
            مشاهده تیکت‌ها <Icon icon={ChevronLeft} directional size={20} />
          </MessageLink>
          {counts && (
            <div className="hf-hub-counts">
              {counts.open > 0 && (
                <span className="hf-unread-label">
                  {persianNumber.format(counts.open)} تیکت فعال
                </span>
              )}
              {counts.unread > 0 && (
                <span className="text-meta">
                  {persianNumber.format(counts.unread)} تیکت با پاسخ جدید
                </span>
              )}
            </div>
          )}
        </div>
        {tickets.result?.kind === 'network' && (
          <MessageFeedback kind="network" retry={tickets.retry} />
        )}
      </section>
      {previous && (
        <section
          className="hf-msg-stack"
          aria-labelledby="previous-conversations"
        >
          <h2 id="previous-conversations" className="hf-msg-inline">
            <Icon icon={History} /> گفتگوهای قبلی
          </h2>
          {previous.length ? (
            previous.map((summary) => (
              <PreviousCard key={summary.period.id} summary={summary} />
            ))
          ) : (
            <p className="text-muted">هنوز گفتگوی قبلی ندارید.</p>
          )}
        </section>
      )}
    </div>
  )
}
