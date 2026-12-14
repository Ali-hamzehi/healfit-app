import { useEffect, useState } from 'react'

export type WorkerStatus =
  'idle' | 'waiting' | 'checking' | 'ready' | 'failed' | 'other-tabs'

export function useServiceWorker() {
  const [registration, setRegistration] = useState<ServiceWorkerRegistration>()
  const [state, setState] = useState<WorkerStatus>('idle')

  useEffect(() => {
    if (
      !import.meta.env.PROD ||
      !window.isSecureContext ||
      !('serviceWorker' in navigator)
    )
      return
    const container = navigator.serviceWorker
    let disposed = false
    let disconnect = () => {}
    const base = import.meta.env.BASE_URL
    let controller = container.controller
    const onController = () => {
      if (
        controller &&
        container.controller &&
        controller !== container.controller
      )
        setState('ready')
      controller = container.controller
    }
    container.addEventListener('controllerchange', onController)
    void container
      .register(base + 'sw.js', { scope: base, updateViaCache: 'none' })
      .then((registered) => {
        if (disposed) return
        setRegistration(registered)
        let watched: ServiceWorker | null = null
        function workerState() {
          if (registered.waiting && registered.active) setState('waiting')
          else if (watched?.state === 'redundant' && registered.active)
            setState('failed')
        }
        function watch() {
          watched?.removeEventListener('statechange', workerState)
          watched = registered.installing
          watched?.addEventListener('statechange', workerState)
          workerState()
        }
        registered.addEventListener('updatefound', watch)
        watch()
        disconnect = () => {
          registered.removeEventListener('updatefound', watch)
          watched?.removeEventListener('statechange', workerState)
        }
      })
      .catch(() => {
        if (!disposed) setState('failed')
      })
    return () => {
      disposed = true
      disconnect()
      container.removeEventListener('controllerchange', onController)
    }
  }, [])

  async function check() {
    if (!registration) {
      setState('failed')
      return
    }
    if (registration.waiting && registration.active) {
      setState('waiting')
      return
    }
    setState('checking')
    try {
      await registration.update()
      if (registration.waiting && registration.active) setState('waiting')
      else if (!registration.installing) setState('failed')
    } catch {
      setState('failed')
    }
  }

  function activate() {
    const worker = registration?.waiting
    if (!worker) {
      void check()
      return
    }
    setState('checking')
    const channel = new MessageChannel()
    const timeout = window.setTimeout(() => {
      channel.port1.close()
      setState((current) => (current === 'checking' ? 'failed' : current))
    }, 8000)
    channel.port1.onmessage = ({ data }: MessageEvent<unknown>) => {
      window.clearTimeout(timeout)
      channel.port1.close()
      if (data === 'other-tabs') setState('other-tabs')
      // A controller change confirms activation. The running page has its
      // original version until the patient explicitly reloads.
      else if (data === 'activating')
        window.setTimeout(() => {
          setState((current) => (current === 'checking' ? 'failed' : current))
        }, 8000)
    }
    try {
      worker.postMessage('healfit:activate', [channel.port2])
    } catch {
      window.clearTimeout(timeout)
      channel.port1.close()
      channel.port2.close()
      setState('failed')
    }
  }

  return { state, check, activate, reload: () => window.location.reload() }
}

export type ApplicationUpdate = ReturnType<typeof useServiceWorker>
