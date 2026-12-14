import type { PatientEvent } from '@/services/message-events'
import type { Notification } from '@/services/notifications'

const copy = {
  'payment-confirmed': [
    'پرداخت شما تأیید شد',
    'وضعیت سفارش را در جزئیات ببینید.',
    true,
  ],
  'payment-unsuccessful': [
    'پرداخت سفارش تأیید نشد',
    'جزئیات وضعیت سفارش به‌روز شد.',
    true,
  ],
  'subscription-created': [
    'اشتراک شما ایجاد شد',
    'وضعیت دوره را در مراقبت من بررسی کنید.',
    false,
  ],
  'subscription-started': [
    'دوره درمانی شما آغاز شد',
    'جزئیات دوره در مراقبت من در دسترس است.',
    false,
  ],
  'expiry-reminder': [
    'دوره شما به پایان نزدیک است',
    'زمان باقی‌مانده را در جزئیات دوره ببینید.',
    false,
  ],
  'medical-completion': [
    'درخواست تکمیل پرونده پزشکی',
    'موارد درخواستی را در پرونده بررسی کنید.',
    true,
  ],
  'medical-approved': [
    'بررسی پرونده انجام شد',
    'وضعیت را در پرونده پزشکی ببینید.',
    false,
  ],
  'plan-published': [
    'برنامه غذایی جدید شما آماده است',
    'برنامه را در مراقبت من مشاهده کنید.',
    true,
  ],
  'plan-revised': [
    'نسخهٔ جدید برنامه غذایی آماده است',
    'نسخهٔ تازه در مراقبت من در دسترس است.',
    true,
  ],
  'plan-recalled': [
    'یک نسخه از برنامه غذایی فراخوانی شد',
    'نسخه‌های در دسترس را در مراقبت من بررسی کنید.',
    false,
  ],
  'revision-published': [
    'درخواست اصلاح برنامه به‌روز شد',
    'نتیجهٔ درخواست اصلاح را مشاهده کنید.',
    false,
  ],
  'clinical-incoming': [
    'پیام جدید از تیم درمان',
    'گفتگوی درمانی را برای مشاهده باز کنید.',
    true,
  ],
  'support-reply': [
    'پاسخ جدید پشتیبانی',
    'پاسخ را در جزئیات درخواست ببینید.',
    undefined,
  ],
  'support-status': [
    'وضعیت درخواست پشتیبانی به‌روز شد',
    'جزئیات درخواست پشتیبانی را باز کنید.',
    false,
  ],
  'referral-recommendations': [
    'پیشنهادهای هیلفیت آماده است',
    'پزشکان پیشنهادی برای درخواست خود را ببینید.',
    false,
  ],
} as const satisfies Record<
  PatientEvent['kind'],
  readonly [string, string, boolean | undefined]
>

function destination(event: PatientEvent): Notification['destination'] {
  const id = event.targetId
  switch (event.kind) {
    case 'payment-confirmed':
    case 'payment-unsuccessful':
      return { kind: 'order', id }
    case 'subscription-created':
    case 'subscription-started':
    case 'expiry-reminder':
      return { kind: 'subscription', id }
    case 'medical-approved':
      return { kind: 'medical', id }
    case 'medical-completion':
      return {
        kind: 'medical-request',
        id,
        subscriptionId: event.subscriptionId,
      }
    case 'plan-published':
    case 'plan-revised':
      return { kind: 'plan', id, subscriptionId: event.subscriptionId }
    case 'plan-recalled':
      return { kind: 'plan-library', subscriptionId: event.subscriptionId }
    case 'revision-published':
      return { kind: 'revision', id, subscriptionId: event.subscriptionId }
    case 'clinical-incoming':
      return { kind: 'clinical', id }
    case 'support-reply':
    case 'support-status':
      return { kind: 'support', id }
    case 'referral-recommendations':
      return { kind: 'referral', id }
  }
}

export function notificationForEvent(
  event: PatientEvent,
  readAt?: string,
): Notification {
  const [title, description, critical] = copy[event.kind]
  return {
    id: 'notice:' + event.id,
    sourceEventId: event.id,
    owner: event.owner,
    type: event.kind,
    createdAt: new Date(event.at).toISOString(),
    title,
    description,
    destination: destination(event),
    readAt,
    deliveryPolicy: {
      critical,
      externalText: 'برای مشاهدهٔ به‌روزرسانی، هیلفیت را باز کنید.',
    },
  }
}
