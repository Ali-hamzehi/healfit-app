import type {
  ClinicalAuthor,
  ClinicalConversation,
  ClinicalMessage,
  ClinicalMessagingService,
  ClinicalSummary,
  MessagingResult,
  PendingClinicalMessage,
  ResponseSchedule,
} from '@/services/clinical-messaging'
import type { PublishMessageEvent } from '@/services/message-events'
import {
  canReplyToEarlierMessage,
  type SubscriptionView,
  type SubscriptionService,
} from '@/services/subscriptions'
import { responseWindow } from '@/utils/response-schedule'
import { messageDateTime } from '@/utils/messaging-time'
import {
  automaticAuthor,
  careParticipants,
  seedClinicalMessages,
} from './clinical-fixtures'
import { createMessageChannel } from './message-channel'
import { waitForMock } from './mock-request'
import { validateClinicalAttachment } from '@/utils/messaging-files'
import { createSessionSnapshots } from '@/services/private-offline'

type Thread = {
  id: string
  messages: ClinicalMessage[]
  files: Map<string, Blob>
}
type QueueEntry = PendingClinicalMessage & { conversationId: string }

export function createClinicalMockRecords() {
  const accounts = new Map<string, Map<string, Thread>>()
  return (owner: string) => {
    const records = accounts.get(owner) ?? new Map<string, Thread>()
    accounts.set(owner, records)
    return records
  }
}
type StaffEvent = {
  id: string
  subscription: string
  author: string
  text: string
  replyTo?: string
}

export function createMockClinicalMessaging({
  owner,
  authorized,
  patientName,
  subscriptions,
  scheduleFor,
  now,
  online = () => true,
  delay = 0,
  sendProblem,
  readProblem,
  publish,
  records,
  revalidate,
}: {
  owner?: string
  authorized: () => boolean
  patientName: string | (() => string)
  subscriptions: Pick<SubscriptionService, 'overview'>
  scheduleFor: (doctorId: string) => ResponseSchedule | undefined
  now: () => number
  online?: () => boolean
  delay?: number
  sendProblem?: () => 'network' | 'uncertain' | undefined
  readProblem?: () => boolean
  publish?: PublishMessageEvent
  records?: ReturnType<typeof createClinicalMockRecords>
  revalidate?: (owner: string, signal: AbortSignal) => Promise<boolean>
}) {
  const threads = (owner && records?.(owner)) || new Map<string, Thread>()
  const snapshots = createSessionSnapshots<
    Omit<ClinicalConversation, 'period'>
  >('clinical-thread', () => (authorized() ? owner : undefined))
  const outbox = new Map<string, QueueEntry>()
  const channel = createMessageChannel()
  const patient = (): ClinicalAuthor => ({
    id: owner ?? '',
    name: typeof patientName === 'string' ? patientName : patientName(),
    role: 'patient',
  })
  let generation = 0
  let draining = false
  let delivery: AbortController | undefined
  let reconnectPending = false

  const iso = () => new Date(now()).toISOString()
  const owns = (accountId: string) => owner === accountId && authorized()
  const periods = (accountId: string) =>
    owns(accountId) ? subscriptions.overview(accountId)?.periods : undefined
  const canRead = (period: SubscriptionView) =>
    Boolean(period.conversation && period.access.readConversations)
  const periodFor = (accountId: string, id: string) =>
    periods(accountId)?.find(
      (period) =>
        period.id === id && period.accountId === accountId && canRead(period),
    )
  const unread = (messages: readonly ClinicalMessage[]) =>
    messages.filter(
      ({ author, readAt }) =>
        !readAt && (author.role === 'doctor' || author.role === 'care-team'),
    ).length

  function thread(period: SubscriptionView) {
    const id = period.conversation!.id
    const existing = threads.get(period.id)
    if (existing?.id === id) return existing
    const fixture = seedClinicalMessages(
      period,
      patient(),
      careParticipants(period),
      now(),
    )
    const created = {
      id,
      messages: [...fixture.messages],
      files: fixture.blobs,
    }
    threads.set(period.id, created)
    return created
  }

  function projection(period: SubscriptionView): ClinicalConversation {
    const record = thread(period)
    const unconfirmed = new Set(
      record.messages
        .filter(({ clientId }) => clientId && outbox.has(clientId))
        .map(({ id }) => id),
    )
    const messages = record.messages
      .filter(
        ({ id, replyTo }) =>
          !unconfirmed.has(id) && (!replyTo || !unconfirmed.has(replyTo)),
      )
      .sort((a, b) => a.at.localeCompare(b.at))
    const schedule = scheduleFor(period.purchase.doctor.id)
    const window = responseWindow(schedule, now())
    return {
      id: record.id,
      period,
      messages,
      schedule,
      participants: careParticipants(period),
      nextResponseAt: window?.nextAt,
      onLeave: window?.onLeave,
      unread: unread(messages),
      synchronizedAt: iso(),
    }
  }

  function summaries(
    accountId: string,
  ): readonly ClinicalSummary[] | undefined {
    return periods(accountId)
      ?.filter(({ accountId: id }) => id === accountId)
      .filter(canRead)
      .map((period) => {
        const { messages, ...summary } = projection(period)
        return { ...summary, latest: messages.at(-1) }
      })
  }

  function emitIncoming(period: SubscriptionView, message: ClinicalMessage) {
    publish?.({
      id: 'clinical-incoming:' + period.id + ':' + message.id,
      owner: period.accountId,
      targetId: period.id,
      at: message.at,
      kind: 'clinical-incoming',
    })
  }

  function send(entry: QueueEntry, epoch: number) {
    if (!owner || !owns(owner) || epoch !== generation) return
    const period = periodFor(owner, entry.subscription)
    const current = outbox.get(entry.clientId)
    if (!current) return
    if (!period || period.conversation?.id !== entry.conversationId) {
      outbox.set(entry.clientId, { ...current, phase: 'restricted' })
      return
    }
    const record = thread(period)
    // An earlier attempt can have committed before its acknowledgement was lost.
    if (record.messages.some(({ clientId }) => clientId === entry.clientId)) {
      outbox.delete(entry.clientId)
      return
    }
    if (!period.access.sendTherapeuticMessage) {
      outbox.set(entry.clientId, { ...current, phase: 'restricted' })
      return
    }
    if (!online()) {
      outbox.set(entry.clientId, { ...current, phase: 'queued' })
      return
    }
    const problem = sendProblem?.()
    if (problem === 'network') {
      outbox.set(entry.clientId, { ...current, phase: 'failed' })
      return
    }
    const id = record.id + ':' + entry.clientId
    const blob = entry.attachment?.blob
    const attachment =
      entry.attachment && blob
        ? {
            id: id + ':file',
            name: entry.attachment.name,
            mime: blob.type,
            size: blob.size,
          }
        : undefined
    if (attachment && blob) record.files.set(attachment.id, blob)
    const at = iso()
    record.messages.push({
      id,
      clientId: entry.clientId,
      author: patient(),
      text: entry.text,
      at,
      attachment,
    })
    const window = responseWindow(scheduleFor(period.purchase.doctor.id), now())
    if (window && !window.withinHours && window.nextAt) {
      record.messages.push({
        id: id + ':auto',
        author: automaticAuthor,
        replyTo: id,
        at,
        text:
          'پیام شما دریافت شد. آغاز نوبت بعدی پاسخگویی: ' +
          messageDateTime(window.nextAt),
      })
    }
    if (problem === 'uncertain')
      outbox.set(entry.clientId, { ...current, phase: 'uncertain' })
    else outbox.delete(entry.clientId)
  }

  async function drain() {
    if (
      draining ||
      !online() ||
      !owner ||
      !owns(owner) ||
      ![...outbox.values()].some(({ phase }) => phase === 'queued')
    )
      return
    const epoch = generation
    draining = true
    const request = new AbortController()
    delivery = request
    channel.changed()
    try {
      if (revalidate && !(await revalidate(owner, request.signal))) return
      while (
        !request.signal.aborted &&
        online() &&
        owns(owner) &&
        generation === epoch
      ) {
        const entry = [...outbox.values()].find(
          ({ phase }) => phase === 'queued',
        )
        if (!entry) break
        outbox.set(entry.clientId, { ...entry, phase: 'sending' })
        channel.changed()
        await waitForMock(request.signal, delay)
        if (!owns(owner) || generation !== epoch) break
        const valid =
          !entry.attachment ||
          (await validateClinicalAttachment(entry.attachment))
        if (request.signal.aborted || generation !== epoch || !owns(owner))
          break
        if (valid) send(entry, epoch)
        else outbox.set(entry.clientId, { ...entry, phase: 'failed' })
        if (generation === epoch) channel.changed()
      }
    } catch {
      // The finalizer retains any unacknowledged in-flight entry.
    } finally {
      draining = false
      if (delivery === request) delivery = undefined
      if (generation === epoch) {
        for (const [id, entry] of outbox)
          if (entry.phase === 'sending')
            outbox.set(id, {
              ...entry,
              phase: request.signal.aborted ? 'queued' : 'failed',
            })
        channel.changed()
      }
      if (reconnectPending) {
        reconnectPending = false
        reconnect()
      }
    }
  }

  function reconnect() {
    if (!owner) return
    if (!online() || !owns(owner)) {
      delivery?.abort()
      channel.changed()
      return
    }
    if (draining) {
      reconnectPending = true
      return
    }
    for (const [id, entry] of outbox) {
      if (entry.phase === 'uncertain')
        outbox.set(id, { ...entry, phase: 'queued' })
    }
    channel.changed()
    void drain()
  }
  function purge() {
    generation++
    reconnectPending = false
    delivery?.abort()
    outbox.clear()
    snapshots.clear()
    if (!records) threads.clear()
  }

  const service: ClinicalMessagingService = {
    currentSubscription(accountId) {
      const current = periods(accountId)?.filter(
        (period) =>
          period.accountId === accountId &&
          canRead(period) &&
          period.access.sendTherapeuticMessage,
      )
      return current?.length === 1 ? current[0]?.id : undefined
    },
    subscribe: channel.subscribe,
    revision: channel.revision,
    summaries,
    async list(accountId, signal) {
      await waitForMock(signal, delay)
      if (!owns(accountId)) return { kind: 'forbidden' }
      if (!online()) return { kind: 'offline' }
      if (readProblem?.()) return { kind: 'network' }
      const data = summaries(accountId)
      return data ? { kind: 'ready', data } : { kind: 'forbidden' }
    },
    async read(accountId, id, signal) {
      await waitForMock(signal, delay)
      if (!owns(accountId)) return { kind: 'forbidden' }
      const period = periodFor(accountId, id)
      if (!period) {
        snapshots.revoke(id)
        return { kind: 'unavailable' }
      }
      if (!online()) {
        const cached = snapshots.read(accountId, id, period.conversation?.id)
        return cached
          ? { kind: 'snapshot', data: { ...cached.value, period } }
          : { kind: 'offline' }
      }
      if (readProblem?.()) return { kind: 'network' }
      const record = thread(period)
      if (unread(record.messages)) {
        const seenAt = iso()
        record.messages = record.messages.map((message) =>
          !message.readAt &&
          (message.author.role === 'doctor' ||
            message.author.role === 'care-team')
            ? { ...message, readAt: seenAt }
            : message,
        )
        channel.changed()
      }
      const data = projection(period)
      const { period: verifiedPeriod, ...snapshot } = data
      snapshots.store({
        owner: accountId,
        id: verifiedPeriod.id,
        version: data.id,
        verifiedAt: data.synchronizedAt,
        value: { ...snapshot, messages: data.messages.slice(-50) },
      })
      return { kind: 'ready', data }
    },
    async attachment(
      accountId,
      id,
      attachmentId,
      signal,
    ): Promise<MessagingResult<Blob>> {
      await waitForMock(signal, delay)
      if (!owns(accountId)) return { kind: 'forbidden' }
      if (!online()) return { kind: 'offline' }
      const period = periodFor(accountId, id)
      if (!period) return { kind: 'unavailable' }
      const record = thread(period)
      const message = record.messages.find(
        (item) => item.attachment?.id === attachmentId,
      )
      const data =
        message && (!message.clientId || !outbox.has(message.clientId))
          ? record.files.get(attachmentId)
          : undefined
      return data ? { kind: 'ready', data } : { kind: 'unavailable' }
    },
    enqueue(accountId, id, draft) {
      const period = periodFor(accountId, id)
      if (
        !period?.access.sendTherapeuticMessage ||
        (!draft.text.trim() && !draft.attachment) ||
        draft.clientId.length === 0 ||
        (!online() && !snapshots.read(accountId, id, period.conversation?.id))
      )
        return false
      if (
        outbox.has(draft.clientId) ||
        thread(period).messages.some(
          ({ clientId }) => clientId === draft.clientId,
        )
      )
        return false
      outbox.set(draft.clientId, {
        ...draft,
        subscription: id,
        conversationId: period.conversation!.id,
        at: iso(),
        phase: 'queued',
      })
      channel.changed()
      void drain()
      return true
    },
    retry(accountId, clientId) {
      if (!owns(accountId) || !online()) return
      const entry = outbox.get(clientId)
      if (
        !entry ||
        !['queued', 'failed', 'uncertain', 'restricted'].includes(entry.phase)
      )
        return
      outbox.set(clientId, { ...entry, phase: 'queued' })
      channel.changed()
      void drain()
    },
    discard(accountId, clientId) {
      if (!owns(accountId)) return
      const entry = outbox.get(clientId)
      if (entry && ['queued', 'restricted', 'failed'].includes(entry.phase)) {
        outbox.delete(clientId)
        channel.changed()
      }
    },
    pending: (accountId, id) =>
      owns(accountId)
        ? [...outbox.values()].filter(({ subscription }) => subscription === id)
        : [],
  }

  function staffReply(event: StaffEvent) {
    const period = owner && periodFor(owner, event.subscription)
    if (!period || !event.text.trim()) return false
    const author = careParticipants(period).find(
      (participant) => participant.id === event.author,
    )
    if (!author) return false
    const record = thread(period)
    if (record.messages.some(({ id }) => id === event.id)) return false
    if (!period.access.sendTherapeuticMessage) {
      const earlier = record.messages.find(
        ({ id, author }) => id === event.replyTo && author.role === 'patient',
      )
      if (!earlier || !canReplyToEarlierMessage(period, earlier.at, now()))
        return false
    }
    const message = {
      id: event.id,
      text: event.text,
      at: iso(),
      author,
      replyTo: event.replyTo,
    }
    record.messages.push(message)
    emitIncoming(period, message)
    channel.changed()
    return true
  }

  function staffRead(subscription: string, staff: string, messageId: string) {
    const period = owner && periodFor(owner, subscription)
    if (!period || !careParticipants(period).some(({ id }) => id === staff))
      return false
    const record = thread(period)
    const index = record.messages.findIndex(
      ({ id, author, readAt }) =>
        id === messageId && author.role === 'patient' && !readAt,
    )
    const message = record.messages[index]
    if (!message) return false
    record.messages[index] = { ...message, readAt: iso() }
    channel.changed()
    return true
  }
  return {
    service,
    reconnect,
    purge,
    isSynchronizing: () => draining && outbox.size > 0,
    hasUnsent: () => outbox.size > 0,
    staffReply,
    staffRead,
  }
}
