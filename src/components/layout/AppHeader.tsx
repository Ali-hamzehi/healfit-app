import type { ReactNode } from 'react'
import { ArrowLeft, Bell } from 'lucide-react'
import { IconButton, TextLink } from '@/components/ui/Actions'
import { AppIcon, BrandLogo } from '@/components/ui/Brand'
import { Icon } from '@/components/ui/Icon'
import { BrandCurve } from '@/components/ui/Surfaces'
import { patientRoutes, usePatientLinkState } from '@/app/routes'

const persianNumber = new Intl.NumberFormat('fa-IR')

export function BackButton({ onBack }: { onBack: () => void }) {
  return (
    <IconButton
      label="بازگشت"
      icon={ArrowLeft}
      size={24}
      directional
      onClick={onBack}
    />
  )
}

export function NotificationUnreadBadge({ count }: { count?: number }) {
  if (count === undefined || !Number.isSafeInteger(count) || count <= 0)
    return null

  return (
    <bdi dir="ltr" aria-hidden="true" className="hf-notification-badge">
      {count > 99
        ? persianNumber.format(99) + '+'
        : persianNumber.format(count)}
    </bdi>
  )
}

export function NotificationBell({ unreadCount }: { unreadCount?: number }) {
  const state = usePatientLinkState()
  const label =
    unreadCount !== undefined &&
    Number.isSafeInteger(unreadCount) &&
    unreadCount > 0
      ? 'اعلان‌ها، ' + persianNumber.format(unreadCount) + ' اعلان خوانده‌نشده'
      : 'اعلان‌ها'

  return (
    <TextLink
      to={patientRoutes.notifications.path}
      state={state}
      className="hf-notification-bell"
      aria-label={label}
    >
      <Icon icon={Bell} size={24} />
      <NotificationUnreadBadge count={unreadCount} />
    </TextLink>
  )
}

type PageHeaderProps = {
  title: string
  onBack?: () => void
  actions?: ReactNode
}

export function PageHeader({ title, onBack, actions }: PageHeaderProps) {
  return (
    <div className="hf-page-header">
      {onBack && <BackButton onBack={onBack} />}
      <h1 id="patient-page-title" className="text-page-title" tabIndex={-1}>
        {title}
      </h1>
      {actions}
    </div>
  )
}

type AppHeaderProps = {
  variant: 'main' | 'internal' | 'focused' | 'brand' | 'auth'
  title: string
  onBack?: () => void
  unreadCount?: number
  actions?: ReactNode
  welcome?: boolean
  backInBrand?: boolean
}

export function AppHeader({
  variant,
  title,
  onBack,
  unreadCount,
  actions,
  welcome,
  backInBrand,
}: AppHeaderProps) {
  const showTitle = variant !== 'main' && variant !== 'brand'

  return (
    <header className="hf-app-header" data-variant={variant}>
      {welcome && (
        <BrandCurve variant="welcome" className="hf-auth-banner-curve" />
      )}
      <div className="hf-header-brand-row">
        <div className="hf-header-brand" dir="ltr">
          <AppIcon alt="" />
          <BrandLogo />
        </div>
        {(variant === 'auth' || backInBrand) && onBack && (
          <BackButton onBack={onBack} />
        )}
        {variant === 'main' && (
          <div className="hf-header-actions">
            {actions}
            <NotificationBell unreadCount={unreadCount} />
          </div>
        )}
      </div>
      {showTitle && (
        <PageHeader
          title={title}
          onBack={variant === 'auth' || backInBrand ? undefined : onBack}
          actions={actions}
        />
      )}
    </header>
  )
}
