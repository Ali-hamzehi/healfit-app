import { fictionalAccounts } from './authentication-fixtures'
import { careParticipants, seedClinicalMessages } from './clinical-fixtures'
import { seedSupportTickets } from './support-fixtures'
import {
  fixtureNearExpiryDays,
  homeSubscriptionClock,
  subscriptionsFor,
} from './subscription-fixtures'
import { projectSubscription } from './subscription-lifecycle'
import type { NotificationSeed } from './mock-notifications'

export function seedNotifications(owner: string): NotificationSeed[] {
  if (owner !== fictionalAccounts['09123456789'].id) return []
  const now = homeSubscriptionClock
  const records = subscriptionsFor(owner)
  const active = records[0]
  if (!active) return []
  const period = projectSubscription(active, now, fixtureNearExpiryDays)
  const result: NotificationSeed[] = []
  const plan = period.latestPlan
  if (plan)
    result.push({
      event: {
        id: 'publication:' + plan.id,
        kind: 'plan-published',
        owner,
        at: plan.at,
        targetId: plan.id,
        subscriptionId: period.id,
      },
    })
  for (const record of records) {
    const start = projectSubscription(record, now, fixtureNearExpiryDays)
      .treatment?.startAt
    if (start)
      result.push({
        event: {
          id: 'subscription-start:' + record.id,
          kind: 'subscription-started',
          owner,
          at: start,
          targetId: record.id,
        },
        readAt: start,
      })
  }
  const patient = { id: owner, role: 'patient', name: '' } as const
  const last = seedClinicalMessages(
    period,
    patient,
    careParticipants(period),
    now,
  ).messages.at(-1)
  if (last)
    result.push({
      event: {
        id: 'clinical-incoming:' + period.id + ':' + last.id,
        kind: 'clinical-incoming',
        owner,
        at: last.at,
        targetId: period.id,
      },
    })
  for (const ticket of seedSupportTickets(owner, now)) {
    const reply = ticket.replies[0]
    if (reply)
      result.push({
        event: {
          id: 'support-reply:' + ticket.id + ':' + reply.id,
          kind: 'support-reply',
          owner,
          at: reply.at,
          targetId: ticket.id,
        },
        readAt: reply.readByPatient ? reply.at : undefined,
      })
  }
  return result
}
