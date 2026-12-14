export type RecordStatus =
  'incomplete' | 'submitted' | 'reviewing' | 'needs-completion' | 'approved'
export type DocumentCategory =
  'lab' | 'body' | 'imaging' | 'prescription' | 'other'
export type DocumentType = 'application/pdf' | 'image/jpeg' | 'image/png'
export type DocumentAnswer = Readonly<{ documentId: string }>
export type FieldInput = string | readonly string[] | DocumentAnswer
export type AnswerValue = FieldInput | number
export type Provenance = 'patient' | 'care-team' | 'clinic' | 'assessment'
export type SavedAnswer = Readonly<{ value: FieldInput; source: Provenance }>
export type FormInputs = Readonly<Record<string, FieldInput>>

type FieldBase = Readonly<{
  id: string
  label: string
  description?: string
  required?: boolean
  editable?: boolean
  order: number
}>

export type FieldDefinition = FieldBase &
  (
    | Readonly<{
        type: 'text' | 'multiline'
        pattern?: string
        maxLength?: number
      }>
    | Readonly<{ type: 'number'; unit?: string; min?: number; max?: number }>
    | Readonly<{ type: 'date'; min?: string; max?: string }>
    | Readonly<{
        type: 'single' | 'multiple'
        options: readonly Readonly<{ id: string; label: string }>[]
      }>
    | Readonly<{ type: 'file'; category: DocumentCategory }>
  )
export type FormSection = Readonly<{
  id: string
  title: string
  order: number
  fields: readonly FieldDefinition[]
}>
export type PublishedTemplate = Readonly<{
  id: string
  version: string
  title: string
  sections: readonly FormSection[]
}>
export type Counts = Readonly<{ done: number; total: number }>
export type ConsentDocument = Readonly<{
  id: 'remote-care' | 'health-data'
  version: string
  title: string
  body: string
}>
export type MedicalConsent = Readonly<{
  owner: string
  type: 'medical'
  version: string
  documents: Readonly<Record<ConsentDocument['id'], string>>
  acceptedAt: string
  device: 'browser-prototype'
}>
export type ConsentBundle = Readonly<{
  version: string
  documents: readonly ConsentDocument[]
  current: boolean
  updated: boolean
}>

export type Draft = Readonly<{
  revision: number
  sectionId: string
  acknowledgedAt?: string
  answers: Readonly<Record<string, SavedAnswer>>
}>
export type MedicalDocument = Readonly<{
  id: string
  category: DocumentCategory
  title: string
  date?: string
  type: DocumentType
  bytes: number
}>
export type ReviewEvent = Readonly<{
  status: RecordStatus
  at: string
  supplemental?: true
}>
export type Submission = Readonly<{
  id: string
  at: string
  assignmentId: string
  template: PublishedTemplate
  answers: Readonly<
    Record<string, Readonly<{ value: AnswerValue; source: Provenance }>>
  >
  requestedFields?: readonly FieldDefinition[]
  requestId?: string
  supplemental?: true
}>
export type RequestItem = Readonly<{
  field: FieldDefinition
  instruction?: string
}>
export type CompletionRequest = Readonly<{
  id: string
  at: string
  message: string
  state: 'open' | 'completed' | 'obsolete'
  templateVersion: string
  items: readonly RequestItem[]
  draft: Draft
  acknowledged: readonly string[]
}>
export type IntakeAssignment = Readonly<{
  id: string
  subscriptionId: string
  template: PublishedTemplate
  draft: Draft
  status: RecordStatus
  completedAt?: string
  events: readonly ReviewEvent[]
  request?: CompletionRequest
  inPersonNotice?: string
}>
export type MedicalView = Readonly<{
  id: string
  subscriptionId: string
  doctor: Readonly<{ name: string; title: string }>
  assignment?: IntakeAssignment
  counts?: Readonly<{ required: Counts; optional: Counts }>
  documents: readonly MedicalDocument[]
  history: readonly Submission[]
  permissions: Readonly<{
    intake: boolean
    upload: boolean
    historical: boolean
    plan: boolean
  }>
}>
export type MedicalContext = Readonly<{
  owner: string
  subscriptionId?: string
}>
export type MedicalFailure = Readonly<{
  kind:
    | 'forbidden'
    | 'unavailable'
    | 'consent'
    | 'network'
    | 'offline'
    | 'conflict'
    | 'invalid'
    | 'uncertain'
}>
export type MedicalResult<T> =
  Readonly<{ kind: 'ready'; data: T }> | MedicalFailure
export type DraftTarget = Readonly<{
  assignmentId: string
  templateVersion: string
  requestId?: string
}>
export type DraftSave = DraftTarget &
  Readonly<{
    expectedRevision: number
    sectionId: string
    inputs: FormInputs
  }>
export type SubmitIntake = DraftTarget &
  Readonly<{ expectedRevision: number; operation: string }>
export type UploadInput = Readonly<{
  operation: string
  category: DocumentCategory
  date?: string
  file: Blob
  binding?: DraftTarget & { fieldId: string }
}>
export interface MedicalRecordsService {
  consentStatus(
    owner: string,
  ): (ConsentBundle & { acceptance?: MedicalConsent }) | undefined
  consent(
    context: MedicalContext,
    signal: AbortSignal,
  ): Promise<MedicalResult<ConsentBundle>>
  accept(
    context: MedicalContext,
    bundle: ConsentBundle,
    signal: AbortSignal,
  ): Promise<MedicalResult<MedicalConsent>>
  read(
    context: MedicalContext,
    signal: AbortSignal,
  ): Promise<MedicalResult<MedicalView>>
  save(
    context: MedicalContext,
    update: DraftSave,
    signal: AbortSignal,
  ): Promise<MedicalResult<Draft>>
  submit(
    context: MedicalContext,
    input: SubmitIntake,
    signal: AbortSignal,
  ): Promise<MedicalResult<Submission>>
  submission(
    context: MedicalContext,
    operation: string,
    signal: AbortSignal,
  ): Promise<MedicalResult<Submission>>
  upload(
    context: MedicalContext,
    input: UploadInput,
    signal: AbortSignal,
  ): Promise<MedicalResult<MedicalDocument>>
  preview(
    context: MedicalContext,
    documentId: string,
    signal: AbortSignal,
  ): Promise<MedicalResult<Blob>>
}
