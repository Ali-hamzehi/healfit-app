import { AppIcon } from '@/components/ui/Brand'
import { Card } from '@/components/ui/Surfaces'

export function FoundationPage() {
  return (
    <Card className="space-y-3 p-6">
      <AppIcon alt="" />
      <h1
        id="patient-page-title"
        className="text-page-title text-burgundy"
        tabIndex={-1}
      >
        هیلفیت
      </h1>
      <p className="text-body text-muted">نسخهٔ پایهٔ اپلیکیشن بیماران</p>
    </Card>
  )
}
