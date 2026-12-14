import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'

type ObservableService = {
  subscribe(listener: () => void): () => void
  revision(): number
}

export function useMessageQuery<T extends { kind: string }>(
  load: (signal: AbortSignal) => Promise<T>,
  service: ObservableService,
) {
  const change = useSyncExternalStore(service.subscribe, service.revision)
  const [revision, setRevision] = useState(0)
  const [entry, setEntry] = useState<{
    load: typeof load
    result: T | { kind: 'network' }
  }>()
  const retry = useCallback(() => setRevision((value) => value + 1), [])
  useEffect(() => {
    const controller = new AbortController()
    void load(controller.signal).then(
      (result) => {
        if (!controller.signal.aborted) setEntry({ load, result })
      },
      () => {
        if (!controller.signal.aborted)
          setEntry({ load, result: { kind: 'network' } })
      },
    )
    return () => controller.abort()
  }, [change, load, revision])
  useEffect(() => {
    window.addEventListener('online', retry)
    window.addEventListener('offline', retry)
    window.addEventListener('pageshow', retry)
    return () => {
      window.removeEventListener('online', retry)
      window.removeEventListener('offline', retry)
      window.removeEventListener('pageshow', retry)
    }
  }, [retry])
  return { result: entry?.load === load ? entry.result : undefined, retry }
}
