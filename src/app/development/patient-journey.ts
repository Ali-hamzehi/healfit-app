import { simulateOrderPayment } from './mock-payment-outcomes'
import { publishNutrition } from './nutrition-events'
import { sampleVersion, type NutritionMemory } from '@/mocks/nutrition-memory'
import type { MedicalMemory } from '@/mocks/medical-memory'
import type { MockOrderStore } from '@/mocks/order-store'
import type { MockOrderPolicy } from '@/mocks/mock-orders'
import type { PublishPatientEvent } from '@/services/message-events'
import type { SubscriptionService } from '@/services/subscriptions'

export type JourneyEvent =
  | { kind: 'advance'; at: number }
  | { kind: 'confirm'; order: string }
  | { kind: 'approve'; period: string }
  | { kind: 'publish'; period: string; revision?: string }
  | { kind: 'reply'; period: string }
  | { kind: 'open'; path: string }

export function connectPatientJourney({
  currentAccount,
  now,
  advance,
  open,
  orders,
  policy,
  subscriptions,
  medical,
  nutrition,
  publish,
  reply,
}: {
  currentAccount: () => string | undefined
  now: () => number
  advance: (at: number) => void
  open: (path: string) => void
  orders: MockOrderStore
  policy: MockOrderPolicy
  subscriptions: SubscriptionService
  medical: MedicalMemory
  nutrition: NutritionMemory
  publish: PublishPatientEvent
  reply: (event: {
    id: string
    subscription: string
    author: string
    text: string
  }) => unknown
}) {
  function run(event: JourneyEvent) {
    const owner = currentAccount()
    if (!owner) return
    if (event.kind === 'open') {
      open(event.path)
      return true
    }
    if (event.kind === 'advance') {
      if (!Number.isFinite(event.at) || event.at < now()) return false
      advance(event.at)
      return true
    }
    if (event.kind === 'confirm')
      return simulateOrderPayment({
        accountId: owner,
        currentAccount,
        orderId: event.order,
        status: 'confirmed',
        store: orders,
        now: () => new Date(now()),
        policy,
        publish,
      })
    const period = subscriptions
      .overview(owner)
      ?.periods.find(({ id }) => id === event.period)
    if (!period) return false
    const at = new Date(now()).toISOString()
    if (event.kind === 'reply')
      return reply({
        id: 'journey-staff-reply',
        subscription: period.id,
        author: period.purchase.doctor.id,
        text: 'پاسخ ساختگی تیم درمان برای مرور نمونه.',
      })
    if (event.kind === 'approve') {
      const record = medical.read(owner)
      const assignment = record?.assignments.get(period.id)
      if (
        !record ||
        !assignment ||
        assignment.status !== 'submitted' ||
        !assignment.completedAt ||
        Date.parse(assignment.completedAt) > now()
      )
        return false
      record.assignments.set(period.id, {
        ...assignment,
        status: 'approved',
        events: [
          ...assignment.events,
          { status: 'reviewing', at },
          { status: 'approved', at },
        ],
      })
      publish({
        id: 'medical-approved:' + assignment.id,
        owner,
        kind: 'medical-approved',
        at,
        targetId: period.id,
      })
      return true
    }
    if (!event.revision && period.record.status !== 'complete') return false
    const number = event.revision ? 2 : 1
    const id = period.id + '-plan-v' + number
    const version = sampleVersion(
      period.id,
      id,
      number,
      at,
      event.revision ? 'revision' : 'initial',
    )
    if (!publishNutrition(nutrition, period, version, now(), event.revision))
      return false
    publish({
      id: 'publication:' + id,
      kind: event.revision ? 'plan-revised' : 'plan-published',
      owner,
      at,
      targetId: id,
      subscriptionId: period.id,
    })
    if (event.revision)
      publish({
        id: 'revision-published:' + event.revision + ':' + id,
        kind: 'revision-published',
        owner,
        at,
        targetId: event.revision,
        subscriptionId: period.id,
      })
    const started = subscriptions
      .overview(owner)
      ?.periods.find(({ id }) => id === period.id)?.treatment?.startAt
    if (!period.treatment && started)
      publish({
        id: 'subscription-start:' + period.id,
        kind: 'subscription-started',
        owner,
        at: started,
        targetId: period.id,
      })
    return true
  }
  const key = 'healfit:stage14-journey'
  function receive(event: Event) {
    const { message, respond } = (
      event as CustomEvent<{
        message: JourneyEvent
        respond: (result: unknown) => void
      }>
    ).detail
    respond(run(message))
  }
  window.addEventListener(key, receive)
  return () => window.removeEventListener(key, receive)
}
