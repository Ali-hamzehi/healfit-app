import { describe, expect, it, vi } from 'vitest'
import { fictionalAccounts } from '@/mocks/authentication-fixtures'
import { catalogDoctors } from '@/mocks/catalog-fixtures'
import { sampleClinicalPdf } from '@/mocks/clinical-fixtures'
import { createMockMessageEvents } from '@/mocks/message-channel'
import { createMockClinicalMessaging } from '@/mocks/mock-clinical-messaging'
import { createMockSupportTickets } from '@/mocks/mock-support-tickets'
import { seedSupportTickets } from '@/mocks/support-fixtures'
import {
  homeSubscriptionClock,
  subscriptionsFor,
} from '@/mocks/subscription-fixtures'
import { projectSubscription } from '@/mocks/subscription-lifecycle'
import type { ClinicalConversation } from '@/services/clinical-messaging'
import { responseWindow } from '@/utils/response-schedule'

const owner = fictionalAccounts['09123456789'].id
const other = fictionalAccounts['09120000000'].id
const records = subscriptionsFor(owner)
const home = records[0]!
const history = records[1]!
const schedule = catalogDoctors[0].schedule
const signal = () => new AbortController().signal
const day = 86_400_000

function fixture(
  options: {
    outside?: boolean
    many?: boolean
    repeatSubscription?: boolean
    revalidate?: (owner: string, signal: AbortSignal) => Promise<boolean>
  } = {},
) {
  let now = options.outside
    ? Date.parse('2026-12-24T16:30:00Z')
    : homeSubscriptionClock
  const network = {
    online: true,
    problem: undefined as 'network' | 'uncertain' | undefined,
  }
  let signedInAs: string | undefined = owner
  const authorization = () => signedInAs === owner
  const events = createMockMessageEvents()
  const recordsForOwner = options.repeatSubscription
    ? [
        ...records,
        {
          ...home,
          id: 'renewed',
          activity: { ...home.activity!, conversation: undefined },
        },
      ]
    : records
  const subscriptions = {
    overview: (id: string) =>
      authorization() && id === owner
        ? {
            periods: recordsForOwner.map((record) =>
              projectSubscription(record, now, 7),
            ),
          }
        : undefined,
  }
  const common = {
    owner,
    authorized: authorization,
    now: () => now,
    online: () => network.online,
    publish: events.publish,
  }
  function mutationProblem() {
    const problem = network.problem
    network.problem = undefined
    return problem
  }
  const clinical = createMockClinicalMessaging({
    ...common,
    subscriptions,
    patientName: 'سارا',
    scheduleFor: () => schedule,
    sendProblem: mutationProblem,
    revalidate: options.revalidate,
  })
  const support = createMockSupportTickets({
    ...common,
    seed: (id) => seedSupportTickets(id, now),
    mutationProblem,
    ownsOrder: async (account, id) => account === owner && id === 'owned-order',
  })
  if (options.many) {
    for (let index = 0; index < 60; index++)
      clinical.staffReply({
        id: 'incoming-' + index,
        subscription: home.id,
        author: home.purchase.doctor.id,
        text: 'پیام نمونه ' + index,
      })
  }
  return {
    clinical,
    support,
    network,
    subscriptions,
    events,
    setOwner: (id: string | undefined) => {
      signedInAs = id
    },
    setNow: (time: number) => {
      now = time
    },
  }
}

async function current(
  f: ReturnType<typeof fixture>,
): Promise<ClinicalConversation> {
  const view = await f.clinical.service.read(owner, home.id, signal())
  if (view.kind !== 'ready') throw new Error('Expected authorized conversation')
  return view.data
}

describe('clinical messaging', () => {
  it('projects one distinct conversation per subscription and resolves a renewal without an old thread', async () => {
    const { clinical } = fixture({ repeatSubscription: true })
    const list = await clinical.service.list(owner, signal())
    expect(list.kind).toBe('ready')
    if (list.kind !== 'ready') return
    expect(list.data.map((record) => record.id)).toEqual([
      'demo-conv-01',
      'demo-conv-home-history',
      'clinical-renewed',
    ])
    expect(
      await clinical.service.read(owner, 'renewed', signal()),
    ).toMatchObject({ kind: 'ready', data: { messages: [] } })
  })

  it('rejects unauthorized route and file access, and reads only from the clinical store', async () => {
    const f = fixture()
    const { clinical, support } = f
    const conversation = await current(f)
    const attachment = conversation.messages.find(
      (message) => message.attachment,
    )!.attachment!
    expect(
      await clinical.service.attachment(
        owner,
        home.id,
        attachment.id,
        signal(),
      ),
    ).toMatchObject({ kind: 'ready' })
    expect(
      await clinical.service.attachment(
        owner,
        history.id,
        attachment.id,
        signal(),
      ),
    ).toEqual({ kind: 'unavailable' })
    expect(await clinical.service.read(other, home.id, signal())).toEqual({
      kind: 'forbidden',
    })
    expect(
      clinical.service.enqueue(other, home.id, {
        clientId: 'other',
        text: 'جعلی',
      }),
    ).toBe(false)
    expect(
      await support.service.read(owner, conversation.id, signal()),
    ).toEqual({ kind: 'unavailable' })
    expect(
      await clinical.service.read(owner, 'ticket-hf-45821', signal()),
    ).toEqual({ kind: 'unavailable' })
    f.setOwner(undefined)
    expect(
      await clinical.service.attachment(
        owner,
        home.id,
        attachment.id,
        signal(),
      ),
    ).toEqual({ kind: 'forbidden' })
  })

  it('keeps new entries in sending until acknowledgement and preserves line breaks', async () => {
    const f = fixture()
    const service = f.clinical.service
    expect(
      service.enqueue(owner, home.id, { clientId: 'space', text: '  \n' }),
    ).toBe(false)
    const operation = { clientId: 'text', text: 'خط اول\nخط دوم' }
    expect(service.enqueue(owner, home.id, operation)).toBe(true)
    expect(service.enqueue(owner, home.id, operation)).toBe(false)
    expect(service.pending(owner, home.id)).toMatchObject([
      { phase: 'sending' },
    ])
    await vi.waitFor(() =>
      expect(service.pending(owner, home.id)).toHaveLength(0),
    )
    const entry = (await current(f)).messages.find(
      (message) => message.clientId === 'text',
    )!
    expect(entry.text).toBe(operation.text)
    expect(entry.readAt).toBeUndefined()
    expect(f.clinical.staffRead(home.id, 'different-doctor', entry.id)).toBe(
      false,
    )
    expect(
      f.clinical.staffRead(home.id, home.purchase.doctor.id, entry.id),
    ).toBe(true)
    expect(
      (await current(f)).messages.find((message) => message.id === entry.id)
        ?.readAt,
    ).toBeTruthy()
    expect(service.enqueue(owner, home.id, operation)).toBe(false)
  })

  it('validates attachment bytes and allows a file-only send', async () => {
    const f = fixture()
    const service = f.clinical.service
    expect(
      service.enqueue(owner, home.id, {
        clientId: 'pdf',
        text: '',
        attachment: { name: 'نمونه.pdf', blob: sampleClinicalPdf() },
      }),
    ).toBe(true)
    await vi.waitFor(() =>
      expect(service.pending(owner, home.id)).toHaveLength(0),
    )
    const attachment = (await current(f)).messages.find(
      (message) => message.clientId === 'pdf',
    )?.attachment
    expect(attachment?.mime).toBe('application/pdf')
    expect(
      service.enqueue(owner, home.id, {
        clientId: 'fake',
        text: '',
        attachment: {
          name: 'fake.pdf',
          blob: new Blob(['fake'], { type: 'application/pdf' }),
        },
      }),
    ).toBe(true)
    await vi.waitFor(() =>
      expect(service.pending(owner, home.id)).toMatchObject([
        { clientId: 'fake', phase: 'failed' },
      ]),
    )
    expect(
      (await current(f)).messages.some(({ clientId }) => clientId === 'fake'),
    ).toBe(false)
  })

  it('keeps the latest 50 messages with their sync time and distinguishes an absent snapshot', async () => {
    const f = fixture({ many: true })
    const service = f.clinical.service
    f.network.online = false
    expect(await service.read(owner, home.id, signal())).toEqual({
      kind: 'offline',
    })
    f.network.online = true
    expect((await current(f)).messages).toHaveLength(64)
    f.network.online = false
    const data = await service.read(owner, home.id, signal())
    expect(data.kind).toBe('snapshot')
    if (data.kind !== 'snapshot') return
    expect(data.data.messages).toHaveLength(50)
    expect(data.data.messages.at(-1)?.id).toBe('incoming-59')
    expect(data.data.synchronizedAt).toBe(
      new Date(homeSubscriptionClock).toISOString(),
    )
    expect(await service.read(owner, history.id, signal())).toEqual({
      kind: 'offline',
    })
  })

  it('queues an offline send, retains a failed payload, and retries with the same client ID', async () => {
    const f = fixture()
    await current(f)
    const { service, reconnect } = f.clinical
    f.network.online = false
    expect(
      service.enqueue(owner, home.id, { clientId: 'one', text: 'پیام نمونه' }),
    ).toBe(true)
    expect(service.pending(owner, home.id)).toMatchObject([{ phase: 'queued' }])
    f.network.online = true
    f.network.problem = 'network'
    reconnect()
    await vi.waitFor(() =>
      expect(service.pending(owner, home.id)).toMatchObject([
        { phase: 'failed', text: 'پیام نمونه' },
      ]),
    )
    service.retry(owner, 'one')
    await vi.waitFor(() =>
      expect(service.pending(owner, home.id)).toHaveLength(0),
    )
    expect(
      (await current(f)).messages.filter(({ clientId }) => clientId === 'one'),
    ).toHaveLength(1)
  })

  it('reconciles an uncertain delivery and emits only one system reply using the configured next window', async () => {
    const f = fixture({ outside: true })
    const { service, reconnect } = f.clinical
    f.network.problem = 'uncertain'
    expect(
      service.enqueue(owner, home.id, { clientId: 'lost', text: 'پیام نمونه' }),
    ).toBe(true)
    await vi.waitFor(() =>
      expect(service.pending(owner, home.id)).toMatchObject([
        { phase: 'uncertain' },
      ]),
    )
    expect(
      (await current(f)).messages.some(({ clientId }) => clientId === 'lost'),
    ).toBe(false)
    reconnect()
    await vi.waitFor(() =>
      expect(service.pending(owner, home.id)).toHaveLength(0),
    )
    const records = (await current(f)).messages
    expect(records.filter(({ clientId }) => clientId === 'lost')).toHaveLength(
      1,
    )
    expect(
      records.filter(({ author }) => author.role === 'system'),
    ).toHaveLength(1)
    expect(records.at(-1)?.text).toContain('آغاز نوبت بعدی پاسخگویی')
  })

  it('rechecks expiry on reconnect, retaining an unsent payload while rejecting new sends', async () => {
    const f = fixture()
    const { service, reconnect } = f.clinical
    const conversation = await current(f)
    f.network.online = false
    expect(
      service.enqueue(owner, home.id, {
        clientId: 'queued',
        text: 'مانده در صف',
      }),
    ).toBe(true)
    f.setNow(Date.parse(conversation.period.treatment!.expiresAt) + 1)
    f.network.online = true
    reconnect()
    await vi.waitFor(() =>
      expect(service.pending(owner, home.id)).toMatchObject([
        { phase: 'restricted', text: 'مانده در صف' },
      ]),
    )
    expect(
      service.enqueue(owner, home.id, { clientId: 'expired', text: 'نامعتبر' }),
    ).toBe(false)
    expect(
      (await current(f)).messages.every(
        ({ clientId }) => clientId !== 'queued',
      ),
    ).toBe(true)
  })

  it('revalidates again when connectivity returns during an interrupted queue check', async () => {
    let finish: ((allowed: boolean) => void) | undefined
    const revalidate = vi
      .fn<(owner: string, signal: AbortSignal) => Promise<boolean>>()
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            finish = resolve
          }),
      )
      .mockResolvedValue(true)
    const f = fixture({ revalidate })
    await current(f)
    const { clinical, network } = f
    network.online = false
    expect(
      clinical.service.enqueue(owner, home.id, {
        clientId: 'reconnect-once',
        text: 'پیام نمونه',
      }),
    ).toBe(true)
    network.online = true
    clinical.reconnect()
    network.online = false
    clinical.reconnect()
    expect(revalidate.mock.calls[0]?.[1].aborted).toBe(true)
    network.online = true
    clinical.reconnect()
    finish?.(false)
    await vi.waitFor(() =>
      expect(clinical.service.pending(owner, home.id)).toHaveLength(0),
    )
    expect(revalidate).toHaveBeenCalledTimes(2)
    expect(
      (await current(f)).messages.filter(
        ({ clientId }) => clientId === 'reconnect-once',
      ),
    ).toHaveLength(1)
  })

  it('permits assigned staff replies to pre-expiry patient messages through the 72-hour boundary', async () => {
    const f = fixture()
    const conversation = await current(f)
    const end = Date.parse(conversation.period.treatment!.expiresAt)
    f.setNow(end + 3 * day)
    const event = {
      id: 'grace',
      subscription: home.id,
      author: home.purchase.doctor.id,
      text: 'پاسخ ساختگی',
      replyTo: conversation.messages.find(
        ({ author }) => author.role === 'patient',
      )!.id,
    }
    expect(f.clinical.staffReply({ ...event, replyTo: 'invalid' })).toBe(false)
    expect(f.clinical.staffReply({ ...event, author: 'unassigned' })).toBe(
      false,
    )
    expect(f.clinical.staffReply(event)).toBe(true)
    expect(f.clinical.staffReply(event)).toBe(false)
    f.setNow(end + 3 * day + 1)
    expect(f.clinical.staffReply({ ...event, id: 'too-late' })).toBe(false)
    expect(f.events.eventsFor(owner)).toEqual([
      {
        id: 'clinical-incoming:' + home.id + ':grace',
        owner,
        targetId: home.id,
        at: new Date(end + 3 * day).toISOString(),
        kind: 'clinical-incoming',
      },
    ])
    expect(
      f.clinical.service
        .summaries(owner)
        ?.find(({ period }) => period.id === home.id)?.unread,
    ).toBe(1)
    expect((await current(f)).unread).toBe(0)
  })

  it('uses the working window and configured leave in Tehran time', () => {
    expect(responseWindow(schedule, homeSubscriptionClock)).toEqual({
      withinHours: true,
    })
    expect(
      responseWindow(schedule, Date.parse('2026-12-24T16:30:00Z')),
    ).toMatchObject({
      withinHours: false,
      nextAt: '2026-12-26T05:30:00.000Z',
    })
    expect(
      responseWindow(
        {
          ...schedule,
          leave: [
            { startAt: '2026-12-21T07:00:00Z', endAt: '2026-12-21T09:00:00Z' },
          ],
        },
        homeSubscriptionClock,
      ),
    ).toMatchObject({
      withinHours: false,
      nextAt: '2026-12-21T09:00:00.000Z',
      onLeave: true,
    })
    expect(responseWindow(undefined, homeSubscriptionClock)).toBeUndefined()
  })

  it('clears private queue, snapshot and attachment access when a session is purged', async () => {
    const f = fixture()
    const view = await current(f)
    f.network.online = false
    f.clinical.service.enqueue(owner, home.id, {
      clientId: 'offline',
      text: 'خصوصی',
    })
    f.setOwner(other)
    f.clinical.purge()
    f.support.purge()
    expect(f.clinical.hasUnsent()).toBe(false)
    expect(f.clinical.service.pending(owner, home.id)).toEqual([])
    expect(
      await f.clinical.service.read(owner, view.period.id, signal()),
    ).toEqual({ kind: 'forbidden' })
    expect(await f.support.service.list(owner, signal())).toEqual({
      kind: 'forbidden',
    })
  })
})

describe('general support', () => {
  it('allows a free account to use support without a subscription', async () => {
    const { service } = createMockSupportTickets({
      owner: other,
      authorized: () => true,
      now: () => homeSubscriptionClock,
    })
    expect(await service.list(other, signal())).toEqual({
      kind: 'ready',
      data: [],
    })
    const draft = {
      operation: 'request',
      text: 'مشکل ساختگی ورود',
      category: 'technical' as const,
    }
    expect(await service.create(other, draft, signal())).toMatchObject({
      kind: 'ready',
      data: { owner: other, status: 'open' },
    })
    expect(await service.list(owner, signal())).toEqual({ kind: 'forbidden' })
  })

  it('validates order ownership and reconciles a committed ticket with a lost acknowledgement', async () => {
    const f = fixture()
    const { service } = f.support
    expect(
      await service.create(
        owner,
        {
          operation: 'wrong',
          text: 'نمونه',
          category: 'payment',
          orderId: 'other-order',
        },
        signal(),
      ),
    ).toEqual({ kind: 'invalid' })
    const draft = {
      operation: 'unique',
      text: 'نمونه',
      category: 'payment' as const,
      orderId: 'owned-order',
    }
    f.network.problem = 'uncertain'
    expect(await service.create(owner, draft, signal())).toEqual({
      kind: 'uncertain',
    })
    const [existing, retry] = await Promise.all([
      service.recover(owner, draft.operation, signal()),
      service.create(owner, draft, signal()),
    ])
    expect(existing).toEqual(retry)
    expect(existing).toMatchObject({
      kind: 'ready',
      data: { reference: 'HF-45822', orderId: 'owned-order' },
    })
  })

  it('reopens the same request at seven days and creates only explicitly requested links after that', async () => {
    const f = fixture()
    const { service } = f.support
    const id = 'ticket-hf-45209'
    const closedAt = Date.parse(
      seedSupportTickets(owner, homeSubscriptionClock)[1]!.closedAt!,
    )
    f.setNow(closedAt + 7 * day)
    expect(
      await service.reply(owner, id, 'within', 'پاسخ نمونه', signal()),
    ).toMatchObject({ kind: 'ready', data: { id, status: 'open' } })
    const stale = 'ticket-hf-44877'
    expect(
      await service.reply(owner, stale, 'stale', 'پاسخ نمونه', signal()),
    ).toEqual({ kind: 'unavailable' })
    expect(await service.read(owner, stale, signal())).toMatchObject({
      kind: 'ready',
      data: { status: 'closed', replyMode: 'linked' },
    })
    expect(
      await service.create(
        owner,
        {
          operation: 'after',
          text: 'درخواست جدید نمونه',
          category: 'refund',
          previousId: stale,
        },
        signal(),
      ),
    ).toMatchObject({
      kind: 'ready',
      data: { status: 'open', previous: { id: stale, reference: 'HF-44877' } },
    })
    expect(await service.read(owner, stale, signal())).toMatchObject({
      kind: 'ready',
      data: { status: 'closed', replies: [{ author: 'general-support' }] },
    })
  })

  it('routes complaints to operations only and deduplicates status and reply events without private text', async () => {
    const f = fixture()
    const { service, staffRecord, staffUpdate } = f.support
    expect(
      await service.create(
        owner,
        { operation: 'doctor', text: 'سؤال عمومی', category: 'doctor' },
        signal(),
      ),
    ).toMatchObject({ kind: 'ready', data: { scope: 'general-support' } })
    const complaint = await service.create(
      owner,
      { operation: 'private', text: 'شکایت ساختگی', category: 'complaint' },
      signal(),
    )
    if (complaint.kind !== 'ready') throw new Error('Expected complaint')
    expect(staffRecord(complaint.data.id, 'general-support')).toBeUndefined()
    expect(
      staffRecord(complaint.data.id, 'operations-management')?.category,
    ).toBe('complaint')
    const event = {
      id: 'complaint-reply',
      target: complaint.data.id,
      role: 'operations-management' as const,
      text: 'پاسخ ساختگی',
      status: 'waiting' as const,
    }
    expect(staffUpdate({ ...event, role: 'general-support' })).toBe(false)
    expect(staffUpdate(event)).toBe(true)
    expect(staffUpdate(event)).toBe(false)
    expect(
      await service.read(owner, complaint.data.id, signal()),
    ).toMatchObject({
      kind: 'ready',
      data: { replies: [{ author: 'operations-management' }] },
    })
    expect(await service.read(other, complaint.data.id, signal())).toEqual({
      kind: 'forbidden',
    })
    expect(f.events.eventsFor(owner).map(({ kind }) => kind)).toEqual([
      'support-status',
      'support-reply',
    ])
    expect(f.events.eventsFor(other)).toEqual([])
    expect(JSON.stringify(f.events.eventsFor(owner))).not.toContain(event.text)
  })
})
