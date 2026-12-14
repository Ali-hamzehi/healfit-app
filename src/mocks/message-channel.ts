import type {
  PublishPatientEvent,
  PatientEvent,
} from '@/services/message-events'

export function createMessageChannel() {
  let version = 0
  const listeners = new Set<() => void>()
  return {
    revision: () => version,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    changed() {
      version++
      listeners.forEach((listener) => listener())
    },
  }
}

export function createMockMessageEvents() {
  const events = new Map<string, PatientEvent>()
  const listeners = new Set<PublishPatientEvent>()
  const publish: PublishPatientEvent = (event) => {
    const key = JSON.stringify([event.owner, event.id])
    if (events.has(key)) return
    events.set(key, event)
    for (const listener of listeners) listener(event)
  }
  return {
    publish,
    subscribe(listener: PublishPatientEvent) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    eventsFor: (owner: string) =>
      [...events.values()].filter((event) => event.owner === owner),
    clear: () => events.clear(),
  }
}
