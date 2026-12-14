declare const __HEALFIT_VERSION__: string

export const applicationVersion = __HEALFIT_VERSION__

export type RemoteConfiguration = Readonly<{
  minimumVersion: string
  latestVersion: string
  maintenance: null | { message: string; expectedReturnAt?: string }
  announcement: null | { id: string; text: string }
  flags: Readonly<{ doctorRecommendations: boolean }>
}>

export interface RemoteConfigurationService {
  read(
    signal: AbortSignal,
  ): Promise<
    | { kind: 'ready'; data: RemoteConfiguration }
    | { kind: 'unavailable' | 'network' }
  >
}

export function compareVersions(left: string, right: string) {
  function components(version: string) {
    if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version))
      throw new Error('Expected a stable application version')
    const values = version.split('.').map(Number)
    if (!values.every(Number.isSafeInteger))
      throw new Error('Invalid version component')
    return values
  }
  const a = components(left)
  const b = components(right)
  for (const [index, value] of a.entries()) {
    const difference = value - b[index]!
    if (difference) return Math.sign(difference)
  }
  return 0
}
