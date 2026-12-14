import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import {
  Apple,
  Bell,
  CalendarDays,
  Check,
  ChevronLeft,
  ClipboardPlus,
  Headset,
  Layers,
  MessageCircle,
  ShoppingBag,
  Stethoscope,
} from 'lucide-react'
import {
  Alert,
  EmptyState,
  LoadingIndicator,
} from '@/components/feedback/Feedback'
import { Button } from '@/components/ui/Actions'
import { Icon } from '@/components/ui/Icon'
import { HeroCard, SectionHeader } from '@/components/ui/Surfaces'
import type {
  Notification,
  NotificationFailure,
  NotificationResult,
  NotificationService,
  NotificationSnapshot,
} from '@/services/notifications'
import { persianNumber } from '@/utils/localization'
import { messageDateTime } from '@/utils/messaging-time'
import { notificationGroup, notificationGroups, notificationTime } from './time'
import './notifications.css'

const icons = {
  'payment-confirmed': ShoppingBag,
  'payment-unsuccessful': ShoppingBag,
  'subscription-created': Layers,
  'subscription-started': Layers,
  'expiry-reminder': CalendarDays,
  'medical-completion': ClipboardPlus,
  'medical-approved': ClipboardPlus,
  'plan-published': Apple,
  'plan-revised': Apple,
  'plan-recalled': Apple,
  'revision-published': Apple,
  'clinical-incoming': MessageCircle,
  'support-reply': Headset,
  'support-status': Headset,
  'referral-recommendations': Stethoscope,
} satisfies Record<Notification['type'], typeof Bell>

type Props = {
  owner: string
  service: NotificationService
  snapshot?: NotificationSnapshot
  failure?: NotificationFailure
  loading: boolean
  online: boolean
  now: number
  refresh: () => void
  resolve: (
    id: string,
    signal: AbortSignal,
  ) => Promise<NotificationResult<string>>
}
type Action =
  { kind: 'all' } | { kind: 'item'; item: Notification; skipRead?: boolean }

export default function NotificationCenter({
  owner,
  service,
  snapshot,
  failure,
  loading,
  online,
  now,
  refresh,
  resolve,
}: Props) {
  const navigate = useNavigate()
  const location = useLocation()
  const [query, setQuery] = useSearchParams()
  const unreadOnly = query.get('filter') === 'unread'
  const [pending, setPending] = useState<Action>()
  const [issue, setIssue] = useState<{
    text: string
    retry?: Action
    open?: Action
  }>()
  const active = useRef<AbortController>(null)
  useEffect(() => () => active.current?.abort(), [])
  const list =
    snapshot?.items.filter((item) => !unreadOnly || !item.readAt) ?? []

  async function run(action: Action) {
    if (active.current || !online) return
    const request = new AbortController()
    active.current = request
    setPending(action)
    setIssue(undefined)
    try {
      if (action.kind === 'all') {
        const ids =
          snapshot?.items.filter(({ readAt }) => !readAt).map(({ id }) => id) ??
          []
        const result = await service.markAllRead(owner, ids, request.signal)
        if (!request.signal.aborted && result.kind !== 'ready')
          setIssue({
            text: 'ثبت خواندن همهٔ اعلان‌ها انجام نشد.',
            retry: action,
          })
        return
      }
      const { item } = action
      const result =
        item.readAt || action.skipRead
          ? undefined
          : await service.markRead(owner, item.id, request.signal)
      if (request.signal.aborted) return
      const destination = await resolve(item.id, request.signal)
      if (request.signal.aborted) return
      const readFailed = result && result.kind !== 'ready'
      if (readFailed) {
        setIssue({
          text: 'ثبت خواندن اعلان انجام نشد.',
          retry: action,
          open:
            destination.kind === 'ready'
              ? { ...action, skipRead: true }
              : undefined,
        })
      } else if (destination.kind === 'ready') {
        void navigate(destination.data, {
          state: { patientOrigin: location.key },
        })
      } else if (
        destination.kind === 'network' ||
        destination.kind === 'offline'
      ) {
        setIssue({
          text: 'بررسی دسترسی به مقصد انجام نشد.',
          retry: { ...action, skipRead: true },
        })
      } else {
        setIssue({
          text: 'مقصد این اعلان در دسترس نیست یا دسترسی شما تغییر کرده است.',
        })
      }
    } catch {
      if (!request.signal.aborted)
        setIssue({ text: 'ارتباط برقرار نشد.', retry: action })
    } finally {
      active.current = null
      if (!request.signal.aborted) setPending(undefined)
    }
  }

  return (
    <div className="hf-notices">
      <HeroCard className="hf-notices-summary">
        <div className="hf-notices-bell">
          <Icon icon={Bell} size={24} />
          {Boolean(snapshot?.unread) && <i />}
        </div>
        <div>
          <h2 aria-live="polite">
            {snapshot
              ? snapshot.unread
                ? persianNumber.format(snapshot.unread) + ' اعلان جدید'
                : 'اعلان خوانده‌نشده‌ای ندارید'
              : loading
                ? 'در حال بررسی اعلان‌ها'
                : 'شمار اعلان‌ها در دسترس نیست'}
          </h2>
          <Button
            variant="ghost"
            disabled={!snapshot?.unread || !online || Boolean(pending)}
            loading={pending?.kind === 'all'}
            onClick={() => void run({ kind: 'all' })}
          >
            خواندن همه اعلان‌ها
          </Button>
        </div>
      </HeroCard>
      <div
        className="hf-notices-filters"
        role="group"
        aria-label="فیلتر اعلان‌ها"
      >
        {([false, true] as const).map((value) => (
          <Button
            key={String(value)}
            variant={unreadOnly === value ? 'primary' : 'outline'}
            aria-pressed={unreadOnly === value}
            onClick={() =>
              setQuery(value ? { filter: 'unread' } : {}, {
                replace: true,
                state: location.state,
              })
            }
          >
            {unreadOnly === value && <Icon icon={Check} size={20} />}
            {value ? 'خوانده‌نشده‌ها' : 'همه'}
          </Button>
        ))}
      </div>
      {(!online || failure) && (
        <Alert tone={online ? 'error' : 'warning'} announce="polite">
          {!online
            ? 'اتصال اینترنت برقرار نیست.'
            : 'به‌روزرسانی اعلان‌ها انجام نشد.'}
          {snapshot && (
            <div>آخرین بررسی موفق · {messageDateTime(snapshot.verifiedAt)}</div>
          )}
          {online && (
            <Button variant="outline" onClick={refresh} disabled={loading}>
              تلاش مجدد
            </Button>
          )}
        </Alert>
      )}
      {issue && (
        <Alert tone="error" announce="assertive">
          <p>{issue.text}</p>
          {issue.retry && (
            <Button
              variant="outline"
              disabled={!online || Boolean(pending)}
              onClick={() => issue.retry && void run(issue.retry)}
            >
              تلاش مجدد
            </Button>
          )}
          {issue.open && (
            <Button
              variant="ghost"
              disabled={!online || Boolean(pending)}
              onClick={() => issue.open && void run(issue.open)}
            >
              مشاهدهٔ مقصد
            </Button>
          )}
        </Alert>
      )}
      {loading && !snapshot && (
        <LoadingIndicator label="در حال دریافت اعلان‌ها…" />
      )}
      {snapshot && !list.length && (
        <EmptyState
          title={
            unreadOnly
              ? 'اعلان خوانده‌نشده‌ای وجود ندارد'
              : 'هنوز اعلانی ندارید'
          }
          description={
            unreadOnly
              ? 'برای دیدن تاریخچه، فیلتر «همه» را انتخاب کنید.'
              : 'به‌روزرسانی‌های حساب و خدمات شما اینجا نمایش داده می‌شوند.'
          }
        />
      )}
      {notificationGroups.map((label) => {
        const items = list.filter(
          (item) => notificationGroup(item.createdAt, now) === label,
        )
        if (!items.length) return null
        return (
          <section key={label} className="hf-notices-group">
            <SectionHeader title={label} />
            <ul>
              {items.map((item) => (
                <li key={item.id}>
                  <Button
                    variant="outline"
                    className="hf-notice-item"
                    data-unread={!item.readAt || undefined}
                    disabled={Boolean(pending) || !online}
                    onClick={() => void run({ kind: 'item', item })}
                  >
                    <span className="hf-notice-icon">
                      <Icon icon={icons[item.type]} size={24} />
                    </span>
                    <span className="hf-notice-text">
                      <strong>{item.title}</strong>
                      <span>{item.description}</span>
                      <small>
                        <time
                          dateTime={item.createdAt}
                          title={messageDateTime(item.createdAt)}
                        >
                          {notificationTime(item.createdAt, now)}
                        </time>
                        {!item.readAt && (
                          <span className="hf-notice-new">خوانده‌نشده</span>
                        )}
                      </small>
                    </span>
                    <Icon icon={ChevronLeft} size={20} />
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
