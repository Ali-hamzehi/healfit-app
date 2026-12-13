import type { ComponentPropsWithRef, ReactNode } from 'react'
import { CircleAlert, Inbox, LoaderCircle, X } from 'lucide-react'
import { IconButton } from '../ui/Actions'
import { Icon } from '../ui/Icon'
import { statusIcons } from '../ui/status-tones'
import type { StatusTone } from '../ui/status-tones'

type AlertProps = Omit<ComponentPropsWithRef<'div'>, 'title'> & {
  tone?: StatusTone
  title?: ReactNode
  announce?: 'polite' | 'assertive'
}

export function Alert({
  tone = 'info',
  title,
  announce,
  children,
  className = '',
  ...props
}: AlertProps) {
  const role =
    announce === 'assertive'
      ? 'alert'
      : announce === 'polite'
        ? 'status'
        : props.role

  return (
    <div
      {...props}
      className={'hf-alert ' + className}
      data-tone={tone}
      role={role}
    >
      <Icon icon={statusIcons[tone]} />
      <div className="hf-feedback-copy">
        {title && <div className="hf-feedback-title">{title}</div>}
        {children}
      </div>
    </div>
  )
}

type ToastProps = Omit<ComponentPropsWithRef<'div'>, 'children'> & {
  message?: string
  tone?: StatusTone
  onDismiss?: () => void
}

export function Toast({
  message,
  tone = 'info',
  onDismiss,
  className = '',
  ...props
}: ToastProps) {
  return (
    <div
      {...props}
      className={'hf-toast ' + className}
      data-tone={tone}
      data-visible={Boolean(message) || undefined}
    >
      <div className="hf-toast-message" role="status" aria-atomic="true">
        {message && (
          <>
            <Icon icon={statusIcons[tone]} />
            <span>{message}</span>
          </>
        )}
      </div>
      {message && onDismiss && (
        <IconButton icon={X} label="بستن پیام" onClick={onDismiss} />
      )}
    </div>
  )
}

export function Skeleton({
  className = '',
  ...props
}: ComponentPropsWithRef<'div'>) {
  return (
    <div {...props} className={'hf-skeleton ' + className} aria-hidden="true" />
  )
}

type LoadingIndicatorProps = Omit<ComponentPropsWithRef<'div'>, 'children'> & {
  label?: string
}

export function LoadingIndicator({
  label = 'در حال بارگذاری…',
  className = '',
  ...props
}: LoadingIndicatorProps) {
  return (
    <div {...props} className={'hf-loading ' + className} role="status">
      <span className="hf-spin" aria-hidden="true">
        <Icon icon={LoaderCircle} />
      </span>
      {label}
    </div>
  )
}

type FeedbackStateProps = Omit<
  ComponentPropsWithRef<'div'>,
  'title' | 'children'
> & {
  title?: ReactNode
  description?: ReactNode
  action?: ReactNode
  headingLevel?: 2 | 3 | 4
}

export function EmptyState({
  title = 'هنوز موردی وجود ندارد',
  description = 'موارد جدید در همین بخش نمایش داده می‌شوند.',
  action,
  headingLevel = 3,
  className = '',
  ...props
}: FeedbackStateProps) {
  const Heading = headingLevel === 2 ? 'h2' : headingLevel === 3 ? 'h3' : 'h4'
  return (
    <div {...props} className={'hf-feedback-state ' + className}>
      <span className="hf-feedback-symbol">
        <Icon icon={Inbox} size={24} />
      </span>
      <Heading className="hf-feedback-title">{title}</Heading>
      {description && <p className="hf-muted">{description}</p>}
      {action}
    </div>
  )
}

export function ErrorState({
  title = 'بارگذاری انجام نشد',
  description = 'لطفاً دوباره تلاش کنید.',
  action,
  headingLevel = 3,
  className = '',
  ...props
}: FeedbackStateProps) {
  const Heading = headingLevel === 2 ? 'h2' : headingLevel === 3 ? 'h3' : 'h4'
  return (
    <div {...props} className={'hf-feedback-state ' + className}>
      <span className="hf-feedback-symbol" data-tone="error">
        <Icon icon={CircleAlert} size={24} />
      </span>
      <Heading className="hf-feedback-title">{title}</Heading>
      {description && <p className="hf-muted">{description}</p>}
      {action}
    </div>
  )
}
