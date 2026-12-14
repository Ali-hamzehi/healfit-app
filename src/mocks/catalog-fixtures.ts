import type { Doctor, Option, PackageOffer } from '@/services/catalog'

export type DoctorFixture = Doctor & { published: boolean; verified: boolean }
export type PackageFixture = PackageOffer & {
  publication: 'draft' | 'pending' | 'published' | 'stopped' | 'archived'
  detailsWhenUnavailable?: boolean
}

const clinical = { id: 'clinical', label: 'تغذیه بالینی' }
const sports = { id: 'sports', label: 'تغذیه ورزشی' }
const nutrition = { id: 'nutrition', label: 'تغذیه' }
export const quickSpecialties: readonly Option[] = [clinical, sports]

const syntheticPortrait = (name: string) =>
  '/assets/doctors/portrait-' + name + '-reference.jpg'
export const packagePhoto =
  '/assets/doctors/package-nutrition-photo-reference.jpg'
export const catalogDoctors = [
  {
    id: 'demo-doctor-01',
    name: 'دکتر مهسا رضایی',
    title: 'متخصص تغذیه بالینی',
    specialty: clinical,
    expertise: [
      { id: 'weight-loss', label: 'کاهش وزن' },
      { id: 'diabetes', label: 'دیابت' },
    ],
    acceptance: 'open',
    published: true,
    verified: true,
    portrait: syntheticPortrait('mahsa'),
    credentials: {
      degree: 'دکتری تخصصی علوم تغذیه',
      academicTitle: 'استادیار',
      publicLicense: 'نمونه نمایشی',
    },
    bio: 'دکتر مهسا رضایی، متخصص تغذیه بالینی و استادیار است. زمینهٔ فعالیت ایشان تغذیهٔ متناسب با شرایط و سبک زندگی افراد است.',
    schedule: {
      days: 'شنبه تا چهارشنبه',
      hours: '۹ تا ۱۷',
      windows: [6, 0, 1, 2, 3].map((weekday) => ({
        weekday,
        startMinute: 9 * 60,
        endMinute: 17 * 60,
      })),
    },
    education: [
      {
        id: 'demo-content-mahsa-01',
        title: 'راهنمای تغذیه در دیابت',
        access: 'free',
      },
      {
        id: 'demo-content-mahsa-02',
        title: 'اصول شروع کاهش وزن',
        access: 'restricted',
      },
    ],
  },
  {
    id: 'demo-doctor-02',
    name: 'دکتر آرمان صادقی',
    title: 'متخصص تغذیه ورزشی',
    specialty: sports,
    expertise: [
      { id: 'athletes', label: 'تغذیه ورزشکاران' },
      { id: 'muscle', label: 'عضله‌سازی' },
    ],
    acceptance: 'open',
    published: true,
    verified: true,
    portrait: syntheticPortrait('arman'),
  },
  {
    id: 'demo-doctor-03',
    name: 'دکتر نازنین شریفی',
    title: 'متخصص تغذیه',
    specialty: nutrition,
    expertise: [
      { id: 'women', label: 'تغذیه زنان' },
      { id: 'metabolic', label: 'سلامت متابولیک' },
    ],
    acceptance: 'full',
    published: true,
    verified: true,
    portrait: syntheticPortrait('nazanin'),
  },
] as const satisfies readonly DoctorFixture[]

export const catalogPackages = [
  {
    id: 'demo-package-mahsa-01',
    doctorId: 'demo-doctor-01',
    version: 'v1',
    name: 'دوره تغذیه ۳۰ روزه',
    days: 30,
    basePriceToman: 1250000,
    entitlements: { plans: 1, revisions: 2, messaging: true },
    responseWorkingHours: 24,
    autoStartDays: 14,
    educationIncluded: true,
    postExpiryContent: 'restrict',
    photo: packagePhoto,
    publication: 'published',
    detailsWhenUnavailable: true,
  },
  {
    id: 'demo-package-mahsa-02',
    doctorId: 'demo-doctor-01',
    version: 'v1',
    name: 'دوره تغذیه ۶۰ روزه',
    days: 60,
    basePriceToman: 2300000,
    entitlements: { plans: 2, revisions: 4, messaging: true },
    autoStartDays: 14,
    educationIncluded: true,
    postExpiryContent: 'retain',
    photo: packagePhoto,
    publication: 'published',
    detailsWhenUnavailable: true,
  },
] as const satisfies readonly PackageFixture[]
