import {
  CircleAlert,
  CircleCheck,
  Info,
  Minus,
  TriangleAlert,
} from 'lucide-react'

export const statusIcons = {
  success: CircleCheck,
  warning: TriangleAlert,
  error: CircleAlert,
  neutral: Minus,
  info: Info,
}

export type StatusTone = keyof typeof statusIcons
