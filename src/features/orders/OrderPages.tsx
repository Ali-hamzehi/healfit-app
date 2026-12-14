import { useCallback, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import {
  patientRoutes,
  supportCreatePath,
  orderPath,
  subscriptionPath,
  usePatientLinkState,
} from '@/app/routes'
import { Alert, EmptyState } from '@/components/feedback/Feedback'
import { Button, ButtonLink } from '@/components/ui/Actions'
import { Dialog } from '@/components/ui/Overlays'
import { useStageQuery } from '@/features/doctors/use-stage-query'
import type { OrderService, OrderView } from '@/services/orders'
import type { SubscriptionService } from '@/services/subscriptions'
import { formatToman } from '@/utils/localization'
import {
  OrderPaymentNotice,
  OrderRecordSummary,
  OrderState,
  PurchaseSummary,
} from './OrderUI'
import { useOrderAction } from './use-order-action'

type OrdersProps = { orders: OrderService; accountId: string }
export function OrderHistoryPage({ orders, accountId }: OrdersProps) {
  const origin = usePatientLinkState()
  const load = useCallback(
    (signal: AbortSignal) => orders.list(accountId, signal),
    [accountId, orders],
  )
  const { result, retry } = useStageQuery(load)
  if (result?.kind !== 'ready')
    return (
      <OrderState
        kind={result?.kind}
        retry={retry}
        back={patientRoutes.account.path}
        emptyTitle="سوابق سفارش‌ها در دسترس نیست"
      />
    )

  if (!result.data.length)
    return (
      <EmptyState
        headingLevel={2}
        title="هنوز سفارشی ثبت نکرده‌اید"
        description="پس از ثبت سفارش، جزئیات آن در این صفحه نمایش داده می‌شود."
        action={
          <ButtonLink state={origin} to={patientRoutes.doctors.path}>
            مشاهده پزشکان و پکیج‌ها
          </ButtonLink>
        }
      />
    )

  return (
    <ul className="hf-orders hf-order-history" aria-label="فهرست سفارش‌ها">
      {result.data.map((entry) => (
        <li key={entry.order.id}>
          <OrderRecordSummary
            entry={entry}
            title={entry.order.purchase.package.name}
            action={
              <div className="hf-order-history-footer">
                <div>
                  <p>{entry.order.purchase.doctor.name}</p>
                  <strong>
                    {formatToman(entry.order.purchase.price.amount)}
                  </strong>
                </div>
                <ButtonLink
                  variant="outline"
                  state={origin}
                  to={orderPath('orderDetails', entry.order.id)}
                >
                  جزئیات سفارش
                </ButtonLink>
              </div>
            }
          />
        </li>
      ))}
    </ul>
  )
}

export function OrderDetailsPage({
  orders,
  accountId,
  subscriptions,
  cancellation = false,
}: OrdersProps & {
  cancellation?: boolean
  subscriptions: SubscriptionService
}) {
  const [params] = useSearchParams()
  const orderId = params.get('order') ?? ''
  const location = useLocation()
  const origin = usePatientLinkState()
  const load = useCallback(
    (signal: AbortSignal) => orders.read(accountId, orderId, signal),
    [accountId, orderId, orders],
  )
  const { result, retry } = useStageQuery(load)
  if (result?.kind !== 'ready')
    return (
      <OrderState
        kind={result?.kind}
        retry={retry}
        back={patientRoutes.orders.path}
        emptyTitle="این سفارش در دسترس نیست"
      />
    )

  const entry = result.data
  const subscriptionStatus = entry.subscription
    ? subscriptions
        .overview(accountId)
        ?.periods.find(({ id }) => id === entry.subscription?.id)?.status
    : undefined
  return (
    <div className="hf-orders">
      {location.state?.createdOrderId === entry.order.id && (
        <Alert tone="success" announce="polite" title="سفارش شما ثبت شد" />
      )}
      {location.state?.existingOrderId === entry.order.id && (
        <Alert
          tone="info"
          announce="polite"
          title="از قبل یک سفارش برای این پکیج دارید"
        />
      )}
      <OrderRecordSummary entry={entry} />
      <OrderPaymentNotice
        entry={entry}
        retry={retry}
        subscriptionStatus={subscriptionStatus}
      />
      {entry.subscription && (
        <ButtonLink
          variant="outline"
          state={origin}
          to={subscriptionPath('subscriptionDetails', entry.subscription.id)}
        >
          مشاهدهٔ اشتراک خریداری‌شده
        </ButtonLink>
      )}
      <PurchaseSummary purchase={entry.order.purchase} locked />
      <div className="hf-order-actions">
        <ButtonLink
          variant="outline"
          state={origin}
          to={patientRoutes.orders.path}
        >
          سوابق سفارش‌ها
        </ButtonLink>
        <ButtonLink
          variant="outline"
          state={origin}
          to={supportCreatePath({
            category:
              entry.payment.status === 'confirmed' ? 'refund' : 'payment',
            order: entry.order.id,
          })}
        >
          {entry.payment.status === 'confirmed'
            ? 'پشتیبانی بازپرداخت سفارش'
            : 'پشتیبانی پرداخت سفارش'}
        </ButtonLink>
        {entry.canCancel && !cancellation && (
          <ButtonLink
            variant="ghost"
            state={origin}
            to={orderPath('cancelOrder', entry.order.id)}
          >
            درخواست لغو سفارش
          </ButtonLink>
        )}
      </div>
      {cancellation && (
        <CancelAction
          key={orderId}
          entry={entry}
          orders={orders}
          accountId={accountId}
          refresh={retry}
        />
      )}
    </div>
  )
}

function CancelAction({
  entry,
  orders,
  accountId,
  refresh,
}: OrdersProps & { entry: OrderView; refresh: () => void }) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [issue, setIssue] = useState('')
  const { pending, run } = useOrderAction()
  if (!entry.canCancel)
    return (
      <Alert
        tone="info"
        title={
          entry.order.state === 'cancelled'
            ? 'سفارش لغو شده است'
            : 'لغو این سفارش در دسترس نیست'
        }
      />
    )

  function confirm() {
    setDialogOpen(false)
    setIssue('')
    void run(
      (signal) => orders.cancel(accountId, entry.order.id, signal),
      (result) => {
        if (result.kind === 'ready' || result.kind === 'not-cancellable')
          refresh()
        else setIssue('لغو سفارش انجام نشد. وضعیت سفارش را دوباره بررسی کنید.')
      },
      () => setIssue('نتیجهٔ لغو روشن نیست. وضعیت سفارش را دوباره بررسی کنید.'),
    )
  }

  return (
    <>
      {issue && (
        <Alert tone="warning" announce="polite" title={issue}>
          <Button variant="outline" onClick={refresh}>
            بررسی وضعیت سفارش
          </Button>
        </Alert>
      )}
      <Button
        variant="destructive"
        loading={pending}
        disabled={Boolean(issue)}
        onClick={() => setDialogOpen(true)}
      >
        لغو سفارش
      </Button>
      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="لغو این سفارش؟"
      >
        <div className="hf-order-confirmation">
          <p>
            پس از تأیید، وضعیت سفارش به لغوشده تغییر می‌کند و سابقهٔ آن در حساب
            شما باقی می‌ماند.
          </p>
          <div className="hf-order-actions">
            <Button variant="destructive" onClick={confirm}>
              تأیید لغو سفارش
            </Button>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              انصراف
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  )
}
