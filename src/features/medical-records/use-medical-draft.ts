import { useCallback, useEffect, useRef, useState } from 'react'
import type { Draft, DraftTarget, FieldInput } from '@/services/medical-records'
import { draftInputs } from './form-values'
import type { MedicalProps } from './MedicalUI'

export type SaveState =
  'editing' | 'saving' | 'saved' | 'failed' | 'conflict' | 'denied'

export function useMedicalDraft({
  service,
  context,
  target,
  initial,
}: MedicalProps & {
  target: DraftTarget
  initial: Draft
}) {
  const [values, setValues] = useState(() => draftInputs(initial))
  const [ack, setAck] = useState(initial)
  const [status, setStatus] = useState<SaveState>(
    initial.acknowledgedAt ? 'saved' : 'editing',
  )
  const [dirty, setDirty] = useState(false)
  const current = useRef({ values, sequence: 0, ack: initial })
  const pending = useRef<AbortController>(null)
  const conflict = useRef(false)
  useEffect(() => () => pending.current?.abort(), [])

  function change(fieldId: string, value: FieldInput) {
    const next = { ...current.current.values, [fieldId]: value }
    current.current = {
      ...current.current,
      values: next,
      sequence: current.current.sequence + 1,
    }
    setValues(next)
    setDirty(true)
    if (!pending.current && !conflict.current) setStatus('editing')
  }

  const persist = useCallback(
    async (sectionId: string) => {
      if (pending.current || conflict.current) return
      const controller = new AbortController()
      pending.current = controller
      const snapshot = current.current
      setStatus('saving')
      try {
        const result = await service.save(
          context,
          {
            ...target,
            expectedRevision: snapshot.ack.revision,
            inputs: snapshot.values,
            sectionId,
          },
          controller.signal,
        )
        if (controller.signal.aborted) return
        if (result.kind === 'ready') {
          current.current.ack = result.data
          setAck(result.data)
          if (current.current.sequence === snapshot.sequence) {
            setDirty(false)
            setStatus('saved')
            return result.data
          }
          setStatus('editing')
        } else {
          conflict.current = result.kind === 'conflict'
          const denied =
            result.kind === 'forbidden' || result.kind === 'consent'
          if (denied) {
            current.current.values = {}
            setValues({})
            setDirty(false)
            conflict.current = true
          }
          setStatus(
            denied ? 'denied' : conflict.current ? 'conflict' : 'failed',
          )
        }
      } catch {
        if (!controller.signal.aborted) setStatus('failed')
      } finally {
        if (pending.current === controller) pending.current = null
      }
    },
    [context, service, target],
  )

  return { values, change, persist, status, dirty, ack }
}

export function useDraftLeaveWarning(
  dirty: boolean,
  message = 'تغییرات پرونده هنوز ذخیره نشده است. خروج، تغییرات تأییدنشده را از بین می‌برد.',
) {
  useEffect(() => {
    if (!dirty) return
    const beforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    const beforeRoute = (event: Event) => {
      if (!event.defaultPrevented && !window.confirm(message))
        event.preventDefault()
    }
    const beforeLink = (event: MouseEvent) => {
      if (
        !event.defaultPrevented &&
        event.target instanceof Element &&
        event.target.closest('a[href^="/"]')
      )
        beforeRoute(event)
    }
    const originalIndex = window.history.state?.idx as number | undefined
    const beforePop = (event: PopStateEvent) => {
      const index = window.history.state?.idx as number | undefined
      if (
        originalIndex !== undefined &&
        index !== undefined &&
        index !== originalIndex &&
        !window.confirm(message)
      ) {
        event.stopImmediatePropagation()
        window.history.go(originalIndex - index)
      }
    }
    window.addEventListener('beforeunload', beforeUnload)
    window.addEventListener('hf:before-back', beforeRoute)
    window.addEventListener('popstate', beforePop, true)
    document.addEventListener('click', beforeLink, true)
    return () => {
      window.removeEventListener('beforeunload', beforeUnload)
      window.removeEventListener('hf:before-back', beforeRoute)
      window.removeEventListener('popstate', beforePop, true)
      document.removeEventListener('click', beforeLink, true)
    }
  }, [dirty, message])
}
