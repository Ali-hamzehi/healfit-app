import type { MessagingDestination } from '@/app/routes'
import type { ClinicalMessagingService } from '@/services/clinical-messaging'
import type { SupportTicketService } from '@/services/support-tickets'
import { ClinicalConversationPage } from './ClinicalConversationPage'
import { MessagesHub } from './MessagesHub'
import {
  SupportCreatePage,
  SupportTicketPage,
  SupportTicketsPage,
} from './SupportPages'
import type { MessagingDrafts } from './messaging-drafts'
import './messaging.css'

export default function MessagingRoute({
  destination,
  owner,
  patientName,
  clinical,
  support,
  drafts,
}: {
  destination: MessagingDestination
  owner: string
  patientName: string
  clinical: ClinicalMessagingService
  support: SupportTicketService
  drafts: MessagingDrafts
}) {
  const props = { owner, patientName, drafts }
  switch (destination) {
    case 'messages':
      return <MessagesHub owner={owner} clinical={clinical} support={support} />
    case 'careConversation':
      return <ClinicalConversationPage {...props} service={clinical} />
    case 'support':
      return <SupportTicketsPage {...props} service={support} />
    case 'supportCreate':
      return <SupportCreatePage {...props} service={support} />
    case 'supportTicket':
      return <SupportTicketPage {...props} service={support} />
  }
}
