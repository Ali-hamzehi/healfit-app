import type { Doctor } from './catalog'
import type { SubscriptionView } from './subscriptions'

export type ClinicalRole = 'patient' | 'doctor' | 'care-team' | 'system'
export type ClinicalAuthor = Readonly<{
  id: string
  name: string
  role: ClinicalRole
}>
export type ClinicalAttachment = Readonly<{
  id: string
  name: string
  mime: string
  size: number
}>
export type SelectedAttachment = Readonly<{ name: string; blob: Blob }>
export type ClinicalMessage = Readonly<{
  id: string
  clientId?: string
  author: ClinicalAuthor
  text: string
  at: string
  attachment?: ClinicalAttachment
  replyTo?: string
  readAt?: string
}>
export type ResponseSchedule = NonNullable<Doctor['schedule']>
export type ClinicalConversation = Readonly<{
  id: string
  period: SubscriptionView
  participants: readonly ClinicalAuthor[]
  schedule?: ResponseSchedule
  nextResponseAt?: string
  onLeave?: boolean
  messages: readonly ClinicalMessage[]
  unread: number
  synchronizedAt: string
}>
export type ClinicalSummary = Omit<ClinicalConversation, 'messages'> & {
  latest?: ClinicalMessage
}
export type ClinicalDraft = Readonly<{
  clientId: string
  text: string
  attachment?: SelectedAttachment
}>
export type PendingClinicalMessage = ClinicalDraft & {
  subscription: string
  at: string
  phase: 'queued' | 'sending' | 'failed' | 'uncertain' | 'restricted'
}

export type MessagingResult<T> =
  | { kind: 'ready'; data: T }
  | {
      kind:
        | 'forbidden'
        | 'unavailable'
        | 'network'
        | 'offline'
        | 'invalid'
        | 'uncertain'
    }

export interface ClinicalMessagingService {
  currentSubscription(owner: string): string | undefined
  summaries(owner: string): readonly ClinicalSummary[] | undefined
  list(
    owner: string,
    signal: AbortSignal,
  ): Promise<MessagingResult<readonly ClinicalSummary[]>>
  read(
    owner: string,
    subscription: string,
    signal: AbortSignal,
  ): Promise<
    | MessagingResult<ClinicalConversation>
    | { kind: 'snapshot'; data: ClinicalConversation }
  >
  attachment(
    owner: string,
    subscription: string,
    attachmentId: string,
    signal: AbortSignal,
  ): Promise<MessagingResult<Blob>>
  enqueue(owner: string, subscription: string, draft: ClinicalDraft): boolean
  retry(owner: string, clientId: string): void
  discard(owner: string, clientId: string): void
  pending(
    owner: string,
    subscription: string,
  ): readonly PendingClinicalMessage[]
  subscribe(listener: () => void): () => void
  revision(): number
}
