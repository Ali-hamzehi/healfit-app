import type { ClinicalMessagingService } from '@/services/clinical-messaging'
import type { HomeService } from '@/services/home'

export function withClinicalHome(
  home: HomeService,
  clinical: ClinicalMessagingService,
  preview: boolean,
): HomeService {
  return {
    subscribe: clinical.subscribe,
    navigationFor(owner) {
      const base = home.navigationFor(owner)
      const messages = clinical.summaries(owner)
      return base && messages
        ? {
            ...base,
            careMessageUnreadCount: messages.reduce(
              (total, item) => total + item.unread,
              0,
            ),
          }
        : base
    },
    async load(owner, signal) {
      const result = await home.load(owner, signal)
      if (
        result.kind !== 'ready' ||
        result.snapshot.accountId !== owner ||
        result.unavailableSections?.includes('messaging')
      )
        return result
      const messages = clinical.summaries(owner)
      if (!messages) return { kind: 'forbidden' }
      const conversation = messages.find(
        ({ period }) => period.id === result.snapshot.subscription?.id,
      )
      if (!conversation && preview) return result
      const unread = messages.reduce((total, item) => total + item.unread, 0)
      return {
        ...result,
        navigation: { ...result.navigation, careMessageUnreadCount: unread },
        snapshot: {
          ...result.snapshot,
          messaging: {
            canSend:
              conversation?.period.access.sendTherapeuticMessage ?? false,
            conversationId: conversation?.id,
            unread,
          },
        },
      }
    },
  }
}
