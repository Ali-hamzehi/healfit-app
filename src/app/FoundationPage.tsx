export function FoundationPage() {
  return (
    <main className="app-viewport grid place-items-center">
      <section
        aria-labelledby="foundation-title"
        className="mx-auto w-full max-w-sm space-y-3 rounded-card bg-surface p-6 text-center"
      >
        <img
          src={`${import.meta.env.BASE_URL}assets/brand/apple-icon.webp`}
          alt=""
          className="mx-auto size-14 object-contain"
        />
        <h1
          id="foundation-title"
          className="text-2xl leading-9 font-bold text-burgundy"
        >
          هیلفیت
        </h1>
        <p className="text-sm leading-[1.375rem] text-muted">
          نسخهٔ پایهٔ اپلیکیشن بیماران
        </p>
      </section>
    </main>
  )
}
