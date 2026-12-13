import type { Goal } from './authentication'
import type { CatalogService, Option, PublicOffer } from './catalog'

export const referralStatuses = [
  'registered',
  'under-review',
  'sent',
  'closed',
] as const
export type ReferralStatus = (typeof referralStatuses)[number]
export type ReferralSummary = { id: string; status: ReferralStatus }
export type ReferralRequest = ReferralSummary & { responseLabel?: string }
export type Recommendation = {
  id: string
  doctorId: string
  packageId: string
  version: string
}
export type ReferralNotification = {
  id: string
  referralId: string
  kind: 'referral-recommendations'
  message: string
}
export type ReferralInput = {
  goal: Goal | ''
  conditions: string
  budget: string
  gender: string
}
export type ReferralField = keyof ReferralInput
export type ReferralConfig = {
  goals: readonly Goal[]
  budgets: readonly Option[]
  genders: readonly Option[]
  required: readonly Exclude<ReferralField, 'conditions'>[]
}

type TechnicalFailure = { kind: 'network' | 'offline' | 'forbidden' }
export type ReferralResult<T> =
  { kind: 'ready'; data: T } | { kind: 'unavailable' } | TechnicalFailure
export type ReferralSubmission =
  | { kind: 'ready'; data: ReferralRequest }
  | { kind: 'invalid'; fields: Partial<Record<ReferralField, string>> }
  | { kind: 'uncertain' }
  | TechnicalFailure
export type ResolvedRecommendation =
  | {
      id: string
      offer: PublicOffer
      changedVersion: boolean
    }
  | { id: string; unavailable: true }

export interface ReferralService {
  configuration: ReferralConfig
  latest(accountId: string): ReferralSummary | undefined
  get(
    accountId: string,
    id: string | null,
    signal: AbortSignal,
  ): Promise<ReferralResult<ReferralRequest>>
  submit(
    accountId: string,
    attempt: string,
    input: ReferralInput,
    signal: AbortSignal,
  ): Promise<ReferralSubmission>
  reconcile(
    accountId: string,
    attempt: string,
    signal: AbortSignal,
  ): Promise<ReferralResult<ReferralRequest>>
  recommendations(
    accountId: string,
    id: string | null,
    catalog: CatalogService,
    signal: AbortSignal,
  ): Promise<
    ReferralResult<{
      request: ReferralRequest
      items?: readonly ResolvedRecommendation[]
    }>
  >
  notificationFor(
    accountId: string,
    id: string,
  ): ReferralNotification | undefined
}
