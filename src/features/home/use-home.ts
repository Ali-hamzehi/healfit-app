import { useCallback, useEffect, useRef, useState } from 'react'
import type { NavigationState } from '@/app/navigation-state'
import type { HomeResult, HomeService } from '@/services/home'

export function useHome(
  accountId: string,
  service: HomeService,
  onExpired: (accountId: string) => void,
  onNavigation: (navigation: NavigationState | undefined) => void,
) {
  const [request, setRequest] = useState(0)
  const [result, setResult] = useState<HomeResult>()
  const [refreshing, setRefreshing] = useState(false)
  const pending = useRef<AbortController>(null)

  const reload = useCallback((keepResult: boolean) => {
    pending.current?.abort()
    if (!keepResult) setResult(undefined)
    setRefreshing(keepResult)
    setRequest((previous) => previous + 1)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    pending.current = controller

    function finish(next: HomeResult) {
      if (controller.signal.aborted) return
      pending.current = null
      if (
        (next.kind === 'ready' || next.kind === 'cached') &&
        next.snapshot.accountId !== accountId
      )
        next = { kind: 'forbidden' }
      setResult(next)
      setRefreshing(false)
      if (next.kind === 'ready' || next.kind === 'cached')
        onNavigation(next.navigation)
      else if (
        next.kind === 'restricted' ||
        next.kind === 'forbidden' ||
        next.kind === 'expired-session'
      )
        onNavigation(undefined)
      if (next.kind === 'expired-session') onExpired(accountId)
    }

    void service
      .load(accountId, controller.signal)
      .then(finish, () => finish({ kind: 'network' }))
    return () => controller.abort()
  }, [accountId, onExpired, onNavigation, request, service])

  useEffect(() => {
    const reconnect = () => reload(true)
    const disconnect = () => reload(false)
    window.addEventListener('online', reconnect)
    window.addEventListener('offline', disconnect)
    const unsubscribe = service.subscribe?.(reconnect)
    return () => {
      window.removeEventListener('online', reconnect)
      window.removeEventListener('offline', disconnect)
      unsubscribe?.()
    }
  }, [reload, service])

  return { result, refreshing, reload }
}
