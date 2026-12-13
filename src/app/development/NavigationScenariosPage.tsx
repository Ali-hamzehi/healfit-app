import type { NavigationState } from '@/app/navigation-state'
import { resolveCareDestination } from '@/app/navigation-state'
import { patientRoutes } from '@/app/routes'
import { TextLink } from '@/components/ui/Actions'
import { FormField, Select } from '@/components/ui/Forms'
import { Card } from '@/components/ui/Surfaces'
import {
  isNavigationScenario,
  navigationScenario,
  navigationScenarios,
} from '@/mocks/navigation-scenarios'

const persianNumber = new Intl.NumberFormat('fa-IR')
const countLabel = (count?: number) =>
  count === undefined ? 'نامشخص' : persianNumber.format(count)

export default function NavigationScenariosPage({
  state,
  onChange,
}: {
  state: NavigationState
  onChange: (state: NavigationState) => void
}) {
  const careDestination = patientRoutes[resolveCareDestination(state.care)]

  return (
    <main className="app-viewport">
      <Card className="mx-auto max-w-lg space-y-4">
        <h1 className="text-page-title">سناریوهای توسعهٔ ناوبری</h1>
        <p className="text-body text-muted">
          سناریوهای ساختگی برای بررسی پوسته و مقصد سمت راست. انتخاب با بارگذاری
          دوباره پاک می‌شود.
        </p>
        <FormField label="وضعیت نمونه">
          {(field) => (
            <Select
              {...field}
              value={state.care}
              onChange={(event) => {
                const value = event.currentTarget.value
                if (isNavigationScenario(value))
                  onChange(navigationScenario(value))
              }}
            >
              {Object.entries(navigationScenarios).map(([id, scenario]) => (
                <option key={id} value={id}>
                  {scenario.label}
                </option>
              ))}
            </Select>
          )}
        </FormField>
        <dl className="space-y-2 text-body" aria-live="polite">
          <div className="flex flex-wrap gap-2">
            <dt>مقصد سمت راست</dt>
            <dd className="font-bold">{careDestination.title}</dd>
          </div>
          <div className="flex flex-wrap gap-2">
            <dt>اعلان خوانده‌نشده</dt>
            <dd>{countLabel(state.notificationUnreadCount)}</dd>
          </div>
          <div className="flex flex-wrap gap-2">
            <dt>پیام درمانی خوانده‌نشده</dt>
            <dd>{countLabel(state.careMessageUnreadCount)}</dd>
          </div>
        </dl>
        <div className="flex flex-wrap gap-4">
          <TextLink to={patientRoutes.home.path}>مشاهدهٔ پوسته</TextLink>
          <TextLink to={careDestination.path}>مشاهدهٔ مقصد سمت راست</TextLink>
        </div>
      </Card>
    </main>
  )
}
