import type { LucideIcon } from 'lucide-react'

export type IconProps = {
  icon: LucideIcon
  size?: 16 | 20 | 24
  directional?: boolean
}

export function Icon({ icon: Glyph, size = 20, directional }: IconProps) {
  return (
    <Glyph
      size={size}
      strokeWidth={1.75}
      className="hf-icon"
      data-directional={directional || undefined}
      aria-hidden="true"
      focusable="false"
    />
  )
}
