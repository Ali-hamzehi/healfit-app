import type { ComponentPropsWithRef, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Icon } from './Icon'
import { statusIcons } from './status-tones'
import type { StatusTone } from './status-tones'

type StatusBadgeProps = ComponentPropsWithRef<'span'> & {
  tone?: StatusTone
  children: ReactNode
  icon?: LucideIcon
}

export function StatusBadge({
  tone = 'neutral',
  children,
  className = '',
  icon = statusIcons[tone],
  ...props
}: StatusBadgeProps) {
  return (
    <span {...props} data-tone={tone} className={'hf-status ' + className}>
      <Icon icon={icon} size={16} />
      {children}
    </span>
  )
}
