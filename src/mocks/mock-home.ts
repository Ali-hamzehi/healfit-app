import type { HomeService } from '@/services/home'
import { homeFixtureFor } from './home-fixtures'

export async function waitForHome(signal: AbortSignal, delay: number) {
  signal.throwIfAborted()
  if (delay === 0) return
  await new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(() => {
      signal.removeEventListener('abort', abort)
      resolve()
    }, delay)
    function abort() {
      clearTimeout(timeout)
      reject(signal.reason)
    }
    signal.addEventListener('abort', abort, { once: true })
  })
}

export function createMockHome({
  online = () => true,
  delay = 0,
}: { online?: () => boolean; delay?: number } = {}): HomeService {
  return {
    navigationFor: (accountId) => homeFixtureFor(accountId)?.navigation,
    async load(accountId, signal) {
      await waitForHome(signal, delay)

      if (!online()) return { kind: 'offline' }
      const fixture = homeFixtureFor(accountId)
      return fixture
        ? {
            kind: 'ready',
            snapshot: { ...fixture.snapshot, accountId },
            navigation: fixture.navigation,
          }
        : { kind: 'empty' }
    },
  }
}

export const browserHome = createMockHome({
  online: () => navigator.onLine,
  delay: 220,
})
