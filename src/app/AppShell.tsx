import { useLayoutEffect, useRef } from 'react'
import {
  Outlet,
  useLocation,
  useNavigate,
  useNavigationType,
} from 'react-router-dom'
import { AppHeader, PageHeader } from '@/components/layout/AppHeader'
import { BottomNavigation } from '@/components/layout/BottomNavigation'
import { PageContainer } from '@/components/layout/PageContainer'
import type { NavigationState } from './navigation-state'
import { layouts, matchPatientRoute, patientRoutes } from './routes'

export function AppShell({ state }: { state: NavigationState }) {
  const location = useLocation()
  const navigate = useNavigate()
  const navigationType = useNavigationType()
  const route = matchPatientRoute(location.pathname)
  const policy = layouts[route.layout]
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
  }, [policy.bottomNavigation])

  useLayoutEffect(() => {
    const positions = history.current
    const savedY =
      navigationType === 'POP' ? (positions.get(location.key) ?? 0) : 0
    if (previousPath.current !== undefined) {
      if (previousPath.current !== location.pathname) {
        shellRef.current
          ?.querySelector<HTMLElement>('#patient-page-title')
          ?.focus({ preventScroll: true })
      }
      if (savedY !== window.scrollY) window.scrollTo(0, savedY)
    }
    previousPath.current = location.pathname

    const savePosition = () => positions.set(location.key, window.scrollY)
    savePosition()
    window.addEventListener('scroll', savePosition, { passive: true })
    return () => window.removeEventListener('scroll', savePosition)
  }, [location.key, location.pathname, navigationType])

  function goBack() {
    const origin: unknown = location.state?.patientOrigin
    if (
      route.fallback &&
      typeof origin === 'string' &&
      origin !== location.key &&
      history.current.has(origin)
    ) {
      void navigate(-1)
    } else {
      void navigate(patientRoutes[route.fallback ?? 'home'].path, {
        replace: true,
      })
    }
  }

  return (
    <div
      ref={shellRef}
      className="hf-app-shell"
      data-layout={route.layout}
      data-has-nav={policy.bottomNavigation || undefined}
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
      <PageContainer>
        <AppHeader
          variant={policy.header}
          title={route.title}
          unreadCount={state.notificationUnreadCount}
          onBack={route.fallback ? goBack : undefined}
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
          {route.path !== patientRoutes.home.path &&
            (policy.header === 'main' || policy.header === 'brand') && (
              <PageHeader title={route.title} />
            )}
          <Outlet />
        </PageContainer>
      </main>
      {policy.bottomNavigation && (
        <BottomNavigation
          ref={navRef}
          care={state.care}
          selected={route.section}
        />
      )}
    </div>
  )
}
