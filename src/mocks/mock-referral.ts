import { goals } from '@/services/authentication'
import {
  referralStatuses,
  type Recommendation,
  type ReferralConfig,
  type ReferralRequest,
  type ReferralService,
  type ReferralSubmission,
} from '@/services/referral'
import { waitForMock } from './mock-request'

export type ReferralFixture = ReferralRequest & {
  suggestions?: readonly Recommendation[]
}
export const demoReferralConfig: ReferralConfig = {
  goals,
  budgets: [
    { id: 'flexible', label: 'بودجهٔ منعطف' },
    { id: 'example-range', label: '۱ تا ۲ میلیون تومان' },
  ],
  genders: [
    { id: 'female', label: 'خانم' },
    { id: 'male', label: 'آقا' },
    { id: 'any', label: 'تفاوتی ندارد' },
  ],
  required: ['goal'],
}

function savedReferrals(
  storage: Storage | undefined,
  key: string,
): ReferralRequest[] {
  try {
    const data: unknown = JSON.parse(storage?.getItem(key) ?? 'null')
    if (!Array.isArray(data)) return []
    return data.flatMap((item) =>
      item &&
      typeof item.id === 'string' &&
      /^ref-[a-f0-9-]+$/.test(item.id) &&
      referralStatuses.includes(item.status)
        ? [{ id: item.id, status: item.status }]
        : [],
    )
  } catch {
    return []
  }
}

export function createMockReferral({
  currentAccount,
  config = demoReferralConfig,
  seed,
  online = () => true,
  delay = 0,
  storage,
  submissionProblem = () => undefined,
  readProblem = () => undefined,
}: {
  currentAccount: () => string | undefined
  config?: ReferralConfig
  seed?: (accountId: string) => ReferralFixture | undefined
  online?: () => boolean
  delay?: number
  storage?: Storage
  submissionProblem?: () => 'network' | 'uncertain' | undefined
  readProblem?: () => 'network' | undefined
}): ReferralService {
  const submitted = new Map<string, ReferralRequest[]>()
  const attempts = new Map<string, Map<string, ReferralRequest>>()
  const storageKey = (accountId: string) =>
    'healfit:fictional-referral:v1:' + accountId

  function records(accountId: string) {
    return (
      submitted.get(accountId) ?? savedReferrals(storage, storageKey(accountId))
    )
  }

  function lookup(
    accountId: string,
    id: string | null,
  ): ReferralFixture | undefined {
    const owned = records(accountId)
    const fixture = seed?.(accountId)
    if (id === null) return owned.at(-1) ?? fixture
    return (
      owned.find((request) => request.id === id) ??
      (fixture?.id === id ? fixture : undefined)
    )
  }

  function readProblemFor(accountId: string) {
    if (currentAccount() !== accountId) return 'forbidden'
    if (!online()) return 'offline'
    return readProblem()
  }

  return {
    configuration: config,
    latest(accountId) {
      if (currentAccount() !== accountId) return
      const request = lookup(accountId, null)
      if (request) return { id: request.id, status: request.status }
    },
    async get(accountId, id, signal) {
      await waitForMock(signal, delay)
      const kind = readProblemFor(accountId)
      if (kind) return { kind }
      const request = lookup(accountId, id)
      if (!request) return { kind: 'unavailable' }
      return {
        kind: 'ready',
        data: {
          id: request.id,
          status: request.status,
          responseLabel: request.responseLabel,
        },
      }
    },
    async submit(accountId, attempt, input, signal) {
      await waitForMock(signal, delay)
      if (currentAccount() !== accountId) return { kind: 'forbidden' }
      if (!online()) return { kind: 'offline' }
      const previousAttempts =
        attempts.get(accountId) ?? new Map<string, ReferralRequest>()
      const previous = previousAttempts.get(attempt)
      if (previous) return { kind: 'ready', data: previous }

      const fields: Extract<ReferralSubmission, { kind: 'invalid' }>['fields'] =
        {}
      if (
        (input.goal && !config.goals.includes(input.goal)) ||
        (!input.goal && config.required.includes('goal'))
      )
        fields.goal = 'یکی از هدف‌های موجود را انتخاب کنید.'
      if (
        (input.budget &&
          !config.budgets.some(({ id }) => id === input.budget)) ||
        (!input.budget && config.required.includes('budget'))
      )
        fields.budget = 'یکی از گزینه‌های بودجه را انتخاب کنید.'
      if (
        (input.gender &&
          !config.genders.some(({ id }) => id === input.gender)) ||
        (!input.gender && config.required.includes('gender'))
      )
        fields.gender = 'یکی از گزینه‌های ترجیح جنسیت را انتخاب کنید.'
      if (Object.keys(fields).length) return { kind: 'invalid', fields }

      const problem = submissionProblem()
      if (problem === 'network') return { kind: 'network' }
      const request: ReferralRequest = {
        id: 'ref-' + crypto.randomUUID(),
        status: 'registered',
      }
      const next = [...records(accountId), request]
      submitted.set(accountId, next)
      previousAttempts.set(attempt, request)
      attempts.set(accountId, previousAttempts)
      try {
        storage?.setItem(storageKey(accountId), JSON.stringify(next))
      } catch {
        // The current tab can still retrieve its in-memory request.
      }
      return problem === 'uncertain'
        ? { kind: 'uncertain' }
        : { kind: 'ready', data: request }
    },
    async reconcile(accountId, attempt, signal) {
      await waitForMock(signal, delay)
      const kind = readProblemFor(accountId)
      if (kind) return { kind }
      const request = attempts.get(accountId)?.get(attempt)
      return request
        ? { kind: 'ready', data: request }
        : { kind: 'unavailable' }
    },
    async recommendations(accountId, id, catalog, signal) {
      await waitForMock(signal, delay)
      const kind = readProblemFor(accountId)
      if (kind) return { kind }
      const fixture = lookup(accountId, id)
      if (!fixture) return { kind: 'unavailable' }
      const request = {
        id: fixture.id,
        status: fixture.status,
        responseLabel: fixture.responseLabel,
      }
      if (request.status !== 'sent') return { kind: 'ready', data: { request } }
      const items = await Promise.all(
        (fixture.suggestions ?? []).slice(0, 2).map(async (item) => ({
          item,
          result: await catalog.packageDetails(
            item.doctorId,
            item.packageId,
            { kind: 'patient', accountId },
            signal,
          ),
        })),
      )
      if (currentAccount() !== accountId) return { kind: 'forbidden' }
      if (!online() || items.some(({ result }) => result.kind === 'offline'))
        return { kind: 'offline' }
      if (items.some(({ result }) => result.kind === 'network'))
        return { kind: 'network' }
      return {
        kind: 'ready',
        data: {
          request,
          items: items.map(({ item, result }) =>
            result.kind === 'ready'
              ? {
                  id: item.id,
                  offer: result.data,
                  changedVersion: result.data.offer.version !== item.version,
                }
              : { id: item.id, unavailable: true },
          ),
        },
      }
    },
    notificationFor(accountId, id) {
      if (currentAccount() !== accountId) return
      const record = lookup(accountId, id)
      if (record?.status !== 'sent' || !record.suggestions?.length) return
      return {
        id: 'referral-recommendations:' + id,
        referralId: id,
        kind: 'referral-recommendations',
        message: 'پیشنهادهای هیل‌فیت برای شما آماده است.',
      }
    },
  }
}

export function referralTabStorage() {
  try {
    return window.sessionStorage
  } catch {
    return undefined
  }
}
