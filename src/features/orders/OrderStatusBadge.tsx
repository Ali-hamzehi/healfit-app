import { StatusBadge } from '@/components/ui/StatusBadge'
import type { OrderView } from '@/services/orders'
import { orderStatus } from './order-copy'

export function OrderStatusBadge({ entry }: { entry: OrderView }) {
  const { tone, label } = orderStatus(entry)
  return <StatusBadge tone={tone}>{label}</StatusBadge>
}
