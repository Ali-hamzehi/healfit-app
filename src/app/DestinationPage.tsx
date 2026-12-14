import { Card } from '@/components/ui/Surfaces'

export function DestinationPage() {
  return (
    <Card className="hf-placeholder">
      <h2 className="text-section">نمای موقت</h2>
      <p className="text-body text-muted">
        طراحی بصری بخش آموزش به مرحلهٔ بعدی طراحی موکول شده است.
      </p>
    </Card>
  )
}

export function NotFoundPage() {
  return (
    <Card className="hf-placeholder">
      <p className="text-body text-muted">
        این نشانی در دسترس نیست. از دکمهٔ بازگشت یا ناوبری اصلی استفاده کنید.
      </p>
    </Card>
  )
}
