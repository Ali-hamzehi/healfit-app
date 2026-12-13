import type {
  OrderView,
  PatientOrderStatus,
  PaymentStatus,
} from '@/services/orders'
import { patientOrderStatus } from '@/services/orders'
import type { StatusTone } from '@/components/ui/status-tones'

export const paymentText: Record<PaymentStatus, string> = {
  'awaiting-method': 'در انتظار پرداخت',
  pending: 'پرداخت در انتظار نتیجه',
  confirmed: 'پرداخت تأیید شد',
  unsuccessful: 'پرداخت ناموفق بود',
}

export function orderStatus(order: OrderView): {
  label: string
  tone: StatusTone
} {
  const status = patientOrderStatus(order)
  const labels: Record<
    PatientOrderStatus,
    { label: string; tone: StatusTone }
  > = {
    'awaiting-method': { label: paymentText['awaiting-method'], tone: 'info' },
    pending: { label: paymentText.pending, tone: 'warning' },
    confirmed: { label: paymentText.confirmed, tone: 'success' },
    unsuccessful: { label: paymentText.unsuccessful, tone: 'error' },
    cancelled: { label: 'سفارش لغو شد', tone: 'neutral' },
    expired: { label: 'سفارش منقضی شد', tone: 'neutral' },
  }
  return labels[status]
}
