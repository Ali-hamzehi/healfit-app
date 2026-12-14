import type { ClinicalConversation } from '@/services/clinical-messaging'

export function careStatus(conversation: Pick<ClinicalConversation, 'period'>) {
  switch (conversation.period.status) {
    case 'expired':
      return 'پایان‌یافته'
    case 'suspended':
      return 'تعلیق‌شده'
    case 'cancelled':
      return 'لغوشده'
    default:
      return conversation.period.access.sendTherapeuticMessage
        ? 'اشتراک فعال'
        : 'فقط خواندنی'
  }
}
