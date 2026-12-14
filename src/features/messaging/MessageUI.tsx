import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  ArrowDown,
  Headset,
  MessageCircle,
  Send,
  Stethoscope,
  UserRound,
  UsersRound,
} from 'lucide-react'
import { Button, ButtonLink, IconButton } from '@/components/ui/Actions'
import {
  Alert,
  EmptyState,
  LoadingIndicator,
} from '@/components/feedback/Feedback'
import { Textarea } from '@/components/ui/Forms'
import { Icon } from '@/components/ui/Icon'
import { usePatientLinkState } from '@/app/routes'
import { messageDate, messageTime } from '@/utils/messaging-time'

export function MessageLink({
  to,
  children,
  primary = false,
  className,
  label,
}: {
  to: string
  children: ReactNode
  primary?: boolean
  className?: string
  label?: string
}) {
  const origin = usePatientLinkState()
  return (
    <ButtonLink
      to={to}
      state={origin}
      variant={primary ? 'primary' : 'outline'}
      className={className}
      aria-label={label}
    >
      {children}
    </ButtonLink>
  )
}

export function MessageFeedback({
  kind,
  retry,
  unavailable = 'این درخواست در حساب شما در دسترس نیست',
  offline,
}: {
  kind?: string
  retry: () => void
  unavailable?: string
  offline?: string
}) {
  if (!kind) return <LoadingIndicator label="در حال بارگذاری…" />
  if (kind === 'forbidden' || kind === 'unavailable')
    return <EmptyState headingLevel={2} title={unavailable} />
  return (
    <Alert
      tone="warning"
      title={
        kind === 'offline' ? 'اتصال اینترنت در دسترس نیست' : 'ارتباط برقرار نشد'
      }
    >
      {kind === 'offline' && offline && <p>{offline}</p>}
      <Button variant="outline" onClick={retry}>
        تلاش مجدد
      </Button>
    </Alert>
  )
}

const avatars = {
  patient: UserRound,
  doctor: Stethoscope,
  'care-team': UsersRound,
  system: MessageCircle,
  support: Headset,
}

export type Bubble = {
  id: string
  role: keyof typeof avatars
  author: string
  text: string
  at: string
  extra?: ReactNode
  status?: ReactNode
}

export function MessageHistory({
  bubbles,
  footer,
  startAtBeginning = false,
}: {
  bubbles: readonly Bubble[]
  footer?: ReactNode
  startAtBeginning?: boolean
}) {
  const scroll = useRef<HTMLDivElement>(null)
  const pinned = useRef(!startAtBeginning)
  const last = useRef<string>(undefined)
  const [showNew, setShowNew] = useState(false)
  const latest = bubbles.at(-1)?.id
  // Keep the latest message in view unless the reader has scrolled into history.
  useLayoutEffect(() => {
    const view = scroll.current
    if (!view) return
    if (pinned.current) view.scrollTop = view.scrollHeight
  }, [bubbles.length, latest])
  useEffect(() => {
    if (last.current && latest && latest !== last.current && !pinned.current) {
      const frame = requestAnimationFrame(() => setShowNew(true))
      last.current = latest
      return () => cancelAnimationFrame(frame)
    }
    last.current = latest
  }, [latest])

  return (
    <div className="hf-thread-history-wrap">
      <div
        className="hf-thread-history"
        aria-label="تاریخچهٔ پیام‌ها"
        role="region"
        tabIndex={0}
        ref={scroll}
        onScroll={(event) => {
          const view = event.currentTarget
          pinned.current =
            view.scrollHeight - view.scrollTop - view.clientHeight < 60
          if (pinned.current) setShowNew(false)
        }}
      >
        {bubbles.length === 0 && (
          <p className="text-muted">هنوز پیامی در این گفتگو ثبت نشده است.</p>
        )}
        <ol className="hf-thread-items">
          {bubbles.map((item, index) => {
            const date = messageDate(item.at)
            const previous = bubbles[index - 1]
            return (
              <li key={item.id}>
                {(!previous || date !== messageDate(previous.at)) && (
                  <div className="hf-message-date">
                    <span>{date}</span>
                  </div>
                )}
                <article className="hf-message-line" data-author={item.role}>
                  <span className="hf-msg-symbol">
                    <Icon icon={avatars[item.role]} size={20} />
                  </span>
                  <div className="hf-message-bubble">
                    <strong>{item.author}</strong>
                    {item.text && <p dir="auto">{item.text}</p>}
                    {item.extra}
                    <div className="hf-message-meta">
                      {item.status}
                      <time dateTime={item.at} dir="ltr">
                        {messageTime(item.at)}
                      </time>
                    </div>
                  </div>
                </article>
              </li>
            )
          })}
        </ol>
        {footer}
      </div>
      {showNew && (
        <Button
          className="hf-msg-new"
          onClick={() => {
            if (scroll.current)
              scroll.current.scrollTop = scroll.current.scrollHeight
            setShowNew(false)
          }}
        >
          پیام جدید <Icon icon={ArrowDown} />
        </Button>
      )}
    </div>
  )
}

export function Composer({
  label,
  placeholder,
  text,
  onText,
  onSubmit,
  disabled,
  busy,
  children,
  actions,
}: {
  label: string
  placeholder: string
  text: string
  onText: (text: string) => void
  onSubmit: () => void
  disabled?: boolean
  busy?: boolean
  children?: ReactNode
  actions?: ReactNode
}) {
  return (
    <form
      className="hf-message-composer"
      onSubmit={(event) => {
        event.preventDefault()
        if (!disabled && !busy) onSubmit()
      }}
    >
      {children}
      <div className="hf-composer-row">
        <Textarea
          aria-label={placeholder}
          placeholder={placeholder}
          rows={1}
          value={text}
          readOnly={busy}
          onChange={(event) => onText(event.target.value)}
        />
        {actions}
        <IconButton
          label={label}
          title={label}
          icon={Send}
          directional
          variant="primary"
          type="submit"
          disabled={disabled}
          loading={busy}
        />
      </div>
    </form>
  )
}
