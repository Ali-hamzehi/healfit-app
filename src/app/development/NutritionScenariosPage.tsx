import { useState } from 'react'
import { Button, ButtonLink } from '@/components/ui/Actions'
import { FormField, Select } from '@/components/ui/Forms'
import { Card } from '@/components/ui/Surfaces'
import {
  nutritionScenario,
  nutritionScenarios,
  type NutritionScenarioId,
  type NutritionScenario,
} from './nutrition-scenarios'

export default function NutritionScenariosPage({
  owner,
  onPreview,
}: {
  owner?: string
  onPreview: (scenario: NutritionScenario) => void
}) {
  const [selected, setSelected] = useState<NutritionScenarioId>('library')
  return (
    <main className="app-viewport">
      <Card className="mx-auto max-w-lg space-y-4">
        <h1 className="text-page-title">سناریوهای توسعهٔ برنامهٔ غذایی</h1>
        <p>اسناد، رویدادهای انتشار و فراخوانی در این ابزار ساختگی‌اند.</p>
        {owner ? (
          <>
            <FormField label="سناریوی برنامهٔ غذایی">
              {(field) => (
                <Select
                  {...field}
                  value={selected}
                  onChange={(event) => {
                    if (Object.hasOwn(nutritionScenarios, event.target.value))
                      setSelected(event.target.value as NutritionScenarioId)
                  }}
                >
                  {Object.entries(nutritionScenarios).map(([id, name]) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </Select>
              )}
            </FormField>
            <Button
              onClick={() => onPreview(nutritionScenario(owner, selected))}
            >
              باز کردن سناریوی برنامه
            </Button>
          </>
        ) : (
          <ButtonLink to="/auth">ورود با حساب نمونه</ButtonLink>
        )}
      </Card>
    </main>
  )
}
