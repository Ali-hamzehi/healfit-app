export type OfflineResource =
  'current-plan' | 'clinical-thread' | 'subscription-summary'

export type SessionSnapshot<T> = Readonly<{
  owner: string
  resource: OfflineResource
  id: string
  version: string
  verifiedAt: string
  value: T
}>

/**
 * The caller resolves the current session and exact resource entitlement on
 * each read. A snapshot belongs to that live execution and expires with it.
 */
export function createSessionSnapshots<T>(
  resource: OfflineResource,
  currentAccount: () => string | undefined,
) {
  const values = new Map<string, SessionSnapshot<T>>()
  return {
    store(entry: Omit<SessionSnapshot<T>, 'resource'>) {
      if (currentAccount() === entry.owner)
        values.set(entry.id, { ...entry, resource })
    },
    read(owner: string, id: string, version?: string) {
      const entry = values.get(id)
      if (
        entry?.owner === owner &&
        currentAccount() === owner &&
        (version === undefined || entry.version === version)
      )
        return entry
    },
    revoke(id: string) {
      values.delete(id)
    },
    clear() {
      values.clear()
    },
  }
}
