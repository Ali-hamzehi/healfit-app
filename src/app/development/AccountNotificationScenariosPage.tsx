import { useState } from 'react'
import { Button, ButtonLink } from '@/components/ui/Actions'
import { FormField, Select } from '@/components/ui/Forms'
import { Card } from '@/components/ui/Surfaces'
import { authRoutes, patientRoutes, subscriptionPath } from '@/app/routes'
import type { NotificationScenario } from '@/app/use-notification-session'
import { seedNotifications } from '@/mocks/notification-fixtures'
import { homeSubscriptionClock } from '@/mocks/subscription-fixtures'
import type { PatientEvent } from '@/services/message-events'
import {
  nutritionScenario,
  type NutritionScenario,
} from './nutrition-scenarios'
import { nutritionScenarioEvents } from './stage-notification-events'
import {
  subscriptionScenario,
  type SubscriptionScenario,
} from './subscription-scenarios'
import {
  projectSubscription,
  subscriptionDay,
} from '@/mocks/subscription-lifecycle'

const cases = {
  account: 'پروفایل کامل',
  incomplete: 'پروفایل با فیلدهای اختیاری خالی',
  profile: 'ویرایش پروفایل',
  'profile-error': 'خطای یک‌باره ذخیره پروفایل',
  mobile: 'تغییر شماره از طریق پشتیبانی',
  marketing: 'وضعیت رضایت بازاریابی',
  'marketing-withdrawn': 'لغو رضایت بازاریابی',
  'new-version': 'نسخهٔ جدید سند ثبت‌نام',
  logout: 'پیش‌نویس درمانی و خروج',
  switch: 'تعویض حساب ساختگی',
  mixed: 'فهرست ترکیبی اعلان‌ها',
  empty: 'بدون سابقهٔ اعلان',
  read: 'همه خوانده شده',
  incoming: 'رویداد ورودی و تکرار آن',
  'read-error': 'خطای یک‌باره خواندن اعلان',
  'refresh-error': 'خطای یک‌باره دریافت اعلان‌ها',
  'read-all-arrival': 'ورود اعلان هنگام خواندن همه',
  recalled: 'مقصد فراخوانی‌شده',
  unauthorized: 'مقصد خارج از حساب',
  'offline-empty': 'آفلاین بدون سابقهٔ این نشست',
  'offline-ready': 'آفلاین پس از دریافت سابقه',
  'expiry-reminder': 'یادآوری نمونهٔ دو روز مانده به انقضا',
} as const
export type AccountScenarioId = keyof typeof cases
export type AccountScenario = {
  id: AccountScenarioId
  notification: NotificationScenario
  path: string
  nutrition?: NutritionScenario
  care?: SubscriptionScenario
}

function makeScenario(
  id: AccountScenarioId,
  owner: string,
  incoming: () => void,
  activePeriod?: string,
): AccountScenario {
  const now = homeSubscriptionClock
  const at = new Date(now).toISOString()
  const seed = seedNotifications(owner)
  let path: string = patientRoutes.notifications.path
  let fault = true
  let online = true
  const event: PatientEvent = {
    id: 'scenario-stage12-foreign-order',
    owner,
    at,
    kind: 'payment-confirmed',
    targetId: 'foreign-demo-order',
  }
  const nutrition =
    id === 'recalled' ? nutritionScenario(owner, 'recalled') : undefined
  let care: SubscriptionScenario | undefined
  if (id === 'expiry-reminder') {
    const example = subscriptionScenario(owner, 'near-expiry')
    const record = example.records[0]
    const treatment =
      record && projectSubscription(record, example.now, 7).treatment
    if (record && treatment) {
      const reminder = Date.parse(treatment.expiresAt) - 2 * subscriptionDay
      care = { ...example, now: reminder }
      seed.splice(0, seed.length, {
        event: {
          id: 'scenario-stage12-expiry:' + record.id,
          kind: 'expiry-reminder',
          owner,
          targetId: record.id,
          at: new Date(reminder).toISOString(),
        },
      })
    }
  }
  if (id === 'unauthorized') seed.unshift({ event })
  if (id === 'empty' || id === 'offline-empty') seed.length = 0
  if (id === 'read')
    seed.forEach((entry) => {
      entry.readAt = at
    })
  if (nutrition)
    seed.splice(
      0,
      seed.length,
      ...nutritionScenarioEvents(owner, nutrition).map((event) => ({ event })),
    )
  if (
    id === 'account' ||
    id === 'incomplete' ||
    id === 'mobile' ||
    id === 'switch'
  )
    path = patientRoutes.account.path
  if (id === 'profile' || id === 'profile-error')
    path = patientRoutes.editProfile.path
  if (
    id === 'marketing' ||
    id === 'marketing-withdrawn' ||
    id === 'new-version'
  )
    path = patientRoutes.privacy.path
  if (id === 'logout')
    path = activePeriod
      ? subscriptionPath('careConversation', activePeriod)
      : patientRoutes.account.path
  return {
    id,
    path,
    nutrition,
    care,
    notification: {
      now: nutrition?.care.now ?? care?.now ?? now,
      seed,
      online: () => online && id !== 'offline-empty',
      fault: (operation) => {
        const fail =
          fault &&
          ((id === 'refresh-error' && operation === 'list') ||
            (id === 'read-error' && operation !== 'list'))
        if (fail) fault = false
        return fail
      },
      beforeCommit: (operation) => {
        if (id === 'read-all-arrival' && operation === 'read-all') incoming()
        if (id === 'offline-ready' && operation === 'list')
          queueMicrotask(() => {
            online = false
            window.dispatchEvent(new Event('offline'))
          })
      },
    },
  }
}

export default function AccountNotificationScenariosPage({
  owner,
  activePeriod,
  apply,
  incoming,
}: {
  owner?: string
  activePeriod?: string
  apply: (scenario: AccountScenario) => void | Promise<void>
  incoming: () => void
}) {
  const [id, setId] = useState<AccountScenarioId>('mixed')
  return (
    <main className="app-viewport">
      <Card className="mx-auto max-w-lg space-y-4">
        <h1 className="text-page-title">سناریوهای توسعهٔ حساب و مرکز اعلان</h1>
        {owner ? (
          <>
            <FormField label="سناریوی حساب و اعلان">
              {(props) => (
                <Select
                  {...props}
                  value={id}
                  onChange={(event) =>
                    setId(event.target.value as AccountScenarioId)
                  }
                >
                  {Object.entries(cases).map(([key, title]) => (
                    <option value={key} key={key}>
                      {title}
                    </option>
                  ))}
                </Select>
              )}
            </FormField>
            <Button
              onClick={() => {
                if (id === 'incoming') incoming()
                void apply(makeScenario(id, owner, incoming, activePeriod))
              }}
            >
              مشاهدهٔ سناریوی مرحله ۱۲
            </Button>
          </>
        ) : (
          <ButtonLink to={authRoutes.mobile.path}>
            ورود با حساب آزمایشی
          </ButtonLink>
        )}
      </Card>
    </main>
  )
}
