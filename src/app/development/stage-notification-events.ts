import { projectSubscription } from '@/mocks/subscription-lifecycle'
import type { PatientEvent } from '@/services/message-events'
import type { NutritionScenario } from './nutrition-scenarios'
import type { SubscriptionScenario } from './subscription-scenarios'

export function nutritionScenarioEvents(
  owner: string,
  scenario: NutritionScenario,
) {
  const events: PatientEvent[] = []
  for (const record of scenario.care.records) {
    if (record.accountId !== owner) continue
    const data = scenario.memory.read(owner, record.id)
    if (!data) continue
    for (const event of data.events) {
      if (!event.at) continue
      events.push({
        id: event.id,
        owner,
        at: event.at,
        subscriptionId: record.id,
        targetId: event.requestId ?? event.versionId,
        kind:
          event.kind === 'recall'
            ? 'plan-recalled'
            : event.kind === 'revision-published'
              ? 'revision-published'
              : event.kind === 'revised-publication'
                ? 'plan-revised'
                : 'plan-published',
      })
    }
    const start = projectSubscription(
      {
        ...record,
        activity: {
          record: record.activity?.record ?? { status: 'unavailable' },
          ...record.activity,
          ...scenario.memory.activity(record),
        },
      },
      scenario.care.now,
      0,
    ).treatment?.startAt
    if (start)
      events.push({
        id: 'subscription-start:' + record.id,
        kind: 'subscription-started',
        targetId: record.id,
        owner,
        at: start,
      })
  }
  return events
}

export function automaticStartScenarioEvents(
  owner: string,
  scenario: SubscriptionScenario,
) {
  return scenario.records.flatMap((record): PatientEvent[] => {
    if (
      record.accountId !== owner ||
      record.activity?.plans?.length ||
      !record.purchase.package.autoStartDays
    )
      return []
    const start = projectSubscription(record, scenario.now, 0).treatment
      ?.startAt
    return start
      ? [
          {
            id: 'subscription-start:' + record.id,
            kind: 'subscription-started',
            targetId: record.id,
            owner,
            at: start,
          },
        ]
      : []
  })
}
