import type { SubscriptionView, PlanPublication } from './subscriptions'

export const revisionReasons = {
  intolerance: 'عدم تحمل',
  hunger: 'گرسنگی',
  travel: 'سفر',
  unavailable: 'عدم دسترسی به مواد غذایی',
} as const

export type RevisionReason = keyof typeof revisionReasons
export type NutritionMime = 'application/pdf' | 'image/png' | 'image/jpeg'

export type NutritionVersion = Readonly<{
  id: string
  planId: string
  subscriptionId: string
  version: number
  publication: PlanPublication
  validFrom: string
  validUntil?: string
  document: Readonly<{ id: string; mime: NutritionMime; available: boolean }>
  instructions?: string
}>

export type RevisionInput = Readonly<{
  operation: string
  versionId: string
  reason: RevisionReason
  explanation: string
}>

type PlanDoctor = Readonly<{ id: string; name: string; title: string }>

export type RevisionRequest = RevisionInput &
  Readonly<{
    id: string
    subscriptionId: string
    submittedAt: string
    requestedVersion: number
    doctor: PlanDoctor
    publishedVersionId?: string
  }>

export type NutritionEvent = Readonly<{
  id: string
  at?: string
  kind:
    | 'first-publication'
    | 'additional-plan-publication'
    | 'revised-publication'
    | 'recall'
    | 'revision-published'
  versionId: string
  requestId?: string
}>

export type OfflineAvailability =
  { kind: 'none' } | { kind: 'memory'; versionId: string; syncedAt: string }

export type NutritionLibrary = Readonly<{
  period: SubscriptionView
  current?: NutritionVersion
  previous: readonly NutritionVersion[]
  condition:
    | 'current'
    | 'waiting'
    | 'unavailable'
    | 'recalled'
    | 'historical'
    | 'restricted'
  requests: readonly RevisionRequest[]
  unconfirmed?: Pick<RevisionInput, 'operation' | 'versionId'>
  offline: OfflineAvailability
  connected: boolean
}>

export type NutritionError =
  | 'forbidden'
  | 'unavailable'
  | 'recalled'
  | 'missing'
  | 'reference-expired'
  | 'offline'
  | 'offline-no-copy'
  | 'network'
  | 'stale'
  | 'invalid'
  | 'exhausted'
  | 'uncertain'

export type NutritionResult<T> =
  { kind: 'ready'; data: T } | { kind: NutritionError }

export type NutritionDocument = {
  version: NutritionVersion
  doctor: PlanDoctor
  blob: Blob
  filename: string
  offline: boolean
  syncedAt: string
}

export type NutritionScope = Readonly<{
  owner: string
  subscriptionId?: string
}>

export interface NutritionService {
  watch(listener: () => void): () => void
  library(
    scope: NutritionScope,
    signal: AbortSignal,
  ): Promise<NutritionResult<NutritionLibrary>>
  document(
    scope: NutritionScope,
    versionId: string,
    purpose: 'view' | 'download',
    signal: AbortSignal,
  ): Promise<NutritionResult<NutritionDocument>>
  submit(
    scope: NutritionScope,
    input: RevisionInput,
    signal: AbortSignal,
  ): Promise<NutritionResult<RevisionRequest>>
  reconcile(
    scope: NutritionScope,
    operation: string,
    signal: AbortSignal,
  ): Promise<NutritionResult<RevisionRequest>>
}
