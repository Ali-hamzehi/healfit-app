import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  matchPath,
  useNavigate,
} from 'react-router-dom'
import { LoadingIndicator } from '@/components/feedback/Feedback'
import type { PDFWorker } from 'pdfjs-dist'
import { HomePage } from '@/features/home/HomePage'
import { browserHome } from '@/mocks/mock-home'
import type { HomeService } from '@/services/home'
import { AppShell } from './AppShell'
import { DestinationPage, NotFoundPage } from './DestinationPage'
import { initialNavigationState } from './navigation-state'
import type { NavigationState } from './navigation-state'
import {
  authRoutes,
  isMedicalDestination,
  isMedicalRoute,
  isNutritionDestination,
  isNutritionRoute,
  isOrderRecordRoute,
  matchPatientRoute,
  notFoundRoute,
  orderPath,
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
import { PackageDetailsPage } from '@/features/doctors/PackageDetailsPage'
import { ReferralFormPage } from '@/features/doctors/ReferralFormPage'
import {
  RecommendationsPage,
  ReferralStatusPage,
} from '@/features/doctors/ReferralResultsPage'
import { withReferralHome } from '@/features/home/referral-home'
import { withOrderHome } from '@/features/home/order-home'
import { CheckoutPage } from '@/features/orders/CheckoutPage'
import {
  OrderDetailsPage,
  OrderHistoryPage,
} from '@/features/orders/OrderPages'
import { createMockCatalog } from '@/mocks/mock-catalog'
import { createMockReferral } from '@/mocks/mock-referral'
import { mockTabStorage } from '@/mocks/mock-request'
import { legacyManualHomeOrder } from '@/mocks/home-fixtures'
import { createMockOrderStore } from '@/mocks/order-store'
import {
  createMockOrders,
  defaultOrderPolicy,
  type MockOrderPolicy,
} from '@/mocks/mock-orders'
import type { CatalogService, CatalogViewer } from '@/services/catalog'
import type { ReferralService } from '@/services/referral'
import type { DoctorPreview } from './development/DoctorScenariosPage'
import type { DevOrderCase } from './development/mock-payment-outcomes'
import '@/features/doctors/doctors.css'
import '@/features/orders/orders.css'
import {
  createMockSubscriptions,
  periodPlacement,
} from '@/mocks/mock-subscriptions'
import {
  fixtureNearExpiryDays,
  homeSubscriptionClock,
  subscriptionsFor,
} from '@/mocks/subscription-fixtures'
import { withSubscriptionHome } from '@/features/home/subscription-home'
import {
  ClinicalPlaceholder,
  MyCarePage,
  RenewalPage,
  SubscriptionDetailsPage,
  SubscriptionHistoryPage,
} from '@/features/subscriptions/SubscriptionPages'
import { isCurrentTreatment } from '@/services/subscriptions'
import type { SubscriptionScenario } from './development/SubscriptionScenariosPage'
import type { MedicalScenario } from './development/MedicalScenariosPage'
import {
  createBrowserMedicalMemory,
  createMedicalMemory,
  readMedicalProgress,
} from '@/mocks/medical-memory'
import { createMockMedicalRecords } from '@/mocks/mock-medical-records'
import { createNutritionMemory } from '@/mocks/nutrition-memory'
import { createMockNutrition } from '@/mocks/mock-nutrition'
import type { NutritionScenario } from './development/NutritionScenariosPage'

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
const OrderScenariosPage = import.meta.env.DEV
  ? lazy(() => import('./development/OrderScenariosPage'))
  : null
const LegacyOrderPage = import.meta.env.DEV
  ? lazy(() => import('./development/LegacyOrderPage'))
  : null
const SubscriptionScenariosPage = import.meta.env.DEV
  ? lazy(() => import('./development/SubscriptionScenariosPage'))
  : null
const MedicalScenariosPage = import.meta.env.DEV
  ? lazy(() => import('./development/MedicalScenariosPage'))
  : null
const NutritionScenariosPage = import.meta.env.DEV
  ? lazy(() => import('./development/NutritionScenariosPage'))
  : null
const NutritionRoute = lazy(() =>
  import('@/features/nutrition/NutritionPages').then(({ NutritionRoute }) => ({
    default: NutritionRoute,
  })),
)

const MedicalRoute = lazy(() =>
  import('@/features/medical-records/MedicalPages').then(
    ({ MedicalRoute }) => ({ default: MedicalRoute }),
  ),
)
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
    legacyOrder: boolean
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
    route === patientRoutes.referralRecommendations ||
    isOrderRecordRoute(route) ||
    route === patientRoutes.renewal ||
    isMedicalRoute(route) ||
    isNutritionRoute(route) ||
    route === patientRoutes.careConversation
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
        storage: mockTabStorage(),
        online: () => navigator.onLine,
      }),
  )
  const discoveryPreview =
    import.meta.env.DEV && doctorScenario?.session === session
      ? doctorScenario?.preview
      : undefined
  const catalog = discoveryPreview?.catalog ?? defaultCatalog
  const [orderStore] = useState(() =>
    createMockOrderStore(mockTabStorage(), import.meta.env.DEV),
  )
  const [orderCase, setOrderCase] = useState<{
    accountId: string
    kind: DevOrderCase
  }>()
  const [careScenario, setCareScenario] = useState<{
    session: string
    scenario: SubscriptionScenario
  }>()
  const [medicalScenario, setMedicalScenario] = useState<{
    session: string
    scenario: MedicalScenario
  }>()
  const [defaultMedicalMemory] = useState(createBrowserMedicalMemory)
  const [defaultNutritionMemory] = useState(createNutritionMemory)
  const [nutritionScenario, setNutritionScenario] = useState<{
    session: string
    scenario: NutritionScenario
  }>()
  const nutritionPreview =
    import.meta.env.DEV && session && nutritionScenario?.session === session
      ? nutritionScenario.scenario
      : undefined
  const nutritionMemory = nutritionPreview?.memory ?? defaultNutritionMemory
  const medicalPreview =
    import.meta.env.DEV && session && medicalScenario?.session === session
      ? medicalScenario.scenario
      : undefined
  const medicalVersion = medicalPreview?.consentVersion ?? 'v1'
  const carePreview =
    nutritionPreview?.care ??
    medicalPreview?.care ??
    (import.meta.env.DEV && session && careScenario?.session === session
      ? careScenario.scenario
      : undefined)
  const medicalMemory = useMemo(
    () =>
      medicalPreview?.memory ??
      (carePreview ? createMedicalMemory() : defaultMedicalMemory),
    [carePreview, defaultMedicalMemory, medicalPreview],
  )
  const careClock = carePreview?.now ?? homeSubscriptionClock
  const seedSubscriptions = useCallback(
    (owner: string) =>
      carePreview && owner === accountId
        ? carePreview.records
        : subscriptionsFor(owner),
    [accountId, carePreview],
  )
  const subscriptions = useMemo(
    () =>
      createMockSubscriptions({
        store: orderStore,
        currentAccount,
        now: () => careClock,
        nearExpiryDays: fixtureNearExpiryDays,
        delay: 120,
        online: () => navigator.onLine,
        seed: seedSubscriptions,
        failOnce: import.meta.env.DEV && carePreview?.networkOnce,
        medicalProgress: (period) =>
          readMedicalProgress(medicalMemory, period, medicalVersion),
        nutritionActivity: nutritionMemory.activity,
      }),
    [
      careClock,
      carePreview,
      currentAccount,
      medicalMemory,
      medicalVersion,
      orderStore,
      nutritionMemory,
      seedSubscriptions,
    ],
  )
  const nutrition = useMemo(
    () =>
      createMockNutrition({
        subscriptions,
        currentAccount,
        memory: nutritionMemory,
        now: () => careClock,
        online: () => !nutritionPreview?.offline && navigator.onLine,
        legacyRecord: ({ owner, subscriptionId }) =>
          seedSubscriptions(owner).find(({ id }) => id === subscriptionId),
        loadFile: async (mime, signal) =>
          (
            await import('@/mocks/nutrition-fixtures')
          ).fetchSyntheticNutritionFile(mime, signal),
        delay: 120,
        fault: nutritionPreview?.fault,
      }),
    [
      careClock,
      currentAccount,
      nutritionMemory,
      nutritionPreview,
      seedSubscriptions,
      subscriptions,
    ],
  )
  // Keep the initialized parser available for offline navigation in this session.
  const nutritionWorker = useRef<PDFWorker | null>(null)
  useEffect(() => {
    const unsubscribe = nutritionMemory.watch(nutrition.clearFiles)
    return () => {
      unsubscribe()
      nutrition.clearFiles()
      nutritionWorker.current?.destroy()
      nutritionWorker.current = null
    }
  }, [nutrition, nutritionMemory, session])
  const medical = useMemo(() => {
    let injected = false
    return createMockMedicalRecords({
      memory: medicalMemory,
      currentAccount,
      subscriptions,
      now: () => careClock,
      consentVersion: medicalVersion,
      delay: medicalPreview ? 200 : 120,
      uploadDelay: medicalPreview ? 1400 : 360,
      offline: () => !navigator.onLine,
      profile: (owner) => {
        const signedIn = service.resolveAccount()
        return signedIn?.id === owner ? signedIn.profile : undefined
      },
      problem: import.meta.env.DEV
        ? (operation) => {
            const fault = medicalPreview?.failure
            if (!injected && fault?.[0] === operation) {
              injected = true
              return fault[1]
            }
          }
        : undefined,
    })
  }, [
    careClock,
    currentAccount,
    medicalMemory,
    medicalPreview,
    medicalVersion,
    service,
    subscriptions,
  ])
  const orderPolicy = useMemo<MockOrderPolicy>(
    () => ({
      ...defaultOrderPolicy,
      reservePeriod: (owner, area) =>
        periodPlacement(subscriptions.overview(owner)?.periods ?? [], area),
      renewalRecord: (owner, id, area) => {
        const period = subscriptions
          .overview(owner)
          ?.periods.find((entry) => entry.id === id)
        if (
          period?.purchase.doctor.areaId !== area ||
          (!isCurrentTreatment(period.status) && period.status !== 'expired')
        )
          return
        return period.record.status === 'complete' ||
          period.record.status === 'submitted'
          ? period.record
          : { status: 'unavailable' }
      },
      ...(import.meta.env.DEV && {
        cancellation: (order, payment) => {
          if (
            orderCase?.accountId === order.accountId &&
            orderCase.kind === 'no-cancellation'
          )
            return false
          return defaultOrderPolicy.cancellation?.(order, payment) ?? false
        },
        hasActiveArea: (owner, areaId) =>
          areaId === 'clinical' &&
          orderCase?.accountId === owner &&
          orderCase.kind === 'queued',
      }),
    }),
    [orderCase, subscriptions],
  )
  const orders = useMemo(() => {
    let injected = false
    return createMockOrders({
      catalog,
      currentAccount,
      store: orderStore,
      policy: orderPolicy,
      now: () => careClock,
      delay: 120,
      online: () => navigator.onLine,
      creationProblem: import.meta.env.DEV
        ? () => {
            if (
              injected ||
              !orderCase ||
              orderCase.accountId !== currentAccount()
            )
              return
            injected = true
            if (orderCase.kind === 'creation-failed') return 'network'
            if (orderCase.kind === 'creation-uncertain') return 'uncertain'
          }
        : undefined,
    })
  }, [careClock, catalog, currentAccount, orderCase, orderPolicy, orderStore])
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
  const homeService = useMemo(() => {
    const base = withReferralHome(homeSource, referral)
    return withOrderHome(
      homeSource === browserHome
        ? withSubscriptionHome(base, subscriptions)
        : base,
      orders,
    )
  }, [homeSource, orders, referral, subscriptions])
  const showLegacyOrder =
    import.meta.env.DEV &&
    preview?.legacyOrder &&
    new URLSearchParams(location.search).get('order') ===
      legacyManualHomeOrder.id
  const updateNavigation = useCallback(
    (navigation: NavigationState | undefined) => {
      setResolvedNavigation({ session, source: homeService, navigation })
    },
    [homeService, session],
  )
  const derivedNavigation = account && homeService.navigationFor(account.id)
  const navigation =
    import.meta.env.DEV && session && navScenario?.session === session
      ? navScenario.navigation
      : resolvedNavigation?.session === session &&
          resolvedNavigation?.source === homeService
        ? !resolvedNavigation.navigation ||
          homeSource !== browserHome ||
          route === patientRoutes.home
          ? resolvedNavigation.navigation
          : {
              ...resolvedNavigation.navigation,
              care:
                derivedNavigation?.care ?? resolvedNavigation.navigation.care,
            }
        : derivedNavigation
  const detailsId = matchPath(
    patientRoutes.subscriptionDetails.path,
    location.pathname,
  )?.params.subscriptionId
  const detailsStatus =
    accountId && detailsId
      ? subscriptions
          .overview(accountId)
          ?.periods.find(({ id }) => id === detailsId)?.status
      : undefined
  const pageTitle =
    detailsStatus === 'expired'
      ? 'دوره شما به پایان رسیده است'
      : route === patientRoutes.medicalRecord &&
          new URLSearchParams(location.search).has('record')
        ? 'تکمیل پرونده پزشکی'
        : undefined
  const careProps = accountId && { accountId, service: subscriptions }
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
              pageTitle={pageTitle}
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
                accountId && (
                  <CheckoutPage
                    key={session}
                    orders={orders}
                    accountId={accountId}
                  />
                )
              ) : id === 'care' ? (
                careProps && <MyCarePage key={session} {...careProps} />
              ) : id === 'history' ? (
                careProps && (
                  <SubscriptionHistoryPage key={session} {...careProps} />
                )
              ) : id === 'subscriptionDetails' ? (
                careProps && (
                  <SubscriptionDetailsPage key={session} {...careProps} />
                )
              ) : id === 'renewal' ? (
                careProps && (
                  <RenewalPage
                    key={session}
                    {...careProps}
                    catalog={catalog}
                    orders={orders}
                  />
                )
              ) : isMedicalDestination(id) ? (
                accountId && (
                  <Suspense
                    fallback={
                      <LoadingIndicator label="در حال دریافت اطلاعات پرونده…" />
                    }
                  >
                    <MedicalRoute
                      key={session}
                      owner={accountId}
                      service={medical}
                      destination={id}
                    />
                  </Suspense>
                )
              ) : isNutritionDestination(id) ? (
                accountId && (
                  <Suspense fallback={<LoadingIndicator />}>
                    <NutritionRoute
                      key={session}
                      owner={accountId}
                      service={nutrition}
                      destination={id}
                      worker={nutritionWorker}
                    />
                  </Suspense>
                )
              ) : id === 'careConversation' ? (
                careProps && (
                  <ClinicalPlaceholder
                    key={session}
                    {...careProps}
                    destination={id}
                  />
                )
              ) : id === 'orders' ? (
                accountId && (
                  <OrderHistoryPage
                    key={session}
                    orders={orders}
                    accountId={accountId}
                  />
                )
              ) : id === 'orderDetails' ||
                id === 'payment' ||
                id === 'cancelOrder' ? (
                accountId &&
                (LegacyOrderPage && showLegacyOrder ? (
                  <Suspense fallback={<LoadingIndicator />}>
                    <LegacyOrderPage cancellation={id === 'cancelOrder'} />
                  </Suspense>
                ) : (
                  <OrderDetailsPage
                    key={session}
                    orders={orders}
                    subscriptions={subscriptions}
                    accountId={accountId}
                    cancellation={id === 'cancelOrder'}
                  />
                ))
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
                onPreview={(
                  service,
                  showPhoto,
                  waitingReferral,
                  legacyOrder,
                ) => {
                  if (session && !redirect) {
                    setCareScenario(undefined)
                    setMedicalScenario(undefined)
                    setNutritionScenario(undefined)
                    setNavScenario(undefined)
                    setDoctorScenario(undefined)
                    setHomeScenario({
                      session,
                      service,
                      showPhoto,
                      legacyOrder,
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
                  setCareScenario(undefined)
                  setMedicalScenario(undefined)
                  setNutritionScenario(undefined)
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
      {OrderScenariosPage && (
        <Route
          path="/__order-scenarios"
          element={
            <Suspense fallback={<LoadingIndicator />}>
              <OrderScenariosPage
                accountId={currentAccount()}
                orders={orders}
                store={orderStore}
                policy={orderPolicy}
                now={() => new Date(careClock)}
                currentAccount={currentAccount}
                onCheckout={(kind, path) => {
                  const owner = currentAccount()
                  if (!owner) return
                  setHomeScenario(undefined)
                  setDoctorScenario(undefined)
                  setNavScenario(undefined)
                  setOrderCase({ accountId: owner, kind })
                  setNutritionScenario(undefined)
                  void navigate(path)
                }}
                onOpenOrder={(id) =>
                  void navigate(orderPath('orderDetails', id))
                }
              />
            </Suspense>
          }
        />
      )}
      {SubscriptionScenariosPage && (
        <Route
          path="/__subscription-scenarios"
          element={
            <Suspense fallback={<LoadingIndicator />}>
              <SubscriptionScenariosPage
                accountId={currentAccount()}
                apply={(scenario) => {
                  if (!session || !currentAccount()) return
                  setHomeScenario(undefined)
                  setNavScenario(undefined)
                  setDoctorScenario(undefined)
                  setOrderCase(undefined)
                  setMedicalScenario(undefined)
                  setCareScenario({ session, scenario })
                  setNutritionScenario(undefined)
                  void navigate(scenario.path)
                }}
                reset={() => {
                  setCareScenario(undefined)
                  setNutritionScenario(undefined)
                  void navigate(patientRoutes.care.path)
                }}
              />
            </Suspense>
          }
        />
      )}
      {NutritionScenariosPage && (
        <Route
          path="/__nutrition-scenarios"
          element={
            <Suspense fallback={<LoadingIndicator />}>
              <NutritionScenariosPage
                owner={currentAccount()}
                onPreview={(scenario) => {
                  if (!session || !currentAccount()) return
                  setCareScenario(undefined)
                  setMedicalScenario(undefined)
                  setHomeScenario(undefined)
                  setNavScenario(undefined)
                  setDoctorScenario(undefined)
                  setOrderCase(undefined)
                  setNutritionScenario({ session, scenario })
                  void navigate(scenario.care.path)
                }}
              />
            </Suspense>
          }
        />
      )}
      {MedicalScenariosPage && (
        <Route
          path="/__medical-scenarios"
          element={
            <Suspense fallback={<LoadingIndicator />}>
              <MedicalScenariosPage
                accountId={currentAccount()}
                apply={(scenario) => {
                  const owner = currentAccount()
                  if (!session || !owner) return
                  setCareScenario(undefined)
                  setHomeScenario(undefined)
                  setDoctorScenario(undefined)
                  setNavScenario(undefined)
                  setOrderCase(undefined)
                  setMedicalScenario({ session, scenario })
                  setNutritionScenario(undefined)
                  void navigate(scenario.care.path)
                  if (scenario.expire) service.expireSession(owner)
                }}
                reset={() => {
                  setMedicalScenario(undefined)
                  void navigate(patientRoutes.care.path)
                }}
              />
            </Suspense>
          }
        />
      )}
    </Routes>
  )
}
