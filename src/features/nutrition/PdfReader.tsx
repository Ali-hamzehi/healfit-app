import { useEffect, useRef, useState, type RefObject } from 'react'
import {
  AnnotationMode,
  getDocument,
  GlobalWorkerOptions,
  PDFWorker,
  type PDFDocumentProxy,
  type PDFPageProxy,
  type PDFDocumentLoadingTask,
} from 'pdfjs-dist'
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { LoadingIndicator } from '@/components/feedback/Feedback'
import type { NutritionDocument } from '@/services/nutrition'
import { persianNumber } from '@/utils/localization'
import { ReaderFrame, ViewerError } from './NutritionViewer'

GlobalWorkerOptions.workerSrc = worker

export default function PdfReader({
  file,
  retry,
  worker,
}: {
  file: NutritionDocument
  retry: () => void
  worker: RefObject<PDFWorker | null>
}) {
  const [entry, setEntry] = useState<{
    file: NutritionDocument
    pdf?: PDFDocumentProxy
  }>()
  useEffect(() => {
    let active = true
    let task: PDFDocumentLoadingTask | undefined
    void file.blob
      .arrayBuffer()
      .then(async (buffer) => {
        if (!active) return
        if (!worker.current || worker.current.destroyed) {
          const parser = new PDFWorker()
          worker.current = parser
          void parser.promise.catch(() => {
            if (worker.current === parser) worker.current = null
            parser.destroy()
          })
        }
        task = getDocument({
          data: new Uint8Array(buffer),
          useWasm: false,
          disableWorkerRendering: true,
          worker: worker.current,
        })
        const pdf = await task.promise
        if (active) setEntry({ file, pdf })
      })
      .catch(() => {
        if (active) setEntry({ file })
      })
    return () => {
      active = false
      void task?.destroy().catch(() => undefined)
    }
  }, [file, worker])

  if (entry?.file !== file)
    return <LoadingIndicator label="در حال آماده‌سازی PDF…" />
  if (!entry.pdf) return <ViewerError retry={retry} />
  return <PdfPages pdf={entry.pdf} retry={retry} />
}

function PdfPages({
  pdf,
  retry,
}: {
  pdf: PDFDocumentProxy
  retry: () => void
}) {
  const [page, setPage] = useState(1)
  const [result, setResult] = useState<{
    number: number
    value?: PDFPageProxy
  }>()
  useEffect(() => {
    let active = true
    void pdf.getPage(page).then(
      (value) => {
        if (active) setResult({ number: page, value })
      },
      () => {
        if (active) setResult({ number: page })
      },
    )
    return () => {
      active = false
    }
  }, [pdf, page])
  const current = result?.number === page ? result.value : undefined
  return (
    <ReaderFrame
      nativeWidth={current?.getViewport({ scale: 1 }).width ?? 0}
      page={page}
      total={pdf.numPages}
      onPage={setPage}
    >
      {(scale) =>
        current ? (
          <PdfCanvas
            key={page + '-' + scale}
            page={current}
            scale={scale}
            retry={retry}
          />
        ) : result?.number === page ? (
          <ViewerError retry={retry} />
        ) : (
          <LoadingIndicator label="در حال دریافت صفحه…" />
        )
      }
    </ReaderFrame>
  )
}

function PdfCanvas({
  page,
  scale,
  retry,
}: {
  page: PDFPageProxy
  scale: number
  retry: () => void
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [state, setState] = useState<'pending' | 'rendered' | 'failed'>(
    'pending',
  )
  useEffect(() => {
    const element = canvas.current
    if (!element) return
    const viewport = page.getViewport({ scale })
    const density = Math.min(
      window.devicePixelRatio || 1,
      2,
      4096 / Math.max(viewport.width, viewport.height),
    )
    element.width = Math.ceil(viewport.width * density)
    element.height = Math.ceil(viewport.height * density)
    element.style.width = viewport.width + 'px'
    element.style.height = viewport.height + 'px'
    let active = true
    const task = page.render({
      canvas: element,
      viewport,
      transform: [density, 0, 0, density, 0, 0],
      annotationMode: AnnotationMode.ENABLE,
    })
    void task.promise.then(
      () => {
        if (active) setState('rendered')
      },
      () => {
        if (active) setState('failed')
      },
    )
    return () => {
      active = false
      task.cancel()
    }
  }, [page, scale])

  return (
    <>
      {state === 'pending' && <LoadingIndicator label="در حال نمایش صفحه…" />}
      {state === 'failed' && <ViewerError retry={retry} />}
      <canvas
        className="hf-nut-pdf-page"
        ref={canvas}
        hidden={state !== 'rendered'}
        role="img"
        aria-label={
          'صفحهٔ ' + persianNumber.format(page.pageNumber) + ' سند PDF'
        }
      />
    </>
  )
}
