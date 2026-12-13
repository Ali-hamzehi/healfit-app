import type {
  Draft,
  IntakeAssignment,
  MedicalConsent,
  MedicalDocument,
  Submission,
} from '@/services/medical-records'
import type {
  PurchasedSubscription,
  RecordProgress,
} from '@/services/subscriptions'
import { completion, fieldsOf } from '@/features/medical-records/form-values'
import { fictionalAccounts } from './authentication-fixtures'

export type StoredDocument = {
  meta: MedicalDocument
  blob: Blob
  subscriptionId: string
  binding?: string
}
export type MedicalRecordState = {
  id: string
  consents: MedicalConsent[]
  assignments: Map<string, IntakeAssignment>
  history: Submission[]
  documents: StoredDocument[]
  submissions: Map<string, { target: string; value: Submission }>
  uploads: Map<string, StoredDocument>
}

export function createMedicalMemory() {
  const records = new Map<string, MedicalRecordState>()
  return {
    read: (owner: string) => records.get(owner),
    open(owner: string): MedicalRecordState {
      const current = records.get(owner)
      if (current) return current
      const record = {
        id: 'medical-' + owner,
        consents: [],
        assignments: new Map(),
        history: [],
        documents: [],
        submissions: new Map(),
        uploads: new Map(),
      }
      records.set(owner, record)
      return record
    },
  }
}
export type MedicalMemory = ReturnType<typeof createMedicalMemory>

export function createBrowserMedicalMemory() {
  const memory = createMedicalMemory()
  const owner = fictionalAccounts['09123456789'].id
  memory.open(owner).consents.push({
    owner,
    type: 'medical',
    version: 'v1',
    acceptedAt: '2026-12-09T08:00:00Z',
    documents: { 'remote-care': 'v1', 'health-data': 'v1' },
    device: 'browser-prototype',
  })
  return memory
}

export function readMedicalProgress(
  memory: MedicalMemory,
  period: PurchasedSubscription,
  consentVersion: string,
): RecordProgress | undefined {
  const record = memory.read(period.accountId)
  const assignment = record?.assignments.get(period.id)
  if (!assignment) return
  const status =
    assignment.status === 'approved'
      ? 'complete'
      : assignment.status === 'needs-completion'
        ? 'needs-completion'
        : assignment.status === 'incomplete'
          ? record?.consents.at(-1)?.version === consentVersion
            ? 'incomplete'
            : 'consent-required'
          : 'submitted'
  return {
    id: record?.id,
    status,
    completedAt: assignment.completedAt,
    required: completion(fieldsOf(assignment.template), assignment.draft, true),
    requestId:
      assignment.request?.state === 'open' ? assignment.request.id : undefined,
  }
}

export function withDraft(
  assignment: IntakeAssignment,
  draft: Draft,
  requestId?: string,
): IntakeAssignment {
  return requestId && assignment.request
    ? { ...assignment, request: { ...assignment.request, draft } }
    : { ...assignment, draft }
}
