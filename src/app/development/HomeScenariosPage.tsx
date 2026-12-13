import { useState } from 'react'
import { Button, TextLink } from '@/components/ui/Actions'
import { FormField, Select } from '@/components/ui/Forms'
import { Card } from '@/components/ui/Surfaces'
import { authRoutes } from '@/app/routes'
import type { HomeService } from '@/services/home'
import {
  createHomeScenario,
  homeConditions,
  homeScenarioNames,
} from './home-scenarios'

function hasKey<T extends object>(
  record: T,
  key: string,
): key is keyof T & string {
  return Object.hasOwn(record, key)
}

export default function HomeScenariosPage({
  available,
  onPreview,
  onReset,
}: {
  available: boolean
  onPreview: (
    service: HomeService,
    showPhoto: boolean,
    waitingReferral: boolean,
    legacyOrder: boolean,
  ) => void
  onReset: () => void
}) {
  const [scenario, setScenario] =
    useState<keyof typeof homeScenarioNames>('active')
  const [condition, setCondition] =
    useState<keyof typeof homeConditions>('ready')

  return (
    <main className="app-viewport">
      <Card className="mx-auto max-w-lg space-y-4">
        <h1 className="text-page-title">سناریوهای توسعهٔ خانه</h1>
        <p className="text-body text-muted">
          برای مشاهده، ابتدا با یک حساب ساختگی وارد شوید و ثبت‌نام را کامل کنید.
          انتخاب با بارگذاری دوباره پاک می‌شود.
        </p>
        {available ? (
          <>
            <FormField label="وضعیت خانه">
              {(field) => (
                <Select
                  {...field}
                  value={scenario}
                  onChange={(event) => {
                    const key = event.currentTarget.value
                    if (hasKey(homeScenarioNames, key)) setScenario(key)
                  }}
                >
                  {Object.entries(homeScenarioNames).map(([id, name]) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </Select>
              )}
            </FormField>
            <FormField label="وضعیت فنی یا دادهٔ نمونه">
              {(field) => (
                <Select
                  {...field}
                  value={condition}
                  onChange={(event) => {
                    const key = event.currentTarget.value
                    if (hasKey(homeConditions, key)) setCondition(key)
                  }}
                >
                  {Object.entries(homeConditions).map(([id, name]) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </Select>
              )}
            </FormField>
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={() =>
                  onPreview(
                    createHomeScenario(scenario, condition),
                    condition !== 'missing-image',
                    scenario === 'awaiting-recommendation',
                    scenario === 'unpaid' || scenario === 'payment-review',
                  )
                }
              >
                مشاهدهٔ خانه
              </Button>
              <Button variant="outline" onClick={onReset}>
                بازگشت به وضعیت حساب
              </Button>
            </div>
          </>
        ) : (
          <TextLink to={authRoutes.mobile.path}>ادامهٔ ورود یا ثبت‌نام</TextLink>
        )}
      </Card>
    </main>
  )
}
