import { useCallback, useState } from 'react'
import {
  authRoutes,
  checkoutPath,
  orderPath,
  patientRoutes,
} from '@/app/routes'
import { Alert } from '@/components/feedback/Feedback'
import { Button, ButtonLink } from '@/components/ui/Actions'
import { FormField, Select } from '@/components/ui/Forms'
import { Card } from '@/components/ui/Surfaces'
import { useStageQuery } from '@/features/doctors/use-stage-query'
import { OrderState } from '@/features/orders/OrderUI'
import { orderStatus } from '@/features/orders/order-copy'
import { catalogPackages } from '@/mocks/catalog-fixtures'
import type { OrderService, PaymentOutcome } from '@/services/orders'
import type { MockOrderStore } from '@/mocks/order-store'
import type { MockOrderPolicy } from '@/mocks/mock-orders'
import {
  simulateOrderPayment,
  type DevOrderCase,
} from './mock-payment-outcomes'
import type { PublishPatientEvent } from '@/services/message-events'

const cases: Record<DevOrderCase, string> = {
  ordinary: 'ثبت عادی سفارش',
  'creation-failed': 'خطای قطعی ثبت، یک بار',
  'creation-uncertain': 'پاسخ نامشخص پس از ثبت',
  queued: 'سفارش دورهٔ بعد در صف',
  'no-cancellation': 'لغو مجاز نیست',
}
const firstOffer = catalogPackages[0]

export default function OrderScenariosPage({
  accountId,
  orders,
  store,
  policy,
  currentAccount,
  onCheckout,
  onOpenOrder,
  now,
  publish,
}: {
  accountId?: string
  orders: OrderService
  store: MockOrderStore
  policy: MockOrderPolicy
  currentAccount: () => string | undefined
  onCheckout: (scenario: DevOrderCase, path: string) => void
  onOpenOrder: (id: string) => void
  now: () => Date
  publish: PublishPatientEvent
}) {
  const [scenario, setScenario] = useState<DevOrderCase>('ordinary')
  const [selected, setSelected] = useState('')
  const [status, setStatus] = useState<'pending' | PaymentOutcome | 'expired'>(
    'confirmed',
  )
  const [issue, setIssue] = useState(false)
  const load = useCallback(
    (signal: AbortSignal) =>
      accountId
        ? orders.list(accountId, signal)
        : Promise.resolve({ kind: 'forbidden' } as const),
    [accountId, orders],
  )
  const { result, retry } = useStageQuery(load)

  return (
    <main className="app-viewport">
      <Card className="mx-auto max-w-lg space-y-4">
        <h1 className="text-page-title">ابزار توسعهٔ سفارش و پرداخت</h1>
        <Alert tone="warning">
          این ابزار فقط نتیجهٔ ساختگی برای توسعه تولید می‌کند. هیچ مبلغی جابه‌جا
          نمی‌شود.
        </Alert>
        {!accountId ? (
          <ButtonLink to={authRoutes.mobile.path}>
            ورود با حساب نمونه
          </ButtonLink>
        ) : (
          <>
            <FormField label="سناریوی ثبت سفارش">
              {(field) => (
                <Select
                  {...field}
                  value={scenario}
                  onChange={(event) => {
                    if (Object.hasOwn(cases, event.target.value))
                      setScenario(event.target.value as DevOrderCase)
                  }}
                >
                  {Object.entries(cases).map(([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </Select>
              )}
            </FormField>
            <Button
              onClick={() =>
                onCheckout(
                  scenario,
                  checkoutPath(
                    firstOffer.doctorId,
                    firstOffer.id,
                    firstOffer.version,
                  ),
                )
              }
            >
              باز کردن تأیید سفارش نمونه
            </Button>
            {result?.kind !== 'ready' ? (
              <OrderState
                kind={result?.kind}
                retry={retry}
                back={patientRoutes.orders.path}
                emptyTitle="سفارش در دسترس نیست"
              />
            ) : result.data.length ? (
              <>
                <FormField label="سفارش نمونه">
                  {(field) => (
                    <Select
                      {...field}
                      value={selected}
                      onChange={(event) => setSelected(event.target.value)}
                    >
                      <option value="">انتخاب سفارش</option>
                      {result.data.map((entry) => (
                        <option value={entry.order.id} key={entry.order.id}>
                          {entry.order.purchase.package.name} ·{' '}
                          {orderStatus(entry).label} · {entry.order.id}
                        </option>
                      ))}
                    </Select>
                  )}
                </FormField>
                <FormField label="نتیجهٔ شبیه‌سازی">
                  {(field) => (
                    <Select
                      {...field}
                      value={status}
                      onChange={(event) => {
                        const value = event.target.value
                        if (
                          value === 'pending' ||
                          value === 'confirmed' ||
                          value === 'unsuccessful' ||
                          value === 'expired'
                        )
                          setStatus(value)
                      }}
                    >
                      <option value="pending">در انتظار نتیجه</option>
                      <option value="confirmed">
                        تأیید پرداخت شبیه‌سازی‌شده
                      </option>
                      <option value="unsuccessful">
                        پرداخت ناموفق شبیه‌سازی‌شده
                      </option>
                      <option value="expired">سفارش منقضی</option>
                    </Select>
                  )}
                </FormField>
                {issue && (
                  <Alert tone="warning" announce="polite">
                    این تغییر برای سفارش انتخاب‌شده مجاز نیست.
                  </Alert>
                )}
                <Button
                  disabled={!selected}
                  onClick={() => {
                    const result = simulateOrderPayment({
                      store,
                      policy,
                      accountId,
                      currentAccount,
                      orderId: selected,
                      status,
                      now,
                      publish,
                    })
                    if (result === 'unavailable') setIssue(true)
                    else onOpenOrder(selected)
                  }}
                >
                  اعمال نتیجهٔ شبیه‌سازی
                </Button>
              </>
            ) : (
              <p>برای مشاهدهٔ نتیجه، ابتدا یک سفارش نمونه ثبت کنید.</p>
            )}
            <p>
              <ButtonLink
                variant="outline"
                to={
                  selected
                    ? orderPath('orderDetails', selected)
                    : patientRoutes.orders.path
                }
              >
                سوابق و جزئیات
              </ButtonLink>
            </p>
          </>
        )}
      </Card>
    </main>
  )
}
