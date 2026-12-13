import {
  Alert,
  EmptyState,
  ErrorState,
  Skeleton,
} from '@/components/feedback/Feedback'
import { Button } from '@/components/ui/Actions'
import { Card } from '@/components/ui/Surfaces'
import type { HomeResult } from '@/services/home'

export type HomeFallback =
  Exclude<HomeResult['kind'], 'ready' | 'cached'> | 'loading'

export function HomeRetry({
  onRetry,
  refreshing = false,
}: {
  onRetry: () => void
  refreshing?: boolean
}) {
  return (
    <Button variant="outline" onClick={onRetry} loading={refreshing}>
      تلاش مجدد
    </Button>
  )
}

export function HomeTechnicalState({
  kind,
  onRetry,
}: {
  kind: HomeFallback
  onRetry: () => void
}) {
  switch (kind) {
    case 'loading':
      return (
        <div className="hf-home-loading" role="status">
          <span className="sr-only">در حال بارگذاری</span>
          <Skeleton className="hf-home-loading-hero" />
          <Skeleton className="hf-home-loading-plan" />
          <Skeleton className="hf-home-loading-communication" />
        </div>
      )
    case 'empty':
      return (
        <Card>
          <EmptyState
            headingLevel={2}
            title="اطلاعاتی برای نمایش وجود ندارد"
            description="پس از دریافت اطلاعات حساب، خلاصهٔ آن اینجا نمایش داده می‌شود."
          />
        </Card>
      )
    case 'network':
    case 'offline':
      return (
        <Card>
          <ErrorState
            role="status"
            headingLevel={2}
            title={
              kind === 'network'
                ? 'ارتباط برقرار نشد. دوباره تلاش کنید.'
                : 'آفلاین هستید و اطلاعات ذخیره‌شده‌ای در دسترس نیست'
            }
            description={null}
            action={<HomeRetry onRetry={onRetry} />}
          />
        </Card>
      )
    case 'restricted':
      return (
        <Alert tone="warning" announce="polite" title="دسترسی حساب محدود است" />
      )
    case 'forbidden':
      return (
        <Alert
          tone="error"
          announce="polite"
          title="به این بخش دسترسی ندارید"
        />
      )
    case 'expired-session':
      return (
        <Alert
          tone="warning"
          announce="polite"
          title="برای ادامه دوباره وارد شوید"
        />
      )
    case 'activation-pending':
      return (
        <Alert tone="info" announce="polite" title="در حال فعال‌سازی">
          <p>پرداخت شما تأیید شده است.</p>
          <HomeRetry onRetry={onRetry} />
        </Alert>
      )
  }
}
