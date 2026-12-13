export type CareNavigationState =
  | 'no-subscription'
  | 'recommendation-pending'
  | 'unpaid-order'
  | 'payment-under-review'
  | 'awaiting-start'
  | 'active'
  | 'nearing-expiration'
  | 'expired-only'
  | 'queued-renewal'
  | 'suspended'

export type NavigationState = Readonly<{
  care: CareNavigationState
  notificationUnreadCount?: number
  careMessageUnreadCount?: number
}>

export const initialNavigationState: NavigationState = {
  care: 'no-subscription',
  notificationUnreadCount: 0,
  careMessageUnreadCount: 0,
}

const destinations = {
  'no-subscription': 'doctors',
  'recommendation-pending': 'doctors',
  'unpaid-order': 'doctors',
  'payment-under-review': 'doctors',
  // Provisional navigation for a confirmed subscription before treatment starts.
  'awaiting-start': 'care',
  active: 'care',
  'nearing-expiration': 'care',
  // Provisional for expired-only. Account provides the history destination.
  'expired-only': 'doctors',
  // This scenario includes the active current period from the handoff.
  'queued-renewal': 'care',
  suspended: 'care',
} as const satisfies Record<CareNavigationState, 'care' | 'doctors'>

export function resolveCareDestination(state: CareNavigationState) {
  return destinations[state]
}
