import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import type { AuthenticationService } from '@/services/authentication'
import type { NotificationFailure } from '@/services/notifications'
import {
  createMockNotifications,
  type NotificationSeed,
} from '@/mocks/mock-notifications'
import { createMockMessageEvents } from '@/mocks/message-channel'
import { seedNotifications } from '@/mocks/notification-fixtures'
import { homeSubscriptionClock } from '@/mocks/subscription-fixtures'

export type NotificationScenario = {
  seed?: readonly NotificationSeed[]
  now: number
  online?: () => boolean
  fault?: Parameters<typeof createMockNotifications>[0]['fault']
  beforeCommit?: Parameters<typeof createMockNotifications>[0]['beforeCommit']
}

export function useNotificationSession({
  owner,
  session,
  authentication,
  scenario,
  events,
}: {
  owner?: string
  session?: string
  authentication: AuthenticationService
  scenario?: NotificationScenario
  events: ReturnType<typeof createMockMessageEvents>
}) {
  const instance = useMemo(() => {
    const authorized = () => {
      const state = authentication.restoreSession()
      return (
        state.kind === 'session' &&
        state.account.id === owner &&
        state.account.id + ':' + state.expiresAt === session &&
        state.expiresAt > Date.now() &&
        authentication.resolveOnboarding(state.account) === 'complete'
      )
    }
    const online = () => navigator.onLine && (scenario?.online?.() ?? true)
    const now = scenario?.now ?? homeSubscriptionClock
    const store = createMockNotifications({
      owner,
      authorized,
      online,
      now: () => now,
      delay: 145,
      seed: scenario?.seed ?? (owner ? seedNotifications(owner) : []),
      fault: scenario?.fault,
      beforeCommit: scenario?.beforeCommit,
    })
    return { ...store, authorized, online, now }
  }, [authentication, owner, scenario, session])

  const [status, setStatus] = useState<{
    instance: typeof instance
    loading: boolean
    online: boolean
    failure?: NotificationFailure
  }>()
  const active = useRef<AbortController>(null)
  const refresh = useCallback(() => {
    authentication.refreshSession()
    if (!owner || !instance.authorized()) return
    active.current?.abort()
    const request = new AbortController()
    active.current = request
    const online = instance.online()
    setStatus({ instance, loading: online, online })
    void instance.service
      .list(owner, request.signal)
      .then((result) => {
        if (!request.signal.aborted && instance.authorized())
          setStatus({
            instance,
            loading: false,
            online: instance.online(),
            failure: result.kind === 'ready' ? undefined : result.kind,
          })
      })
      .catch(() => {
        if (!request.signal.aborted && instance.authorized())
          setStatus({
            instance,
            loading: false,
            online: instance.online(),
            failure: 'network',
          })
      })
  }, [authentication, instance, owner])
  const mounted = useRef<typeof instance>(undefined)
  useEffect(() => {
    mounted.current = instance
    const stopEvents = events.subscribe(instance.receive)
    if (owner) events.eventsFor(owner).forEach(instance.receive)
    const stopAuth = authentication.subscribe(() => {
      if (instance.authorized()) return
      active.current?.abort()
      if (owner) events.clear()
      instance.close()
    })
    window.addEventListener('online', refresh)
    window.addEventListener('offline', refresh)
    window.addEventListener('pageshow', refresh)
    refresh()
    return () => {
      mounted.current = undefined
      active.current?.abort()
      stopEvents()
      stopAuth()
      window.removeEventListener('online', refresh)
      window.removeEventListener('offline', refresh)
      window.removeEventListener('pageshow', refresh)
      queueMicrotask(() => {
        if (mounted.current !== instance) instance.close()
      })
    }
  }, [authentication, events, instance, owner, refresh])
  const snapshot = useSyncExternalStore(instance.service.subscribe, () =>
    owner ? instance.service.snapshot(owner) : undefined,
  )
  return {
    ...instance,
    snapshot,
    refresh,
    loading: status?.instance === instance ? status.loading : Boolean(owner),
    connected:
      status?.instance === instance ? status.online : instance.online(),
    failure: status?.instance === instance ? status.failure : undefined,
  }
}
