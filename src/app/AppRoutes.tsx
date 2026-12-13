import { lazy, Suspense, useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import { LoadingIndicator } from '@/components/feedback/Feedback'
import { FoundationPage } from '@/app/FoundationPage'
import { AppShell } from './AppShell'
import { DestinationPage, NotFoundPage } from './DestinationPage'
import { initialNavigationState } from './navigation-state'
import { notFoundRoute, patientRoutes } from './routes'
import type { PatientRouteId } from './routes'

const DesignSystemPage = import.meta.env.DEV
  ? lazy(() => import('./design-system/DesignSystemPage'))
  : null

const NavigationScenariosPage = import.meta.env.DEV
  ? lazy(() => import('./development/NavigationScenariosPage'))
  : null

const routeIds = Object.keys(patientRoutes) as PatientRouteId[]

export function AppRoutes() {
  const [navigation, setNavigation] = useState(initialNavigationState)

  return (
    <Routes>
      <Route element={<AppShell state={navigation} />}>
        {routeIds.map((id) => (
          <Route
            key={id}
            path={patientRoutes[id].path}
            element={
              id === 'home' ? (
                <FoundationPage />
              ) : (
                <DestinationPage destination={id} />
              )
            }
          />
        ))}
        <Route path={notFoundRoute.path} element={<NotFoundPage />} />
      </Route>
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
      {NavigationScenariosPage && (
        <Route
          path="/__navigation"
          element={
            <Suspense fallback={<LoadingIndicator />}>
              <NavigationScenariosPage
                state={navigation}
                onChange={setNavigation}
              />
            </Suspense>
          }
        />
      )}
    </Routes>
  )
}
