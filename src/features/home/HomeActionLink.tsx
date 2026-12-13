import type { ReactNode } from 'react'
import { patientRoutes, usePatientLinkState } from '@/app/routes'
import { ButtonLink } from '@/components/ui/Actions'
import type { HomeAction } from './home-actions'

export function HomeActionLink({
  action,
  primary = false,
  children,
}: {
  action: HomeAction
  primary?: boolean
  children?: ReactNode
}) {
  const state = usePatientLinkState()
  return (
    <ButtonLink
      to={{
        pathname: patientRoutes[action.route].path,
        search: new URLSearchParams(action.context).toString(),
      }}
      state={state}
      className="hf-home-action"
      variant={primary ? 'primary' : 'secondary'}
      data-home-primary={primary || undefined}
    >
      {action.label}
      {children}
    </ButtonLink>
  )
}
