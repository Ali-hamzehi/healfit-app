import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { FoundationPage } from '@/app/FoundationPage'

const DesignSystemPage = import.meta.env.DEV
  ? lazy(() => import('./design-system/DesignSystemPage'))
  : null

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<FoundationPage />} />
      {DesignSystemPage && (
        <Route
          path="/__design-system"
          element={
            <Suspense fallback={<p role="status">در حال بارگذاری…</p>}>
              <DesignSystemPage />
            </Suspense>
          }
        />
      )}
    </Routes>
  )
}
