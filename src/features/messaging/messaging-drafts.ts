import type { SelectedAttachment } from '@/services/clinical-messaging'
import type { SupportCategory } from '@/services/support-tickets'

export type CareEditor = { text: string; attachment?: SelectedAttachment }
export type TicketEditor = {
  text: string
  subject: string
  category?: SupportCategory
  operation?: string
  includeOrder?: boolean
}
export function createMessagingDrafts() {
  const care = new Map<string, CareEditor>()
  const tickets = new Map<string, TicketEditor>()
  return {
    care,
    tickets,
    hasUnsent: () =>
      [...care.values()].some(
        (draft) => draft.text.trim() || draft.attachment,
      ) ||
      [...tickets.values()].some(
        (draft) => draft.text.trim() || draft.subject.trim() || draft.operation,
      ),
    clear() {
      care.clear()
      tickets.clear()
    },
  }
}
export type MessagingDrafts = ReturnType<typeof createMessagingDrafts>
