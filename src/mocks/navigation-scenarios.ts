import type {
  CareNavigationState,
  NavigationState,
} from '@/app/navigation-state'

export const navigationScenarios = {
  'no-subscription': {
    label: 'بدون پزشک و اشتراک',
    notifications: 0,
    messages: 0,
  },
  'recommendation-pending': {
    label: 'در انتظار پیشنهاد پزشک',
    notifications: 1,
    messages: 0,
  },
  'unpaid-order': { label: 'سفارش پرداخت‌نشده', notifications: 0, messages: 0 },
  'payment-under-review': {
    label: 'پرداخت در حال بررسی',
    notifications: 1,
    messages: 0,
  },
  'awaiting-start': {
    label: 'در انتظار شروع درمان',
    notifications: 2,
    messages: 0,
  },
  active: { label: 'اشتراک فعال', notifications: 3, messages: 2 },
  'nearing-expiration': { label: 'نزدیک انقضا', notifications: 2, messages: 1 },
  'expired-only': { label: 'فقط اشتراک منقضی', notifications: 1, messages: 0 },
  'queued-renewal': {
    label: 'تمدید صف‌شده با دورهٔ فعال',
    notifications: 3,
    messages: 1,
  },
  suspended: { label: 'اشتراک تعلیق‌شده', notifications: 1, messages: 0 },
} satisfies Record<
  CareNavigationState,
  { label: string; notifications: number; messages: number }
>

export function navigationScenario(care: CareNavigationState): NavigationState {
  const scenario = navigationScenarios[care]
  return {
    care,
    notificationUnreadCount: scenario.notifications,
    careMessageUnreadCount: scenario.messages,
  }
}

export function isNavigationScenario(
  value: string,
): value is CareNavigationState {
  return Object.hasOwn(navigationScenarios, value)
}
