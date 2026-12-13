import { ClipboardList, MessageCircle, RefreshCw } from 'lucide-react'
import type { PackageOffer, PurchaseDenial } from '@/services/catalog'
import { toPersianDigits } from '@/utils/localization'

export const numberText = (value: number) => toPersianDigits(String(value))

export const denialText: Record<PurchaseDenial, string> = {
  full: 'ظرفیت پزشک تکمیل است.',
  closed: 'پذیرش پزشک بسته است.',
  stopped: 'فروش این پکیج متوقف شده است.',
  unpublished: 'این پکیج در حال حاضر در دسترس نیست.',
  'version-changed':
    'نسخهٔ پکیج تغییر کرده است. شرایط نسخهٔ فعلی را دوباره بررسی کنید.',
  'age-guardian':
    'شرایط سنی یا تأیید سرپرست برای خرید این پکیج احراز نشده است. می‌توانید گزینهٔ مراجعهٔ حضوری را بررسی کنید.',
  'same-area':
    'ادامهٔ خرید این پکیج با وضعیت فعلی اشتراک هم‌حوزه در دسترس نیست.',
  'invalid-offer': 'اطلاعات لازم برای خرید این پکیج کامل نیست.',
}

export function entitlementItems({
  entitlements,
}: Pick<PackageOffer, 'entitlements'>) {
  const { plans, revisions, messaging } = entitlements
  return [
    ...(plans > 0
      ? [
          {
            key: 'plans',
            label: numberText(plans) + ' برنامه غذایی',
            icon: ClipboardList,
          },
        ]
      : []),
    ...(revisions > 0
      ? [
          {
            key: 'revisions',
            label: numberText(revisions) + ' نوبت اصلاح رژیم',
            icon: RefreshCw,
          },
        ]
      : []),
    ...(messaging
      ? [
          {
            key: 'messaging',
            label: 'گفتگوی درمانی درون‌برنامه‌ای',
            icon: MessageCircle,
          },
        ]
      : []),
  ]
}
