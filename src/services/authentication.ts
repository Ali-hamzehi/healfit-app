export const goals = [
  'weight-loss',
  'weight-gain',
  'sports',
  'metabolic',
  'bariatric',
  'other',
] as const
export type Goal = (typeof goals)[number]

export type Profile = {
  firstName: string
  lastName: string
  gender: '' | 'female' | 'male'
  birthDate: string
  goal: '' | Goal
}

export const emptyProfile: Profile = {
  firstName: '',
  lastName: '',
  gender: '',
  birthDate: '',
  goal: '',
}

export const mandatoryConsents = ['terms', 'privacy'] as const
export type MandatoryConsent = (typeof mandatoryConsents)[number]
export type ConsentType = MandatoryConsent | 'marketing'
export type ConsentRecord = {
  accountId: string
  type: ConsentType
  version: string
  accepted: boolean
  recordedAt: string
}
export type ConsentDocument = {
  type: MandatoryConsent
  title: string
  version: string
  text: string
}
export type ConsentInput = {
  mandatory: Partial<Record<MandatoryConsent, string>>
  marketing?: boolean
}

export type Account = {
  id: string
  profileRevision?: number
  profile: Profile
  profileComplete: boolean
  consents: readonly ConsentRecord[]
}

export type Challenge = {
  id: number
  phone: string
  expiresAt: number
  resendAt: number
  invalidated: boolean
}

export type AccountRestriction = Readonly<{
  duration?: 'temporary' | 'permanent'
}>

export type AuthState =
  | { kind: 'guest'; challenge?: Challenge; phone?: string; expired?: boolean }
  | { kind: 'restricted'; restriction: AccountRestriction }
  | { kind: 'session'; account: Account; expiresAt: number }

export type AuthFailure =
  | 'invalid-phone'
  | 'demo-phone'
  | 'network'
  | 'offline'
  | 'sms'
  | 'rate'
  | 'cooldown'
  | 'expired-code'
  | 'incorrect-code'
  | 'attempts'
  | 'superseded'
  | 'expired-session'
  | 'restricted'
  | 'invalid-profile'
  | 'invalid-consent'
  | 'profile-conflict'
export type AuthResult =
  { ok: true } | { ok: false; reason: AuthFailure; retryAt?: number }

export interface AuthenticationService {
  subscribe(listener: () => void): () => void
  restoreSession(): AuthState
  refreshSession(): void
  recheckDocuments(): void
  requestOtp(phone: string, signal?: AbortSignal): Promise<AuthResult>
  resendOtp(challengeId: number, signal?: AbortSignal): Promise<AuthResult>
  verifyOtp(
    challengeId: number,
    code: string,
    signal?: AbortSignal,
  ): Promise<AuthResult>
  editPhone(): void
  resolveAccount(): Account | undefined
  resolveOnboarding(account: Account): 'profile' | 'consent' | 'complete'
  saveProfileDraft(profile: Profile): boolean
  updateInitialProfile(
    profile: Profile,
    signal?: AbortSignal,
  ): Promise<AuthResult>
  registeredMobile(owner: string): string | undefined
  purchaseBirthDate(owner: string): string | undefined
  updateProfile(
    owner: string,
    profile: Profile,
    expectedRevision: number,
    signal?: AbortSignal,
  ): Promise<AuthResult>
  withdrawMarketing(owner: string, signal?: AbortSignal): Promise<AuthResult>
  marketingEligible(owner: string): boolean
  marketingDocument(owner: string): Omit<ConsentDocument, 'type'> | undefined
  getConsentDocuments(): readonly ConsentDocument[]
  submitConsents(
    consents: ConsentInput,
    signal?: AbortSignal,
  ): Promise<AuthResult>
  signOut(): void
  watchInvalidation?(): () => void
  expireSession(accountId: string): void
}
