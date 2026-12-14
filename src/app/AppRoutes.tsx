import {
  Activity,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  matchPath,
  useNavigate,
} from 'react-router-dom'
import { Alert, LoadingIndicator } from '@/components/feedback/Feedback'
import type { PDFWorker } from 'pdfjs-dist'
import { HomePage } from '@/features/home/HomePage'
import { createMockHome } from '@/mocks/mock-home'
import type { HomeService } from '@/services/home'
import { AppShell } from './AppShell'
import { DestinationPage, NotFoundPage } from './DestinationPage'
import { initialNavigationState } from './navigation-state'
import type { NavigationState } from './navigation-state'
import {
  authRoutes,
  isMedicalDestination,
  isMessagingDestination,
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
import { ButtonLink } from '@/components/ui/Actions'
import { withReferralHome } from '@/features/home/referral-home'
import { withOrderHome } from '@/features/home/order-home'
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
import { isCurrentTreatment } from '@/services/subscriptions'
import type { SubscriptionScenario } from './development/subscription-scenarios'
import type { MedicalScenario } from './development/MedicalScenariosPage'
import {
  createBrowserMedicalMemory,
  createMedicalMemory,
  readMedicalProgress,
} from '@/mocks/medical-memory'
import { createMockMedicalRecords } from '@/mocks/mock-medical-records'
import { createNutritionMemory } from '@/mocks/nutrition-memory'
import { createMockNutrition } from '@/mocks/mock-nutrition'
import type { NutritionScenario } from './development/nutrition-scenarios'
import type { MessagingScenario } from './development/MessagingScenariosPage'
import { useMessagingSession } from './use-messaging-session'
import { withClinicalHome } from '@/features/home/messaging-home'
import { createMockMessageEvents } from '@/mocks/message-channel'
import {
  useNotificationSession,
  type NotificationScenario,
} from './use-notification-session'
import { resolveNotificationDestination } from '@/features/notifications/destination'
import { ageAt } from '@/utils/jalali'
import { demoConsentDocuments } from '@/mocks/authentication-fixtures'
import {
  automaticStartScenarioEvents,
  nutritionScenarioEvents,
} from './development/stage-notification-events'
import { createConnectivity, configurationGate } from '@/services/connectivity'
import { createMockRemoteConfiguration } from '@/mocks/mock-remote-configuration'
import { BlockedScreen, RestrictedScreen } from './pwa/BlockedScreens'
import { InstallationGuide } from './pwa/InstallationGuide'
import { SystemNotices } from './pwa/SystemNotice'
import { SystemScreen } from './pwa/SystemScreen'
import { useServiceWorker } from './pwa/use-service-worker'
import type { PwaScenario } from './development/PwaScenariosPage'

const ProfilePage = lazy(() =>
  import('@/features/authentication/ProfilePage').then(({ ProfilePage }) => ({
    default: ProfilePage,
  })),
)
const ConsentPage = lazy(() =>
  import('@/features/authentication/ConsentPage').then(({ ConsentPage }) => ({
    default: ConsentPage,
  })),
)
const DirectoryPage = lazy(() =>
  import('@/features/doctors/DirectoryPage').then(({ DirectoryPage }) => ({
    default: DirectoryPage,
  })),
)
const DoctorProfilePage = lazy(() =>
  import('@/features/doctors/DoctorProfilePage').then(
    ({ DoctorProfilePage }) => ({ default: DoctorProfilePage }),
  ),
)
const PackageDetailsPage = lazy(() =>
  import('@/features/doctors/PackageDetailsPage').then(
    ({ PackageDetailsPage }) => ({ default: PackageDetailsPage }),
  ),
)
const ReferralFormPage = lazy(() =>
  import('@/features/doctors/ReferralFormPage').then(
    ({ ReferralFormPage }) => ({ default: ReferralFormPage }),
  ),
)
const RecommendationsPage = lazy(() =>
  import('@/features/doctors/ReferralResultsPage').then(
    ({ RecommendationsPage }) => ({ default: RecommendationsPage }),
  ),
)
const ReferralStatusPage = lazy(() =>
  import('@/features/doctors/ReferralResultsPage').then(
    ({ ReferralStatusPage }) => ({ default: ReferralStatusPage }),
  ),
)
const CheckoutPage = lazy(() =>
  import('@/features/orders/CheckoutPage').then(({ CheckoutPage }) => ({
    default: CheckoutPage,
  })),
)
const OrderHistoryPage = lazy(() =>
  import('@/features/orders/OrderPages').then(({ OrderHistoryPage }) => ({
    default: OrderHistoryPage,
  })),
)
const OrderDetailsPage = lazy(() =>
  import('@/features/orders/OrderPages').then(({ OrderDetailsPage }) => ({
    default: OrderDetailsPage,
  })),
)
const MyCarePage = lazy(() =>
  import('@/features/subscriptions/SubscriptionPages').then(
    ({ MyCarePage }) => ({ default: MyCarePage }),
  ),
)
const RenewalPage = lazy(() =>
  import('@/features/subscriptions/SubscriptionPages').then(
    ({ RenewalPage }) => ({ default: RenewalPage }),
  ),
)
const SubscriptionDetailsPage = lazy(() =>
  import('@/features/subscriptions/SubscriptionPages').then(
    ({ SubscriptionDetailsPage }) => ({ default: SubscriptionDetailsPage }),
  ),
)
const SubscriptionHistoryPage = lazy(() =>
  import('@/features/subscriptions/SubscriptionPages').then(
    ({ SubscriptionHistoryPage }) => ({ default: SubscriptionHistoryPage }),
  ),
)

const PwaScenariosPage = import.meta.env.DEV
  ? lazy(() => import('./development/PwaScenariosPage'))
  : null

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
const MessagingScenariosPage = import.meta.env.DEV
  ? lazy(() => import('./development/MessagingScenariosPage'))
  : null
const AccountNotificationScenariosPage = import.meta.env.DEV
  ? lazy(() => import('./development/AccountNotificationScenariosPage'))
  : null
const AccountPage = lazy(() =>
  import('@/features/account/AccountPages').then(({ AccountPage }) => ({
    default: AccountPage,
  })),
)
const EditProfilePage = lazy(() =>
  import('@/features/account/EditProfilePage').then(({ EditProfilePage }) => ({
    default: EditProfilePage,
  })),
)
const PrivacyPage = lazy(() =>
  import('@/features/account/PrivacyPage').then(({ PrivacyPage }) => ({
    default: PrivacyPage,
  })),
)
const NotificationCenter = lazy(
  () => import('@/features/notifications/NotificationCenter'),
)
const MessagingRoute = lazy(() => import('@/features/messaging/MessagingRoute'))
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
  home,
  catalog: injectedCatalog,
  referral: injectedReferral,
}: {
  authentication?: AuthenticationService
  home?: HomeService
  catalog?: CatalogService
  referral?: ReferralService
} = {}) {
  const [configuration] = useState(createMockRemoteConfiguration)
  const [connectivity] = useState(() =>
    createConnectivity(configuration.service),
  )
  const [browserHome] = useState(() =>
    createMockHome({
      online: connectivity.online,
      delay: 220,
      legacyCare: false,
    }),
  )
  const system = useSyncExternalStore(
    connectivity.subscribe,
    connectivity.snapshot,
  )
  useEffect(() => connectivity.start(), [connectivity])
  const [pwaScenario, setPwaScenario] = useState<PwaScenario>()
  const release = useServiceWorker()
  const update =
    import.meta.env.DEV && pwaScenario?.update
      ? {
          ...release,
          state: pwaScenario.update,
          activate: () => setPwaScenario({ ...pwaScenario, update: 'failed' }),
          check: async () => {
            setPwaScenario({ ...pwaScenario, update: 'failed' })
          },
        }
      : release
  const [simulatedRestriction] = useState(() => {
    let active = false
    return {
      read: () => (active ? { duration: 'temporary' as const } : undefined),
      set: (value: boolean) => {
        active = value
      },
    }
  })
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
  const [{ service, failProfileSave, reviseRegistrationTerms }] = useState(
    () => {
      let profileFault = false
      let consentVersion = false
      const service =
        authentication ??
        createBrowserAuthentication({
          online: connectivity.online,
          ...(import.meta.env.DEV && {
            restriction: simulatedRestriction.read,
            profileProblem: () => {
              const fault = profileFault
              profileFault = false
              return fault
            },
            documentSource: () =>
              consentVersion
                ? demoConsentDocuments.map((doc) =>
                    doc.type === 'terms'
                      ? {
                          ...doc,
                          version: 'demo-terms-v3',
                          text: doc.text + ' نسخهٔ تازهٔ نمایشی.',
                        }
                      : doc,
                  )
                : demoConsentDocuments,
          }),
        })
      return {
        service,
        failProfileSave: () => {
          profileFault = true
        },
        reviseRegistrationTerms: () => {
          consentVersion = true
          service.recheckDocuments()
        },
      }
    },
  )
  const state = useAuthState(service)
  const location = useLocation()
  const navigate = useNavigate()
  const route = matchPatientRoute(location.pathname)
  const installation = route === patientRoutes.installation
  const blocked = installation
    ? undefined
    : (configurationGate(system) ??
      (system.connection === 'offline' &&
      !route.public &&
      (state.kind === 'guest' || !system.configuration)
        ? 'offline'
        : undefined))
  const recommendationsEnabled =
    system.configuration?.flags.doctorRecommendations ?? false
  function retrySystem() {
    if (import.meta.env.DEV && pwaScenario?.recoverOnRetry)
      configuration.setFixture({})
    void connectivity.retry()
  }
  const restoreContext =
    route === patientRoutes.packageCheckout ||
    route === patientRoutes.referralStatus ||
    route === patientRoutes.referralRecommendations ||
    isOrderRecordRoute(route) ||
    route === patientRoutes.renewal ||
    isMedicalRoute(route) ||
    isNutritionRoute(route) ||
    route === patientRoutes.supportCreate ||
    route === patientRoutes.support ||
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
  const featureUnavailable =
    !recommendationsEnabled && route === patientRoutes.referralRecommendations
  const account = state.kind === 'session' ? state.account : undefined
  const accountId = account?.id
  const session =
    state.kind === 'session'
      ? state.account.id + ':' + state.expiresAt
      : undefined
  const currentAccount = useCallback(() => {
    const active = service.resolveAccount()
    return connectivity.allowsProtected() &&
      active &&
      service.resolveOnboarding(active) === 'complete'
      ? active.id
      : undefined
  }, [connectivity, service])
  const purchaseRestriction = useCallback(
    (owner: string) => {
      const age = ageAt(service.purchaseBirthDate(owner) ?? '')
      return age !== undefined && age < 18
        ? ('age-guardian' as const)
        : undefined
    },
    [service],
  )
  const [events] = useState(createMockMessageEvents)
  const [noticeScenario, setNoticeScenario] = useState<{
    session: string
    scenario: NotificationScenario
  }>()
  const [defaultCatalog] = useState(
    () =>
      injectedCatalog ??
      createMockCatalog({
        delay: 160,
        problem: () => (connectivity.online() ? undefined : 'offline'),
        patientRestriction: purchaseRestriction,
      }),
  )
  const [defaultReferral] = useState(
    () =>
      injectedReferral ??
      createMockReferral({
        currentAccount,
        delay: 200,
        storage: mockTabStorage(),
        online: connectivity.online,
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
  const [messagingScenario, setMessagingScenario] = useState<{
    session: string
    scenario: MessagingScenario
  }>()
  const messagingPreview =
    import.meta.env.DEV && session && messagingScenario?.session === session
      ? messagingScenario.scenario
      : undefined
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
    messagingPreview?.care ??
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
  const [journeyClock] = useState(() => {
    if (
      !import.meta.env.DEV ||
      import.meta.env.VITE_HEALFIT_TEST_JOURNEY !== '1'
    )
      return
    let time: number | undefined
    return {
      read: () => time,
      advance: (at: number) => {
        time = at
      },
    }
  })
  const careNow = useCallback(
    () => journeyClock?.read() ?? careClock,
    [careClock, journeyClock],
  )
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
        now: () => messagingPreview?.now() ?? careNow(),
        nearExpiryDays: fixtureNearExpiryDays,
        delay: 120,
        online: connectivity.online,
        seed: seedSubscriptions,
        failOnce: import.meta.env.DEV && carePreview?.networkOnce,
        medicalProgress: (period) =>
          readMedicalProgress(medicalMemory, period, medicalVersion),
        nutritionActivity: nutritionMemory.activity,
      }),
    [
      careNow,
      connectivity,
      carePreview,
      currentAccount,
      medicalMemory,
      medicalVersion,
      messagingPreview,
      orderStore,
      nutritionMemory,
      seedSubscriptions,
    ],
  )
  useEffect(
    () => () => subscriptions.clearSnapshots(),
    [subscriptions, session],
  )
  const nutrition = useMemo(
    () =>
      createMockNutrition({
        subscriptions,
        currentAccount,
        memory: nutritionMemory,
        now: careNow,
        online: () => !nutritionPreview?.offline && connectivity.online(),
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
      careNow,
      connectivity,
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
      now: careNow,
      consentVersion: medicalVersion,
      delay: medicalPreview ? 200 : 120,
      uploadDelay: medicalPreview ? 1400 : 360,
      offline: () => !connectivity.online(),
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
    careNow,
    connectivity,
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
      purchaseRestriction,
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
    [orderCase, purchaseRestriction, subscriptions],
  )
  const orders = useMemo(() => {
    let injected = false
    return createMockOrders({
      catalog,
      currentAccount,
      store: orderStore,
      policy: orderPolicy,
      now: careNow,
      delay: 120,
      online: connectivity.online,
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
  }, [
    careNow,
    catalog,
    connectivity,
    currentAccount,
    orderCase,
    orderPolicy,
    orderStore,
  ])
  const viewer = useMemo<CatalogViewer>(
    () => (accountId ? { kind: 'patient', accountId } : { kind: 'guest' }),
    [accountId],
  )
  const patientName = useCallback(
    () =>
      service.restoreSession().kind === 'session'
        ? service.resolveAccount()?.profile.firstName || 'شما'
        : 'شما',
    [service],
  )
  const messagingOwner =
    (account &&
      service.resolveOnboarding(account) === 'complete' &&
      accountId) ||
    undefined
  const messaging = useMessagingSession({
    owner: messagingOwner,
    session,
    patientName,
    currentAccount,
    authentication: service,
    subscriptions,
    orders,
    careNow,
    connectivity,
    scenario: messagingPreview,
    publish: events.publish,
  })
  const notifications = useNotificationSession({
    owner: messagingOwner,
    session,
    authentication: service,
    connectivity,
    scenario:
      import.meta.env.DEV && noticeScenario?.session === session
        ? noticeScenario?.scenario
        : undefined,
    events,
    careNow,
  })
  const staffReply = messaging.clinical.staffReply
  useEffect(() => {
    if (!import.meta.env.DEV || !journeyClock) return
    let active = true
    let disconnect: (() => void) | undefined
    void import('./development/patient-journey').then(
      ({ connectPatientJourney }) => {
        if (!active) return
        disconnect = connectPatientJourney({
          currentAccount,
          now: careNow,
          advance: journeyClock.advance,
          open: (path) => {
            void navigate(path)
          },
          orders: orderStore,
          policy: orderPolicy,
          subscriptions,
          medical: medicalMemory,
          nutrition: nutritionMemory,
          publish: events.publish,
          reply: staffReply,
        })
      },
    )
    return () => {
      active = false
      disconnect?.()
    }
  }, [
    careNow,
    currentAccount,
    events,
    journeyClock,
    medicalMemory,
    navigate,
    nutritionMemory,
    orderPolicy,
    orderStore,
    staffReply,
    subscriptions,
  ])
  const preview =
    import.meta.env.DEV && session && homeScenario?.session === session
      ? homeScenario
      : undefined
  const referralSource =
    discoveryPreview?.referral ?? preview?.referral ?? defaultReferral
  const referral = useMemo<ReferralService>(
    () => ({
      ...referralSource,
      recommendations: (owner, id, catalog, signal) =>
        connectivity.snapshot().configuration?.flags.doctorRecommendations &&
        connectivity.allowsProtected()
          ? referralSource.recommendations(owner, id, catalog, signal)
          : Promise.resolve({ kind: 'forbidden' }),
    }),
    [connectivity, referralSource],
  )
  const homeSource = preview?.service ?? home ?? browserHome
  const homeService = useMemo(() => {
    const base = withReferralHome(homeSource, referral, recommendationsEnabled)
    return withClinicalHome(
      withOrderHome(
        homeSource === browserHome
          ? withSubscriptionHome(base, subscriptions)
          : base,
        orders,
      ),
      messaging.clinical.service,
      homeSource !== browserHome,
    )
  }, [
    browserHome,
    homeSource,
    messaging.clinical.service,
    orders,
    recommendationsEnabled,
    referral,
    subscriptions,
  ])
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
  const medicalPeriods =
    accountId && route === patientRoutes.account
      ? subscriptions.overview(accountId)
      : undefined
  const medicalSubscription =
    medicalPeriods?.current?.id ??
    medicalPeriods?.periods.find(
      ({ access, status }) =>
        access.readMedicalHistory || status === 'awaiting-start',
    )?.id
  const renewal = account?.consents.some(
    ({ type, accepted }) => type !== 'marketing' && accepted,
  )

  useLayoutEffect(() => service.refreshSession(), [location.pathname, service])
  useEffect(() => service.watchInvalidation?.(), [service])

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

  if (installation)
    return (
      <InstallationGuide
        account={Boolean(account)}
        preview={import.meta.env.DEV ? pwaScenario?.installation : undefined}
      />
    )

  if (
    import.meta.env.DEV &&
    PwaScenariosPage &&
    location.pathname === '/__pwa-scenarios'
  )
    return (
      <Suspense fallback={<LoadingIndicator />}>
        <PwaScenariosPage
          account={Boolean(account)}
          apply={async (scenario) => {
            setPwaScenario(scenario)
            simulatedRestriction.set(scenario.restrict ?? false)
            configuration.setFixture(
              scenario.configuration ?? {},
              scenario.reconnecting ? 1200 : undefined,
            )
            if (scenario.expire && accountId) service.expireSession(accountId)
            service.refreshSession()
            if (scenario.prime && accountId) {
              await connectivity.setSimulatedConnection(undefined)
              const signal = new AbortController().signal
              const period = subscriptions.overview(accountId)?.current?.id
              if (period) {
                await subscriptions.list(accountId, signal)
                await messaging.clinical.service.read(accountId, period, signal)
              }
            }
            const checking = connectivity.setSimulatedConnection(
              scenario.online,
            )
            if (!scenario.reconnecting) await checking
            void navigate(scenario.path)
          }}
        />
      </Suspense>
    )

  return (
    <Routes>
      <Route
        element={
          redirect && !blocked ? (
            <Navigate
              to={redirect}
              replace
              state={{ intended, authTransition: true }}
            />
          ) : !blocked && featureUnavailable ? (
            <SystemScreen
              title="این قابلیت در دسترس نیست"
              description="مشاهدهٔ پیشنهادهای پزشک موقتاً غیرفعال است."
              actions={
                <ButtonLink to={patientRoutes.doctors.path}>
                  مشاهدهٔ پزشکان
                </ButtonLink>
              }
            />
          ) : (
            <>
              {blocked && (
                <BlockedScreen
                  reason={blocked}
                  system={system}
                  retry={retrySystem}
                  update={update}
                />
              )}
              {(!blocked ||
                (blocked !== 'startup' && account && !redirect)) && (
                <Activity mode={blocked ? 'hidden' : 'visible'}>
                  {state.kind === 'restricted' ? (
                    <RestrictedScreen
                      restriction={state.restriction}
                      lostUnsent={messaging.lostUnsent}
                      signOut={service.signOut}
                    />
                  ) : (
                    <AppShell
                      state={
                        state.kind === 'guest' && route.public
                          ? initialNavigationState
                          : navigation && {
                              ...navigation,
                              notificationUnreadCount:
                                notifications.snapshot?.unread,
                            }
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
                      systemNotice={
                        <SystemNotices
                          connection={system.connection}
                          synchronizing={messaging.synchronizing}
                          showOffline={
                            route !== patientRoutes.careConversation &&
                            !(
                              accountId &&
                              route === patientRoutes.care &&
                              subscriptions.offlineSummary?.(accountId)
                            )
                          }
                          retry={() => void connectivity.retry()}
                          announcement={
                            system.fresh
                              ? system.configuration?.announcement
                              : undefined
                          }
                          update={update}
                        />
                      }
                    />
                  )}
                </Activity>
              )}
            </>
          )
        }
      >
        <Route
          path={authRoutes.mobile.path}
          element={
            state.kind === 'guest' ? (
              <>
                {messaging.lostUnsent && (
                  <Alert tone="warning">
                    نشست پایان یافت. موارد ارسال‌نشده از حافظهٔ این نشست پاک
                    شدند.
                  </Alert>
                )}
                <MobilePage
                  service={service}
                  phone={state.phone}
                  expired={state.expired}
                />
              </>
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
        <Route path={authRoutes.restricted.path} element={null} />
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
              ) : isMessagingDestination(id) ? (
                accountId && (
                  <Suspense fallback={<LoadingIndicator />}>
                    <MessagingRoute
                      key={session}
                      destination={id}
                      owner={accountId}
                      patientName={patientName()}
                      clinical={messaging.clinical.service}
                      support={messaging.support.service}
                      drafts={messaging.drafts}
                    />
                  </Suspense>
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
                    recommendationsEnabled={recommendationsEnabled}
                  />
                )
              ) : id === 'referralRecommendations' ? (
                recommendationsEnabled &&
                accountId && (
                  <RecommendationsPage
                    key={session}
                    accountId={accountId}
                    service={referral}
                    catalog={catalog}
                  />
                )
              ) : id === 'account' ||
                id === 'editProfile' ||
                id === 'privacy' ||
                id === 'notifications' ? (
                account && (
                  <Suspense fallback={<LoadingIndicator />}>
                    {id === 'account' ? (
                      <AccountPage
                        key={session}
                        account={account}
                        mobile={service.registeredMobile(account.id)}
                        medicalSubscription={medicalSubscription}
                        hasUnsent={messaging.hasUnsent}
                        onSignOut={messaging.signOut}
                      />
                    ) : id === 'editProfile' ? (
                      <EditProfilePage
                        key={session}
                        account={account}
                        service={service}
                      />
                    ) : id === 'privacy' ? (
                      <PrivacyPage
                        key={session}
                        account={account}
                        service={service}
                        medical={medical}
                      />
                    ) : (
                      <NotificationCenter
                        key={session}
                        owner={account.id}
                        service={notifications.service}
                        snapshot={notifications.snapshot}
                        failure={notifications.failure}
                        loading={notifications.loading}
                        online={notifications.connected}
                        now={notifications.now()}
                        refresh={notifications.refresh}
                        resolve={async (id, signal) => {
                          const destination = notifications.service.destination(
                            account.id,
                            id,
                          )
                          return destination.kind !== 'ready'
                            ? destination
                            : resolveNotificationDestination(
                                account.id,
                                destination.data,
                                {
                                  authorized: notifications.authorized,
                                  orders,
                                  subscriptions,
                                  medical,
                                  nutrition,
                                  clinical: messaging.clinical.service,
                                  support: messaging.support.service,
                                  referral,
                                  recommendationsEnabled,
                                },
                                signal,
                              )
                        }}
                      />
                    )}
                  </Suspense>
                )
              ) : (
                <DestinationPage />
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
                  const owner = currentAccount()
                  const latest = owner && preview.referral?.latest(owner)
                  const notice =
                    owner &&
                    latest &&
                    preview.referral?.notificationFor(owner, latest.id)
                  if (owner && notice)
                    events.publish({
                      id: notice.id,
                      kind: notice.kind,
                      owner,
                      at: new Date(careClock).toISOString(),
                      targetId: notice.referralId,
                    })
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
                publish={events.publish}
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
                  const owner = currentAccount()
                  if (!session || !owner) return
                  setHomeScenario(undefined)
                  setNavScenario(undefined)
                  setDoctorScenario(undefined)
                  setOrderCase(undefined)
                  setMedicalScenario(undefined)
                  setCareScenario({ session, scenario })
                  automaticStartScenarioEvents(owner, scenario).forEach(
                    events.publish,
                  )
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
                  const owner = currentAccount()
                  if (!session || !owner) return
                  setCareScenario(undefined)
                  setMedicalScenario(undefined)
                  setHomeScenario(undefined)
                  setNavScenario(undefined)
                  setDoctorScenario(undefined)
                  setOrderCase(undefined)
                  setNutritionScenario({ session, scenario })
                  nutritionScenarioEvents(owner, scenario).forEach(
                    events.publish,
                  )
                  void navigate(scenario.care.path)
                }}
              />
            </Suspense>
          }
        />
      )}
      {MessagingScenariosPage && (
        <Route
          path="/__messaging-scenarios"
          element={
            <Suspense fallback={<LoadingIndicator />}>
              <MessagingScenariosPage
                owner={currentAccount()}
                preview={messagingPreview}
                clinical={messaging.clinical}
                support={messaging.support}
                subscriptions={subscriptions}
                apply={(scenario) => {
                  if (!session || !currentAccount()) return
                  if (
                    messaging.hasUnsent() &&
                    !window.confirm(
                      'با تغییر سناریو پیش‌نویس‌ها و صف فعلی پاک می‌شوند. ادامه می‌دهید؟',
                    )
                  )
                    return
                  setCareScenario(undefined)
                  setMedicalScenario(undefined)
                  setNutritionScenario(undefined)
                  setHomeScenario(undefined)
                  setNavScenario(undefined)
                  setDoctorScenario(undefined)
                  setOrderCase(undefined)
                  setMessagingScenario({ session, scenario })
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
                  scenario.events?.forEach(events.publish)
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
      {AccountNotificationScenariosPage && (
        <Route
          path="/__account-notification-scenarios"
          element={
            <Suspense fallback={<LoadingIndicator />}>
              <AccountNotificationScenariosPage
                owner={currentAccount()}
                activePeriod={
                  accountId
                    ? subscriptions.overview(accountId)?.current?.id
                    : undefined
                }
                incoming={() => {
                  if (!accountId) return
                  const period = subscriptions.overview(accountId)?.current
                  if (!period) return
                  const event = {
                    id: 'stage12-incoming-repeat',
                    subscription: period.id,
                    author: period.purchase.doctor.id,
                    text: 'پاسخ ساختگی برای آزمون اعلان.',
                  }
                  messaging.clinical.staffReply(event)
                  messaging.clinical.staffReply(event)
                }}
                apply={async ({
                  id,
                  path,
                  notification,
                  nutrition: sample,
                  care,
                }) => {
                  const owner = currentAccount()
                  const current = service.resolveAccount()
                  if (!owner || !session || !current) return
                  if (id === 'profile-error') failProfileSave()
                  if (id === 'incomplete')
                    await service.updateProfile(
                      owner,
                      {
                        ...current.profile,
                        lastName: '',
                        birthDate: '',
                        gender: '',
                      },
                      current.profileRevision ?? 0,
                    )
                  if (id === 'marketing-withdrawn')
                    await service.withdrawMarketing(owner)
                  if (id === 'new-version') {
                    reviseRegistrationTerms()
                  }
                  if (id === 'switch') {
                    void navigate(path)
                    return
                  }
                  if (sample) {
                    setMessagingScenario(undefined)
                    setCareScenario(undefined)
                    setMedicalScenario(undefined)
                    setNutritionScenario({ session, scenario: sample })
                  }
                  if (care) {
                    setMessagingScenario(undefined)
                    setMedicalScenario(undefined)
                    setNutritionScenario(undefined)
                    setCareScenario({ session, scenario: care })
                  }
                  setNoticeScenario({ session, scenario: notification })
                  void navigate(path)
                }}
              />
            </Suspense>
          }
        />
      )}
    </Routes>
  )
}
