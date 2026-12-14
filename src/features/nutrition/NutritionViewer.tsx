import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react'
import { ChevronLeft, ChevronRight, Maximize, Minus, Plus } from 'lucide-react'
import { Button, IconButton } from '@/components/ui/Actions'
import { Alert, LoadingIndicator } from '@/components/feedback/Feedback'
import { CareDate } from '@/features/subscriptions/SubscriptionUI'
import { persianNumber } from '@/utils/localization'
import { Card, SectionHeader } from '@/components/ui/Surfaces'
import type { PDFWorker } from 'pdfjs-dist'
import type { NutritionDocument } from '@/services/nutrition'
import {
  DownloadPlan,
  NutritionFeedback,
  SyncTime,
  ValidityDates,
  VersionLabel,
} from './NutritionUI'
import {
  mimeLabel,
  useNutritionQuery,
  type NutritionContext,
} from './nutrition-view-state'

const PdfReader = lazy(() => import('./PdfReader'))

export default function NutritionViewer({
  service,
  scope,
  versionId,
  worker,
}: NutritionContext & {
  versionId: string
  worker: RefObject<PDFWorker | null>
}) {
  const load = useCallback(
    (signal: AbortSignal) => service.document(scope, versionId, 'view', signal),
    [service, scope, versionId],
  )
  const { result, retry } = useNutritionQuery(service, load)

  if (result?.kind !== 'ready')
    return (
      <NutritionFeedback
        kind={result?.kind}
        retry={retry}
        subscription={scope.subscriptionId}
      />
    )
  const file = result.data
  return (
    <>
      <div className="hf-nut-reader-heading">
        <div>
          <h2 className="text-section">
            برنامهٔ غذایی <VersionLabel version={file.version.version} />
          </h2>
          <p className="text-meta hf-muted">
            {file.doctor.name} · {file.doctor.title}
          </p>
          <p className="text-meta hf-muted">
            تاریخ صدور <CareDate value={file.version.publication.at} /> ·{' '}
            <bdi>{mimeLabel[file.version.document.mime]}</bdi>
          </p>
          <p className="text-meta hf-muted">
            اعتبار <ValidityDates plan={file.version} />
          </p>
        </div>
        <DownloadPlan
          scope={scope}
          service={service}
          versionId={versionId}
          compact
          disabled={file.offline}
        />
      </div>
      {file.offline && (
        <Alert tone="neutral" title="نمایش نسخهٔ موقت در حالت آفلاین">
          آخرین همگام‌سازی تأییدشده <SyncTime value={file.syncedAt} />
        </Alert>
      )}
      <Suspense fallback={<LoadingIndicator label="در حال آماده‌سازی سند…" />}>
        {file.version.document.mime === 'application/pdf' ? (
          <PdfReader file={file} retry={retry} worker={worker} />
        ) : (
          <ImageReader file={file} retry={retry} />
        )}
      </Suspense>
      {file.version.instructions && (
        <Card compact className="hf-nut-reader-notes">
          <SectionHeader title="توضیحات پزشک" />
          <p className="text-body">{file.version.instructions}</p>
        </Card>
      )}
    </>
  )
}

export function ReaderFrame({
  nativeWidth,
  page,
  total,
  onPage,
  children,
}: {
  nativeWidth: number
  page?: number
  total?: number
  onPage?: (page: number) => void
  children: (scale: number) => ReactNode
}) {
  const panel = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [zoom, setZoom] = useState<number>()
  useEffect(() => {
    const element = panel.current
    if (!element) return
    const resize = new ResizeObserver(([entry]) => {
      if (entry) setWidth(entry.contentRect.width)
    })
    resize.observe(element)
    return () => resize.disconnect()
  }, [])
  const ready = width > 0 && nativeWidth > 0
  const fitted = ready ? Math.min(width, 1200) / nativeWidth : 1
  const scale = zoom ?? fitted
  const resetScroll = () => panel.current?.scrollTo(0, 0)
  const changePage = (next: number) => {
    onPage?.(next)
    resetScroll()
  }

  return (
    <section className="hf-nut-reader" aria-label="نمایش سند">
      <div className="hf-nut-toolbar" aria-label="بزرگ‌نمایی">
        <Button
          variant="ghost"
          onClick={() => {
            setZoom(undefined)
            resetScroll()
          }}
          disabled={!ready}
        >
          <Maximize aria-hidden="true" size={18} /> متناسب با عرض
        </Button>
        <div className="hf-nut-zoom">
          <IconButton
            icon={Minus}
            label="کوچک‌نمایی"
            disabled={!ready || scale <= 0.15}
            onClick={() => setZoom(Math.max(0.15, scale / 1.25))}
          />
          <output aria-label="درصد بزرگ‌نمایی">
            {ready ? persianNumber.format(Math.round(scale * 100)) + '٪' : '–'}
          </output>
          <IconButton
            icon={Plus}
            label="بزرگ‌نمایی"
            disabled={!ready || scale >= 4}
            onClick={() => setZoom(Math.min(4, scale * 1.25))}
          />
        </div>
      </div>
      <div
        className="hf-nut-document"
        ref={panel}
        tabIndex={0}
        role="region"
        aria-label="محتوای سند، قابل پیمایش"
        dir="ltr"
      >
        {children(scale)}
      </div>
      {page !== undefined && total !== undefined && total > 1 && (
        <div className="hf-nut-pagination">
          <IconButton
            icon={ChevronRight}
            label="صفحهٔ قبل"
            disabled={page <= 1}
            onClick={() => changePage(page - 1)}
          />
          <output aria-live="polite">
            صفحهٔ {persianNumber.format(page)} از {persianNumber.format(total)}
          </output>
          <IconButton
            icon={ChevronLeft}
            label="صفحهٔ بعد"
            disabled={page >= total}
            onClick={() => changePage(page + 1)}
          />
        </div>
      )}
    </section>
  )
}

function ImageReader({
  file,
  retry,
}: {
  file: NutritionDocument
  retry: () => void
}) {
  const [source, setSource] = useState<{
    file: NutritionDocument
    url: string
  }>()
  const [dimensions, setDimensions] = useState<{ url: string; width: number }>()
  const [failed, setFailed] = useState<string>()
  useEffect(() => {
    const url = URL.createObjectURL(file.blob)
    let active = true
    queueMicrotask(() => {
      if (active) setSource({ file, url })
    })
    return () => {
      active = false
      URL.revokeObjectURL(url)
    }
  }, [file])

  if (source?.file !== file)
    return <LoadingIndicator label="در حال آماده‌سازی تصویر…" />
  if (source.url === failed) return <ViewerError retry={retry} />
  const nativeWidth = dimensions?.url === source.url ? dimensions.width : 0
  return (
    <ReaderFrame nativeWidth={nativeWidth}>
      {(scale) => (
        <img
          className="hf-nut-document-image"
          src={source.url}
          alt="تصویر سند برنامهٔ غذایی"
          style={nativeWidth ? { width: nativeWidth * scale } : undefined}
          onLoad={(event) =>
            setDimensions({
              url: source.url,
              width: event.currentTarget.naturalWidth,
            })
          }
          onError={() => setFailed(source.url)}
        />
      )}
    </ReaderFrame>
  )
}

export function ViewerError({ retry }: { retry: () => void }) {
  return (
    <Alert tone="error" announce="assertive" title="نمایش سند انجام نشد.">
      <Button variant="outline" onClick={retry}>
        تلاش مجدد
      </Button>
    </Alert>
  )
}
