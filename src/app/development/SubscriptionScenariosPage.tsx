import { useState } from 'react'
import { Button, ButtonLink } from '@/components/ui/Actions'
import { Card, SectionHeader } from '@/components/ui/Surfaces'
import {
  subscriptionScenario,
  subscriptionScenarios as scenarios,
  type SubscriptionScenario,
} from './subscription-scenarios'

export default function SubscriptionScenariosPage({
  accountId,
  apply,
  reset,
}: {
  accountId?: string
  apply: (preview: SubscriptionScenario) => void
  reset: () => void
}) {
  const [selected, setSelected] = useState<keyof typeof scenarios>('active')
  return (
    <main className="hf-care" dir="rtl">
      <Card className="hf-care-prerequisite">
        <SectionHeader title="سناریوهای توسعهٔ مراقبت" />
        {accountId ? (
          <>
            <label htmlFor="care-scenario">سناریوی اشتراک</label>
            <select
              id="care-scenario"
              value={selected}
              onChange={(event) => {
                const value = event.target.value
                if (Object.hasOwn(scenarios, value))
                  setSelected(value as keyof typeof scenarios)
              }}
            >
              {Object.entries(scenarios).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
            <Button
              onClick={() => apply(subscriptionScenario(accountId, selected))}
            >
              مشاهدهٔ سناریو
            </Button>
            <Button variant="outline" onClick={reset}>
              بازنشانی سناریوی مراقبت
            </Button>
            <ButtonLink variant="outline" to="/__order-scenarios">
              شبیه‌سازی پرداخت سفارش
            </ButtonLink>
          </>
        ) : (
          <ButtonLink to="/auth">ورود به حساب ساختگی</ButtonLink>
        )}
      </Card>
    </main>
  )
}
