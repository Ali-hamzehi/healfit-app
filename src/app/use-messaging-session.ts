import { useEffect, useMemo, useRef, useState } from 'react'
import { createMessagingDrafts } from '@/features/messaging/messaging-drafts'
import { fictionalAccounts } from '@/mocks/authentication-fixtures'
import { catalogDoctors } from '@/mocks/catalog-fixtures'
import { createMockMessageEvents } from '@/mocks/message-channel'
import { createMockClinicalMessaging } from '@/mocks/mock-clinical-messaging'
import { createMockSupportTickets } from '@/mocks/mock-support-tickets'
import { seedSupportTickets } from '@/mocks/support-fixtures'
import type { AuthenticationService } from '@/services/authentication'
import type { OrderService } from '@/services/orders'
import type { SubscriptionService } from '@/services/subscriptions'
import type { Doctor } from '@/services/catalog'
import type {
  PatientMessageEvent,
  PublishMessageEvent,
} from '@/services/message-events'
import type { MessagingScenario } from './development/MessagingScenariosPage'

export function useMessagingSession({
  owner,
  session,
  patientName,
  currentAccount,
  authentication,
  subscriptions,
  orders,
  careClock,
  scenario,
  publish,
}: {
  owner?: string
  session?: string
  patientName: () => string
  currentAccount: () => string | undefined
  authentication: AuthenticationService
  subscriptions: SubscriptionService
  orders: OrderService
  careClock: number
  scenario?: MessagingScenario
  publish?: PublishMessageEvent
}) {
  const messaging = useMemo(() => {
    let disposed = false
    const authorized = () => {
      const current = authentication.restoreSession()
      return (
        !disposed &&
        owner !== undefined &&
        currentAccount() === owner &&
        current.kind === 'session' &&
        current.account.id + ':' + current.expiresAt === session
      )
    }
    const now = () => scenario?.now() ?? careClock
    const online = () => navigator.onLine && (scenario?.isOnline() ?? true)
    const events = createMockMessageEvents()
    const common = {
      owner,
      authorized,
      now,
      online,
      delay: 145,
      publish: (event: PatientMessageEvent) => {
        events.publish(event)
        publish?.(event)
      },
    }
    const clinical = createMockClinicalMessaging({
      ...common,
      subscriptions,
      patientName,
      scheduleFor: (doctor) =>
        (catalogDoctors as readonly Doctor[]).find(({ id }) => id === doctor)
          ?.schedule,
      sendProblem: import.meta.env.DEV
        ? scenario?.takeClinicalFailure
        : undefined,
    })
    const support = createMockSupportTickets({
      ...common,
      seed: (account) =>
        !scenario?.emptySupport &&
        (scenario || account === fictionalAccounts['09123456789'].id)
          ? seedSupportTickets(account, now())
          : [],
      ownsOrder: async (account, id, signal) =>
        (await orders.read(account, id, signal)).kind === 'ready',
      mutationProblem: import.meta.env.DEV
        ? scenario?.takeSupportFailure
        : undefined,
      readProblem: import.meta.env.DEV
        ? scenario?.takeSupportReadFailure
        : undefined,
    })
    const drafts = createMessagingDrafts()
    return {
      clinical,
      support,
      drafts,
      events,
      authorized,
      hasUnsent: () => clinical.hasUnsent() || drafts.hasUnsent(),
      close() {
        disposed = true
        clinical.purge()
        support.purge()
        drafts.clear()
        events.clear()
      },
    }
  }, [
    authentication,
    careClock,
    currentAccount,
    orders,
    owner,
    patientName,
    publish,
    scenario,
    session,
    subscriptions,
  ])

  const mounted = useRef<typeof messaging>(undefined)
  const discardConfirmed = useRef(false)
  const [lostUnsent, setLostUnsent] = useState(false)
  useEffect(() => {
    mounted.current = messaging
    const connection = () => messaging.clinical.reconnect()
    function leave(event: BeforeUnloadEvent) {
      if (!messaging.hasUnsent()) return
      event.preventDefault()
      event.returnValue = ''
    }
    const unsubscribe = authentication.subscribe(() => {
      if (messaging.authorized()) return
      if (!discardConfirmed.current && messaging.hasUnsent())
        setLostUnsent(true)
      messaging.close()
    })
    window.addEventListener('online', connection)
    window.addEventListener('offline', connection)
    window.addEventListener('pageshow', connection)
    window.addEventListener('beforeunload', leave)
    return () => {
      mounted.current = undefined
      unsubscribe()
      window.removeEventListener('online', connection)
      window.removeEventListener('offline', connection)
      window.removeEventListener('pageshow', connection)
      window.removeEventListener('beforeunload', leave)
      queueMicrotask(() => {
        if (mounted.current !== messaging) messaging.close()
      })
    }
  }, [authentication, messaging])
  function signOut() {
    discardConfirmed.current = true
    setLostUnsent(false)
    try {
      authentication.signOut()
    } finally {
      discardConfirmed.current = false
    }
  }
  return { ...messaging, signOut, lostUnsent: !session && lostUnsent }
}
