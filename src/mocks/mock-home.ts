import type { HomeService } from '@/services/home'
import { homeFixtureFor, homeFixture, noHomeCare } from './home-fixtures'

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
  legacyCare = true,
}: {
  online?: () => boolean
  delay?: number
  legacyCare?: boolean
} = {}): HomeService {
  const fixtureFor = (accountId: string) => {
    const fixture = homeFixtureFor(accountId)
    if (!legacyCare && fixture?.snapshot.subscription) {
      return homeFixture(
        { ...noHomeCare, state: { kind: 'free' } },
        'no-subscription',
        fixture.navigation.notificationUnreadCount,
      )
    }
    return fixture
  }
  return {
    navigationFor: (accountId) => fixtureFor(accountId)?.navigation,
    async load(accountId, signal) {
      await waitForHome(signal, delay)

      if (!online()) return { kind: 'offline' }
      const fixture = fixtureFor(accountId)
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
  legacyCare: false,
})
