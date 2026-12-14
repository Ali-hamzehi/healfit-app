import { matchPath } from 'react-router-dom'
import {
  authRoutes,
  isMedicalRoute,
  isNutritionRoute,
  medicalRouteIds,
  isOrderRecordRoute,
  matchPatientRoute,
  patientRoutes,
} from '@/app/routes'
import type {
  AuthenticationService,
  AuthState,
} from '@/services/authentication'

export function intendedPatientPath(value: unknown): string {
  if (
    typeof value !== 'string' ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    /[\\#]/.test(value)
  )
    return patientRoutes.home.path

  const [pathname = '', query] = value.split('?')
  const route = matchPatientRoute(pathname)
  const match = matchPath({ path: route.path, caseSensitive: true }, pathname)
  const safeId = /^[a-zA-Z0-9][a-zA-Z0-9-]{0,95}$/
  if (
    !Object.values(patientRoutes).some(({ path }) => path === route.path) ||
    !match ||
    (route.path.includes(':')
      ? pathname.endsWith('/')
      : route.path !== pathname) ||
    Object.values(match.params).some((part) => !part || !safeId.test(part))
  )
    return patientRoutes.home.path

  const allowed =
    route === patientRoutes.packageCheckout
      ? 'version'
      : route === patientRoutes.referralStatus ||
          route === patientRoutes.referralRecommendations
        ? 'referral'
        : isOrderRecordRoute(route)
          ? 'order'
          : route === patientRoutes.renewal ||
              isNutritionRoute(route) ||
              route === patientRoutes.careConversation
            ? 'subscription'
            : undefined
  if (
    route === patientRoutes.supportCreate ||
    route === patientRoutes.support
  ) {
    const values = new URLSearchParams(query)
    const sanitized = new URLSearchParams()
    if (route === patientRoutes.supportCreate) {
      for (const key of ['order', 'previous']) {
        const value = values.get(key)
        if (value && safeId.test(value)) sanitized.set(key, value)
      }
      const category = values.get('category')
      if (category === 'payment' || category === 'refund')
        sanitized.set('category', category)
    } else {
      const filter = values.get('filter')
      if (filter === 'active' || filter === 'closed')
        sanitized.set('filter', filter)
    }
    return pathname + (sanitized.size ? '?' + sanitized : '')
  }
  if (isMedicalRoute(route)) {
    const values = new URLSearchParams(query)
    const sanitized = new URLSearchParams()
    for (const key of ['subscription', 'assignment', 'section', 'request']) {
      const value = values.get(key)
      if (value && safeId.test(value)) sanitized.set(key, value)
    }
    const next = values.get('next')
    if (
      next &&
      next !== 'medicalConsent' &&
      medicalRouteIds.some((id) => id === next)
    )
      sanitized.set('next', next)
    return pathname + (sanitized.size ? '?' + sanitized : '')
  }
  const context = allowed && new URLSearchParams(query).get(allowed)
  if (query !== undefined && !allowed) return patientRoutes.home.path
  const sanitized = new URLSearchParams()
  if (allowed && context && safeId.test(context))
    sanitized.set(allowed, context)
  if (route === patientRoutes.careConversation) {
    const conversation = new URLSearchParams(query).get('conversation')
    if (conversation && safeId.test(conversation))
      sanitized.set('conversation', conversation)
  }
  const renewal =
    route === patientRoutes.packageCheckout &&
    new URLSearchParams(query).get('renewal')
  if (renewal && safeId.test(renewal)) sanitized.set('renewal', renewal)
  return sanitized.size ? pathname + '?' + sanitized : pathname
}

export function authRedirect(
  pathname: string,
  state: AuthState,
  service: Pick<AuthenticationService, 'resolveOnboarding'>,
  intended: string,
  editProfile: boolean,
): string | undefined {
  const view = Object.values(authRoutes).find(({ path }) =>
    matchPath(path, pathname),
  )
  if (state.kind === 'restricted')
    return view === authRoutes.restricted
      ? undefined
      : authRoutes.restricted.path
  if (state.kind === 'guest') {
    if (matchPatientRoute(pathname).public) return undefined
    const next = state.challenge ? authRoutes.verify : authRoutes.mobile
    return view === next ? undefined : next.path
  }
  const stage = service.resolveOnboarding(state.account)
  if (stage === 'profile')
    return view === authRoutes.profile ? undefined : authRoutes.profile.path
  if (stage === 'consent') {
    if (
      view === authRoutes.consent ||
      (view === authRoutes.profile &&
        editProfile &&
        state.account.consents.length === 0)
    )
      return undefined
    return authRoutes.consent.path
  }
  return view ? intendedPatientPath(intended) : undefined
}
