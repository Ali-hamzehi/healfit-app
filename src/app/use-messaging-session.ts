import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { createMessagingDrafts } from '@/features/messaging/messaging-drafts'
import { fictionalAccounts } from '@/mocks/authentication-fixtures'
import { catalogDoctors } from '@/mocks/catalog-fixtures'
import { createMockMessageEvents } from '@/mocks/message-channel'
import {
  createClinicalMockRecords,
  createMockClinicalMessaging,
} from '@/mocks/mock-clinical-messaging'
import type { Connectivity } from '@/services/connectivity'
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
  careNow,
  scenario,
  publish,
  connectivity,
}: {
  owner?: string
  session?: string
  patientName: () => string
  currentAccount: () => string | undefined
  authentication: AuthenticationService
  subscriptions: SubscriptionService
  orders: OrderService
  careNow: () => number
  scenario?: MessagingScenario
  publish?: PublishMessageEvent
  connectivity: Connectivity
}) {
  const [records] = useState(createClinicalMockRecords)
  const messaging = useMemo(() => {
    let disposed = false
    const liveSession = () => {
      authentication.refreshSession()
      const current = authentication.restoreSession()
      return (
        !disposed &&
        owner !== undefined &&
        current.kind === 'session' &&
        current.account.id + ':' + current.expiresAt === session &&
        authentication.resolveOnboarding(current.account) === 'complete'
      )
    }
    const authorized = () => liveSession() && currentAccount() === owner
    const now = () => scenario?.now() ?? careNow()
    const online = () => connectivity.online() && (scenario?.isOnline() ?? true)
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
      records: scenario ? undefined : records,
      revalidate: async (account, signal) =>
        authorized() &&
        (await subscriptions.list(account, signal)).kind === 'ready' &&
        authorized(),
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
      liveSession,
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
    careNow,
    connectivity,
    currentAccount,
    orders,
    owner,
    patientName,
    publish,
    records,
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
      if (messaging.liveSession()) return
      if (!discardConfirmed.current && messaging.hasUnsent())
        setLostUnsent(true)
      messaging.close()
    })
    const stopConnection = connectivity.subscribe(connection)
    window.addEventListener('beforeunload', leave)
    return () => {
      mounted.current = undefined
      unsubscribe()
      stopConnection()
      window.removeEventListener('beforeunload', leave)
      queueMicrotask(() => {
        if (mounted.current !== messaging) messaging.close()
      })
    }
  }, [authentication, connectivity, messaging])
  function signOut() {
    discardConfirmed.current = true
    setLostUnsent(false)
    try {
      authentication.signOut()
    } finally {
      discardConfirmed.current = false
    }
  }
  const synchronizing = useSyncExternalStore(
    messaging.clinical.service.subscribe,
    messaging.clinical.isSynchronizing,
  )
  return {
    ...messaging,
    signOut,
    lostUnsent: !session && lostUnsent,
    synchronizing,
  }
}
