import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Download } from 'lucide-react'
import {
  nutritionPath,
  subscriptionPath,
  usePatientLinkState,
  type NutritionDestination,
} from '@/app/routes'
import {
  Alert,
  ErrorState,
  LoadingIndicator,
} from '@/components/feedback/Feedback'
import { Button, ButtonLink } from '@/components/ui/Actions'
import { Icon } from '@/components/ui/Icon'
import { BrandCurve } from '@/components/ui/Surfaces'
import type { NutritionError, NutritionVersion } from '@/services/nutrition'
import { CareDate } from '@/features/subscriptions/SubscriptionUI'
import { formatJalaliDate, persianNumber } from '@/utils/localization'

import {
  nutritionErrorCopy,
  type NutritionContext,
} from './nutrition-view-state'

export function VersionLabel({ version }: { version: number }) {
  return <>نسخهٔ {persianNumber.format(version)}</>
}

export function ValidityDates({ plan }: { plan: NutritionVersion }) {
  return (
    <>
      از <CareDate value={plan.validFrom} />
      {plan.validUntil && (
        <>
          {' '}
          تا <CareDate value={plan.validUntil} />
        </>
      )}
    </>
  )
}
const syncTime = new Intl.DateTimeFormat('fa-IR', {
  timeZone: 'Asia/Tehran',
  timeStyle: 'short',
})

export function SyncTime({ value }: { value: string }) {
  const date = new Date(value)
  return (
    <time dateTime={value}>
      {formatJalaliDate(date)}، ساعت {syncTime.format(date)}
    </time>
  )
}

export function NutritionHeroArt() {
  return (
    <div className="hf-nut-hero-art" aria-hidden="true">
      <img
        src={
          import.meta.env.BASE_URL +
          'assets/authentication/nutrition-reference.jpg'
        }
        alt=""
      />
      <BrandCurve variant="subscription" />
    </div>
  )
}

export function NutritionLink({
  destination = 'nutritionPlan',
  subscription,
  id,
  children,
  primary = false,
}: {
  destination?: NutritionDestination
  subscription?: string
  id?: string
  children: ReactNode
  primary?: boolean
}) {
  const state = usePatientLinkState()
  return (
    <ButtonLink
      variant={primary ? 'primary' : 'outline'}
      to={nutritionPath(destination, subscription, id)}
      state={state}
    >
      {children}
    </ButtonLink>
  )
}

export function TeamLink({ subscription }: { subscription: string }) {
  const state = usePatientLinkState()
  return (
    <ButtonLink
      variant="outline"
      to={subscriptionPath('careConversation', subscription)}
      state={state}
    >
      ارتباط با تیم درمان
    </ButtonLink>
  )
}

export function NutritionFeedback({
  kind,
  retry,
  subscription,
  fallback = true,
}: {
  kind?: NutritionError
  retry: () => void
  subscription?: string
  fallback?: boolean
}) {
  if (!kind) return <LoadingIndicator label="در حال دریافت برنامهٔ غذایی…" />
  return (
    <ErrorState
      headingLevel={2}
      title={nutritionErrorCopy[kind]}
      description={null}
      action={
        <div className="hf-nut-actions">
          {(
            [
              'network',
              'offline',
              'offline-no-copy',
              'reference-expired',
              'missing',
            ] as NutritionError[]
          ).includes(kind) && (
            <Button onClick={retry} variant="outline">
              تلاش مجدد
            </Button>
          )}
          {fallback && (
            <NutritionLink subscription={subscription}>
              برنامه‌های غذایی
            </NutritionLink>
          )}
        </div>
      }
    />
  )
}

export function DownloadPlan({
  scope,
  service,
  versionId,
  compact = false,
  secondary = false,
  disabled = false,
}: NutritionContext & {
  versionId: string
  compact?: boolean
  secondary?: boolean
  disabled?: boolean
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<NutritionError>()
  const request = useRef<AbortController | null>(null)
  const exported = useRef<{ url: string; timer: number } | null>(null)

  function revoke() {
    if (!exported.current) return
    window.clearTimeout(exported.current.timer)
    URL.revokeObjectURL(exported.current.url)
    exported.current = null
  }

  useEffect(() => {
    const stop = () => {
      request.current?.abort()
      request.current = null
      revoke()
      setBusy(false)
    }
    const unwatch = service.watch(stop)
    window.addEventListener('offline', stop)
    return () => {
      unwatch()
      window.removeEventListener('offline', stop)
      request.current?.abort()
      request.current = null
      revoke()
    }
  }, [scope, service, versionId])

  async function download() {
    if (request.current) return
    const controller = new AbortController()
    request.current = controller
    setBusy(true)
    setError(undefined)
    try {
      const result = await service.document(
        scope,
        versionId,
        'download',
        controller.signal,
      )
      if (controller.signal.aborted) return
      if (result.kind !== 'ready') {
        setError(result.kind)
        return
      }
      revoke()
      const url = URL.createObjectURL(result.data.blob)
      const link = document.createElement('a')
      link.href = url
      link.download = result.data.filename
      document.body.append(link)
      try {
        link.click()
      } finally {
        link.remove()
      }
      exported.current = { url, timer: window.setTimeout(revoke, 1500) }
    } catch {
      if (!controller.signal.aborted) setError('network')
    } finally {
      if (!controller.signal.aborted) {
        request.current = null
        setBusy(false)
      }
    }
  }

  return (
    <div className="hf-nut-download">
      <Button
        variant={secondary ? 'secondary' : 'outline'}
        loading={busy}
        disabled={disabled}
        onClick={() => void download()}
      >
        <Icon icon={Download} />
        {error
          ? 'تلاش مجدد برای دانلود'
          : compact
            ? 'دانلود فایل'
            : 'دانلود فایل اصلی'}
      </Button>
      {error && (
        <Alert
          tone="error"
          announce="assertive"
          title={nutritionErrorCopy[error]}
        />
      )}
    </div>
  )
}
