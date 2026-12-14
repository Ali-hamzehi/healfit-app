import { useEffect, useRef, useState } from 'react'
import type {
  SupportTicketService,
  SupportTicketView,
} from '@/services/support-tickets'
import type { TicketEditor } from './messaging-drafts'
import type { MessagingResult } from '@/services/clinical-messaging'

export function useTicketAction(
  owner: string,
  service: SupportTicketService,
  editor: TicketEditor,
  onEditor: (editor: TicketEditor) => void,
  onSuccess: (ticket: SupportTicketView) => void,
) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const inFlight = useRef<AbortController>(null)
  useEffect(() => () => inFlight.current?.abort(), [])
  async function submit(
    action: (
      operation: string,
      signal: AbortSignal,
    ) => Promise<MessagingResult<SupportTicketView>>,
  ) {
    if (inFlight.current) return
    const controller = new AbortController()
    inFlight.current = controller
    const operation = editor.operation ?? crypto.randomUUID()
    onEditor({ ...editor, operation })
    setBusy(true)
    setError('')
    try {
      const recover = () => service.recover(owner, operation, controller.signal)
      let lookedUp = false
      let result = editor.operation
        ? await recover()
        : await action(operation, controller.signal)
      if (editor.operation && result.kind === 'unavailable')
        result = await action(operation, controller.signal)
      if (result.kind === 'uncertain') {
        lookedUp = true
        result = await recover()
      }
      if (controller.signal.aborted) return
      if (result.kind === 'ready') {
        onSuccess(result.data)
      } else {
        const certain =
          (['invalid', 'unavailable'].includes(result.kind) && !lookedUp) ||
          (['network', 'offline', 'forbidden'].includes(result.kind) &&
            !lookedUp &&
            !editor.operation)
        if (certain) onEditor({ ...editor, operation: undefined })
        setError(
          result.kind === 'offline'
            ? 'اتصال برقرار نیست. متن درخواست محفوظ است.'
            : result.kind === 'unavailable' || result.kind === 'invalid'
              ? 'امکان ثبت با شرایط فعلی وجود ندارد. وضعیت درخواست را بررسی کنید.'
              : 'نتیجهٔ ثبت تأیید نشد. دوباره تلاش کنید.',
        )
      }
    } catch {
      if (!controller.signal.aborted)
        setError('نتیجهٔ ثبت روشن نیست. وضعیت ثبت را دوباره بررسی کنید.')
    } finally {
      if (inFlight.current === controller) inFlight.current = null
      if (!controller.signal.aborted) setBusy(false)
    }
  }
  return { busy, error, submit }
}
