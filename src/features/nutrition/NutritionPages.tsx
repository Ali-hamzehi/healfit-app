import { lazy, Suspense, useCallback, useMemo, type RefObject } from 'react'
import type { PDFWorker } from 'pdfjs-dist'
import { useParams, useSearchParams } from 'react-router-dom'
import {
  CalendarDays,
  Clock3,
  Eye,
  FileText,
  History,
  Layers,
  Pencil,
  Utensils,
} from 'lucide-react'
import { type NutritionDestination } from '@/app/routes'
import {
  Alert,
  EmptyState,
  LoadingIndicator,
} from '@/components/feedback/Feedback'
import { Button } from '@/components/ui/Actions'
import { Icon } from '@/components/ui/Icon'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Card, HeroCard, SectionHeader } from '@/components/ui/Surfaces'
import { BalanceText, CareDate } from '@/features/subscriptions/SubscriptionUI'
import {
  type NutritionLibrary,
  type NutritionService,
  type NutritionVersion,
} from '@/services/nutrition'
import { RevisionPage, RevisionStatus } from './RevisionPages'
import {
  DownloadPlan,
  NutritionFeedback,
  NutritionHeroArt,
  NutritionLink,
  SyncTime,
  TeamLink,
  ValidityDates,
  VersionLabel,
} from './NutritionUI'
import {
  mimeLabel,
  nutritionErrorCopy,
  useNutritionQuery,
  type NutritionContext,
} from './nutrition-view-state'
import './nutrition.css'

const NutritionViewer = lazy(() => import('./NutritionViewer'))

function PlanMetadata({ plan }: { plan: NutritionVersion }) {
  return (
    <dl className="hf-nut-meta">
      <div>
        <dt>
          <Icon icon={CalendarDays} /> تاریخ صدور
        </dt>
        <dd>
          <CareDate value={plan.publication.at} />
        </dd>
      </div>
      <div>
        <dt>
          <Icon icon={FileText} /> نوع فایل
        </dt>
        <dd>
          <bdi>{mimeLabel[plan.document.mime]}</bdi>
        </dd>
      </div>
      <div>
        <dt>
          <Icon icon={Clock3} /> اعتبار برنامه
        </dt>
        <dd>
          <ValidityDates plan={plan} />
        </dd>
      </div>
    </dl>
  )
}

function Library({
  data,
  scope,
  service,
}: NutritionContext & { data: NutritionLibrary }) {
  const {
    current,
    previous,
    period,
    condition,
    offline,
    connected,
    requests,
    unconfirmed,
  } = data
  const doctor = period.purchase.doctor
  const context = useMemo(
    () => ({ ...scope, subscriptionId: period.id }),
    [scope, period.id],
  )
  const mayRevise = period.access.requestRevision && current?.document.available
  const exhausted =
    period.revisions.kind === 'known' && period.revisions.remaining === 0

  return (
    <>
      <p className="hf-nut-lead">
        برنامهٔ فعلی و نسخه‌های پیشین تجویزشده را اینجا مشاهده کنید.
      </p>
      {!connected && offline.kind === 'none' && (
        <Alert tone="neutral" title={nutritionErrorCopy['offline-no-copy']} />
      )}
      {current ? (
        <HeroCard className="hf-nut-current" curve={false}>
          <NutritionHeroArt />
          <div className="hf-nut-current-main">
            <StatusBadge
              tone={condition === 'current' ? 'success' : 'neutral'}
              icon={condition === 'current' ? undefined : FileText}
            >
              {condition === 'current' ? 'برنامهٔ فعلی' : 'فایل در دسترس نیست'}
            </StatusBadge>
            <h2 className="text-plan-title">
              برنامهٔ غذایی <VersionLabel version={current.version} />
            </h2>
            <p>{doctor.name}</p>
            <p className="text-meta">{doctor.title}</p>
          </div>
          <PlanMetadata plan={current} />
          {current.instructions && (
            <div className="hf-nut-instructions">
              <h3 className="text-name">توضیحات پزشک</h3>
              <p>{current.instructions}</p>
            </div>
          )}
          {current.document.available && (
            <div className="hf-nut-actions">
              <NutritionLink
                destination="nutritionViewer"
                subscription={period.id}
                id={current.id}
                primary
              >
                <Icon icon={Eye} />
                مشاهدهٔ برنامه
              </NutritionLink>
              <DownloadPlan
                scope={context}
                service={service}
                versionId={current.id}
                secondary
                compact
                disabled={!connected}
              />
            </div>
          )}
          {offline.kind === 'memory' && (
            <p className="hf-nut-sync text-meta">
              نسخهٔ موقت در حافظه · آخرین همگام‌سازی تأییدشده{' '}
              <SyncTime value={offline.syncedAt} />
            </p>
          )}
        </HeroCard>
      ) : (
        <Card>
          <EmptyState
            headingLevel={2}
            title={
              condition === 'recalled'
                ? nutritionErrorCopy.recalled
                : condition === 'historical'
                  ? 'برنامهٔ فعلی در دسترس نیست'
                  : condition === 'waiting'
                    ? 'در انتظار انتشار برنامهٔ غذایی'
                    : nutritionErrorCopy.forbidden
            }
            description={
              condition === 'historical' && previous.length
                ? 'دسترسی به برنامه‌های قبلی'
                : null
            }
          />
        </Card>
      )}

      <Card className="hf-nut-balance-card">
        <SectionHeader title="سهمیهٔ خدمات تغذیه" />
        <dl className="hf-nut-balances">
          <div>
            <dt>
              <Icon icon={Utensils} /> برنامهٔ اولیه
            </dt>
            <dd>
              <BalanceText balance={period.plans} />
            </dd>
          </div>
          <div>
            <dt>
              <Icon icon={Pencil} /> اصلاح برنامه
            </dt>
            <dd>
              <BalanceText balance={period.revisions} />
            </dd>
          </div>
        </dl>
        {exhausted && (
          <p className="text-body">{nutritionErrorCopy.exhausted}</p>
        )}
        {unconfirmed ? (
          <>
            <p className="text-body">{nutritionErrorCopy.uncertain}</p>
            <NutritionLink
              destination="nutritionRevision"
              subscription={period.id}
              id={unconfirmed.versionId}
            >
              بررسی وضعیت ثبت
            </NutritionLink>
          </>
        ) : (
          mayRevise && (
            <NutritionLink
              destination="nutritionRevision"
              subscription={period.id}
              id={current.id}
            >
              <Icon icon={Pencil} />
              درخواست اصلاح رژیم
            </NutritionLink>
          )
        )}
        {exhausted && current?.document.available && (
          <Button variant="outline" disabled>
            درخواست اصلاح رژیم
          </Button>
        )}
        {exhausted && period.access.sendTherapeuticMessage && (
          <TeamLink subscription={period.id} />
        )}
      </Card>

      {requests.length > 0 && (
        <section
          className="hf-nut-history"
          aria-labelledby="hf-nut-request-list"
        >
          <SectionHeader
            title="درخواست‌های اصلاح"
            headingId="hf-nut-request-list"
          />
          {requests.map((request) => (
            <Card compact className="hf-nut-row" key={request.id}>
              <div>
                <strong>
                  {request.publishedVersionId
                    ? 'نتیجهٔ اصلاح منتشر شده'
                    : 'درخواست ثبت‌شده'}
                </strong>
                <p className="text-meta hf-muted">
                  <CareDate value={request.submittedAt} />
                </p>
              </div>
              <NutritionLink
                destination="nutritionRevisionStatus"
                subscription={period.id}
                id={request.id}
              >
                مشاهدهٔ وضعیت
              </NutritionLink>
            </Card>
          ))}
        </section>
      )}

      <section className="hf-nut-history" aria-labelledby="hf-nut-history">
        <SectionHeader
          title={
            <>
              <Icon icon={History} /> نسخه‌های قبلی
            </>
          }
          headingId="hf-nut-history"
        />
        {previous.length === 0 ? (
          <p className="hf-muted text-body">
            نسخهٔ پیشین قابل مشاهده‌ای وجود ندارد.
          </p>
        ) : (
          previous.map((plan) => (
            <Card compact className="hf-nut-row" key={plan.id}>
              <div className="hf-nut-row-title">
                <span className="hf-nut-symbol">
                  <Icon icon={Layers} />
                </span>
                <div>
                  <strong>
                    برنامهٔ غذایی <VersionLabel version={plan.version} />
                  </strong>
                  <p className="text-meta hf-muted">
                    صدور <CareDate value={plan.publication.at} /> ·{' '}
                    <bdi>{mimeLabel[plan.document.mime]}</bdi>
                  </p>
                  <p className="text-meta hf-muted">
                    اعتبار <ValidityDates plan={plan} />
                  </p>
                </div>
              </div>
              {plan.document.available ? (
                <div className="hf-nut-actions">
                  <NutritionLink
                    destination="nutritionViewer"
                    subscription={period.id}
                    id={plan.id}
                  >
                    مشاهده
                  </NutritionLink>
                  <DownloadPlan
                    scope={context}
                    service={service}
                    versionId={plan.id}
                    compact
                    disabled={!connected}
                  />
                </div>
              ) : (
                <span className="text-meta hf-muted">فایل در دسترس نیست</span>
              )}
            </Card>
          ))
        )}
      </section>
    </>
  )
}

export function NutritionRoute({
  owner,
  service,
  destination,
  worker,
}: {
  owner: string
  service: NutritionService
  destination: NutritionDestination
  worker: RefObject<PDFWorker | null>
}) {
  const [search] = useSearchParams()
  const { versionId, requestId } = useParams()
  const subscriptionId = search.get('subscription') ?? undefined
  const scope = useMemo(
    () => ({ owner, subscriptionId }),
    [owner, subscriptionId],
  )

  return (
    <div className="hf-nut-page">
      {destination === 'nutritionViewer' && versionId ? (
        <Suspense fallback={<LoadingIndicator />}>
          <NutritionViewer
            key={versionId}
            service={service}
            scope={scope}
            versionId={versionId}
            worker={worker}
          />
        </Suspense>
      ) : destination === 'nutritionRevision' && versionId ? (
        <RevisionPage
          key={versionId}
          service={service}
          scope={scope}
          versionId={versionId}
        />
      ) : (
        <LibraryRoute service={service} scope={scope} requestId={requestId} />
      )}
    </div>
  )
}

function LibraryRoute({
  service,
  scope,
  requestId,
}: NutritionContext & { requestId?: string }) {
  const load = useCallback(
    (signal: AbortSignal) => service.library(scope, signal),
    [service, scope],
  )
  const { result, retry } = useNutritionQuery(service, load)
  if (result?.kind !== 'ready')
    return (
      <NutritionFeedback
        kind={result?.kind}
        retry={retry}
        fallback={Boolean(requestId)}
        subscription={scope.subscriptionId}
      />
    )
  if (requestId) {
    const request = result.data.requests.find(({ id }) => id === requestId)
    return request ? (
      <RevisionStatus data={result.data} request={request} />
    ) : (
      <NutritionFeedback
        kind="unavailable"
        retry={retry}
        subscription={scope.subscriptionId}
      />
    )
  }
  return <Library data={result.data} scope={scope} service={service} />
}
