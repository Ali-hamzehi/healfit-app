import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type {
  AuthenticationService,
  AuthResult,
  AuthState,
} from '@/services/authentication'

export function useAuthState(service: AuthenticationService): AuthState {
  const state = useSyncExternalStore(service.subscribe, service.restoreSession)

  useEffect(() => {
    if (state.kind !== 'session') return
    const refresh = () => service.refreshSession()
    const timeout = window.setTimeout(
      refresh,
      Math.max(0, state.expiresAt - Date.now()),
    )
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearTimeout(timeout)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [service, state])

  return state
}

export function useAuthAction() {
  const active = useRef<AbortController>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<Extract<AuthResult, { ok: false }>>()

  useEffect(() => () => active.current?.abort(), [])

  async function run(task: (signal: AbortSignal) => Promise<AuthResult>) {
    if (active.current) return false
    const current = new AbortController()
    active.current = current
    setPending(true)
    setError(undefined)
    try {
      const result = await task(current.signal)
      if (current.signal.aborted) return false
      if (!result.ok && result.reason !== 'superseded') setError(result)
      return result.ok
    } catch {
      if (!current.signal.aborted) setError({ ok: false, reason: 'network' })
      return false
    } finally {
      active.current = null
      if (!current.signal.aborted) setPending(false)
    }
  }

  return { pending, error, clearError: () => setError(undefined), run }
}

export function useDeadlineClock(enabled: boolean) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    if (!enabled) return
    const update = () => setNow(Date.now())
    const handle = window.setInterval(update, 250)
    document.addEventListener('visibilitychange', update)
    window.addEventListener('focus', update)
    return () => {
      window.clearInterval(handle)
      document.removeEventListener('visibilitychange', update)
      window.removeEventListener('focus', update)
    }
  }, [enabled])
  return now
}
