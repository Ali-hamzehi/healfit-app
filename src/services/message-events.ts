export type PatientMessageEvent = Readonly<{
  id: string
  owner: string
  targetId: string
  at: string
  kind: 'clinical-incoming' | 'support-reply' | 'support-status'
}>
// Event envelopes intentionally carry only identifiers and timestamps.
export type PublishMessageEvent = (event: PatientMessageEvent) => void

type OtherPatientEvent = Omit<PatientMessageEvent, 'kind'> &
  (
    | {
        kind:
          | 'payment-confirmed'
          | 'payment-unsuccessful'
          | 'subscription-created'
          | 'subscription-started'
          | 'expiry-reminder'
          | 'medical-approved'
          | 'referral-recommendations'
      }
    | {
        kind:
          | 'medical-completion'
          | 'plan-published'
          | 'plan-revised'
          | 'plan-recalled'
          | 'revision-published'
        subscriptionId: string
      }
  )

export type PatientEvent = PatientMessageEvent | OtherPatientEvent
export type PublishPatientEvent = (event: PatientEvent) => void
