import {
  accountHomeFixtures,
  activeHomeSnapshot,
  homeDoctor,
  homeFixture,
  legacyManualHomeOrder,
  noHomeCare,
} from './home-fixtures'

const pendingStart = {
  subscription: {
    id: activeHomeSnapshot.subscription.id,
    status: 'pending-start',
  },
  doctor: homeDoctor,
} as const
const intakeId = 'demo-home-intake-01'

export const homeFixtures = {
  ...accountHomeFixtures,
  'awaiting-recommendation': homeFixture(
    {
      ...noHomeCare,
      state: { kind: 'awaiting-recommendation' },
      referralId: 'ref-demo-01',
    },
    'recommendation-pending',
    1,
  ),
  unpaid: homeFixture(
    {
      ...noHomeCare,
      state: { kind: 'unpaid' },
      order: { ...legacyManualHomeOrder, status: 'unpaid', canCancel: true },
    },
    'unpaid-order',
  ),
  'payment-review': homeFixture(
    {
      ...noHomeCare,
      state: { kind: 'payment-review' },
      order: {
        ...legacyManualHomeOrder,
        status: 'payment-review',
        canCancel: false,
      },
    },
    'payment-under-review',
    1,
  ),
  'incomplete-record': homeFixture(
    {
      ...noHomeCare,
      ...pendingStart,
      state: { kind: 'incomplete-record' },
      record: { id: intakeId, status: 'incomplete', completed: 2, total: 5 },
    },
    'awaiting-start',
    2,
  ),
  'awaiting-plan': homeFixture(
    {
      ...noHomeCare,
      ...pendingStart,
      state: { kind: 'awaiting-plan' },
      record: { id: intakeId, status: 'submitted', completed: 5, total: 5 },
      firstWeekEducationId: 'demo-home-week-one',
    },
    'awaiting-start',
    2,
  ),
  'near-expiry': homeFixture(
    {
      ...activeHomeSnapshot,
      state: { kind: 'expiry', variant: 'near' },
      subscription: {
        id: activeHomeSnapshot.subscription.id,
        status: 'active',
        daysUntilExpiry: 3,
        duration: {
          currentDay: 27,
          elapsedDays: 27,
          totalDays: 30,
          remainingDays: 3,
        },
      },
      messaging: { ...activeHomeSnapshot.messaging, unread: 1 },
    },
    'nearing-expiration',
    2,
  ),
  expired: homeFixture(
    {
      ...noHomeCare,
      state: { kind: 'expiry', variant: 'expired' },
      subscription: {
        id: activeHomeSnapshot.subscription.id,
        status: 'expired',
      },
      canViewHistory: true,
    },
    'expired-only',
    1,
  ),
}
