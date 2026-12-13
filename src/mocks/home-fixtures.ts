import { fictionalAccounts } from './authentication-fixtures'
import type { HomeDoctor, HomeSnapshot } from '@/services/home'
import type { NavigationState } from '@/app/navigation-state'

export const homeDoctor: HomeDoctor = {
  id: 'demo-doctor-home-01',
  name: 'دکتر نیلوفر احمدی',
  specialty: 'متخصص تغذیه',
}

export const legacyManualHomeOrder = {
  id: 'HF-140509-0231',
  amountToman: 1250037,
}

type HomeFixture = {
  snapshot: Omit<HomeSnapshot, 'accountId'>
  navigation: NavigationState
}

export const noHomeCare = {
  plan: { visibility: 'missing' },
  messaging: { canSend: false },
  canViewHistory: false,
} as const

export function homeFixture(
  snapshot: HomeFixture['snapshot'],
  care: NavigationState['care'] = 'no-subscription',
  notifications = 0,
): HomeFixture {
  return {
    snapshot,
    navigation: {
      care,
      notificationUnreadCount: notifications,
      careMessageUnreadCount: snapshot.messaging.unread,
    },
  }
}

export const activeHomeSnapshot = {
  state: { kind: 'active' },
  subscription: {
    id: 'demo-sub-01',
    status: 'active',
    duration: {
      currentDay: 12,
      elapsedDays: 12,
      totalDays: 30,
      remainingDays: 18,
    },
  },
  doctor: homeDoctor,
  plan: {
    visibility: 'published',
    id: 'demo-plan-01',
    updatedAt: '2026-12-09T08:00:00Z',
  },
  messaging: { conversationId: 'demo-conv-01', unread: 2, canSend: true },
  canViewHistory: true,
} as const satisfies HomeFixture['snapshot']

export const accountHomeFixtures = {
  'newly-onboarded': homeFixture({
    ...noHomeCare,
    state: { kind: 'newly-onboarded' },
  }),
  free: homeFixture({ ...noHomeCare, state: { kind: 'free' } }),
  active: homeFixture(activeHomeSnapshot, 'active', 3),
}

const accountFixtures: ReadonlyMap<string, HomeFixture> = new Map([
  [fictionalAccounts['09123456789'].id, accountHomeFixtures.active],
  [fictionalAccounts['09120000000'].id, accountHomeFixtures['newly-onboarded']],
  [fictionalAccounts['09120000002'].id, accountHomeFixtures.free],
  [fictionalAccounts['09120000003'].id, accountHomeFixtures.free],
  [fictionalAccounts['09120000007'].id, accountHomeFixtures.free],
])

export function homeFixtureFor(accountId: string) {
  return accountFixtures.get(accountId)
}
