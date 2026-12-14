import type { PatientEvent } from './message-events'

export type NotificationDestination =
  | Readonly<{
      kind:
        | 'order'
        | 'subscription'
        | 'medical'
        | 'clinical'
        | 'support'
        | 'referral'
      id: string
    }>
  | Readonly<{
      kind: 'medical-request' | 'plan' | 'revision'
      id: string
      subscriptionId: string
    }>
  | Readonly<{ kind: 'plan-library'; subscriptionId: string }>

export type Notification = Readonly<{
  id: string
  sourceEventId: string
  owner: string
  type: PatientEvent['kind']
  createdAt: string
  title: string
  description: string
  destination: NotificationDestination
  readAt?: string
  deliveryPolicy: Readonly<{ critical?: boolean; externalText: string }>
}>

export type NotificationSnapshot = Readonly<{
  items: readonly Notification[]
  unread: number
  verifiedAt: string
}>
export type NotificationFailure =
  'offline' | 'network' | 'forbidden' | 'unavailable'
export type NotificationResult<T> =
  { kind: 'ready'; data: T } | { kind: NotificationFailure }

export interface NotificationService {
  subscribe(listener: () => void): () => void
  snapshot(owner: string): NotificationSnapshot | undefined
  list(
    owner: string,
    signal?: AbortSignal,
  ): Promise<NotificationResult<NotificationSnapshot>>
  markRead(
    owner: string,
    id: string,
    signal?: AbortSignal,
  ): Promise<NotificationResult<NotificationSnapshot>>
  markAllRead(
    owner: string,
    ids: readonly string[],
    signal?: AbortSignal,
  ): Promise<NotificationResult<NotificationSnapshot>>
  destination(
    owner: string,
    id: string,
  ): NotificationResult<NotificationDestination>
}
