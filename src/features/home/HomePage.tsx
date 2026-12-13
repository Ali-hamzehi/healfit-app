import { PageHeader } from '@/components/layout/AppHeader'
import { Alert } from '@/components/feedback/Feedback'
import type { NavigationState } from '@/app/navigation-state'
import type { Account } from '@/services/authentication'
import type { HomeService } from '@/services/home'
import { formatHomeDate } from './home-format'
import { HomeStateContent } from './HomeStateContent'
import { HomeRetry, HomeTechnicalState } from './HomeTechnicalState'
import { useHome } from './use-home'

export function HomePage({
  account,
  service,
  onExpired,
  onNavigation,
  showPhoto = true,
}: {
  account: Account
  service: HomeService
  onExpired: (accountId: string) => void
  onNavigation: (navigation: NavigationState | undefined) => void
  showPhoto?: boolean
}) {
  const { result, refreshing, reload } = useHome(
    account.id,
    service,
    onExpired,
    onNavigation,
  )
  const cached = result?.kind === 'cached'
  const available = result?.kind === 'ready' || cached
  const protectedAccess =
    result?.kind === 'forbidden' ||
    result?.kind === 'restricted' ||
    result?.kind === 'expired-session'
  const firstName = protectedAccess ? '' : account.profile.firstName.trim()
  const cachedDate = cached ? formatHomeDate(result.updatedAt) : undefined
  const retry = () => reload(available)

  return (
    <div className="hf-home">
      <PageHeader title={firstName ? 'سلام، ' + firstName : 'خانه'} />
      {refreshing && available && (
        <p className="hf-home-refresh text-hint" role="status">
          در حال به‌روزرسانی
        </p>
      )}
      {cached && (
        <Alert
          tone="warning"
          announce="polite"
          title={
            cachedDate
              ? 'آفلاین — آخرین به‌روزرسانی ' + cachedDate
              : 'آفلاین — زمان آخرین به‌روزرسانی نامشخص است'
          }
        >
          <p>خلاصهٔ ذخیره‌شده نمایش داده می‌شود.</p>
        </Alert>
      )}
      {available ? (
        <HomeStateContent
          home={result.snapshot}
          cached={cached}
          goal={account.profile.goal}
          showPhoto={showPhoto}
        />
      ) : (
        <HomeTechnicalState kind={result?.kind ?? 'loading'} onRetry={retry} />
      )}
      {result?.kind === 'ready' &&
        Boolean(result.unavailableSections?.length) && (
          <Alert
            tone="warning"
            announce="polite"
            title="اطلاعات این بخش در دسترس نیست"
          >
            <HomeRetry onRetry={retry} refreshing={refreshing} />
          </Alert>
        )}
    </div>
  )
}
