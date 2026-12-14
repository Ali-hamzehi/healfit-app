import type { HomeService } from '@/services/home'
import type { ReferralService } from '@/services/referral'

export function withReferralHome(
  home: HomeService,
  referral: ReferralService,
  recommendationsEnabled = true,
): HomeService {
  return {
    navigationFor: home.navigationFor,
    async load(accountId, signal) {
      const result = await home.load(accountId, signal)
      if (result.kind !== 'ready' || result.snapshot.accountId !== accountId)
        return result
      const request = referral.latest(accountId)
      if (!request) return result
      const discovery = [
        'free',
        'newly-onboarded',
        'awaiting-recommendation',
      ].includes(result.snapshot.state.kind)
      return {
        ...result,
        snapshot: {
          ...result.snapshot,
          state: discovery
            ? { kind: 'awaiting-recommendation' }
            : result.snapshot.state,
          referralId: request.id,
          referralStatus: request.status,
          recommendationsEnabled,
        },
        navigation:
          discovery &&
          (request.status === 'registered' || request.status === 'under-review')
            ? { ...result.navigation, care: 'recommendation-pending' }
            : result.navigation,
      }
    },
  }
}
