import type { PatientRouteId } from '@/app/routes'
import type { HomeSnapshot } from '@/services/home'

export type HomeAction = {
  label: string
  route: PatientRouteId
  context?: Record<string, string>
  requestId?: string
}

export function homeReferralAction(home: HomeSnapshot): HomeAction | undefined {
  if (!home.referralId) return
  const showRecommendations =
    home.referralStatus === 'sent' && home.recommendationsEnabled !== false
  return {
    label: showRecommendations ? 'مشاهده پیشنهادها' : 'مشاهده وضعیت',
    route: showRecommendations ? 'referralRecommendations' : 'referralStatus',
    context: { referral: home.referralId },
  }
}

export function homeActions(home: HomeSnapshot) {
  const { state, order, record, subscription, plan, messaging } = home
  let primary: HomeAction | undefined
  let secondary: HomeAction | undefined
  let team: HomeAction | undefined
  const nearExpiry = state.kind === 'expiry' && state.variant === 'near'
  const hasActiveCare =
    subscription?.status === 'active' && (state.kind === 'active' || nearExpiry)
  let currentPlan: HomeAction | undefined

  if (hasActiveCare && plan.visibility === 'published') {
    currentPlan = {
      label: nearExpiry ? 'برنامهٔ فعلی' : 'مشاهده رژیم',
      route: 'nutritionPlan',
      context: { plan: plan.id, subscription: subscription.id },
    }
  }

  if (hasActiveCare && messaging.canSend && messaging.conversationId) {
    team = {
      label: 'پیام به تیم',
      route: 'careConversation',
      context: {
        conversation: messaging.conversationId,
        subscription: subscription.id,
      },
    }
  }

  switch (state.kind) {
    case 'newly-onboarded':
      primary = { label: 'مشاهده پزشکان', route: 'doctors' }
      secondary = { label: 'کمک در انتخاب', route: 'doctorReferral' }
      break
    case 'free':
      primary = {
        label: 'پزشکان پیشنهادی',
        route: 'doctors',
        context: { view: 'suggested' },
      }
      secondary = {
        label: 'محتوای رایگان',
        route: 'education',
        context: { view: 'free' },
      }
      break
    case 'awaiting-recommendation':
      primary = homeReferralAction(home)
      break
    case 'unpaid':
      if (order?.status === 'unpaid') {
        const context = { order: order.id }
        primary = { label: 'مشاهدهٔ سفارش', route: 'payment', context }
        if (order.canCancel)
          secondary = { label: 'لغو', route: 'cancelOrder', context }
      }
      break
    case 'payment-review':
      if (order?.status === 'payment-review')
        primary = {
          label: 'مشاهده جزئیات',
          route: 'orderDetails',
          context: { order: order.id },
        }
      break
    case 'incomplete-record':
      if (home.fromSubscriptions && subscription)
        primary = {
          label: home.medicalRequestId
            ? 'مشاهده درخواست تکمیل'
            : 'ادامه تکمیل پرونده',
          route: home.medicalRequestId
            ? 'medicalRequest'
            : home.medicalConsentRequired
              ? 'medicalConsent'
              : 'medicalIntake',
          requestId: home.medicalRequestId,
          context: { subscription: subscription.id },
        }
      else if (record?.status === 'incomplete')
        primary = {
          label: 'ادامه تکمیل پرونده',
          route: 'medicalRecord',
          context: { record: record.id },
        }
      break
    case 'awaiting-plan':
      if (home.fromSubscriptions) {
        primary =
          home.record?.status === 'submitted' && subscription
            ? {
                label: 'مشاهده وضعیت بررسی',
                route: 'medicalReview',
                context: { subscription: subscription.id },
              }
            : { label: 'پیگیری وضعیت دوره', route: 'care' }
        break
      }
      primary = {
        label: 'شروع آموزش هفته اول',
        route: 'education',
        context: home.firstWeekEducationId
          ? { view: 'first-week', content: home.firstWeekEducationId }
          : { view: 'first-week' },
      }
      break
    case 'active':
      primary =
        currentPlan ??
        (home.fromSubscriptions
          ? { label: 'مشاهدهٔ مراقبت من', route: 'care' }
          : undefined)
      break
    case 'suspended':
    case 'cancelled':
      primary = { label: 'مشاهده سوابق', route: 'history' }
      break
    case 'expiry':
      if (subscription)
        primary = {
          label: 'تمدید',
          route: 'renewal',
          context: { subscription: subscription.id },
        }
      if (home.canViewHistory)
        secondary = {
          label: 'مشاهده سوابق',
          route: 'history',
          context: subscription ? { subscription: subscription.id } : undefined,
        }
  }

  return {
    primary,
    secondary,
    team,
    currentPlan: nearExpiry ? currentPlan : undefined,
  }
}
