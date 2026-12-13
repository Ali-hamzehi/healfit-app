import { matchPath } from 'react-router-dom'
import { authRoutes, patientRoutes } from '@/app/routes'
import type {
  AuthenticationService,
  AuthState,
} from '@/services/authentication'

export function intendedPatientPath(value: unknown): string {
  return (
    Object.values(patientRoutes).find(({ path }) => path === value)?.path ??
    patientRoutes.home.path
  )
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
