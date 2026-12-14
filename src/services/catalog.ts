export type CatalogViewer =
  { kind: 'guest' } | { kind: 'patient'; accountId: string }
export type Acceptance = 'open' | 'limited' | 'closed' | 'full'
export type Option = Readonly<{ id: string; label: string }>
export type Doctor = Readonly<{
  id: string
  name: string
  title: string
  specialty: Option
  expertise: readonly Option[]
  acceptance: Acceptance
  portrait?: string
  credentials?: {
    degree: string
    academicTitle?: string
    publicLicense?: string
  }
  bio?: string
  schedule?: {
    days: string
    hours: string
    responseWorkingHours?: number
    windows?: readonly {
      weekday: number
      startMinute: number
      endMinute: number
    }[]
    leave?: readonly { startAt: string; endAt: string }[]
  }
  education?: readonly {
    id: string
    title: string
    access: 'free' | 'restricted'
  }[]
}>
export type PackageOffer = Readonly<{
  id: string
  doctorId: string
  version: string
  name: string
  days: number
  basePriceToman: number
  entitlements: { plans: number; revisions: number; messaging: boolean }
  responseWorkingHours?: number
  autoStartDays?: number
  educationIncluded?: boolean
  postExpiryContent?: 'retain' | 'restrict'
  renewalFollowUp?: boolean
  photo?: string
}>
export type PurchaseDenial =
  | 'full'
  | 'closed'
  | 'stopped'
  | 'unpublished'
  | 'version-changed'
  | 'age-guardian'
  | 'same-area'
  | 'invalid-offer'
export type Eligibility =
  | { kind: 'eligible' }
  | { kind: 'sign-in' }
  | { kind: 'denied'; reason: PurchaseDenial }
export type PublicOffer = {
  doctor: Doctor
  offer: PackageOffer
  eligibility: Eligibility
}
export type CatalogResult<T> =
  { kind: 'ready'; data: T } | { kind: 'network' | 'offline' | 'unavailable' }
export type DirectoryFilters = { specialty: string; expertise: string }
export type DirectoryQuery = DirectoryFilters & { query: string }
export type DirectoryOptions = {
  specialties: readonly Option[]
  expertise: readonly Option[]
  quickSpecialties: readonly Option[]
}

export interface CatalogService {
  search(
    query: DirectoryQuery,
    signal: AbortSignal,
  ): Promise<
    CatalogResult<{
      doctors: readonly Doctor[]
      options: DirectoryOptions
      directoryEmpty: boolean
    }>
  >
  profile(
    doctorId: string,
    viewer: CatalogViewer,
    signal: AbortSignal,
  ): Promise<
    CatalogResult<{
      doctor: Doctor
      packages: readonly PublicOffer[]
    }>
  >
  packageDetails(
    doctorId: string,
    packageId: string,
    viewer: CatalogViewer,
    signal: AbortSignal,
  ): Promise<CatalogResult<PublicOffer>>
  checkIntent(
    doctorId: string,
    packageId: string,
    version: string,
    viewer: CatalogViewer,
    signal: AbortSignal,
  ): Promise<CatalogResult<Eligibility>>
}
