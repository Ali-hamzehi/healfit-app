import type { NavigationState } from '@/app/navigation-state'
import type { ReferralStatus } from './referral'
import type { OrderView } from './orders'

export type HomeState =
  | {
      kind:
        | 'newly-onboarded'
        | 'free'
        | 'awaiting-recommendation'
        | 'unpaid'
        | 'payment-review'
        | 'incomplete-record'
        | 'awaiting-plan'
        | 'active'
        | 'suspended'
        | 'cancelled'
    }
  | { kind: 'expiry'; variant: 'near' | 'expired' }

export type HomeDuration = Readonly<{
  currentDay: number
  elapsedDays: number
  totalDays: number
  remainingDays: number
}>

export type HomeDoctor = Readonly<{
  id: string
  name: string
  specialty: string
}>

export type HomeSnapshot = Readonly<{
  accountId: string
  fromSubscriptions?: true
  medicalConsentRequired?: boolean
  medicalRequestId?: string
  state: HomeState
  subscription?: {
    id: string
    status: 'pending-start' | 'active' | 'expired'
    duration?: HomeDuration
    daysUntilExpiry?: number
  }
  order?: {
    id: string
    status: 'unpaid' | 'payment-review' | 'confirmed'
    amountToman: number
    canCancel: boolean
  }
  orderActivity?: OrderView
  record?: {
    id: string
    status: 'incomplete' | 'submitted'
    completed: number
    total: number
  }
  doctor?: HomeDoctor
  plan:
    | {
        visibility: 'published'
        id: string
        updatedAt?: string
        version?: number
      }
    | { visibility: 'missing' | 'unauthorized' | 'recalled' | 'unavailable' }
  messaging: {
    conversationId?: string
    unread?: number
    canSend: boolean
  }
  canViewHistory: boolean
  referralId?: string
  referralStatus?: ReferralStatus
  recommendationsEnabled?: boolean
  firstWeekEducationId?: string
}>

export type HomeResult =
  | {
      kind: 'ready'
      snapshot: HomeSnapshot
      navigation: NavigationState
      unavailableSections?: readonly ('plan' | 'messaging' | 'doctor')[]
    }
  | {
      kind: 'cached'
      snapshot: HomeSnapshot
      navigation: NavigationState
      updatedAt: string
    }
  | {
      kind:
        | 'empty'
        | 'network'
        | 'offline'
        | 'restricted'
        | 'forbidden'
        | 'expired-session'
        | 'activation-pending'
    }

export interface HomeService {
  subscribe?(listener: () => void): () => void
  navigationFor(accountId: string): NavigationState | undefined
  load(accountId: string, signal: AbortSignal): Promise<HomeResult>
}
