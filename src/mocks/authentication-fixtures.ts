import type { ConsentDocument, Profile } from '@/services/authentication'

export const fictionalAccounts = {
  '09120000000': { id: 'demo-onboarding-user-01', scenario: 'new' },
  '09123456789': { id: 'demo-patient-01', scenario: 'complete' },
  '09120000002': { id: 'demo-incomplete', scenario: 'incomplete' },
  '09120000003': { id: 'demo-renewal', scenario: 'renewal' },
  '09120000004': { id: 'demo-restricted', scenario: 'restricted' },
  '09120000005': { id: 'demo-sms-error', scenario: 'sms' },
  '09120000006': { id: 'demo-network-error', scenario: 'network' },
  '09120000007': { id: 'demo-short-session', scenario: 'short-session' },
} as const

export function fictionalAccount(phone: string) {
  return Object.hasOwn(fictionalAccounts, phone)
    ? fictionalAccounts[phone as keyof typeof fictionalAccounts]
    : undefined
}

export const fictionalProfile: Profile = {
  firstName: 'سارا',
  lastName: 'احمدی',
  gender: 'female',
  birthDate: '1375-08-21',
  goal: 'weight-loss',
}

export const demoConsentDocuments: readonly ConsentDocument[] = [
  {
    type: 'terms',
    title: 'قوانین استفاده',
    version: 'demo-terms-v2',
    text: 'این صفحه محل نمایش نسخهٔ قوانین استفاده است. متن حقوقی تأییدشده برای این نمونه در دسترس نیست.',
  },
  {
    type: 'privacy',
    title: 'سیاست حریم خصوصی',
    version: 'demo-privacy-v1',
    text: 'این صفحه محل نمایش نسخهٔ سیاست حریم خصوصی است. در این نمونه فقط از اطلاعات ساختگی استفاده کنید.',
  },
]
export const demoMarketingVersion = 'demo-marketing-v1'
export const demoMarketingDocument = {
  title: 'پیام‌های بازاریابی و پیشنهادها',
  version: demoMarketingVersion,
  text: 'در این نمونه، رضایت اختیاری فقط به پیام پیشنهادها و اطلاع‌رسانی بازاریابی مربوط است. تغییر آن روی پیام‌های ضروری حساب، سفارش و خدمات درمانی اثری ندارد.',
}
