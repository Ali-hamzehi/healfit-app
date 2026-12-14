import { useCallback, useEffect, useState } from 'react'

export function useStageQuery<T extends { kind: string }>(
  load: (signal: AbortSignal) => Promise<T>,
  wait = 0,
  refreshOnConnection = true,
) {
  const [revision, setRevision] = useState(0)
  const [entry, setEntry] = useState<{
    load: typeof load
    revision: number
    result: T | { kind: 'network' }
  }>()
  const result =
    entry?.load === load && entry.revision === revision
      ? entry.result
      : undefined

  useEffect(() => {
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      void load(controller.signal).then(
        (result) => {
          if (!controller.signal.aborted) setEntry({ load, revision, result })
        },
        () => {
          if (!controller.signal.aborted)
            setEntry({ load, revision, result: { kind: 'network' } })
        },
      )
    }, wait)
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [load, revision, wait])

  useEffect(() => {
    if (!refreshOnConnection) return
    const refresh = () => setRevision((value) => value + 1)
    window.addEventListener('online', refresh)
    window.addEventListener('offline', refresh)
    window.addEventListener('pageshow', refresh)
    return () => {
      window.removeEventListener('online', refresh)
      window.removeEventListener('offline', refresh)
      window.removeEventListener('pageshow', refresh)
    }
  }, [refreshOnConnection])

  const retry = useCallback(() => setRevision((value) => value + 1), [])
  return { result, retry }
}
