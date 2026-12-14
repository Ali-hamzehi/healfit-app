import {
  completion,
  fieldsOf,
  fieldValue,
  sectionsOf,
} from '@/features/medical-records/form-values'
import {
  inspectDocument,
  medicalFileLimit,
} from '@/features/medical-records/document-files'
import type {
  Draft,
  DraftSave,
  DraftTarget,
  FieldDefinition,
  IntakeAssignment,
  MedicalContext,
  MedicalRecordsService,
  MedicalView,
  Submission,
  UploadInput,
} from '@/services/medical-records'
import {
  isCurrentTreatment,
  type SubscriptionService,
} from '@/services/subscriptions'
import { parseJalaliDate } from '@/utils/jalali'
import { waitForMock } from './mock-request'
import {
  assignedTemplate,
  emptyDraft,
  medicalDocumentsFor,
} from './medical-fixtures'
import {
  withDraft,
  type MedicalMemory,
  type MedicalRecordState,
} from './medical-memory'

const categoryLabels = {
  lab: 'آزمایش',
  body: 'آنالیز بدن',
  imaging: 'تصویربرداری',
  prescription: 'نسخه',
  other: 'مدرک پزشکی',
} as const
const ready = <T>(data: T) => ({ kind: 'ready', data }) as const
const forbidden = { kind: 'forbidden' } as const
const unavailable = { kind: 'unavailable' } as const
const conflict = { kind: 'conflict' } as const
const invalid = { kind: 'invalid' } as const
const consentNeeded = { kind: 'consent' } as const
const bindingKey = (target: DraftTarget, fieldId: string) =>
  [
    target.assignmentId,
    target.templateVersion,
    target.requestId ?? '',
    fieldId,
  ].join(':')

export type MedicalMockOperation =
  'consent' | 'accept' | 'save' | 'submit' | 'upload'
export type MedicalMockFailure = 'network' | 'conflict' | 'uncertain'

export function createMockMedicalRecords({
  memory,
  currentAccount,
  subscriptions,
  now,
  offline = () => false,
  delay = 0,
  uploadDelay = delay,
  consentVersion = 'v1',
  profile = () => undefined,
  problem = () => undefined,
  id = () => crypto.randomUUID(),
}: {
  memory: MedicalMemory
  currentAccount: () => string | undefined
  subscriptions: Pick<SubscriptionService, 'overview'>
  now: () => number
  offline?: () => boolean
  delay?: number
  uploadDelay?: number
  consentVersion?: string
  profile?: (
    owner: string,
  ) => { birthDate?: string; gender?: string } | undefined
  problem?: (operation: MedicalMockOperation) => MedicalMockFailure | undefined
  id?: () => string
}): MedicalRecordsService {
  const documents = medicalDocumentsFor(consentVersion)
  const at = () => new Date(now()).toISOString()

  function access({ owner, subscriptionId }: MedicalContext) {
    if (currentAccount() !== owner) return forbidden
    if (offline()) return { kind: 'offline' } as const
    const overview = subscriptions.overview(owner)
    const period = subscriptionId
      ? overview?.periods.find((entry) => entry.id === subscriptionId)
      : (overview?.current ??
        overview?.periods.find(({ access }) => access.readMedicalHistory))
    if (!period || period.accountId !== owner) return unavailable
    const writable =
      isCurrentTreatment(period.status) || period.status === 'awaiting-start'
    if (!writable && !period.access.readMedicalHistory) return forbidden
    const template = assignedTemplate(period)
    const record = memory.open(owner)
    let assignment = record.assignments.get(period.id)
    if (!assignment && writable && template) {
      const previous = record.history.find(
        (entry) =>
          entry.template.id === template.id &&
          entry.template.version === template.version &&
          !entry.supplemental,
      )
      const definitions = fieldsOf(template)
      const base = profile(owner)
      const draft = emptyDraft(sectionsOf(template)[0]?.id ?? '')
      const identity = Object.fromEntries(
        definitions.flatMap((field) => {
          const value =
            field.id === 'birthDate'
              ? base?.birthDate
              : field.id === 'gender'
                ? base?.gender
                : undefined
          return value && fieldValue(field, value).value !== undefined
            ? [[field.id, { value, source: 'patient' as const }]]
            : []
        }),
      )
      const prefilled = Object.fromEntries(
        Object.entries(previous?.answers ?? {}).flatMap(([key, answer]) => {
          // A document ID is scoped to its original assignment or request.
          if (typeof answer.value === 'object' && 'documentId' in answer.value)
            return []
          return [
            [
              key,
              {
                ...answer,
                value:
                  typeof answer.value === 'number'
                    ? String(answer.value)
                    : answer.value,
              },
            ],
          ]
        }),
      )
      const existingCompletion =
        period.record.status === 'complete' ||
        period.record.status === 'submitted'
      assignment = {
        id: 'intake-' + period.id,
        subscriptionId: period.id,
        template,
        draft: { ...draft, answers: { ...identity, ...prefilled } },
        status: existingCompletion ? 'submitted' : 'incomplete',
        completedAt: period.record.completedAt,
        events: [],
      }
      record.assignments.set(period.id, assignment)
    }
    const acceptance = record.consents.at(-1)
    const consent = acceptance?.version === consentVersion
    return {
      kind: 'access' as const,
      period,
      record,
      assignment,
      consent,
      acceptance,
      writable: writable && assignment !== undefined,
      historical: !writable,
    }
  }

  type Access = Extract<ReturnType<typeof access>, { kind: 'access' }>

  function target(scope: Access, value: DraftTarget) {
    const assignment = scope.assignment
    if (
      !assignment ||
      assignment.id !== value.assignmentId ||
      assignment.template.version !== value.templateVersion
    )
      return
    if (value.requestId) {
      const request = assignment.request
      if (
        assignment.status !== 'needs-completion' ||
        request?.state !== 'open' ||
        request.id !== value.requestId ||
        request.templateVersion !== value.templateVersion ||
        request.items.length === 0
      )
        return
      return {
        assignment,
        draft: request.draft,
        fields: request.items.map(({ field }) => field),
      }
    }
    if (assignment.status !== 'incomplete') return
    return {
      assignment,
      draft: assignment.draft,
      fields: fieldsOf(assignment.template),
    }
  }

  function validFile(
    record: MedicalRecordState,
    value: DraftTarget,
    fieldId: string,
    documentId: string,
  ) {
    return record.documents.some(
      ({ meta, binding }) =>
        meta.id === documentId && binding === bindingKey(value, fieldId),
    )
  }

  function view(scope: Access): MedicalView {
    const { record, period, assignment, writable } = scope
    const fields = assignment ? fieldsOf(assignment.template) : []
    return {
      id: record.id,
      subscriptionId: period.id,
      doctor: period.purchase.doctor,
      assignment: assignment && visibleAssignment(assignment, writable),
      counts:
        assignment && writable
          ? {
              required: completion(fields, assignment.draft, true),
              optional: completion(fields, assignment.draft, false),
            }
          : undefined,
      documents: record.documents
        .filter((entry) => writable || entry.subscriptionId === period.id)
        .map(({ meta }) => meta),
      history: record.history
        .filter((entry) => writable || entry.assignmentId === assignment?.id)
        .map(
          ({
            id,
            at,
            assignmentId,
            template,
            answers,
            supplemental,
            requestedFields,
            requestId,
          }) => ({
            id,
            at,
            assignmentId,
            template,
            answers,
            supplemental,
            requestedFields,
            requestId,
          }),
        ),
      permissions: {
        intake: writable && assignment?.status === 'incomplete',
        upload: writable,
        historical: scope.historical,
        plan: period.access.viewCurrentPlan || period.access.readPlanHistory,
      },
    }
  }

  function writeGuard(context: MedicalContext) {
    const scope = access(context)
    if (scope.kind !== 'access') return scope
    if (!scope.writable) return forbidden
    if (!scope.consent) return consentNeeded
    return scope
  }

  return {
    consentStatus(owner) {
      if (currentAccount() !== owner) return
      const acceptance = memory.read(owner)?.consents.at(-1)
      const current = Boolean(
        acceptance?.version === consentVersion &&
        documents.every((doc) => acceptance.documents[doc.id] === doc.version),
      )
      return {
        version: consentVersion,
        documents,
        acceptance,
        current,
        updated: Boolean(acceptance && !current),
      }
    },
    async consent(context, signal) {
      await waitForMock(signal, delay)
      const scope = access(context)
      if (scope.kind !== 'access') return scope
      if (!scope.writable) return forbidden
      if (problem('consent')) return { kind: 'network' }
      return ready({
        version: consentVersion,
        documents,
        current: scope.consent,
        updated: scope.acceptance !== undefined && !scope.consent,
      })
    },
    async accept(context, bundle, signal) {
      await waitForMock(signal, delay)
      const scope = access(context)
      if (scope.kind !== 'access') return scope
      if (!scope.writable) return forbidden
      if (scope.consent && scope.acceptance) return ready(scope.acceptance)
      if (
        bundle.version !== consentVersion ||
        !documents.every((doc) =>
          bundle.documents.some(
            (item) => item.id === doc.id && item.version === doc.version,
          ),
        )
      )
        return conflict
      if (problem('accept')) return { kind: 'network' }
      const accepted = {
        owner: context.owner,
        type: 'medical' as const,
        version: consentVersion,
        documents: {
          'remote-care': consentVersion,
          'health-data': consentVersion,
        },
        acceptedAt: at(),
        device: 'browser-prototype' as const,
      }
      scope.record.consents.push(accepted)
      return ready(accepted)
    },
    async read(context, signal) {
      await waitForMock(signal, delay)
      const scope = access(context)
      if (scope.kind !== 'access') return scope
      if (scope.writable && !scope.consent) return consentNeeded
      return ready(view(scope))
    },
    async save(context, update: DraftSave, signal) {
      await waitForMock(signal, delay)
      const scope = writeGuard(context)
      if (scope.kind !== 'access') return scope
      const matched = target(scope, update)
      if (!matched) return conflict
      const { assignment, draft, fields } = matched
      if (draft.revision !== update.expectedRevision) return conflict
      const result = problem('save')
      if (result === 'conflict') {
        scope.record.assignments.set(
          scope.period.id,
          withDraft(
            assignment,
            { ...draft, revision: draft.revision + 1 },
            update.requestId,
          ),
        )
        return conflict
      }
      if (result) return { kind: 'network' }
      if (
        !update.requestId &&
        !assignment.template.sections.some(
          ({ id: section }) => section === update.sectionId,
        )
      )
        return invalid
      const answers = { ...draft.answers }
      for (const [fieldId, raw] of Object.entries(update.inputs)) {
        const field = fields.find(({ id: candidate }) => candidate === fieldId)
        if (!field || field.editable === false) continue
        if (field.type === 'file') {
          if (
            typeof raw !== 'object' ||
            !('documentId' in raw) ||
            !validFile(scope.record, update, fieldId, raw.documentId)
          )
            return invalid
        } else if (typeof raw === 'object' && 'documentId' in raw)
          return invalid
        const value =
          typeof raw === 'string'
            ? raw
            : 'documentId' in raw
              ? { ...raw }
              : [...raw]
        if (JSON.stringify(value) !== JSON.stringify(answers[fieldId]?.value))
          answers[fieldId] = { value, source: 'patient' }
      }
      const next: Draft = {
        revision: draft.revision + 1,
        sectionId: update.requestId ? draft.sectionId : update.sectionId,
        answers,
        acknowledgedAt: at(),
      }
      let updated = withDraft(assignment, next, update.requestId)
      if (update.requestId && updated.request) {
        updated = {
          ...updated,
          request: {
            ...updated.request,
            acknowledged: fields
              .filter(
                (field) =>
                  fieldValue(field, answers[field.id]?.value).value !==
                  undefined,
              )
              .map(({ id: fieldId }) => fieldId),
          },
        }
      }
      scope.record.assignments.set(scope.period.id, updated)
      return ready(next)
    },
    async submit(context, input, signal) {
      await waitForMock(signal, delay)
      const scope = writeGuard(context)
      if (scope.kind !== 'access') return scope
      const key = bindingKey(input, '')
      const previous = scope.record.submissions.get(input.operation)
      if (previous)
        return previous.target === key &&
          previous.value.assignmentId === scope.assignment?.id
          ? ready(previous.value)
          : conflict
      const matched = target(scope, input)
      if (!matched || matched.draft.revision !== input.expectedRevision)
        return conflict
      const { assignment, draft, fields } = matched
      const answers: Record<string, Submission['answers'][string]> = {}
      for (const field of fields) {
        const prior = draft.answers[field.id]
        const { value, error } = fieldValue(field, prior?.value)
        if (error) return invalid
        if (value === undefined) continue
        if (
          typeof value === 'object' &&
          'documentId' in value &&
          !validFile(scope.record, input, field.id, value.documentId)
        )
          return invalid
        answers[field.id] = { value, source: prior?.source ?? 'patient' }
      }
      const problemResult = problem('submit')
      if (problemResult === 'network') return { kind: 'network' }
      if (problemResult === 'conflict') return conflict
      const submittedAt = at()
      const snapshot: Submission = {
        id: 'submission-' + id(),
        at: submittedAt,
        assignmentId: assignment.id,
        template: assignment.template,
        answers,
        supplemental: input.requestId ? true : undefined,
        requestId: input.requestId,
        requestedFields: input.requestId ? fields : undefined,
      }
      scope.record.history = [snapshot, ...scope.record.history]
      scope.record.submissions.set(input.operation, {
        target: key,
        value: snapshot,
      })
      scope.record.assignments.set(scope.period.id, {
        ...assignment,
        status: 'submitted',
        completedAt: assignment.completedAt ?? submittedAt,
        request:
          assignment.request && input.requestId
            ? { ...assignment.request, state: 'completed' }
            : assignment.request,
        events: [
          ...assignment.events,
          {
            status: 'submitted',
            at: submittedAt,
            supplemental: snapshot.supplemental,
          },
        ],
      })
      return problemResult === 'uncertain'
        ? { kind: 'uncertain' }
        : ready(snapshot)
    },
    async submission(context, operation, signal) {
      await waitForMock(signal, delay)
      const scope = writeGuard(context)
      if (scope.kind !== 'access') return scope
      const submitted = scope.record.submissions.get(operation)?.value
      return submitted && submitted.assignmentId === scope.assignment?.id
        ? ready(submitted)
        : unavailable
    },
    async upload(context, input: UploadInput, signal) {
      await waitForMock(signal, uploadDelay)
      if (input.file.size === 0 || input.file.size > medicalFileLimit)
        return invalid
      const type = await inspectDocument(input.file)
      if (
        type?.startsWith('image/') &&
        typeof createImageBitmap === 'function'
      ) {
        try {
          const bitmap = await createImageBitmap(input.file)
          bitmap.close()
        } catch {
          return invalid
        }
      }
      signal.throwIfAborted()
      const scope = writeGuard(context)
      if (scope.kind !== 'access') return scope
      if (!type || !Object.hasOwn(categoryLabels, input.category))
        return invalid
      const binding =
        input.binding && bindingKey(input.binding, input.binding.fieldId)
      const previous = scope.record.uploads.get(input.operation)
      if (previous)
        return previous.subscriptionId === scope.period.id &&
          previous.binding === binding
          ? ready(previous.meta)
          : conflict
      let date: string | undefined
      if (input.date) {
        date = parseJalaliDate(input.date).value
        if (!date) return invalid
      }
      if (input.binding) {
        const field: FieldDefinition | undefined = target(
          scope,
          input.binding,
        )?.fields.find(({ id: fieldId }) => fieldId === input.binding?.fieldId)
        if (
          field?.type !== 'file' ||
          field.editable === false ||
          field.category !== input.category
        )
          return forbidden
      }
      const problemResult = problem('upload')
      if (problemResult === 'network' || problemResult === 'conflict')
        return { kind: 'network' }
      const meta = {
        id: 'medical-doc-' + id(),
        category: input.category,
        title: categoryLabels[input.category] + ' نمونه',
        date,
        type,
        bytes: input.file.size,
      }
      const stored = {
        meta,
        blob: input.file,
        subscriptionId: scope.period.id,
        binding,
      }
      scope.record.documents = [stored, ...scope.record.documents]
      scope.record.uploads.set(input.operation, stored)
      return problemResult === 'uncertain' ? { kind: 'uncertain' } : ready(meta)
    },
    async preview(context, documentId, signal) {
      await waitForMock(signal, delay)
      const scope = access(context)
      if (scope.kind !== 'access') return scope
      if (scope.writable && !scope.consent) return consentNeeded
      const file = scope.record.documents.find(
        ({ meta, subscriptionId }) =>
          meta.id === documentId &&
          (scope.writable || subscriptionId === scope.period.id),
      )
      return file ? ready(file.blob) : unavailable
    },
  }
}

function visibleAssignment(
  assignment: IntakeAssignment,
  writable: boolean,
): IntakeAssignment {
  const { id, subscriptionId, template, status, events, completedAt } =
    assignment
  const request = writable ? assignment.request : undefined
  return {
    id,
    subscriptionId,
    template,
    status,
    completedAt,
    draft: writable ? assignment.draft : emptyDraft(assignment.draft.sectionId),
    events: events.map(({ status, at, supplemental }) => ({
      status,
      at,
      supplemental,
    })),
    request: request && {
      id: request.id,
      at: request.at,
      message: request.message,
      state: request.state,
      templateVersion: request.templateVersion,
      items: request.items,
      draft: request.draft,
      acknowledged: request.acknowledged,
    },
    inPersonNotice: writable ? assignment.inPersonNotice : undefined,
  }
}
