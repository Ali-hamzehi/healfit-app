import type { PublishMessageEvent } from '@/services/message-events'
import {
  supportCategories,
  type SupportReply,
  type SupportScope,
  type SupportStatus,
  type SupportTicket,
  type SupportTicketService,
  type SupportTicketView,
} from '@/services/support-tickets'
import { acceptsOrderReference } from './support-fixtures'
import { createMessageChannel } from './message-channel'
import { waitForMock } from './mock-request'

const reopenWindow = 7 * 86_400_000

function view(ticket: SupportTicket, now: number): SupportTicketView {
  const closedAt = Date.parse(ticket.closedAt ?? '')
  return {
    ...ticket,
    unread: ticket.replies.filter(
      (reply) => reply.author !== 'patient' && !reply.readByPatient,
    ).length,
    replyMode:
      ticket.status !== 'closed'
        ? 'reply'
        : !Number.isFinite(closedAt) || closedAt > now
          ? 'unavailable'
          : now <= closedAt + reopenWindow
            ? 'reopen'
            : 'linked',
  }
}

export function createMockSupportTickets({
  owner,
  authorized,
  now,
  online = () => true,
  delay = 0,
  seed = () => [],
  ownsOrder = async () => false,
  mutationProblem,
  readProblem,
  publish,
}: {
  owner?: string
  authorized: () => boolean
  now: () => number
  online?: () => boolean
  delay?: number
  seed?: (owner: string) => readonly SupportTicket[]
  ownsOrder?: (
    owner: string,
    order: string,
    signal: AbortSignal,
  ) => Promise<boolean>
  mutationProblem?: () => 'network' | 'uncertain' | undefined
  readProblem?: () => boolean
  publish?: PublishMessageEvent
}) {
  const channel = createMessageChannel()
  const records = new Map(
    (owner ? seed(owner) : [])
      .filter((record) => record.owner === owner)
      .map((record) => [record.id, record]),
  )
  const operations = new Map<
    string,
    { ticketId: string; kind: 'create' | 'reply'; target?: string }
  >()
  let sequence = 45822
  const owns = (accountId: string) => accountId === owner && authorized()
  const timestamp = () => new Date(now()).toISOString()
  const problem = (accountId: string) =>
    !owns(accountId) ? 'forbidden' : !online() ? 'offline' : undefined

  function owned(accountId: string, id: string) {
    const ticket = records.get(id)
    return owns(accountId) && ticket?.owner === accountId ? ticket : undefined
  }
  function statusEvent(ticket: SupportTicket, eventId: string) {
    publish?.({
      id: 'support-status:' + ticket.id + ':' + eventId,
      owner: ticket.owner,
      targetId: ticket.id,
      at: ticket.updatedAt,
      kind: 'support-status',
    })
  }

  const service: SupportTicketService = {
    subscribe: channel.subscribe,
    revision: channel.revision,
    async list(accountId, signal) {
      await waitForMock(signal, delay)
      const issue = problem(accountId)
      if (issue) return { kind: issue }
      if (readProblem?.()) return { kind: 'network' }
      return {
        kind: 'ready',
        data: [...records.values()]
          .filter((ticket) => ticket.owner === accountId)
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
          .map((ticket) => view(ticket, now())),
      }
    },
    async read(accountId, id, signal) {
      await waitForMock(signal, delay)
      const issue = problem(accountId)
      if (issue) return { kind: issue }
      if (readProblem?.()) return { kind: 'network' }
      let ticket = owned(accountId, id)
      if (!ticket) return { kind: 'unavailable' }
      if (view(ticket, now()).unread) {
        ticket = {
          ...ticket,
          replies: ticket.replies.map((reply) =>
            reply.author === 'patient'
              ? reply
              : { ...reply, readByPatient: true },
          ),
        }
        records.set(id, ticket)
        channel.changed()
      }
      return { kind: 'ready', data: view(ticket, now()) }
    },
    async readReference(accountId, id, signal) {
      await waitForMock(signal, delay)
      const issue = problem(accountId)
      if (issue) return { kind: issue }
      const ticket = owned(accountId, id)
      return ticket
        ? {
            kind: 'ready',
            data: {
              id,
              reference: ticket.reference,
              category: ticket.category,
            },
          }
        : { kind: 'unavailable' }
    },
    async orderContext(accountId, id, signal) {
      if (problem(accountId)) return false
      const allowed = await ownsOrder(accountId, id, signal)
      return allowed && !problem(accountId)
    },
    async create(accountId, draft, signal) {
      await waitForMock(signal, delay)
      const issue = problem(accountId)
      if (issue) return { kind: issue }
      if (!draft.operation) return { kind: 'invalid' }
      const orderAllowed =
        !draft.orderId ||
        (acceptsOrderReference(draft.category) &&
          (await service.orderContext(accountId, draft.orderId, signal)))
      signal.throwIfAborted()
      const currentIssue = problem(accountId)
      if (currentIssue) return { kind: currentIssue }
      const duplicate = operations.get(draft.operation)
      if (duplicate) {
        const original =
          duplicate.kind === 'create' && owned(accountId, duplicate.ticketId)
        return original
          ? { kind: 'ready', data: view(original, now()) }
          : { kind: 'invalid' }
      }
      const previous = draft.previousId
        ? owned(accountId, draft.previousId)
        : undefined
      if (
        !draft.text.trim() ||
        !Object.hasOwn(supportCategories, draft.category) ||
        !orderAllowed ||
        (draft.previousId &&
          (!previous || view(previous, now()).replyMode !== 'linked'))
      )
        return { kind: 'invalid' }
      // A linked complaint must stay within the same restricted staff scope.
      if (
        previous?.scope === 'operations-management' &&
        draft.category !== 'complaint'
      )
        return { kind: 'invalid' }
      const failure = mutationProblem?.()
      if (failure === 'network') return { kind: 'network' }
      const id = 'support-' + draft.operation
      const at = timestamp()
      const ticket: SupportTicket = {
        id,
        reference: 'HF-' + sequence++,
        owner: accountId,
        category: draft.category,
        subject: draft.subject?.trim() || undefined,
        status: 'open',
        scope:
          draft.category === 'complaint'
            ? 'operations-management'
            : 'general-support',
        createdAt: at,
        updatedAt: at,
        replies: [],
        orderId: draft.orderId,
        previous: previous
          ? { id: previous.id, reference: previous.reference }
          : undefined,
        initial: {
          id: id + ':initial',
          author: 'patient',
          at,
          text: draft.text,
        },
      }
      records.set(id, ticket)
      operations.set(draft.operation, { kind: 'create', ticketId: id })
      channel.changed()
      return failure === 'uncertain'
        ? { kind: 'uncertain' }
        : { kind: 'ready', data: view(ticket, now()) }
    },
    async reply(accountId, id, operation, text, signal) {
      await waitForMock(signal, delay)
      const issue = problem(accountId)
      if (issue) return { kind: issue }
      const ticket = owned(accountId, id)
      if (!ticket) return { kind: 'unavailable' }
      if (!operation || !text.trim()) return { kind: 'invalid' }
      const duplicate = operations.get(operation)
      if (duplicate)
        return duplicate.kind === 'reply' && duplicate.target === id
          ? { kind: 'ready', data: view(ticket, now()) }
          : { kind: 'invalid' }
      const mode = view(ticket, now()).replyMode
      if (mode !== 'reply' && mode !== 'reopen') return { kind: 'unavailable' }
      const failure = mutationProblem?.()
      if (failure === 'network') return { kind: 'network' }
      const at = timestamp()
      const reply: SupportReply = {
        id: id + ':' + operation,
        author: 'patient',
        at,
        text,
      }
      const updated: SupportTicket = {
        ...ticket,
        updatedAt: at,
        replies: [...ticket.replies, reply],
        ...(mode === 'reopen' && {
          status: 'open' as const,
          closedAt: undefined,
        }),
      }
      records.set(id, updated)
      operations.set(operation, { ticketId: id, kind: 'reply', target: id })
      if (mode === 'reopen') statusEvent(updated, operation)
      channel.changed()
      return failure === 'uncertain'
        ? { kind: 'uncertain' }
        : { kind: 'ready', data: view(updated, now()) }
    },
    async recover(accountId, operation, signal) {
      await waitForMock(signal, delay)
      const issue = problem(accountId)
      if (issue) return { kind: issue }
      const entry = operations.get(operation)
      const ticket = entry && owned(accountId, entry.ticketId)
      return ticket
        ? { kind: 'ready', data: view(ticket, now()) }
        : { kind: 'unavailable' }
    },
  }

  function staffRecord(id: string, role: SupportScope) {
    const ticket = records.get(id)
    return authorized() && ticket?.scope === role ? ticket : undefined
  }
  function staffUpdate(event: {
    id: string
    target: string
    role: SupportScope
    text?: string
    status?: SupportStatus
  }) {
    const ticket = staffRecord(event.target, event.role)
    if (
      !ticket ||
      staffEvents.has(event.id) ||
      (!event.text?.trim() && !event.status)
    )
      return false
    staffEvents.add(event.id)
    const at = timestamp()
    const updated: SupportTicket = {
      ...ticket,
      updatedAt: at,
      status: event.status ?? ticket.status,
      closedAt:
        event.status === 'closed'
          ? (ticket.closedAt ?? at)
          : event.status
            ? undefined
            : ticket.closedAt,
      replies: event.text?.trim()
        ? [
            ...ticket.replies,
            { id: event.id, author: event.role, text: event.text, at },
          ]
        : ticket.replies,
    }
    records.set(ticket.id, updated)
    if (event.status && event.status !== ticket.status)
      statusEvent(updated, event.id)
    if (event.text?.trim())
      publish?.({
        id: 'support-reply:' + ticket.id + ':' + event.id,
        owner: ticket.owner,
        targetId: ticket.id,
        at,
        kind: 'support-reply',
      })
    channel.changed()
    return true
  }
  const staffEvents = new Set<string>()
  return {
    service,
    staffRecord,
    staffUpdate,
    purge() {
      records.clear()
      operations.clear()
      staffEvents.clear()
    },
  }
}
