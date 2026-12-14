import {
  emptyProfile,
  mandatoryConsents,
  type Account,
  type AccountRestriction,
  type AuthenticationService,
  type AuthFailure,
  type AuthResult,
  type AuthState,
  type Challenge,
  type ConsentDocument,
  type ConsentRecord,
  type Profile,
} from '@/services/authentication'
import {
  normalizeMobile,
  validateProfile,
} from '@/features/authentication/validation'
import { normalizeDigits } from '@/utils/localization'
import { ageAt } from '@/utils/jalali'
import {
  demoConsentDocuments,
  demoMarketingVersion,
  demoMarketingDocument,
  fictionalAccount,
  fictionalProfile,
} from './authentication-fixtures'
import { browserConnectionHint } from '@/services/connectivity'

const storageKey = 'healfit:fictional-auth:v1'
const invalidationKey = 'healfit:auth-invalidation'
const requestWindow = 600_000
const validity = 120_000
const cooldown = 60_000
const maxAttempts = 5
const maxRequests = 3

type SavedAccount = Account & { draft?: Profile; purchaseBirthDate?: string }
type SavedSession = { phone: string; expiresAt: number }
type DemoData = {
  accounts: Record<string, SavedAccount>
  requests: Record<string, number[]>
  lastDispatch?: Record<string, number>
  sequences?: Record<string, number>
  session?: SavedSession
  restrictedPhone?: string
}

type Options = {
  storage?: Pick<Storage, 'getItem' | 'setItem'>
  now?: () => number
  wait?: () => Promise<void>
  online?: () => boolean
  documents?: readonly ConsentDocument[]
  documentSource?: () => readonly ConsentDocument[]
  profileProblem?: () => boolean
  restriction?: (phone: string) => AccountRestriction | undefined
}

const success: AuthResult = { ok: true }
const fail = (reason: AuthFailure, retryAt?: number): AuthResult =>
  retryAt === undefined ? { ok: false, reason } : { ok: false, reason, retryAt }

function load(storage: Options['storage']): DemoData {
  try {
    const source = storage?.getItem(storageKey)
    if (source) {
      const data = JSON.parse(source) as DemoData | null
      if (data?.accounts && data.requests) return data
    }
  } catch {
    // A blocked or reset browser store can still run an in-memory demo.
  }
  return { accounts: {}, requests: {} }
}

export function createMockAuthentication({
  storage,
  now = () => Date.now(),
  wait = async () => {},
  online = () => true,
  documents = demoConsentDocuments,
  documentSource = () => documents,
  profileProblem = () => false,
  restriction = () => undefined,
}: Options = {}): AuthenticationService {
  const data = load(storage)
  // The legacy fictional onboarding snapshot can survive a reload. Stage 12
  // mutations stay in mock-server memory, including during later auth writes.
  const onboardingSnapshots = new Map<string, SavedAccount>()
  let state: AuthState = { kind: 'guest' }
  let active: { view: Challenge; code: string; attempts: number } | undefined
  let revision = 0
  const listeners = new Set<() => void>()

  function publish(next: AuthState) {
    state = next
    for (const listener of listeners) listener()
  }

  function persist() {
    try {
      storage?.setItem(
        storageKey,
        JSON.stringify({
          ...data,
          accounts: {
            ...data.accounts,
            ...Object.fromEntries(onboardingSnapshots),
          },
        }),
      )
    } catch {
      // Unavailable storage limits draft and session recovery to this load.
    }
  }

  function record(
    id: string,
    type: ConsentRecord['type'],
    version: string,
    accepted: boolean,
  ): ConsentRecord {
    return {
      accountId: id,
      type,
      version,
      accepted,
      recordedAt: new Date(now()).toISOString(),
    }
  }

  function accountFor(
    fixture: NonNullable<ReturnType<typeof fictionalAccount>>,
  ): SavedAccount {
    const saved = data.accounts[fixture.id]
    if (
      saved?.id === fixture.id &&
      saved.profile &&
      Array.isArray(saved.consents)
    )
      return saved
    const complete = ['complete', 'renewal', 'short-session'].includes(
      fixture.scenario,
    )
    return {
      id: fixture.id,
      profileComplete: complete,
      profile: complete ? { ...fictionalProfile } : { ...emptyProfile },
      draft:
        fixture.scenario === 'incomplete'
          ? {
              ...emptyProfile,
              firstName: 'سارا',
              lastName: 'نمونه',
              birthDate: '1375/08/21',
            }
          : undefined,
      consents: complete
        ? documentSource()
            .map(({ type, version }) =>
              record(
                fixture.id,
                type,
                fixture.scenario === 'renewal' && type === 'terms'
                  ? 'demo-terms-v1'
                  : version,
                true,
              ),
            )
            .concat(
              fixture.scenario === 'complete'
                ? [record(fixture.id, 'marketing', demoMarketingVersion, true)]
                : [],
            )
        : [],
    }
  }

  function visibleAccount(account: SavedAccount): Account {
    return {
      id: account.id,
      profileComplete: account.profileComplete,
      profileRevision: account.profileRevision,
      profile: { ...(account.draft ?? account.profile) },
      consents: account.consents.map((item) => ({ ...item })),
    }
  }

  function clearSession(expired = false) {
    revision++
    active = undefined
    delete data.session
    delete data.restrictedPhone
    persist()
    if (expired) publish({ kind: 'guest', expired: true })
    else guest()
  }

  function readSession() {
    const session = data.session
    const phone = data.restrictedPhone ?? session?.phone
    const policy = phone && restrictionFor(phone)
    if (phone && policy) {
      revision++
      active = undefined
      delete data.session
      data.restrictedPhone = phone
      persist()
      publish({ kind: 'restricted', restriction: policy })
      return
    }
    if (data.restrictedPhone) {
      clearSession()
      return
    }
    if (!session) return
    const fixture = fictionalAccount(session.phone)
    if (
      !fixture ||
      !Number.isFinite(session.expiresAt) ||
      session.expiresAt <= now()
    ) {
      clearSession(true)
      return
    }
    publish({
      kind: 'session',
      account: visibleAccount(accountFor(fixture)),
      expiresAt: session.expiresAt,
    })
  }

  readSession()

  function restrictionFor(phone: string) {
    return (
      restriction(phone) ??
      (fictionalAccount(phone)?.scenario === 'restricted' ? {} : undefined)
    )
  }

  function refreshSession() {
    if (
      state.kind === 'session' &&
      (state.expiresAt <= now() ||
        (data.session && restrictionFor(data.session.phone)))
    )
      readSession()
    else if (
      state.kind === 'restricted' &&
      data.restrictedPhone &&
      !restrictionFor(data.restrictedPhone)
    )
      clearSession()
  }

  async function transport(signal?: AbortSignal): Promise<AuthResult> {
    const started = revision
    if (!online()) return fail('offline')
    try {
      await wait()
    } catch {
      return fail('network')
    }
    if (signal?.aborted || started !== revision) return fail('superseded')
    return online() ? success : fail('offline')
  }

  function guest(challenge?: Challenge, phone = challenge?.phone) {
    publish({ kind: 'guest', challenge, phone })
  }

  function current(id: number) {
    return active?.view.id === id ? active : undefined
  }

  async function issue(
    phone: string,
    signal?: AbortSignal,
    previousId?: number,
  ) {
    if (state.kind !== 'guest') return fail('superseded')
    const fixture = fictionalAccount(phone)
    if (!fixture) return fail('demo-phone')
    const started = revision
    const ready = await transport(signal)
    if (!ready.ok) return ready
    if (
      signal?.aborted ||
      started !== revision ||
      state.kind !== 'guest' ||
      (previousId !== undefined && !current(previousId))
    )
      return fail('superseded')
    const startedAt = now()
    const history = data.requests[fixture.id] ?? []
    const recent = history.filter((time) => startedAt - time < requestWindow)
    const windowEnd = (recent[0] ?? startedAt) + requestWindow
    if (recent.length >= maxRequests) return fail('rate', windowEnd)
    const last = data.lastDispatch?.[fixture.id]
    if (last !== undefined && startedAt - last < cooldown)
      return fail('cooldown', last + cooldown)
    if (fixture.scenario === 'network') return fail('network')

    const requests = [...recent, startedAt]
    data.requests[fixture.id] = requests
    if (fixture.scenario === 'sms') {
      persist()
      return fail('sms')
    }
    data.lastDispatch ??= {}
    data.lastDispatch[fixture.id] = startedAt
    data.sequences ??= {}
    const sequence = data.sequences[fixture.id] ?? 0
    data.sequences[fixture.id] = sequence + 1
    persist()
    const view = {
      id: ++revision,
      phone,
      expiresAt: startedAt + validity,
      resendAt: Math.max(
        startedAt + cooldown,
        requests.length === maxRequests ? windowEnd : 0,
      ),
      invalidated: false,
    }
    // A repeatable, intentionally public demo sequence. No SMS or secrets.
    active = {
      view,
      code: String((246810 + sequence) % 1_000_000).padStart(6, '0'),
      attempts: 0,
    }
    guest(view)
    return success
  }

  function sessionAccount() {
    refreshSession()
    if (state.kind !== 'session' || !data.session) return undefined
    const fixture = fictionalAccount(data.session.phone)
    if (!fixture || fixture.scenario === 'restricted') return undefined
    return accountFor(fixture)
  }

  function pendingDocuments(account: Account) {
    return documentSource().filter(
      ({ type, version }) =>
        !account.consents.some(
          (item) =>
            item.type === type && item.version === version && item.accepted,
        ),
    )
  }

  function completedAccount(owner: string) {
    const account = sessionAccount()
    return account?.id === owner &&
      account.profileComplete &&
      mandatoryConsents.every((type) =>
        documentSource().some((doc) => doc.type === type),
      ) &&
      !pendingDocuments(account).length
      ? account
      : undefined
  }

  function marketingConsent(account: Account) {
    return account.consents.filter(({ type }) => type === 'marketing').at(-1)
  }

  return {
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    restoreSession: () => state,
    refreshSession,
    recheckDocuments: readSession,
    requestOtp(phone, signal) {
      const normalized = normalizeMobile(phone)
      return normalized
        ? issue(normalized, signal)
        : Promise.resolve(fail('invalid-phone'))
    },
    resendOtp(id, signal) {
      const challenge = current(id)
      return challenge
        ? issue(challenge.view.phone, signal, id)
        : Promise.resolve(fail('superseded'))
    },
    async verifyOtp(id, code, signal) {
      if (!current(id)) return fail('superseded')
      const ready = await transport(signal)
      if (!ready.ok) return ready
      const challenge = current(id)
      if (!challenge) return fail('superseded')
      if (challenge.view.invalidated) return fail('attempts')
      if (now() >= challenge.view.expiresAt) return fail('expired-code')
      const normalized = normalizeDigits(code)
      if (normalized !== challenge.code) {
        challenge.attempts++
        if (challenge.attempts < maxAttempts) return fail('incorrect-code')
        challenge.view = { ...challenge.view, invalidated: true }
        guest(challenge.view)
        return fail('attempts')
      }

      const { phone } = challenge.view
      active = undefined
      revision++
      const fixture = fictionalAccount(phone)
      if (!fixture || restrictionFor(phone)) {
        data.restrictedPhone = phone
        readSession()
        return fail('restricted')
      }
      data.accounts[fixture.id] = accountFor(fixture)
      data.session = {
        phone,
        expiresAt:
          now() + (fixture.scenario === 'short-session' ? 15_000 : 1_800_000),
      }
      persist()
      readSession()
      return success
    },
    editPhone() {
      if (state.kind !== 'guest') return
      const phone = state.phone
      active = undefined
      revision++
      guest(undefined, phone)
    },
    resolveAccount() {
      const account = sessionAccount()
      return account && visibleAccount(account)
    },
    resolveOnboarding(account) {
      if (!account.profileComplete) return 'profile'
      if (
        mandatoryConsents.some(
          (type) => !documentSource().some((doc) => doc.type === type),
        ) ||
        pendingDocuments(account).length
      )
        return 'consent'
      return 'complete'
    },
    saveProfileDraft(profile) {
      const account = sessionAccount()
      if (!account || (account.profileComplete && account.consents.length))
        return false
      data.accounts[account.id] = { ...account, draft: { ...profile } }
      persist()
      return true
    },
    async updateInitialProfile(profile, signal) {
      const started = revision
      const ready = await transport(signal)
      if (!ready.ok) return ready
      if (signal?.aborted || started !== revision) return fail('superseded')
      const account = sessionAccount()
      if (!account) return fail('expired-session')
      if (account.profileComplete && account.consents.length)
        return fail('invalid-profile')
      const { errors, value } = validateProfile(profile, now())
      if (Object.keys(errors).length) return fail('invalid-profile')
      data.accounts[account.id] = {
        ...account,
        draft: undefined,
        profile: value,
        profileComplete: true,
      }
      persist()
      readSession()
      return success
    },
    registeredMobile(owner) {
      return completedAccount(owner) ? data.session?.phone : undefined
    },
    purchaseBirthDate(owner) {
      const account = completedAccount(owner)
      return account?.purchaseBirthDate || account?.profile.birthDate
    },
    async updateProfile(owner, profile, expectedRevision, signal) {
      if (!completedAccount(owner)) return fail('expired-session')
      const ready = await transport(signal)
      if (!ready.ok) return ready
      const account = completedAccount(owner)
      if (!account) return fail('expired-session')
      if ((account.profileRevision ?? 0) !== expectedRevision)
        return fail('profile-conflict')
      if (profileProblem()) return fail('network')
      const { errors, value } = validateProfile(profile, now())
      if (Object.keys(errors).length) return fail('invalid-profile')
      const priorDate = account.purchaseBirthDate || account.profile.birthDate
      const priorAge = ageAt(priorDate, now())
      onboardingSnapshots.set(owner, onboardingSnapshots.get(owner) ?? account)
      data.accounts[owner] = {
        ...account,
        profile: value,
        profileRevision: expectedRevision + 1,
        purchaseBirthDate:
          priorAge !== undefined && priorAge < 18 && priorDate > value.birthDate
            ? priorDate
            : undefined,
      }
      readSession()
      return success
    },
    marketingEligible(owner) {
      const account = completedAccount(owner)
      const current = account && marketingConsent(account)
      return (
        current?.accepted === true && current.version === demoMarketingVersion
      )
    },
    marketingDocument(owner) {
      return completedAccount(owner) ? demoMarketingDocument : undefined
    },
    async withdrawMarketing(owner, signal) {
      if (!completedAccount(owner)) return fail('expired-session')
      const ready = await transport(signal)
      if (!ready.ok) return ready
      const account = completedAccount(owner)
      if (!account) return fail('expired-session')
      const current = marketingConsent(account)
      if (!current?.accepted || current.version !== demoMarketingVersion)
        return success
      onboardingSnapshots.set(owner, onboardingSnapshots.get(owner) ?? account)
      data.accounts[owner] = {
        ...account,
        consents: [
          ...account.consents,
          record(owner, 'marketing', current.version, false),
        ],
      }
      readSession()
      return success
    },
    getConsentDocuments: documentSource,
    async submitConsents(input, signal) {
      const started = revision
      const ready = await transport(signal)
      if (!ready.ok) return ready
      if (signal?.aborted || started !== revision) return fail('superseded')
      const account = sessionAccount()
      if (!account) return fail('expired-session')
      const pending = pendingDocuments(account)
      if (
        !account.profileComplete ||
        !pending.length ||
        mandatoryConsents.some(
          (type) => !documentSource().some((doc) => doc.type === type),
        ) ||
        pending.some(({ type, version }) => input.mandatory[type] !== version)
      )
        return fail('invalid-consent')
      const records = pending.map(({ type, version }) =>
        record(account.id, type, version, true),
      )
      const previouslyAccepted = account.consents.some(
        ({ type, accepted }) => type !== 'marketing' && accepted,
      )
      if (!previouslyAccepted)
        records.push(
          record(
            account.id,
            'marketing',
            demoMarketingVersion,
            input.marketing === true,
          ),
        )
      data.accounts[account.id] = {
        ...account,
        consents: [...account.consents, ...records],
      }
      persist()
      readSession()
      return success
    },
    signOut() {
      clearSession()
    },
    expireSession(accountId) {
      if (state.kind === 'session' && state.account.id === accountId)
        clearSession(true)
    },
  }
}

export function createBrowserAuthentication(
  options: Pick<
    Options,
    'profileProblem' | 'documentSource' | 'restriction' | 'online'
  > = {},
) {
  let storage: Storage | undefined
  try {
    storage = window.sessionStorage
  } catch {
    // The prototype still works without reload persistence.
  }
  const marker = () => {
    try {
      return window.localStorage.getItem(invalidationKey)
    } catch {
      return null
    }
  }
  let generation = marker()
  // Only fictional onboarding may be restored after a reload. A cold offline
  // load or an invalidated cloned tab cannot restore the stored demo session.
  try {
    if (
      !browserConnectionHint() ||
      (generation && storage?.getItem(invalidationKey) !== generation)
    ) {
      const saved = load(storage)
      delete saved.session
      delete saved.restrictedPhone
      storage?.setItem(storageKey, JSON.stringify(saved))
    }
    if (generation) storage?.setItem(invalidationKey, generation)
  } catch {
    storage = undefined
  }
  const service = createMockAuthentication({
    online: browserConnectionHint,
    ...options,
    storage,
    wait: () => new Promise((resolve) => window.setTimeout(resolve, 280)),
  })
  return {
    ...service,
    signOut() {
      service.signOut()
      try {
        generation = crypto.randomUUID()
        window.localStorage.setItem(invalidationKey, generation)
        storage?.setItem(invalidationKey, generation)
      } catch {
        // The current tab was already cleared.
      }
    },
    watchInvalidation() {
      const invalidate = () => {
        const latest = marker()
        if (!latest || latest === generation) return
        generation = latest
        service.signOut()
        try {
          storage?.setItem(invalidationKey, latest)
        } catch {
          /* Memory already cleared. */
        }
      }
      const onStorage = (event: StorageEvent) => {
        if (event.key === invalidationKey) invalidate()
      }
      window.addEventListener('storage', onStorage)
      window.addEventListener('pageshow', invalidate)
      window.addEventListener('focus', invalidate)
      invalidate()
      return () => {
        window.removeEventListener('storage', onStorage)
        window.removeEventListener('pageshow', invalidate)
        window.removeEventListener('focus', invalidate)
      }
    },
  } satisfies AuthenticationService
}
