import type { PatientEvent } from '@/services/message-events'
import type {
  Notification,
  NotificationFailure,
  NotificationResult,
  NotificationService,
  NotificationSnapshot,
} from '@/services/notifications'
import { createMessageChannel } from './message-channel'
import { waitForMock } from './mock-request'
import { notificationForEvent } from './notification-events'

export type NotificationSeed = { event: PatientEvent; readAt?: string }
type Operation = 'list' | 'read' | 'read-all'

export function createMockNotifications({
  owner,
  authorized,
  now = Date.now,
  online = () => true,
  delay = 0,
  seed = [],
  fault,
  beforeCommit,
}: {
  owner?: string
  authorized: () => boolean
  now?: () => number
  online?: () => boolean
  delay?: number
  seed?: readonly NotificationSeed[]
  fault?: (operation: Operation) => boolean
  beforeCommit?: (operation: Operation) => void
}) {
  const records = new Map<string, Notification>()
  const changes = createMessageChannel()
  let closed = false
  let verified: NotificationSnapshot | undefined
  const owns = (account: string) => !closed && owner === account && authorized()
  const stamp = () => new Date(now()).toISOString()

  function collect() {
    const items = [...records.values()].sort(
      (a, b) =>
        b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id),
    )
    return {
      items,
      unread: items.filter((item) => !item.readAt).length,
      verifiedAt: stamp(),
    }
  }

  function verify() {
    verified = collect()
    changes.changed()
    return verified
  }

  function ingest(event: PatientEvent, readAt?: string) {
    if (
      event.owner !== owner ||
      closed ||
      !Number.isFinite(Date.parse(event.at))
    )
      return
    const item = notificationForEvent(event, readAt)
    if (records.has(item.id)) return
    records.set(item.id, item)
    if (verified && owns(event.owner) && online()) verify()
  }
  for (const entry of seed) ingest(entry.event, entry.readAt)

  async function check(
    account: string,
    operation: Operation,
    signal: AbortSignal,
  ): Promise<NotificationFailure | undefined> {
    if (!owns(account)) return 'forbidden'
    if (!online()) return 'offline'
    await waitForMock(signal, delay)
    signal.throwIfAborted()
    if (!owns(account)) return 'forbidden'
    if (!online()) return 'offline'
    if (fault?.(operation)) return 'network'
  }

  async function mark(
    owner: string,
    ids: readonly string[],
    operation: 'read' | 'read-all',
    signal = new AbortController().signal,
  ): Promise<NotificationResult<NotificationSnapshot>> {
    const captured = new Set(
      ids.filter((id) => records.get(id)?.owner === owner),
    )
    const issue = await check(owner, operation, signal)
    if (issue) return { kind: issue }
    beforeCommit?.(operation)
    signal.throwIfAborted()
    if (!owns(owner)) return { kind: 'forbidden' }
    if (!online()) return { kind: 'offline' }
    if (operation === 'read' && !records.has(ids[0] ?? ''))
      return { kind: 'unavailable' }
    const readAt = stamp()
    for (const id of captured) {
      const item = records.get(id)
      if (item?.owner === owner && !item.readAt)
        records.set(id, { ...item, readAt })
    }
    return { kind: 'ready', data: verify() }
  }

  const service: NotificationService = {
    subscribe: changes.subscribe,
    snapshot: (account) => (owns(account) ? verified : undefined),
    async list(account, signal = new AbortController().signal) {
      const issue = await check(account, 'list', signal)
      if (issue) return { kind: issue }
      beforeCommit?.('list')
      return { kind: 'ready', data: verify() }
    },
    markRead: (account, id, signal) => mark(account, [id], 'read', signal),
    markAllRead: (account, ids, signal) =>
      mark(account, ids, 'read-all', signal),
    destination(account, id) {
      if (!owns(account)) return { kind: 'forbidden' }
      const item = records.get(id)
      return item
        ? { kind: 'ready', data: item.destination }
        : { kind: 'unavailable' }
    },
  }
  return {
    service,
    receive(event: PatientEvent) {
      if (owns(event.owner)) ingest(event)
    },
    close() {
      closed = true
      records.clear()
      verified = undefined
      changes.changed()
    },
  }
}
