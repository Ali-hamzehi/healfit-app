import {
  lazy,
  Suspense,
  useCallback,
  useLayoutEffect,
  useMemo,
  useState,
} from 'react'
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import { LoadingIndicator } from '@/components/feedback/Feedback'
import { HomePage } from '@/features/home/HomePage'
import { browserHome } from '@/mocks/mock-home'
import type { HomeService } from '@/services/home'
import { AppShell } from './AppShell'
import { DestinationPage, NotFoundPage } from './DestinationPage'
import { initialNavigationState } from './navigation-state'
import type { NavigationState } from './navigation-state'
import {
  authRoutes,
  matchPatientRoute,
  notFoundRoute,
  patientRoutes,
} from './routes'
import type { PatientRouteId } from './routes'
import { createBrowserAuthentication } from '@/mocks/mock-authentication'
import type { AuthenticationService } from '@/services/authentication'
import { useAuthState } from '@/features/authentication/auth-hooks'
import {
  authRedirect,
  intendedPatientPath,
} from '@/features/authentication/auth-routing'
import {
  MobilePage,
  VerificationPage,
} from '@/features/authentication/OtpPages'
import { ProfilePage } from '@/features/authentication/ProfilePage'
import { ConsentPage } from '@/features/authentication/ConsentPage'
import { AuthError, AuthSupport } from '@/features/authentication/AuthFeedback'
import { Button } from '@/components/ui/Actions'
import { DirectoryPage } from '@/features/doctors/DirectoryPage'
import { DoctorProfilePage } from '@/features/doctors/DoctorProfilePage'
import {
  CheckoutIntentPage,
  PackageDetailsPage,
} from '@/features/doctors/PackageDetailsPage'
import { ReferralFormPage } from '@/features/doctors/ReferralFormPage'
import {
  RecommendationsPage,
  ReferralStatusPage,
} from '@/features/doctors/ReferralResultsPage'
import { withReferralHome } from '@/features/home/referral-home'
import { createMockCatalog } from '@/mocks/mock-catalog'
import { createMockReferral, referralTabStorage } from '@/mocks/mock-referral'
import type { CatalogService, CatalogViewer } from '@/services/catalog'
import type { ReferralService } from '@/services/referral'
import type { DoctorPreview } from './development/DoctorScenariosPage'
import '@/features/doctors/doctors.css'

const DesignSystemPage = import.meta.env.DEV
  ? lazy(() => import('./design-system/DesignSystemPage'))
  : null

const NavigationScenariosPage = import.meta.env.DEV
  ? lazy(() => import('./development/NavigationScenariosPage'))
  : null

const HomeScenariosPage = import.meta.env.DEV
  ? lazy(() => import('./development/HomeScenariosPage'))
  : null
const DoctorScenariosPage = import.meta.env.DEV
  ? lazy(() => import('./development/DoctorScenariosPage'))
  : null

const routeIds = Object.keys(patientRoutes) as PatientRouteId[]

export function AppRoutes({
  authentication,
  home = browserHome,
  catalog: injectedCatalog,
  referral: injectedReferral,
}: {
  authentication?: AuthenticationService
  home?: HomeService
  catalog?: CatalogService
  referral?: ReferralService
} = {}) {
  const [navScenario, setNavScenario] = useState<{
    session: string
    navigation: NavigationState
  }>()
  const [homeScenario, setHomeScenario] = useState<{
    session: string
    service: HomeService
    showPhoto: boolean
    referral?: ReferralService
  }>()
  const [doctorScenario, setDoctorScenario] = useState<{
    session: string | undefined
    preview: DoctorPreview
  }>()
  const [resolvedNavigation, setResolvedNavigation] = useState<{
    session: string | undefined
    source: HomeService
    navigation?: NavigationState
  }>()
  const [service] = useState(
    () => authentication ?? createBrowserAuthentication(),
  )
  const state = useAuthState(service)
  const location = useLocation()
  const navigate = useNavigate()
  const route = matchPatientRoute(location.pathname)
  const restoreContext =
    route === patientRoutes.packageCheckout ||
    route === patientRoutes.referralStatus ||
    route === patientRoutes.referralRecommendations
  const intended = intendedPatientPath(
    location.state?.intended ??
      location.pathname + (restoreContext ? location.search : ''),
  )
  const redirect = authRedirect(
    location.pathname,
    state,
    service,
    intended,
    location.state?.editProfile === true,
  )
  const account = state.kind === 'session' ? state.account : undefined
  const accountId = account?.id
  const session =
    state.kind === 'session'
      ? state.account.id + ':' + state.expiresAt
      : undefined
  const currentAccount = useCallback(() => {
    const active = service.resolveAccount()
    return active && service.resolveOnboarding(active) === 'complete'
      ? active.id
      : undefined
  }, [service])
  const [defaultCatalog] = useState(
    () =>
      injectedCatalog ??
      createMockCatalog({
        delay: 160,
        problem: () => (navigator.onLine ? undefined : 'offline'),
      }),
  )
  const [defaultReferral] = useState(
    () =>
      injectedReferral ??
      createMockReferral({
        currentAccount,
        delay: 200,
        storage: referralTabStorage(),
        online: () => navigator.onLine,
      }),
  )
  const discoveryPreview =
    import.meta.env.DEV && doctorScenario?.session === session
      ? doctorScenario?.preview
      : undefined
  const catalog = discoveryPreview?.catalog ?? defaultCatalog
  const viewer = useMemo<CatalogViewer>(
    () => (accountId ? { kind: 'patient', accountId } : { kind: 'guest' }),
    [accountId],
  )
  const preview =
    import.meta.env.DEV && session && homeScenario?.session === session
      ? homeScenario
      : undefined
  const referral =
    discoveryPreview?.referral ?? preview?.referral ?? defaultReferral
  const homeSource = preview?.service ?? home
  const homeService = useMemo(
    () => withReferralHome(homeSource, referral),
    [homeSource, referral],
  )
  const updateNavigation = useCallback(
    (navigation: NavigationState | undefined) => {
      setResolvedNavigation({ session, source: homeService, navigation })
    },
    [homeService, session],
  )
  const navigation =
    import.meta.env.DEV && session && navScenario?.session === session
      ? navScenario.navigation
      : resolvedNavigation?.session === session &&
          resolvedNavigation?.source === homeService
        ? resolvedNavigation.navigation
        : account && homeService.navigationFor(account.id)
  const renewal = account?.consents.some(
    ({ type, accepted }) => type !== 'marketing' && accepted,
  )

  useLayoutEffect(() => service.refreshSession(), [location.pathname, service])

  function authBack() {
    if (route === authRoutes.verify) service.editPhone()
    else if (route === authRoutes.consent && !renewal) {
      void navigate(authRoutes.profile.path, {
        replace: true,
        state: { intended, editProfile: true },
      })
    } else {
      service.signOut()
    }
  }

  return (
    <Routes>
      <Route
        element={
          redirect ? (
            <Navigate
              to={redirect}
              replace
              state={{ intended, authTransition: true }}
            />
          ) : (
            <AppShell
              state={
                state.kind === 'guest' && route.public
                  ? initialNavigationState
                  : navigation
              }
              authBack={
                route === authRoutes.verify ||
                route === authRoutes.profile ||
                route === authRoutes.consent
                  ? authBack
                  : undefined
              }
              authTitle={
                route === authRoutes.consent && renewal
                  ? 'نسخه جدید قوانین و حریم خصوصی'
                  : undefined
              }
            />
          )
        }
      >
        <Route
          path={authRoutes.mobile.path}
          element={
            state.kind === 'guest' ? (
              <MobilePage
                service={service}
                phone={state.phone}
                expired={state.expired}
              />
            ) : null
          }
        />
        <Route
          path={authRoutes.verify.path}
          element={
            state.kind === 'guest' && state.challenge ? (
              <VerificationPage service={service} challenge={state.challenge} />
            ) : null
          }
        />
        <Route
          path={authRoutes.profile.path}
          element={
            account ? (
              <ProfilePage
                key={account.id}
                service={service}
                initial={account.profile}
                onContinue={() => {
                  void navigate(authRoutes.consent.path, {
                    replace: true,
                    state: { intended },
                  })
                }}
              />
            ) : null
          }
        />
        <Route
          path={authRoutes.consent.path}
          element={
            account ? (
              <ConsentPage
                key={account.id}
                service={service}
                account={account}
              />
            ) : null
          }
        />
        <Route
          path={authRoutes.restricted.path}
          element={
            <div className="hf-auth-body">
              <AuthError reason="restricted" />
              <AuthSupport />
              <Button variant="outline" onClick={service.signOut}>
                بازگشت به ورود
              </Button>
            </div>
          }
        />
        {routeIds.map((id) => (
          <Route
            key={id}
            path={patientRoutes[id].path}
            element={
              id === 'home' ? (
                account && (
                  <HomePage
                    key={session}
                    account={account}
                    service={homeService}
                    onExpired={service.expireSession}
                    onNavigation={updateNavigation}
                    showPhoto={preview?.showPhoto}
                  />
                )
              ) : id === 'doctors' ? (
                <DirectoryPage catalog={catalog} />
              ) : id === 'doctorProfile' ? (
                <DoctorProfilePage catalog={catalog} viewer={viewer} />
              ) : id === 'packageDetails' ? (
                <PackageDetailsPage catalog={catalog} viewer={viewer} />
              ) : id === 'packageCheckout' ? (
                <CheckoutIntentPage catalog={catalog} viewer={viewer} />
              ) : id === 'doctorReferral' ? (
                accountId && (
                  <ReferralFormPage
                    key={session}
                    accountId={accountId}
                    service={referral}
                  />
                )
              ) : id === 'referralStatus' ? (
                accountId && (
                  <ReferralStatusPage
                    key={session}
                    accountId={accountId}
                    service={referral}
                  />
                )
              ) : id === 'referralRecommendations' ? (
                accountId && (
                  <RecommendationsPage
                    key={session}
                    accountId={accountId}
                    service={referral}
                    catalog={catalog}
                  />
                )
              ) : (
                <DestinationPage
                  destination={id}
                  onSignOut={id === 'account' ? service.signOut : undefined}
                />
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
                state={navigation ?? initialNavigationState}
                onChange={(navigation) => {
                  if (session) setNavScenario({ session, navigation })
                }}
              />
            </Suspense>
          }
        />
      )}
      {HomeScenariosPage && (
        <Route
          path="/__home-scenarios"
          element={
            <Suspense fallback={<LoadingIndicator />}>
              <HomeScenariosPage
                available={Boolean(session && !redirect)}
                onPreview={(service, showPhoto, waitingReferral) => {
                  if (session && !redirect) {
                    setNavScenario(undefined)
                    setDoctorScenario(undefined)
                    setHomeScenario({
                      session,
                      service,
                      showPhoto,
                      referral: waitingReferral
                        ? createMockReferral({
                            currentAccount,
                            seed: (owner) =>
                              owner === accountId
                                ? { id: 'ref-demo-01', status: 'under-review' }
                                : undefined,
                          })
                        : undefined,
                    })
                    void navigate(patientRoutes.home.path)
                  }
                }}
                onReset={() => {
                  setHomeScenario(undefined)
                  setNavScenario(undefined)
                  void navigate(patientRoutes.home.path)
                }}
              />
            </Suspense>
          }
        />
      )}
      {DoctorScenariosPage && (
        <Route
          path="/__doctor-scenarios"
          element={
            <Suspense fallback={<LoadingIndicator />}>
              <DoctorScenariosPage
                accountId={currentAccount()}
                currentAccount={currentAccount}
                onPreview={(preview) => {
                  setHomeScenario(undefined)
                  setNavScenario(undefined)
                  setDoctorScenario({ session, preview })
                  void navigate(preview.path)
                }}
                onReset={() => {
                  setDoctorScenario(undefined)
                  void navigate(patientRoutes.doctors.path)
                }}
              />
            </Suspense>
          }
        />
      )}
    </Routes>
  )
}
