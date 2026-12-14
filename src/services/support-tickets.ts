import type { MessagingResult } from './clinical-messaging'

export const supportCategories = {
  payment: 'پرداخت',
  technical: 'فنی',
  doctor: 'پزشک',
  refund: 'بازپرداخت',
  other: 'سایر',
  complaint: 'شکایت',
} as const
export type SupportCategory = keyof typeof supportCategories
export const supportStatuses = {
  open: 'باز',
  reviewing: 'در حال رسیدگی',
  waiting: 'منتظر کاربر',
  closed: 'بسته',
} as const
export type SupportStatus = keyof typeof supportStatuses
export type SupportScope = 'general-support' | 'operations-management'
export type SupportReply = Readonly<{
  id: string
  author: 'patient' | SupportScope
  text: string
  at: string
  readByPatient?: boolean
}>
export type SupportTicket = Readonly<{
  id: string
  reference: string
  owner: string
  scope: SupportScope
  category: SupportCategory
  subject?: string
  initial: SupportReply
  replies: readonly SupportReply[]
  status: SupportStatus
  createdAt: string
  updatedAt: string
  closedAt?: string
  previous?: { id: string; reference: string }
  orderId?: string
}>
export type SupportTicketView = SupportTicket & {
  replyMode: 'reply' | 'reopen' | 'linked' | 'unavailable'
  unread: number
}
export type SupportDraft = Readonly<{
  operation: string
  text: string
  category: SupportCategory
  subject?: string
  previousId?: string
  orderId?: string
}>
export interface SupportTicketService {
  list(
    owner: string,
    signal: AbortSignal,
  ): Promise<MessagingResult<readonly SupportTicketView[]>>
  read(
    owner: string,
    id: string,
    signal: AbortSignal,
  ): Promise<MessagingResult<SupportTicketView>>
  readReference(
    owner: string,
    id: string,
    signal: AbortSignal,
  ): Promise<
    MessagingResult<Pick<SupportTicket, 'id' | 'reference' | 'category'>>
  >
  create(
    owner: string,
    draft: SupportDraft,
    signal: AbortSignal,
  ): Promise<MessagingResult<SupportTicketView>>
  reply(
    owner: string,
    id: string,
    operation: string,
    text: string,
    signal: AbortSignal,
  ): Promise<MessagingResult<SupportTicketView>>
  recover(
    owner: string,
    operation: string,
    signal: AbortSignal,
  ): Promise<MessagingResult<SupportTicketView>>
  orderContext(owner: string, id: string, signal: AbortSignal): Promise<boolean>
  subscribe(listener: () => void): () => void
  revision(): number
}
