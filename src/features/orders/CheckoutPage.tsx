import { useCallback, useRef, useState, type ReactNode } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  orderPath,
  packagePath,
  patientRoutes,
  subscriptionPath,
  usePatientLinkState,
} from '@/app/routes'
import { Alert } from '@/components/feedback/Feedback'
import { Button, ButtonLink } from '@/components/ui/Actions'
import { Dialog } from '@/components/ui/Overlays'
import { Card, SectionHeader } from '@/components/ui/Surfaces'
import { denialText } from '@/features/doctors/catalog-content'
import { useStageQuery } from '@/features/doctors/use-stage-query'
import type {
  CreateOrderResult,
  OrderReview,
  OrderService,
} from '@/services/orders'
import { formatToman } from '@/utils/localization'
import { OrderState, PurchaseSummary } from './OrderUI'
import { useOrderAction } from './use-order-action'

type CreationIssue = Exclude<CreateOrderResult, { kind: 'ready' }>
const changedTerms =
  'اطلاعات سفارش تغییر کرده است. لطفاً خلاصهٔ به‌روز را دوباره بررسی کنید.'

export function CheckoutPage({
  orders,
  accountId,
}: {
  orders: OrderService
  accountId: string
}) {
  const { doctorId = '', packageId = '' } = useParams()
  const [params] = useSearchParams()
  const version = params.get('version') ?? ''
  const renewalOfId = params.get('renewal') ?? undefined
  const load = useCallback(
    (signal: AbortSignal) =>
      orders.review(
        accountId,
        { doctorId, packageId, version, renewalOfId },
        signal,
      ),
    [accountId, doctorId, orders, packageId, version, renewalOfId],
  )
  const { result, retry } = useStageQuery(load)
  const origin = usePatientLinkState()
  const back = (
    <ButtonLink
      variant="outline"
      to={
        renewalOfId
          ? subscriptionPath('renewal', renewalOfId)
          : packagePath(doctorId, packageId)
      }
      state={origin}
    >
      {renewalOfId ? 'بازبینی شرایط تمدید' : 'بازبینی جزئیات پکیج'}
    </ButtonLink>
  )
  if (result?.kind === 'denied')
    return (
      <div className="hf-orders">
        <Alert tone="warning" title="ادامهٔ ثبت سفارش در دسترس نیست">
          <p>
            {result.reason === 'terms-changed'
              ? changedTerms
              : result.reason === 'subscription-conflict'
                ? 'خرید دورهٔ دیگر با وضعیت فعلی اشتراک در دسترس نیست.'
                : denialText[result.reason]}
          </p>
        </Alert>
        {back}
      </div>
    )
  if (result?.kind !== 'ready')
    return (
      <OrderState
        kind={result?.kind}
        retry={retry}
        back={patientRoutes.orders.path}
        emptyTitle="پکیج برای ثبت سفارش در دسترس نیست"
      />
    )

  return (
    <ReviewOrder
      key={[doctorId, packageId, version, renewalOfId, accountId].join(':')}
      review={result.data}
      orders={orders}
      accountId={accountId}
      refresh={retry}
      back={back}
    />
  )
}

function ReviewOrder({
  review,
  orders,
  accountId,
  refresh,
  back,
}: {
  review: OrderReview
  orders: OrderService
  accountId: string
  refresh: () => void
  back: ReactNode
}) {
  const navigate = useNavigate()
  const { pending, run } = useOrderAction()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [issue, setIssue] = useState<CreationIssue>()
  const [recoveryFailed, setRecoveryFailed] = useState(false)
  const attempt = useRef<string>(undefined)
  const uncertain = issue?.kind === 'uncertain'

  function showOrder(
    data: Extract<CreateOrderResult, { kind: 'ready' }>['data'],
    created: boolean,
  ) {
    void navigate(orderPath('orderDetails', data.order.id), {
      replace: true,
      state: {
        createdOrderId: created ? data.order.id : undefined,
        existingOrderId: created ? undefined : data.order.id,
      },
    })
  }

  function confirm() {
    setDialogOpen(false)
    setIssue(undefined)
    const attemptId = (attempt.current ??= crypto.randomUUID())
    void run(
      (signal) => orders.create(accountId, attemptId, review, signal),
      (result) => {
        if (result.kind === 'ready') showOrder(result.data, result.created)
        else setIssue(result)
      },
      () => setIssue({ kind: 'uncertain' }),
    )
  }

  function recover() {
    const attemptId = attempt.current
    if (!attemptId) return
    setRecoveryFailed(false)
    void run(
      (signal) => orders.recover(accountId, attemptId, signal),
      (result) => {
        if (result.kind === 'ready') showOrder(result.data, true)
        else if (result.kind === 'unavailable') setIssue({ kind: 'network' })
        else setRecoveryFailed(true)
      },
      () => setRecoveryFailed(true),
    )
  }

  const reason = issue?.kind === 'denied' ? issue.reason : undefined
  return (
    <div className="hf-orders">
      <PurchaseSummary purchase={review.purchase} />
      <Card className="hf-order-section">
        <SectionHeader title="خلاصهٔ سفارش" />
        <p>
          مبلغ سفارش پس از ثبت روی همین نسخهٔ پکیج ثابت می‌ماند. روش پرداخت هنوز
          تعیین نشده است.
        </p>
        {review.placement === 'queued' && (
          <Alert tone="info">این پکیج برای دورهٔ بعد در صف قرار می‌گیرد.</Alert>
        )}
        <div className="hf-order-total">
          <span>قیمت پایهٔ پکیج</span>
          <strong>{formatToman(review.purchase.price.amount)}</strong>
        </div>
        {uncertain ? (
          <Alert
            tone="warning"
            announce="assertive"
            title="نتیجهٔ ثبت سفارش هنوز مشخص نیست"
          >
            <p>وضعیت همین تلاش را بررسی کنید.</p>
            {recoveryFailed && (
              <p role="status">بررسی انجام نشد. دوباره وضعیت را بررسی کنید.</p>
            )}
            <Button variant="outline" onClick={recover} loading={pending}>
              بررسی نتیجهٔ ثبت
            </Button>
          </Alert>
        ) : (
          <>
            {issue && (
              <Alert
                tone="warning"
                announce="polite"
                title="ثبت سفارش انجام نشد"
              >
                <p>
                  {reason === 'terms-changed'
                    ? changedTerms
                    : reason
                      ? reason === 'subscription-conflict'
                        ? 'خرید دورهٔ دیگر با وضعیت فعلی اشتراک در دسترس نیست.'
                        : denialText[reason]
                      : issue.kind === 'offline'
                        ? 'پس از اتصال اینترنت دوباره تلاش کنید.'
                        : issue.kind === 'forbidden'
                          ? 'نشست حساب شما در دسترس نیست.'
                          : 'می‌توانید دوباره تلاش کنید.'}
                </p>
              </Alert>
            )}
            {reason || issue?.kind === 'unavailable' ? (
              <Button variant="outline" onClick={refresh}>
                بازخوانی اطلاعات سفارش
              </Button>
            ) : (
              <Button
                onClick={() => setDialogOpen(true)}
                disabled={issue?.kind === 'forbidden'}
                loading={pending}
              >
                {pending ? 'در حال ثبت سفارش…' : 'ادامه برای تأیید سفارش'}
              </Button>
            )}
          </>
        )}
        {back}
      </Card>
      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="تأیید ثبت سفارش"
      >
        <div className="hf-order-confirmation">
          <p>
            {review.purchase.package.name} ·{' '}
            {formatToman(review.purchase.price.amount)}
          </p>
          <p>
            با تأیید، سفارش در حساب شما ثبت می‌شود. در این مرحله وجهی دریافت
            نمی‌شود.
          </p>
          <div className="hf-order-actions">
            <Button onClick={confirm}>تأیید و ثبت سفارش</Button>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              انصراف
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  )
}
