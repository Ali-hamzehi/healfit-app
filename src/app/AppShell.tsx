import { Suspense, useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { LoadingIndicator } from '@/components/feedback/Feedback'
import {
  Outlet,
  matchPath,
  useLocation,
  useNavigate,
  useNavigationType,
} from 'react-router-dom'
import { AppHeader, PageHeader } from '@/components/layout/AppHeader'
import { BottomNavigation } from '@/components/layout/BottomNavigation'
import { PageContainer } from '@/components/layout/PageContainer'
import type { NavigationState } from './navigation-state'
import {
  authRoutes,
  doctorPath,
  orderPath,
  layouts,
  matchPatientRoute,
  isMedicalRoute,
  isMessagingRoute,
  medicalPath,
  nutritionPath,
  packagePath,
  patientRoutes,
  referralPath,
  subscriptionPath,
} from './routes'
import { BrandCurve } from '@/components/ui/Surfaces'

export function AppShell({
  state,
  authBack,
  authTitle,
  pageTitle,
  systemNotice,
}: {
  state?: NavigationState
  authBack?: () => void
  authTitle?: string
  pageTitle?: string
  systemNotice?: ReactNode
}) {
  const location = useLocation()
  const navigate = useNavigate()
  const navigationType = useNavigationType()
  const route = matchPatientRoute(location.pathname)
  const policy = layouts[route.layout]
  const showNavigation = policy.bottomNavigation && state !== undefined
  const hasThread =
    route === patientRoutes.careConversation ||
    route === patientRoutes.supportTicket
  const isAuth = route.layout === 'authentication'
  const focusOnEntry =
    isAuth ||
    (navigationType !== 'POP' && location.state?.authTransition === true)
  const welcome = route.path === authRoutes.mobile.path
  const accountNoticePage =
    route === patientRoutes.account ||
    route === patientRoutes.editProfile ||
    route === patientRoutes.privacy ||
    route === patientRoutes.notifications
  const shellRef = useRef<HTMLDivElement>(null)
  const mainRef = useRef<HTMLElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const history = useRef(new Map<string, number>())
  const previousPath = useRef<string>(undefined)

  useLayoutEffect(() => {
    const original = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    return () => {
      window.history.scrollRestoration = original
    }
  }, [])

  useLayoutEffect(() => {
    const shell = shellRef.current
    const viewport = window.visualViewport
    if (!hasThread || !shell || !viewport) return
    const resize = () => {
      shell.style.setProperty('--hf-visible-height', viewport.height + 'px')
      shell.toggleAttribute('data-short-thread', viewport.height < 480)
    }
    resize()
    viewport.addEventListener('resize', resize)
    return () => {
      viewport.removeEventListener('resize', resize)
      shell.style.removeProperty('--hf-visible-height')
      shell.removeAttribute('data-short-thread')
    }
  }, [hasThread])

  useLayoutEffect(() => {
    const shell = shellRef.current
    const nav = navRef.current
    if (!shell || !nav) return

    const measure = () =>
      shell.style.setProperty(
        '--shell-nav-height',
        nav.getBoundingClientRect().height + 'px',
      )
    measure()
    if (typeof ResizeObserver === 'undefined') return

    const observer = new ResizeObserver(measure)
    observer.observe(nav)
    return () => observer.disconnect()
  }, [showNavigation])

  useLayoutEffect(() => {
    const positions = history.current
    const savedY =
      navigationType === 'POP' ? (positions.get(location.key) ?? 0) : 0
    let restoring = false
    let resize: ResizeObserver | undefined
    if (previousPath.current !== undefined || focusOnEntry) {
      if (previousPath.current !== location.pathname) {
        shellRef.current
          ?.querySelector<HTMLElement>('#patient-page-title')
          ?.focus({ preventScroll: true })
      }
      if (savedY !== window.scrollY) {
        window.scrollTo(0, savedY)
        restoring =
          window.scrollY < savedY &&
          (route.section === 'doctors' ||
            route === patientRoutes.messages ||
            route === patientRoutes.support) &&
          typeof ResizeObserver !== 'undefined' &&
          Boolean(mainRef.current)
      }
    }
    previousPath.current = location.pathname

    const savePosition = () => {
      if (!restoring) positions.set(location.key, window.scrollY)
    }
    const finishRestoring = () => {
      restoring = false
      resize?.disconnect()
      savePosition()
    }
    const onUserInput = () => {
      if (restoring) finishRestoring()
    }
    if (restoring && mainRef.current) {
      resize = new ResizeObserver(() => {
        if (document.documentElement.scrollHeight - window.innerHeight < savedY)
          return
        window.scrollTo(0, savedY)
        finishRestoring()
      })
      resize.observe(mainRef.current)
    }
    savePosition()
    window.addEventListener('scroll', savePosition, { passive: true })
    window.addEventListener('wheel', onUserInput, { passive: true })
    window.addEventListener('touchstart', onUserInput, { passive: true })
    window.addEventListener('keydown', onUserInput)
    return () => {
      resize?.disconnect()
      window.removeEventListener('scroll', savePosition)
      window.removeEventListener('wheel', onUserInput)
      window.removeEventListener('touchstart', onUserInput)
      window.removeEventListener('keydown', onUserInput)
    }
  }, [focusOnEntry, location.key, location.pathname, navigationType, route])

  function goBack() {
    if (
      !window.dispatchEvent(new Event('hf:before-back', { cancelable: true }))
    )
      return
    const origin: unknown = location.state?.patientOrigin
    if (
      route.fallback &&
      typeof origin === 'string' &&
      origin !== location.key &&
      history.current.has(origin)
    ) {
      void navigate(-1)
    } else {
      const { doctorId, packageId } =
        matchPath(route.path, location.pathname)?.params ?? {}
      let destination: string = patientRoutes[route.fallback ?? 'home'].path
      if (route.fallback === 'packageDetails' && doctorId && packageId)
        destination = packagePath(doctorId, packageId)
      const renewalId = new URLSearchParams(location.search).get('renewal')
      if (route === patientRoutes.packageCheckout && renewalId)
        destination = subscriptionPath('renewal', renewalId)
      if (
        route.fallback === 'medicalRecord' ||
        route.fallback === 'medicalReview'
      )
        destination = medicalPath(
          route.fallback,
          new URLSearchParams(location.search).get('subscription') ?? undefined,
        )
      if (route.fallback === 'doctorProfile' && doctorId)
        destination = doctorPath(doctorId)
      if (route.fallback === 'nutritionPlan')
        destination = nutritionPath(
          'nutritionPlan',
          new URLSearchParams(location.search).get('subscription') ?? undefined,
        )
      if (route.fallback === 'referralStatus')
        destination = referralPath(
          'referralStatus',
          new URLSearchParams(location.search).get('referral'),
        )
      if (route.fallback === 'orderDetails') {
        const orderId = new URLSearchParams(location.search).get('order')
        destination = orderId
          ? orderPath('orderDetails', orderId)
          : patientRoutes.orders.path
      }
      void navigate(destination, { replace: true })
    }
  }

  return (
    <div
      ref={shellRef}
      className="hf-app-shell"
      data-layout={route.layout}
      data-welcome={welcome || undefined}
      data-has-nav={showNavigation || undefined}
      data-medical-page={isMedicalRoute(route) || undefined}
      data-messaging-page={isMessagingRoute(route) || undefined}
      data-thread-page={hasThread || undefined}
      data-account-notice-page={accountNoticePage || undefined}
      data-care-page={
        route === patientRoutes.care ||
        route === patientRoutes.subscriptionDetails ||
        route === patientRoutes.renewal ||
        route === patientRoutes.history ||
        undefined
      }
    >
      <a
        className="hf-skip-link"
        href="#patient-content"
        onClick={(event) => {
          event.preventDefault()
          mainRef.current?.focus()
        }}
      >
        پرش به محتوا
      </a>
      {isAuth && !welcome && <BrandCurve className="hf-auth-corner" />}
      {accountNoticePage && <BrandCurve className="hf-account-shell-curve" />}
      <PageContainer>
        <AppHeader
          variant={policy.header}
          title={authTitle ?? pageTitle ?? route.title}
          unreadCount={state?.notificationUnreadCount}
          onBack={authBack ?? (route.fallback ? goBack : undefined)}
          backInBrand={route.backInBrand}
          welcome={welcome}
        />
      </PageContainer>
      <main
        id="patient-content"
        ref={mainRef}
        className="hf-app-main"
        tabIndex={-1}
        aria-labelledby="patient-page-title"
      >
        <PageContainer className="hf-app-content">
          {(welcome || route === patientRoutes.home) && (
            <p className="hf-demo-label">
              دموی غیر‌بالینی · فقط دادهٔ ساختگی وارد کنید
            </p>
          )}
          {systemNotice}
          {route.path !== patientRoutes.home.path &&
            (policy.header === 'main' || policy.header === 'brand') && (
              <PageHeader title={pageTitle ?? route.title} />
            )}
          <Suspense key={location.pathname} fallback={<LoadingIndicator />}>
            <Outlet />
          </Suspense>
        </PageContainer>
      </main>
      {isAuth && !welcome && (
        <div className="hf-auth-footer">
          <BrandCurve />
        </div>
      )}
      {showNavigation && (
        <BottomNavigation
          ref={navRef}
          care={state.care}
          selected={route.section}
        />
      )}
    </div>
  )
}
