import {
  applicationVersion,
  compareVersions,
  type RemoteConfiguration,
  type RemoteConfigurationService,
} from './remote-configuration'

export function browserConnectionHint() {
  return typeof navigator === 'undefined' || navigator.onLine
}

const freshnessMs = 5 * 60_000
const retryOnFocusMs = 30_000
type Connection =
  'online' | 'offline' | 'reconnecting' | 'unavailable' | 'network-error'

type ConnectivitySnapshot = Readonly<{
  connection: Connection
  configuration?: RemoteConfiguration
  verifiedAt?: number
  fresh: boolean
}>

export function createConnectivity(service: RemoteConfigurationService) {
  const listeners = new Set<() => void>()
  let state: ConnectivitySnapshot = {
    connection: browserConnectionHint() ? 'reconnecting' : 'offline',
    fresh: false,
  }
  let testHint: boolean | undefined
  let active: AbortController | undefined
  let freshnessTimer: ReturnType<typeof setTimeout> | undefined
  let lastAttempt = -Infinity

  function publish(value: Partial<ConnectivitySnapshot>) {
    state = { ...state, ...value }
    for (const listener of listeners) listener()
  }

  function hasConnection() {
    return browserConnectionHint() && testHint !== false
  }

  function hasFreshPolicy() {
    return (
      state.fresh &&
      state.verifiedAt !== undefined &&
      Date.now() - state.verifiedAt < freshnessMs
    )
  }

  function disconnect() {
    active?.abort()
    active = undefined
    clearTimeout(freshnessTimer)
    if (state.connection !== 'offline' || state.fresh)
      publish({ connection: 'offline', fresh: false })
  }

  async function retry() {
    if (!hasConnection()) {
      disconnect()
      return
    }
    active?.abort()
    clearTimeout(freshnessTimer)
    const request = new AbortController()
    active = request
    lastAttempt = Date.now()
    publish({ connection: 'reconnecting', fresh: false })
    try {
      const result = await service.read(request.signal)
      if (request.signal.aborted) return
      if (result.kind !== 'ready') {
        publish({
          connection:
            result.kind === 'network' ? 'network-error' : 'unavailable',
        })
        return
      }
      compareVersions(result.data.minimumVersion, result.data.latestVersion)
      publish({
        connection: 'online',
        configuration: result.data,
        verifiedAt: Date.now(),
        fresh: true,
      })
      // Refresh once when policy ages out. Failed checks wait for a user,
      // reconnection or focus instead of scheduling repeated retries.
      freshnessTimer = setTimeout(() => {
        if (document.visibilityState === 'visible') void retry()
        else publish({ fresh: false })
      }, freshnessMs)
    } catch {
      if (!request.signal.aborted) publish({ connection: 'unavailable' })
    } finally {
      if (active === request) active = undefined
    }
  }

  return {
    snapshot: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    start() {
      const onOnline = () => {
        void retry()
      }
      const onFocus = () => {
        if (
          !active &&
          !hasFreshPolicy() &&
          Date.now() - lastAttempt >= retryOnFocusMs
        )
          void retry()
      }
      window.addEventListener('offline', disconnect)
      window.addEventListener('online', onOnline)
      window.addEventListener('focus', onFocus)
      window.addEventListener('pageshow', onFocus)
      void retry()
      return () => {
        active?.abort()
        active = undefined
        clearTimeout(freshnessTimer)
        window.removeEventListener('offline', disconnect)
        window.removeEventListener('online', onOnline)
        window.removeEventListener('focus', onFocus)
        window.removeEventListener('pageshow', onFocus)
      }
    },
    retry,
    setSimulatedConnection(hint: boolean | undefined) {
      testHint = hint
      return retry()
    },
    allowsProtected() {
      return (
        !!state.configuration &&
        compareVersions(
          applicationVersion,
          state.configuration.minimumVersion,
        ) >= 0 &&
        !state.configuration.maintenance &&
        (state.connection === 'offline' ||
          state.connection === 'reconnecting' ||
          state.connection === 'online')
      )
    },
    online() {
      return (
        hasConnection() && state.connection === 'online' && hasFreshPolicy()
      )
    },
  }
}

export type Connectivity = ReturnType<typeof createConnectivity>

export function configurationGate(state: ConnectivitySnapshot) {
  const config = state.configuration
  if (config && compareVersions(applicationVersion, config.minimumVersion) < 0)
    return 'update'
  if (config?.maintenance) return 'maintenance'
  if (
    state.connection === 'unavailable' ||
    state.connection === 'network-error'
  )
    return 'service'
  if (!config && state.connection === 'reconnecting') return 'startup'
  return undefined
}
