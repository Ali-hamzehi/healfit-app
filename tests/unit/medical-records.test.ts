import { describe, expect, it } from 'vitest'
import {
  completion,
  fieldValue,
  fieldsOf,
} from '@/features/medical-records/form-values'
import {
  inspectDocument,
  medicalFileLimit,
  prepareMedicalFile,
} from '@/features/medical-records/document-files'
import {
  createMedicalMemory,
  readMedicalProgress,
} from '@/mocks/medical-memory'
import {
  alternativeIntake,
  emptyDraft,
  fictionalPdf,
  generalIntake,
} from '@/mocks/medical-fixtures'
import {
  createMockMedicalRecords,
  type MedicalMockOperation,
} from '@/mocks/mock-medical-records'
import { createMockOrderStore } from '@/mocks/order-store'
import { createMockSubscriptions } from '@/mocks/mock-subscriptions'
import { catalogDoctors, catalogPackages } from '@/mocks/catalog-fixtures'
import { snapshotPurchase } from '@/mocks/mock-orders'
import type { PurchasedSubscription } from '@/services/subscriptions'
import type {
  CompletionRequest,
  DraftTarget,
  FormInputs,
  IntakeAssignment,
  MedicalResult,
} from '@/services/medical-records'

const owner = 'demo-medical-test-owner'
const at = '2026-12-11T11:30:00Z'
const second = 'period-two'
const period: PurchasedSubscription = {
  id: 'period-one',
  orderId: 'order-one',
  accountId: owner,
  status: 'awaiting-start',
  confirmedAt: at,
  purchase: snapshotPurchase({
    doctor: catalogDoctors[0],
    offer: catalogPackages[0],
  }),
  activity: { record: { status: 'consent-required' }, plans: [] },
}
const signal = () => new AbortController().signal
const take = <T>(result: MedicalResult<T>): T => {
  if (result.kind !== 'ready')
    throw new Error('Expected ready medical response: ' + result.kind)
  return result.data
}
const baseAnswers = {
  height: '۱۶۸',
  weight: '٧٢',
  birthDate: '۱۳۷۵/۰۸/۲۱',
  gender: 'female',
  'health-history': 'نمونه',
  'medication-summary': 'نمونه',
  'nutrition-goal': 'نمونه',
  'sleep-note': 'نمونه',
  activities: ['walking'],
} satisfies FormInputs

function harness(
  problem?: Parameters<typeof createMockMedicalRecords>[0]['problem'],
) {
  const memory = createMedicalMemory()
  let current = owner
  let now = Date.parse('2026-12-14T12:00:00Z')
  let next = 0
  let offline = false
  let periods: PurchasedSubscription[] = [period]
  const currentAccount = () => current
  const subscriptions = createMockSubscriptions({
    store: createMockOrderStore(),
    currentAccount,
    now: () => now,
    nearExpiryDays: 7,
    seed: () => periods,
    medicalProgress: (period) => readMedicalProgress(memory, period, 'v1'),
  })
  const build = (consentVersion = 'v1') =>
    createMockMedicalRecords({
      memory,
      currentAccount,
      subscriptions,
      now: () => now,
      consentVersion,
      problem,
      id: () => String(++next),
      offline: () => offline,
      profile: () => ({ birthDate: '1375-08-21' }),
    })
  const service = build()
  const context = { owner, subscriptionId: period.id }
  const authorize = async () => {
    const bundle = take(await service.consent(context, signal()))
    return take(await service.accept(context, bundle, signal()))
  }
  const open = async () => {
    await authorize()
    const view = take(await service.read(context, signal()))
    if (!view.assignment) throw new Error('Expected assignment')
    return view.assignment
  }
  const addAlternative = () => {
    periods = [
      ...periods,
      {
        ...period,
        id: second,
        orderId: 'order-two',
        purchase: snapshotPurchase({
          doctor: catalogDoctors[0],
          offer: catalogPackages[1],
        }),
      },
    ]
    return { owner, subscriptionId: second }
  }
  return {
    service,
    memory,
    subscriptions,
    build,
    context,
    authorize,
    open,
    addAlternative,
    changeOwner: (id: string) => {
      current = id
    },
    changeClock: (date: string) => {
      now = Date.parse(date)
    },
    replacePeriod: (period: PurchasedSubscription) => {
      periods = [period]
    },
    setOffline: (value: boolean) => {
      offline = value
    },
  }
}

function target(assignment: IntakeAssignment): DraftTarget {
  return {
    assignmentId: assignment.id,
    templateVersion: assignment.template.version,
  }
}

describe('configuration and medically scoped consent', () => {
  it('uses the single owned record across differently structured versioned assignments', async () => {
    const h = harness()
    const first = await h.open()
    const firstView = take(await h.service.read(h.context, signal()))
    const alt = take(await h.service.read(h.addAlternative(), signal()))
    expect(alt.id).toBe(firstView.id)
    expect(first.template).toEqual(generalIntake)
    expect(alt.assignment?.template).toEqual(alternativeIntake)
    expect(first.draft.answers.birthDate).toEqual({
      value: '1375-08-21',
      source: 'patient',
    })
    expect(alt.assignment?.draft.answers).toEqual({})
    expect(
      await h.service.read(
        { ...h.context, subscriptionId: 'unassigned' },
        signal(),
      ),
    ).toEqual({ kind: 'unavailable' })
  })

  it('keeps medical consent separate, updates versions and checks a stale acceptance', async () => {
    const h = harness()
    expect(await h.service.read(h.context, signal())).toEqual({
      kind: 'consent',
    })
    const bundle = take(await h.service.consent(h.context, signal()))
    expect(bundle).toMatchObject({
      current: false,
      updated: false,
      version: 'v1',
    })
    expect(
      await h.service.accept(
        h.context,
        { ...bundle, documents: bundle.documents.slice(1) },
        signal(),
      ),
    ).toEqual({ kind: 'conflict' })
    const consent = await h.authorize()
    expect(consent).toMatchObject({
      type: 'medical',
      owner,
      version: 'v1',
      device: 'browser-prototype',
      documents: { 'remote-care': 'v1', 'health-data': 'v1' },
    })
    expect(take(await h.service.consent(h.context, signal())).current).toBe(
      true,
    )
    const v2 = h.build('v2')
    expect(await v2.read(h.context, signal())).toEqual({ kind: 'consent' })
    const updated = take(await v2.consent(h.context, signal()))
    expect(updated).toMatchObject({
      version: 'v2',
      updated: true,
      current: false,
    })
    expect(await v2.accept(h.context, bundle, signal())).toEqual({
      kind: 'conflict',
    })
    expect(take(await v2.accept(h.context, updated, signal())).version).toBe(
      'v2',
    )
    expect(
      h.memory.read(owner)?.consents.map(({ version }) => version),
    ).toEqual(['v1', 'v2'])
  })

  it('normalizes number and Jalali input while retaining zero and rejecting invalid choices', () => {
    const height = fieldsOf(generalIntake).find(({ id }) => id === 'height')!
    expect(fieldValue(height, '۰')).toEqual({ value: 0 })
    expect(fieldValue(height, '١٢٫٥')).toEqual({ value: 12.5 })
    expect(fieldValue(height, ' ')).toHaveProperty('error')
    expect(fieldValue(height, '۱۲x')).toHaveProperty('error')
    const date = fieldsOf(generalIntake).find(({ id }) => id === 'birthDate')!
    expect(fieldValue(date, '١٤٠٥/۰۹/۲۰')).toEqual({ value: '1405-09-20' })
    expect(fieldValue(date, '۱۴۰۵/۰۷/۳۱')).toHaveProperty('error')
    const options = fieldsOf(generalIntake).find(
      ({ id }) => id === 'activities',
    )!
    expect(fieldValue(options, [])).toEqual({})
    expect(fieldValue(options, ['walking', 'walking'])).toEqual({
      value: ['walking'],
    })
    expect(fieldValue(options, ['unlisted'])).toHaveProperty('error')
    const code = fieldsOf(alternativeIntake)[0]!
    expect(fieldValue(code, '۱۲۳')).toEqual({ value: '۱۲۳' })
    expect(fieldValue(code, 'x')).toHaveProperty('error')
  })

  it('counts valid acknowledged answers independently of optional fields and current step', async () => {
    const h = harness()
    const assignment = await h.open()
    const draft = take(
      await h.service.save(
        h.context,
        {
          ...target(assignment),
          expectedRevision: 0,
          sectionId: 'lifestyle',
          inputs: { height: 'bad', weight: '۷۲', activities: ['walking'] },
        },
        signal(),
      ),
    )
    expect(completion(fieldsOf(generalIntake), draft, true)).toEqual({
      done: 2,
      total: 8,
    })
    expect(completion(fieldsOf(generalIntake), draft, false)).toEqual({
      done: 1,
      total: 4,
    })
  })
})

describe('acknowledged edits and submissions', () => {
  it('retains the last acknowledged step through failure, retry and stale revisions', async () => {
    let fail = true
    const h = harness((operation) => {
      if (operation === 'save' && fail) {
        fail = false
        return 'network'
      }
    })
    const assignment = await h.open()
    const save = {
      ...target(assignment),
      expectedRevision: 0,
      sectionId: 'history',
      inputs: { height: '۱۶۸' },
    }
    expect(await h.service.save(h.context, save, signal())).toEqual({
      kind: 'network',
    })
    expect(
      take(await h.service.read(h.context, signal())).assignment?.draft,
    ).toMatchObject({ revision: 0, sectionId: 'general' })
    expect(take(await h.service.save(h.context, save, signal()))).toMatchObject(
      {
        revision: 1,
        sectionId: 'history',
        answers: { height: { value: '۱۶۸' } },
      },
    )
    expect(
      await h.service.save(
        h.context,
        { ...save, inputs: { height: '۰' } },
        signal(),
      ),
    ).toEqual({ kind: 'conflict' })
    expect(
      take(await h.service.read(h.context, signal())).assignment?.draft.answers
        .height?.value,
    ).toBe('۱۶۸')
  })

  it('does not acknowledge queued work after a session is switched', async () => {
    const h = harness()
    const assignment = await h.open()
    const pending = h.service.save(
      h.context,
      {
        ...target(assignment),
        expectedRevision: 0,
        sectionId: 'history',
        inputs: { height: '۰' },
      },
      signal(),
    )
    h.changeOwner('another-patient')
    expect(await pending).toEqual({ kind: 'forbidden' })
    h.changeOwner(owner)
    expect(
      h.memory.read(owner)?.assignments.get(period.id)?.draft.revision,
    ).toBe(0)
  })

  it('validates final submission, rejects template drift and reconciles exactly one result', async () => {
    const h = harness((operation) =>
      operation === 'submit' ? 'uncertain' : undefined,
    )
    const assignment = await h.open()
    const confirmed = {
      ...target(assignment),
      expectedRevision: 0,
      operation: 'one',
    }
    expect(await h.service.submit(h.context, confirmed, signal())).toEqual({
      kind: 'invalid',
    })
    expect(
      await h.service.save(
        h.context,
        {
          ...confirmed,
          templateVersion: 'unassigned-version',
          sectionId: 'general',
          inputs: baseAnswers,
        },
        signal(),
      ),
    ).toEqual({ kind: 'conflict' })
    const saved = take(
      await h.service.save(
        h.context,
        { ...confirmed, sectionId: 'lifestyle', inputs: baseAnswers },
        signal(),
      ),
    )
    const submit = { ...confirmed, expectedRevision: saved.revision }
    expect(await h.service.submit(h.context, submit, signal())).toEqual({
      kind: 'uncertain',
    })
    const snapshot = take(
      await h.service.submission(h.context, 'one', signal()),
    )
    expect(snapshot).toMatchObject({
      template: { id: generalIntake.id, version: 'v1' },
      answers: { height: { value: 168, source: 'patient' } },
    })
    expect(take(await h.service.submit(h.context, submit, signal())).id).toBe(
      snapshot.id,
    )
    expect(take(await h.service.read(h.context, signal()))).toMatchObject({
      history: [snapshot],
      assignment: { status: 'submitted' },
    })
    h.changeClock('2026-12-31T12:00:00Z')
    expect(h.subscriptions.overview(owner)?.current).toMatchObject({
      status: 'awaiting-start',
      treatment: undefined,
      record: { status: 'submitted' },
    })
  })

  it('preserves initial answers when a bound supplementary request is submitted', async () => {
    const h = harness()
    const assignment = await h.open()
    const confirmed = {
      ...target(assignment),
      expectedRevision: 0,
      operation: 'initial',
    }
    const saved = take(
      await h.service.save(
        h.context,
        { ...confirmed, sectionId: 'lifestyle', inputs: baseAnswers },
        signal(),
      ),
    )
    const original = take(
      await h.service.submit(
        h.context,
        { ...confirmed, expectedRevision: saved.revision },
        signal(),
      ),
    )
    const existing = h.memory.read(owner)?.assignments.get(period.id)
    if (!existing) throw new Error('Expected the submitted assignment')
    const request: CompletionRequest = {
      id: 'request-one',
      at,
      message: 'درخواست ساختگی',
      state: 'open',
      templateVersion: 'v1',
      items: [
        {
          field: {
            id: 'need-pdf',
            label: 'مدرک نمونه',
            required: true,
            order: 1,
            type: 'file',
            category: 'lab',
          },
        },
      ],
      draft: emptyDraft('request'),
      acknowledged: [],
    }
    h.memory.read(owner)?.assignments.set(period.id, {
      ...existing,
      status: 'needs-completion',
      request,
    })
    const supplementary = {
      ...target(assignment),
      requestId: request.id,
      expectedRevision: 0,
      operation: 'supp',
    }
    expect(await h.service.submit(h.context, supplementary, signal())).toEqual({
      kind: 'invalid',
    })
    const blob = fictionalPdf()
    const doc = take(
      await h.service.upload(
        h.context,
        {
          operation: 'attach',
          category: 'lab',
          file: blob,
          binding: { ...supplementary, fieldId: 'need-pdf' },
        },
        signal(),
      ),
    )
    expect(
      await h.service.save(
        h.context,
        {
          ...supplementary,
          sectionId: 'request',
          inputs: { 'need-pdf': { documentId: 'foreign-doc' } },
        },
        signal(),
      ),
    ).toEqual({ kind: 'invalid' })
    const acknowledged = take(
      await h.service.save(
        h.context,
        {
          ...supplementary,
          sectionId: 'request',
          inputs: { 'need-pdf': { documentId: doc.id } },
        },
        signal(),
      ),
    )
    const result = take(
      await h.service.submit(
        h.context,
        { ...supplementary, expectedRevision: acknowledged.revision },
        signal(),
      ),
    )
    expect(result).toMatchObject({
      supplemental: true,
      requestId: request.id,
      requestedFields: request.items.map(({ field }) => field),
    })
    expect(take(await h.service.read(h.context, signal()))).toMatchObject({
      history: [result, original],
      assignment: {
        status: 'submitted',
        request: { state: 'completed', acknowledged: ['need-pdf'] },
        draft: { answers: saved.answers },
      },
    })
  })
})

describe('documents, access and confidentiality', () => {
  it('validates signatures and the ten-million byte source boundary without compressing PDFs', async () => {
    const pdf = fictionalPdf()
    const bytes = await pdf.arrayBuffer()
    const file = new File([bytes], 'synthetic.pdf', { type: 'application/pdf' })
    expect(await inspectDocument(file)).toBe('application/pdf')
    const result = await prepareMedicalFile(file)
    expect(result.kind).toBe('ready')
    if (result.kind === 'ready')
      expect(await result.blob.text()).toBe(await pdf.text())
    expect(
      await prepareMedicalFile(
        new File([bytes], 'incorrect.jpg', { type: 'image/jpeg' }),
      ),
    ).toEqual({ kind: 'type' })
    expect(
      await prepareMedicalFile(
        new File([new Uint8Array(medicalFileLimit + 1)], 'big.pdf'),
      ),
    ).toEqual({ kind: 'size' })
  })

  it('retries an interrupted upload and reconciles an unacknowledged result without duplication', async () => {
    let calls = 0
    const h = harness((operation: MedicalMockOperation) => {
      if (operation === 'upload') return ++calls === 1 ? 'network' : 'uncertain'
    })
    await h.open()
    const file = fictionalPdf()
    const upload = { operation: 'document-a', category: 'lab' as const, file }
    expect(await h.service.upload(h.context, upload, signal())).toEqual({
      kind: 'network',
    })
    expect(
      take(await h.service.read(h.context, signal())).documents,
    ).toHaveLength(0)
    expect(await h.service.upload(h.context, upload, signal())).toEqual({
      kind: 'uncertain',
    })
    const doc = take(await h.service.upload(h.context, upload, signal()))
    expect(doc).toMatchObject({ type: 'application/pdf', bytes: file.size })
    expect(
      take(await h.service.read(h.context, signal())).documents,
    ).toHaveLength(1)
    expect(
      take(await h.service.preview(h.context, doc.id, signal())).size,
    ).toBe(file.size)
    h.changeOwner('no-access')
    expect(await h.service.preview(h.context, doc.id, signal())).toEqual({
      kind: 'forbidden',
    })
  })

  it('rejects invalid files in the upload service even when the form is bypassed', async () => {
    const h = harness()
    await h.open()
    const invalidFiles = [
      new Blob([], { type: 'application/pdf' }),
      new Blob(['fake document'], { type: 'application/pdf' }),
      new Blob(['%PDF-1.4\ntruncated'], { type: 'application/pdf' }),
      new Blob([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])], {
        type: 'image/png',
      }),
      new Blob(['unsupported'], { type: 'text/plain' }),
      new Blob([new Uint8Array(medicalFileLimit + 1)], {
        type: 'application/pdf',
      }),
    ]
    for (const [index, file] of invalidFiles.entries()) {
      expect(
        await h.service.upload(
          h.context,
          {
            operation: 'invalid-' + index,
            category: 'lab',
            file,
          },
          signal(),
        ),
      ).toEqual({ kind: 'invalid' })
    }
    expect(
      take(await h.service.read(h.context, signal())).documents,
    ).toHaveLength(0)
  })

  it('keeps historical record access read-only and omits confidential fields', async () => {
    const h = harness()
    const assignment = await h.open()
    const staffOnly = {
      ...assignment,
      status: 'approved' as const,
      internalNotes: 'not visible',
      rawAudit: ['not visible'],
    }
    h.memory.read(owner)?.assignments.set(period.id, staffOnly)
    const active = take(await h.service.read(h.context, signal()))
    expect(active.assignment).not.toHaveProperty('internalNotes')
    expect(active.assignment).not.toHaveProperty('rawAudit')
    h.replacePeriod({
      ...period,
      activity: {
        record: { id: 'legacy-id', status: 'complete' },
        startAt: '2026-12-11T20:30:00Z',
        plans: [],
      },
    })
    h.changeClock('2027-01-15T12:00:00Z')
    const history = take(await h.service.read(h.context, signal()))
    expect(history.permissions).toMatchObject({
      historical: true,
      intake: false,
      upload: false,
    })
    expect(
      await h.service.upload(
        h.context,
        { operation: 'not-permitted', category: 'lab', file: fictionalPdf() },
        signal(),
      ),
    ).toEqual({ kind: 'forbidden' })
    expect(
      await h.service.save(
        h.context,
        {
          ...target(assignment),
          expectedRevision: 0,
          sectionId: 'general',
          inputs: {},
        },
        signal(),
      ),
    ).toEqual({ kind: 'forbidden' })
  })
})
