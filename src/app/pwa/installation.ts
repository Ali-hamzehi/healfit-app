import { useSyncExternalStore } from 'react'

type NativePrompt = Event & {
  prompt(): Promise<{ outcome: 'accepted' | 'dismissed' }>
}

type InstallationStatus =
  | 'unavailable'
  | 'available'
  | 'prompting'
  | 'accepted'
  | 'dismissed'
  | 'installed'
export type InstallationPlatform = 'ios' | 'android' | 'desktop'
const listeners = new Set<() => void>()
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
let prompt: NativePrompt | undefined
let status: InstallationStatus = 'unavailable'
let started = false

function publish(value: InstallationStatus) {
  status = value
  for (const listener of listeners) listener()
}

export function trackInstallation() {
  if (started) return
  started = true
  const standalone = window.matchMedia('(display-mode: standalone)')
  const legacyStandalone = () =>
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  function displayMode() {
    if (standalone.matches || legacyStandalone()) publish('installed')
  }
  displayMode()
  standalone.addEventListener?.('change', displayMode)
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    if (
      status !== 'unavailable' ||
      typeof (event as NativePrompt).prompt !== 'function'
    )
      return
    prompt = event as NativePrompt
    publish('available')
  })
  window.addEventListener('appinstalled', () => {
    prompt = undefined
    publish('installed')
  })
}

export function useInstallation() {
  const state = useSyncExternalStore(subscribe, () => status)
  return {
    status: state,
    async install() {
      const event = prompt
      if (!event) return
      prompt = undefined
      publish('prompting')
      try {
        const { outcome } = await event.prompt()
        if (status !== 'installed') publish(outcome)
      } catch {
        if (status !== 'installed') publish('dismissed')
      }
    },
  }
}

export function installationPlatform(): InstallationPlatform {
  const { userAgent, platform, maxTouchPoints } = navigator
  if (
    'standalone' in navigator ||
    /iPhone|iPad|iPod/.test(userAgent) ||
    (platform === 'MacIntel' && maxTouchPoints > 1)
  )
    return 'ios'
  if (/Android/.test(userAgent)) return 'android'
  return 'desktop'
}

export function browserNotificationCapability() {
  return {
    permission:
      typeof Notification === 'undefined'
        ? 'unsupported'
        : Notification.permission,
    pushSupported: 'serviceWorker' in navigator && 'PushManager' in window,
  }
}
