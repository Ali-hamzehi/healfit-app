import { Card } from '@/components/ui/Surfaces'
import { legacyManualHomeOrder } from '@/mocks/home-fixtures'
import { formatToman } from '@/utils/localization'

export default function LegacyOrderPage({
  cancellation,
}: {
  cancellation: boolean
}) {
  return (
    <Card className="hf-orders">
      <h2 className="text-section">نمونهٔ قدیمی سفارش</h2>
      <p>
        <bdi dir="ltr">{legacyManualHomeOrder.id}</bdi> ·{' '}
        {formatToman(legacyManualHomeOrder.amountToman)}
      </p>
      <p>
        {cancellation
          ? 'عملیات لغو سفارش در این مرحله در دسترس نیست. سفارش تغییری نکرده است.'
          : 'این سابقه نمونهٔ قدیمی خانه است. روش پرداخت جدید در انتظار تصمیم محصول است.'}
      </p>
    </Card>
  )
}
