export function FoundationPage() {
  return (
    <main className="app-viewport grid place-items-center">
      <section
        aria-labelledby="foundation-title"
        className="mx-auto w-full max-w-sm space-y-3 rounded-card bg-surface p-6 text-center"
      >
        <AppIcon alt="" className="mx-auto size-14 object-contain" />
        <h1 id="foundation-title" className="text-page-title text-burgundy">
          هیلفیت
        </h1>
        <p className="text-body text-muted">نسخهٔ پایهٔ اپلیکیشن بیماران</p>
      </section>
    </main>
  )
}
import { AppIcon } from '@/components/ui/Brand'
