import {
  applicationVersion,
  type RemoteConfiguration,
  type RemoteConfigurationService,
} from '@/services/remote-configuration'
import { waitForMock } from './mock-request'

export type ConfigurationFixture =
  Partial<RemoteConfiguration> | 'unavailable' | 'network'

export function createMockRemoteConfiguration() {
  let fixture: ConfigurationFixture = {}
  let latency = 40
  const service: RemoteConfigurationService = {
    async read(signal) {
      await waitForMock(signal, latency)
      if (typeof fixture === 'string') return { kind: fixture }
      return {
        kind: 'ready',
        data: {
          minimumVersion: '0.13.0',
          latestVersion: applicationVersion,
          maintenance: null,
          announcement: null,
          flags: { doctorRecommendations: true },
          ...fixture,
        },
      }
    },
  }
  return {
    service,
    setFixture(value: ConfigurationFixture, delay = 40) {
      fixture = value
      latency = delay
    },
  }
}
