import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  patientRoutes,
  subscriptionPath,
  supportTicketPath,
} from '@/app/routes'
import { Button, ButtonLink } from '@/components/ui/Actions'
import { Card, SectionHeader } from '@/components/ui/Surfaces'
import type { createMockClinicalMessaging } from '@/mocks/mock-clinical-messaging'
import type { createMockSupportTickets } from '@/mocks/mock-support-tickets'
import type { SubscriptionService } from '@/services/subscriptions'
import {
  subscriptionScenario,
  type SubscriptionScenario,
} from './subscription-scenarios'

const scenarios = {
  hub: 'مرکز پیام‌ها و گفتگوهای قبلی',
  clinical: 'گفتگوی فعال، پیام متنی و پیوست',
  free: 'حساب بدون گفتگوی درمانی',
  offline: 'آفلاین بدون سابقهٔ همگام‌شده',
  failed: 'خطای یک‌بارهٔ ارسال و تلاش مجدد',
  uncertain: 'قطع تأیید ارسال و رفع ارسال تکراری',
  outside: 'ارسال خارج از ساعات پاسخگویی',
  expired: 'گفتگوی منقضی و فقط‌خواندنی',
  support: 'فهرست و پاسخ‌های پشتیبانی',
  empty: 'سوابق خالی پشتیبانی',
  create: 'ثبت درخواست پشتیبانی',
  reply: 'جزئیات درخواست پشتیبانی',
  closed: 'درخواست بسته و بازگشایی تا ۷ روز',
  linked: 'ثبت درخواست مرتبط پس از مهلت',
  complaint: 'فرم و مسیر مدیریتی شکایت',
  'support-uncertain': 'قطع تأیید ثبت درخواست',
  'support-error': 'خطا و بازیابی فهرست پشتیبانی',
  denied: 'گفتگوی خارج از دسترسی حساب',
} as const

type ScenarioName = keyof typeof scenarios
export type MessagingScenario = {
  care: SubscriptionScenario
  now: () => number
  isOnline: () => boolean
  setNow: (time: number) => void
  setOnline: (online: boolean) => void
  emptySupport?: boolean
  takeClinicalFailure: () => 'network' | 'uncertain' | undefined
  takeSupportFailure: () => 'uncertain' | undefined
  takeSupportReadFailure: () => boolean
}

function messagingScenario(
  owner: string,
  name: ScenarioName,
): MessagingScenario {
  const care = subscriptionScenario(
    owner,
    name === 'free' ? 'empty' : 'history',
  )
  const current = care.records[0]?.id ?? ''
  const previous = care.records[2]?.id ?? ''
  let clock = Date.parse(
    name === 'outside' ? '2026-12-24T16:30:00Z' : '2026-12-23T09:30:00Z',
  )
  const closeUp = subscriptionPath('careConversation', current)
  const paths: Partial<Record<ScenarioName, string>> = {
    clinical: closeUp,
    offline: closeUp,
    failed: closeUp,
    uncertain: closeUp,
    outside: closeUp,
    expired: subscriptionPath('careConversation', previous),
    support: patientRoutes.support.path,
    empty: patientRoutes.support.path,
    create: patientRoutes.supportCreate.path,
    complaint: patientRoutes.supportCreate.path,
    reply: supportTicketPath('ticket-hf-45821'),
    closed: supportTicketPath('ticket-hf-45209'),
    linked: supportTicketPath('ticket-hf-44877'),
    'support-uncertain': patientRoutes.supportCreate.path,
    'support-error': patientRoutes.support.path,
    denied: subscriptionPath(
      'careConversation',
      'another-account-subscription',
    ),
  }
  let online = name !== 'offline'
  let careFailure =
    name === 'failed'
      ? ('network' as const)
      : name === 'uncertain'
        ? ('uncertain' as const)
        : undefined
  let ticketFailure =
    name === 'support-uncertain' ? ('uncertain' as const) : undefined
  let ticketReadFailure = name === 'support-error'
  return {
    care: {
      ...care,
      now: clock,
      path: paths[name] ?? patientRoutes.messages.path,
    },
    now: () => clock,
    setNow: (time) => {
      clock = time
    },
    isOnline: () => online,
    setOnline: (connected) => {
      online = connected
    },
    emptySupport: name === 'empty' || name === 'free',
    takeClinicalFailure() {
      const failure = careFailure
      careFailure = undefined
      return failure
    },
    takeSupportFailure() {
      const failure = ticketFailure
      ticketFailure = undefined
      return failure
    },
    takeSupportReadFailure() {
      const failure = ticketReadFailure
      ticketReadFailure = false
      return failure
    },
  }
}

export default function MessagingScenariosPage({
  owner,
  preview,
  apply,
  clinical,
  support,
  subscriptions,
}: {
  owner?: string
  preview?: MessagingScenario
  apply: (preview: MessagingScenario) => void
  clinical: ReturnType<typeof createMockClinicalMessaging>
  support: ReturnType<typeof createMockSupportTickets>
  subscriptions: SubscriptionService
}) {
  const [selected, setSelected] = useState<ScenarioName>('hub')
  const [note, setNote] = useState('')
  const periods = owner ? subscriptions.overview(owner)?.periods : undefined
  const active = periods?.find((period) => period.access.sendTherapeuticMessage)
  const first = preview?.care.records[0]
  const currentId = first?.id
  const conversationId = first?.activity?.conversation?.id

  function connection(online: boolean) {
    if (!preview) return
    preview.setOnline(online)
    clinical.reconnect()
    setNote(online ? 'اتصال نمونه برقرار است.' : 'اتصال نمونه قطع است.')
  }

  return (
    <main className="hf-care" dir="rtl">
      <Card className="hf-care-prerequisite">
        <SectionHeader title="سناریوهای توسعهٔ پیام‌رسانی" />
        {owner ? (
          <>
            <label htmlFor="messaging-scenario">سناریوی پیام‌رسانی</label>
            <select
              id="messaging-scenario"
              value={selected}
              onChange={(event) => {
                if (Object.hasOwn(scenarios, event.target.value))
                  setSelected(event.target.value as ScenarioName)
              }}
            >
              {Object.entries(scenarios).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
            <Button onClick={() => apply(messagingScenario(owner, selected))}>
              مشاهدهٔ سناریو
            </Button>
            {preview && (
              <>
                <ButtonLink to={patientRoutes.messages.path} variant="outline">
                  مرکز پیام‌ها
                </ButtonLink>
                <ButtonLink to={patientRoutes.support.path} variant="outline">
                  تیکت‌های پشتیبانی
                </ButtonLink>
                {currentId && (
                  <ButtonLink
                    to={subscriptionPath('careConversation', currentId)}
                    variant="outline"
                  >
                    باز کردن همان گفتگو
                  </ButtonLink>
                )}
                <Button variant="outline" onClick={() => connection(false)}>
                  قطع اتصال نمونه
                </Button>
                <Button variant="outline" onClick={() => connection(true)}>
                  برقراری اتصال نمونه
                </Button>
                {first && currentId && conversationId && (
                  <>
                    <Button
                      variant="outline"
                      onClick={() =>
                        setNote(
                          clinical.staffReply({
                            id: 'scenario-incoming-message',
                            subscription: currentId,
                            author: first.purchase.doctor.id,
                            text: 'این پیام ساختگی برای آزمون شمارش پیام‌های تازه ثبت شد.',
                          })
                            ? 'پیام ورودی ثبت شد.'
                            : 'این رویداد قابل ثبت نیست.',
                        )
                      }
                    >
                      پیام ورودی از پزشک نمونه
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        const end = active?.treatment?.expiresAt
                        if (!end) return
                        preview.setNow(Date.parse(end) + 60 * 60_000)
                        clinical.reconnect()
                        setNote('دورهٔ نمونه منقضی شد.')
                      }}
                    >
                      انقضای دوره پیش از ارسال
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() =>
                        setNote(
                          clinical.staffReply({
                            id: 'scenario-grace-reply',
                            subscription: currentId,
                            author: first.purchase.doctor.id,
                            text: 'پاسخ ساختگی به یادداشت قبلی ثبت شد.',
                            replyTo: conversationId + '-m1',
                          })
                            ? 'پاسخ به پیام پیشین ثبت شد.'
                            : 'این رویداد قابل ثبت نیست.',
                        )
                      }
                    >
                      پاسخ تیم به پیام پیشین
                    </Button>
                  </>
                )}
                <Button
                  variant="outline"
                  onClick={() =>
                    setNote(
                      support.staffUpdate({
                        id: 'scenario-support-response',
                        target: 'ticket-hf-45821',
                        role: 'general-support',
                        text: 'یک پاسخ ساختگی برای بررسی اعلان ثبت شد.',
                        status: 'waiting',
                      })
                        ? 'پاسخ پشتیبانی ثبت شد.'
                        : 'این رویداد قابل ثبت نیست.',
                    )
                  }
                >
                  پاسخ پشتیبانی نمونه
                </Button>
                <p role="status">{note}</p>
              </>
            )}
          </>
        ) : (
          <Link to="/auth">ورود به حساب ساختگی</Link>
        )}
      </Card>
    </main>
  )
}
