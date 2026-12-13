import type { HomeService } from '@/services/home'
import type { OrderService } from '@/services/orders'

export function withOrderHome(
  home: HomeService,
  orders: OrderService,
): HomeService {
  return {
    navigationFor: home.navigationFor,
    async load(accountId, signal) {
      const result = await home.load(accountId, signal)
      if (result.kind !== 'ready' || result.snapshot.accountId !== accountId)
        return result
      const list = await orders.list(accountId, signal).catch(() => undefined)
      if (list?.kind !== 'ready' || !list.data[0]) return result
      return {
        ...result,
        snapshot: { ...result.snapshot, orderActivity: list.data[0] },
      }
    },
  }
}
