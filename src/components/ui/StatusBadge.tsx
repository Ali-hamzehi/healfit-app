import type { ComponentPropsWithRef, ReactNode } from 'react'
import { Icon } from './Icon'
import { statusIcons } from './status-tones'
import type { StatusTone } from './status-tones'

type StatusBadgeProps = ComponentPropsWithRef<'span'> & {
  tone?: StatusTone
  children: ReactNode
}

export function StatusBadge({
  tone = 'neutral',
  children,
  className = '',
  ...props
}: StatusBadgeProps) {
  return (
    <span {...props} data-tone={tone} className={'hf-status ' + className}>
      <Icon icon={statusIcons[tone]} size={16} />
      {children}
    </span>
  )
}
