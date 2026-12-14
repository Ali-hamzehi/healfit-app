import { generatePath, matchPath, useLocation } from 'react-router-dom'

export const layouts = {
  main: { header: 'main', bottomNavigation: true },
  internal: { header: 'internal', bottomNavigation: true },
  focused: { header: 'focused', bottomNavigation: false },
  authentication: { header: 'auth', bottomNavigation: false },
  blocking: { header: 'brand', bottomNavigation: false },
} as const

export type PrimaryDestination =
  'home' | 'doctors' | 'care' | 'messages' | 'education' | 'account'
type BackDestination =
  | 'home'
  | 'messages'
  | 'support'
  | 'account'
  | 'history'
  | 'care'
  | 'medicalRecord'
  | 'medicalReview'
  | 'nutritionPlan'
  | 'doctors'
  | 'orders'
  | 'orderDetails'
  | 'doctorProfile'
  | 'packageDetails'
  | 'referralStatus'
type RouteDefinition = {
  path: string
  title: string
  layout: keyof typeof layouts
  section?: PrimaryDestination
  fallback?: BackDestination
  navLabel?: string
  public?: true
  backInBrand?: true
}

export const patientRoutes = {
  home: {
    path: '/',
    title: 'هیلفیت',
    navLabel: 'خانه',
    layout: 'main',
    section: 'home',
  },
  doctors: {
    path: '/doctors',
    title: 'پزشکان و پکیج‌ها',
    layout: 'main',
    section: 'doctors',
    public: true,
  },
  care: { path: '/care', title: 'مراقبت من', layout: 'main', section: 'care' },
  subscriptionDetails: {
    path: '/care/periods/:subscriptionId',
    title: 'جزئیات دوره',
    layout: 'internal',
    section: 'care',
    fallback: 'history',
  },
  messages: {
    path: '/messages',
    title: 'پیام‌ها',
    layout: 'main',
    section: 'messages',
  },
  education: {
    path: '/education',
    title: 'آموزش',
    layout: 'main',
    section: 'education',
  },
  account: {
    path: '/account',
    title: 'حساب من',
    layout: 'main',
    section: 'account',
  },
  installation: {
    path: '/install',
    title: 'راهنمای نصب هیلفیت',
    layout: 'blocking',
    public: true,
  },
  editProfile: {
    path: '/account/profile',
    title: 'ویرایش اطلاعات شخصی',
    layout: 'focused',
    section: 'account',
    fallback: 'account',
  },
  privacy: {
    path: '/account/privacy',
    title: 'حریم خصوصی و رضایت‌نامه‌ها',
    layout: 'focused',
    section: 'account',
    fallback: 'account',
  },
  notifications: {
    path: '/notifications',
    title: 'اعلان‌ها',
    layout: 'internal',
    fallback: 'home',
  },
  orders: {
    path: '/account/orders',
    title: 'سفارش‌ها و پرداخت‌ها',
    layout: 'internal',
    section: 'account',
    fallback: 'account',
  },
  history: {
    path: '/account/subscriptions',
    title: 'سوابق اشتراک‌ها',
    layout: 'internal',
    section: 'account',
    fallback: 'account',
  },
  support: {
    path: '/messages/support',
    title: 'پشتیبانی هیلفیت',
    layout: 'internal',
    section: 'messages',
    fallback: 'messages',
  },
  supportCreate: {
    path: '/messages/support/new',
    title: 'ثبت درخواست پشتیبانی',
    layout: 'focused',
    section: 'messages',
    fallback: 'support',
  },
  supportTicket: {
    path: '/messages/support/:ticketId',
    title: 'جزئیات درخواست پشتیبانی',
    layout: 'focused',
    section: 'messages',
    fallback: 'support',
  },
  careConversation: {
    path: '/messages/care',
    title: 'گفتگوی درمانی',
    layout: 'focused',
    section: 'messages',
    fallback: 'messages',
  },
  doctorReferral: {
    path: '/doctors/referral',
    title: 'راهنمایی برای انتخاب پزشک',
    layout: 'focused',
    section: 'doctors',
    fallback: 'doctors',
    backInBrand: true,
  },
  referralStatus: {
    path: '/doctors/referral/status',
    title: 'وضعیت درخواست معرفی پزشک',
    layout: 'internal',
    section: 'doctors',
    fallback: 'doctors',
    backInBrand: true,
  },
  referralRecommendations: {
    path: '/doctors/referral/recommendations',
    title: 'پیشنهادهای هیل‌فیت برای شما',
    layout: 'internal',
    section: 'doctors',
    fallback: 'referralStatus',
    backInBrand: true,
  },
  doctorProfile: {
    path: '/doctors/:doctorId',
    title: 'پروفایل پزشک',
    layout: 'internal',
    section: 'doctors',
    fallback: 'doctors',
    public: true,
    backInBrand: true,
  },
  packageDetails: {
    path: '/doctors/:doctorId/packages/:packageId',
    title: 'جزئیات پکیج',
    layout: 'focused',
    section: 'doctors',
    fallback: 'doctorProfile',
    public: true,
  },
  packageCheckout: {
    path: '/doctors/:doctorId/packages/:packageId/checkout',
    title: 'ادامهٔ خرید پکیج',
    layout: 'focused',
    section: 'doctors',
    fallback: 'packageDetails',
  },
  payment: {
    path: '/account/orders/payment',
    title: 'جزئیات سفارش و پرداخت',
    layout: 'focused',
    section: 'account',
    fallback: 'orders',
  },
  orderDetails: {
    path: '/account/orders/details',
    title: 'جزئیات سفارش و پرداخت',
    layout: 'focused',
    section: 'account',
    fallback: 'orders',
  },
  cancelOrder: {
    path: '/account/orders/cancel',
    title: 'لغو سفارش',
    layout: 'focused',
    section: 'account',
    fallback: 'orderDetails',
  },
  medicalRecord: {
    path: '/care/medical-record',
    title: 'پرونده پزشکی من',
    layout: 'internal',
    section: 'care',
    fallback: 'care',
  },
  medicalConsent: {
    path: '/care/medical-consent',
    title: 'رضایت خدمات پزشکی',
    layout: 'focused',
    section: 'care',
    fallback: 'care',
  },
  medicalIntake: {
    path: '/care/medical-record/intake',
    title: 'تکمیل پرونده پزشکی',
    layout: 'focused',
    section: 'care',
    fallback: 'medicalRecord',
  },
  medicalDocuments: {
    path: '/care/medical-record/documents',
    title: 'آزمایش‌ها و مدارک پزشکی',
    layout: 'internal',
    section: 'care',
    fallback: 'medicalRecord',
  },
  medicalReview: {
    path: '/care/medical-record/review',
    title: 'وضعیت بررسی پرونده',
    layout: 'internal',
    section: 'care',
    fallback: 'medicalRecord',
  },
  medicalRequest: {
    path: '/care/medical-record/requests/:requestId',
    title: 'درخواست تکمیل پرونده',
    layout: 'internal',
    section: 'care',
    fallback: 'medicalReview',
  },
  medicalHistory: {
    path: '/care/medical-record/history',
    title: 'سوابق پرونده پزشکی',
    layout: 'internal',
    section: 'care',
    fallback: 'medicalRecord',
  },
  nutritionPlan: {
    path: '/care/nutrition-plan',
    title: 'برنامه غذایی من',
    layout: 'internal',
    section: 'care',
    fallback: 'care',
  },
  nutritionViewer: {
    path: '/care/nutrition-plan/view/:versionId',
    title: 'مشاهده برنامه غذایی',
    layout: 'focused',
    section: 'care',
    fallback: 'nutritionPlan',
  },
  nutritionRevision: {
    path: '/care/nutrition-plan/revision/:versionId',
    title: 'درخواست اصلاح رژیم',
    layout: 'internal',
    section: 'care',
    fallback: 'nutritionPlan',
  },
  nutritionRevisionStatus: {
    path: '/care/nutrition-plan/requests/:requestId',
    title: 'وضعیت درخواست اصلاح رژیم',
    layout: 'internal',
    section: 'care',
    fallback: 'nutritionPlan',
  },
  renewal: {
    path: '/care/renewal',
    title: 'تمدید دوره',
    layout: 'internal',
    section: 'care',
    fallback: 'home',
  },
} as const satisfies Record<string, RouteDefinition>

export type PatientRouteId = keyof typeof patientRoutes

export const messagingRouteIds = [
  'messages',
  'careConversation',
  'support',
  'supportCreate',
  'supportTicket',
] as const
export type MessagingDestination = (typeof messagingRouteIds)[number]
export function isMessagingDestination(
  id: PatientRouteId,
): id is MessagingDestination {
  return messagingRouteIds.some((destination) => destination === id)
}
export function isMessagingRoute(route: RouteDefinition) {
  return messagingRouteIds.some((id) => patientRoutes[id] === route)
}

export function supportTicketPath(ticketId: string) {
  return generatePath(patientRoutes.supportTicket.path, { ticketId })
}

export function supportCreatePath(
  context: {
    order?: string
    category?: 'payment' | 'refund'
    previous?: string
  } = {},
) {
  const search = new URLSearchParams()
  if (context.order) search.set('order', context.order)
  if (context.category) search.set('category', context.category)
  if (context.previous) search.set('previous', context.previous)
  return patientRoutes.supportCreate.path + (search.size ? '?' + search : '')
}

const nutritionRouteIds = [
  'nutritionPlan',
  'nutritionViewer',
  'nutritionRevision',
  'nutritionRevisionStatus',
] as const
export type NutritionDestination = (typeof nutritionRouteIds)[number]

export function isNutritionRoute(route: RouteDefinition) {
  return nutritionRouteIds.some((id) => patientRoutes[id] === route)
}

export function isNutritionDestination(
  id: PatientRouteId,
): id is NutritionDestination {
  return nutritionRouteIds.some((destination) => destination === id)
}

export function nutritionPath(
  destination: NutritionDestination,
  subscription?: string,
  id?: string,
) {
  const search = subscription ? '?' + new URLSearchParams({ subscription }) : ''
  if (!id || destination === 'nutritionPlan')
    return patientRoutes.nutritionPlan.path + search
  const path =
    destination === 'nutritionRevisionStatus'
      ? generatePath(patientRoutes[destination].path, { requestId: id })
      : generatePath(patientRoutes[destination].path, { versionId: id })
  return path + search
}

export type MedicalDestination =
  | 'medicalRecord'
  | 'medicalIntake'
  | 'medicalDocuments'
  | 'medicalReview'
  | 'medicalRequest'
  | 'medicalHistory'

export const medicalRouteIds = [
  'medicalRecord',
  'medicalConsent',
  'medicalIntake',
  'medicalDocuments',
  'medicalReview',
  'medicalRequest',
  'medicalHistory',
] as const

export function isMedicalRoute(route: RouteDefinition) {
  return medicalRouteIds.some((id) => patientRoutes[id] === route)
}

export function isMedicalDestination(
  id: PatientRouteId,
): id is MedicalDestination | 'medicalConsent' {
  return medicalRouteIds.some((destination) => destination === id)
}

export function medicalPath(
  destination: MedicalDestination | 'medicalConsent',
  subscription?: string,
  context?: {
    assignment?: string
    section?: string
    request?: string
    next?: MedicalDestination
  },
) {
  const query = new URLSearchParams()
  if (subscription) query.set('subscription', subscription)
  if (context?.assignment) query.set('assignment', context.assignment)
  if (context?.section) query.set('section', context.section)
  if (context?.next) query.set('next', context.next)
  if (context?.request && destination === 'medicalConsent')
    query.set('request', context.request)
  const path =
    destination === 'medicalRequest'
      ? context?.request
        ? generatePath(patientRoutes.medicalRequest.path, {
            requestId: context.request,
          })
        : patientRoutes.medicalReview.path
      : patientRoutes[destination].path
  return path + (query.size ? '?' + query : '')
}

export const authRoutes = {
  mobile: {
    path: '/auth',
    title: 'به هیلفیت خوش آمدید',
    layout: 'authentication',
  },
  verify: {
    path: '/auth/verify',
    title: 'کد تأیید را وارد کنید',
    layout: 'authentication',
  },
  profile: {
    path: '/onboarding/profile',
    title: 'کمی بیشتر با شما آشنا شویم',
    layout: 'authentication',
  },
  consent: {
    path: '/onboarding/consent',
    title: 'قوانین و حریم خصوصی',
    layout: 'authentication',
  },
  restricted: {
    path: '/auth/restricted',
    title: 'دسترسی حساب محدود است',
    layout: 'blocking',
  },
} as const satisfies Record<string, RouteDefinition>

export const notFoundRoute: RouteDefinition = {
  path: '*',
  title: 'صفحه پیدا نشد',
  layout: 'internal',
  fallback: 'home',
}

export function matchPatientRoute(pathname: string): RouteDefinition {
  return (
    [...Object.values(patientRoutes), ...Object.values(authRoutes)].find(
      ({ path }) => matchPath(path, pathname),
    ) ?? notFoundRoute
  )
}

export function usePatientLinkState() {
  const { key } = useLocation()
  return { patientOrigin: key }
}

export function doctorPath(doctorId: string) {
  return generatePath(patientRoutes.doctorProfile.path, { doctorId })
}

export function packagePath(doctorId: string, packageId: string) {
  return generatePath(patientRoutes.packageDetails.path, {
    doctorId,
    packageId,
  })
}

export function checkoutPath(
  doctorId: string,
  packageId: string,
  version: string,
  renewalOfId?: string,
) {
  return (
    generatePath(patientRoutes.packageCheckout.path, { doctorId, packageId }) +
    '?' +
    new URLSearchParams({
      version,
      ...(renewalOfId && { renewal: renewalOfId }),
    })
  )
}

export function subscriptionPath(
  destination:
    | 'subscriptionDetails'
    | 'renewal'
    | 'medicalRecord'
    | 'medicalConsent'
    | 'nutritionPlan'
    | 'careConversation',
  id: string,
) {
  return destination === 'subscriptionDetails'
    ? generatePath(patientRoutes.subscriptionDetails.path, {
        subscriptionId: id,
      })
    : patientRoutes[destination].path +
        '?' +
        new URLSearchParams({ subscription: id })
}

export function referralPath(
  destination: 'referralStatus' | 'referralRecommendations',
  id?: string | null,
) {
  return (
    patientRoutes[destination].path +
    (id ? '?' + new URLSearchParams({ referral: id }) : '')
  )
}

export function isOrderRecordRoute(route: RouteDefinition) {
  return (
    route === patientRoutes.orderDetails ||
    route === patientRoutes.cancelOrder ||
    route === patientRoutes.payment
  )
}

export function orderPath(
  destination: 'orderDetails' | 'cancelOrder',
  id: string,
) {
  return (
    patientRoutes[destination].path + '?' + new URLSearchParams({ order: id })
  )
}
