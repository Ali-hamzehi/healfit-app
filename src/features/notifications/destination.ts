import {
  medicalPath,
  nutritionPath,
  orderPath,
  referralPath,
  subscriptionPath,
  supportTicketPath,
} from '@/app/routes'
import type { ClinicalMessagingService } from '@/services/clinical-messaging'
import type { MedicalRecordsService } from '@/services/medical-records'
import type {
  NotificationDestination,
  NotificationResult,
} from '@/services/notifications'
import type { NutritionService } from '@/services/nutrition'
import type { OrderService } from '@/services/orders'
import type { ReferralService } from '@/services/referral'
import type { SubscriptionService } from '@/services/subscriptions'
import type { SupportTicketService } from '@/services/support-tickets'

type DestinationServices = {
  authorized: () => boolean
  orders: OrderService
  subscriptions: SubscriptionService
  medical: MedicalRecordsService
  nutrition: NutritionService
  clinical: ClinicalMessagingService
  support: SupportTicketService
  referral: ReferralService
  recommendationsEnabled?: boolean
}

export async function resolveNotificationDestination(
  owner: string,
  target: NotificationDestination,
  services: DestinationServices,
  signal: AbortSignal,
): Promise<NotificationResult<string>> {
  if (!services.authorized()) return { kind: 'forbidden' }
  const allow = (path: string): NotificationResult<string> => {
    signal.throwIfAborted()
    return services.authorized()
      ? { kind: 'ready', data: path }
      : { kind: 'forbidden' }
  }
  const unavailable = (kind?: string): NotificationResult<string> => ({
    kind:
      kind === 'network' || kind === 'offline' || kind === 'forbidden'
        ? kind
        : 'unavailable',
  })
  const {
    orders,
    subscriptions,
    medical,
    nutrition,
    clinical,
    support,
    referral,
  } = services
  switch (target.kind) {
    case 'order': {
      const result = await orders.read(owner, target.id, signal)
      return result.kind === 'ready' && result.data.order.accountId === owner
        ? allow(orderPath('orderDetails', target.id))
        : unavailable(result.kind)
    }
    case 'subscription': {
      const result = await subscriptions.read(owner, target.id, signal)
      return result.kind === 'ready' &&
        result.data.accountId === owner &&
        result.data.status !== 'unavailable'
        ? allow(subscriptionPath('subscriptionDetails', target.id))
        : unavailable(result.kind)
    }
    case 'medical':
    case 'medical-request': {
      const subscriptionId =
        'subscriptionId' in target ? target.subscriptionId : target.id
      const result = await medical.read({ owner, subscriptionId }, signal)
      if (result.kind !== 'ready') return unavailable(result.kind)
      if (target.kind === 'medical')
        return allow(medicalPath('medicalRecord', subscriptionId))
      const request = result.data.assignment?.request
      return request?.id === target.id && request.state === 'open'
        ? allow(
            medicalPath('medicalRequest', subscriptionId, {
              request: target.id,
            }),
          )
        : unavailable()
    }
    case 'plan':
    case 'plan-library':
    case 'revision': {
      const result = await nutrition.library(
        { owner, subscriptionId: target.subscriptionId },
        signal,
      )
      if (result.kind !== 'ready') return unavailable(result.kind)
      const library = result.data
      if (!library.connected) return unavailable('offline')
      if (target.kind === 'plan-library')
        return allow(nutritionPath('nutritionPlan', target.subscriptionId))
      if (target.kind === 'revision')
        return library.requests.some(({ id }) => id === target.id)
          ? allow(
              nutritionPath(
                'nutritionRevisionStatus',
                target.subscriptionId,
                target.id,
              ),
            )
          : unavailable()
      const accessible = [library.current, ...library.previous].some(
        (version) => version?.id === target.id && version.document.available,
      )
      return accessible
        ? allow(
            nutritionPath('nutritionViewer', target.subscriptionId, target.id),
          )
        : unavailable()
    }
    case 'clinical': {
      // List checks access without acknowledging any clinical messages.
      const result = await clinical.list(owner, signal)
      return result.kind === 'ready' &&
        result.data.some(({ period }) => period.id === target.id)
        ? allow(subscriptionPath('careConversation', target.id))
        : unavailable(result.kind)
    }
    case 'support': {
      const result = await support.readReference(owner, target.id, signal)
      return result.kind === 'ready'
        ? allow(supportTicketPath(target.id))
        : unavailable(result.kind)
    }
    case 'referral': {
      const result = await referral.get(owner, target.id, signal)
      return result.kind === 'ready' &&
        result.data.status === 'sent' &&
        referral.notificationFor(owner, target.id)
        ? allow(
            referralPath(
              services.recommendationsEnabled === false
                ? 'referralStatus'
                : 'referralRecommendations',
              target.id,
            ),
          )
        : unavailable(result.kind)
    }
  }
}
