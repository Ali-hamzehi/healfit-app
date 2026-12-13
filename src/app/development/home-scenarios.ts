import { legacyManualHomeOrder } from '@/mocks/home-fixtures'
import { homeFixtures } from '@/mocks/home-scenario-fixtures'
import { waitForHome } from '@/mocks/mock-home'
import type { HomeService, HomeSnapshot } from '@/services/home'

export const homeScenarioNames = {
  'newly-onboarded': 'تازه‌وارد',
  free: 'رایگان بدون پزشک',
  'awaiting-recommendation': 'منتظر معرفی پزشک',
  unpaid: 'سفارش پرداخت‌نشده',
  'payment-review': 'منتظر تأیید پرداخت',
  'incomplete-record': 'پرونده ناقص',
  'awaiting-plan': 'منتظر رژیم',
  active: 'اشتراک فعال',
  'near-expiry': 'رو به انقضا',
  expired: 'منقضی',
} satisfies Record<keyof typeof homeFixtures, string>

export const homeConditions = {
  ready: 'عادی',
  loading: 'بارگذاری اولیه',
  refreshing: 'تازه‌سازی پس از بازگشت اتصال',
  empty: 'دادهٔ خالی',
  network: 'خطای شبکه با امکان بازیابی',
  partial: 'خطای جزئی با امکان بازیابی',
  offline: 'آفلاین بدون دادهٔ ذخیره‌شده',
  cached: 'آفلاین با دادهٔ نمونه',
  'missing-plan': 'برنامهٔ موجود نیست',
  'unauthorized-plan': 'برنامهٔ بدون مجوز',
  'recalled-plan': 'برنامهٔ فراخوانی‌شده',
  'missing-date': 'تاریخ برنامه نامشخص',
  'unknown-unread': 'شمار پیام نامشخص',
  'zero-unread': 'بدون پیام خوانده‌نشده',
  'invalid-duration': 'مدت نامعتبر',
  'missing-doctor': 'پزشک نامشخص',
  'denied-cancellation': 'لغو مجاز نیست',
  'restricted-messaging': 'ارسال پیام درمانی محدود است',
  restricted: 'حساب محدود',
  forbidden: 'دسترسی ممنوع',
  'expired-session': 'نشست منقضی',
  'activation-pending': 'پرداخت تأییدشده، فعال‌سازی در انتظار',
  'missing-image': 'تصویر تزئینی در دسترس نیست',
  'coexisting-order': 'اشتراک فعال همراه سفارش جدید',
  'resolved-after-refresh': 'تغییر وضعیت پس از تازه‌سازی',
} as const

type HomeScenarioId = keyof typeof homeScenarioNames
type HomeCondition = keyof typeof homeConditions

function adjust(home: HomeSnapshot, condition: HomeCondition): HomeSnapshot {
  switch (condition) {
    case 'missing-plan':
      return { ...home, plan: { visibility: 'missing' } }
    case 'unauthorized-plan':
      return { ...home, plan: { visibility: 'unauthorized' } }
    case 'recalled-plan':
      return { ...home, plan: { visibility: 'recalled' } }
    case 'missing-date':
      return home.plan.visibility === 'published'
        ? { ...home, plan: { ...home.plan, updatedAt: undefined } }
        : home
    case 'unknown-unread':
      return { ...home, messaging: { ...home.messaging, unread: undefined } }
    case 'zero-unread':
      return { ...home, messaging: { ...home.messaging, unread: 0 } }
    case 'invalid-duration':
      return home.subscription?.duration
        ? {
            ...home,
            subscription: {
              ...home.subscription,
              duration: { ...home.subscription.duration, totalDays: 0 },
            },
          }
        : home
    case 'missing-doctor':
      return { ...home, doctor: undefined }
    case 'denied-cancellation':
      return home.order
        ? { ...home, order: { ...home.order, canCancel: false } }
        : home
    case 'restricted-messaging':
      return { ...home, messaging: { canSend: false } }
    case 'coexisting-order':
      return {
        ...home,
        order: { ...legacyManualHomeOrder, status: 'unpaid', canCancel: true },
      }
    default:
      return home
  }
}

export function createHomeScenario(
  id: HomeScenarioId,
  condition: HomeCondition,
): HomeService {
  const { snapshot, navigation } = homeFixtures[id]
  let successfulLoad = false

  return {
    navigationFor(accountId) {
      if (condition === 'activation-pending')
        return homeFixtures['payment-review'].navigation
      if (
        condition === 'restricted' ||
        condition === 'forbidden' ||
        condition === 'expired-session'
      )
        return undefined
      return {
        ...navigation,
        careMessageUnreadCount: adjust({ ...snapshot, accountId }, condition)
          .messaging.unread,
      }
    },
    async load(accountId, signal) {
      const delay =
        condition === 'loading'
          ? 60_000
          : condition === 'refreshing' && successfulLoad
            ? 1200
            : 240
      await waitForHome(signal, delay)
      const result = adjust({ ...snapshot, accountId }, condition)
      const currentNavigation = {
        ...navigation,
        careMessageUnreadCount: result.messaging.unread,
      }
      switch (condition) {
        case 'empty':
        case 'offline':
        case 'restricted':
        case 'forbidden':
        case 'expired-session':
        case 'activation-pending':
          return { kind: condition }
        case 'cached':
          if (id !== 'active') return { kind: 'offline' }
          if (!successfulLoad || !navigator.onLine) {
            successfulLoad = true
            return {
              kind: 'cached',
              snapshot: result,
              navigation: currentNavigation,
              updatedAt: '2026-12-09T08:00:00Z',
            }
          }
          break
        case 'network':
          if (!successfulLoad) {
            successfulLoad = true
            return { kind: 'network' }
          }
          break
        case 'partial':
          if (!successfulLoad) {
            successfulLoad = true
            return {
              kind: 'ready',
              snapshot: {
                ...result,
                messaging: { ...result.messaging, unread: undefined },
              },
              navigation: {
                ...currentNavigation,
                careMessageUnreadCount: undefined,
              },
              unavailableSections: ['messaging'],
            }
          }
          break
        case 'resolved-after-refresh':
          if (successfulLoad) {
            const active = homeFixtures.active
            return {
              kind: 'ready',
              snapshot: { ...active.snapshot, accountId },
              navigation: active.navigation,
            }
          }
          break
      }
      successfulLoad = true
      return { kind: 'ready', snapshot: result, navigation: currentNavigation }
    },
  }
}
