import { useEffect, useRef, useState } from 'react'

export function useOrderAction() {
  const active = useRef<AbortController>(null)
  const [pending, setPending] = useState(false)
  useEffect(() => () => active.current?.abort(), [])

  async function run<T extends { kind: string }>(
    task: (signal: AbortSignal) => Promise<T>,
    finish: (result: T, signal: AbortSignal) => void,
    onUnknown: () => void,
  ) {
    if (active.current) return
    const controller = new AbortController()
    active.current = controller
    setPending(true)
    try {
      const result = await task(controller.signal)
      if (!controller.signal.aborted) finish(result, controller.signal)
    } catch {
      if (!controller.signal.aborted) onUnknown()
    } finally {
      active.current = null
      if (!controller.signal.aborted) setPending(false)
    }
  }

  return { pending, run }
}
