import { useEffect, useRef, useState } from 'react'
import type { SelectedAttachment } from '@/services/clinical-messaging'
import { prepareClinicalAttachment } from '@/utils/messaging-files'

export function useClinicalFile(
  initial: SelectedAttachment | undefined,
  onChange: (attachment?: SelectedAttachment) => void,
) {
  const [file, setFile] = useState(initial)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const selection = useRef(0)
  useEffect(
    () => () => {
      selection.current++
    },
    [],
  )
  async function choose(next: File, imagesOnly: boolean) {
    const version = ++selection.current
    setBusy(true)
    setFile(undefined)
    setError('')
    const result = await prepareClinicalAttachment(next).catch(() => ({
      kind: 'processing' as const,
    }))
    if (version !== selection.current) return
    if (
      result.kind === 'ready' &&
      (!imagesOnly || result.blob.type.startsWith('image/'))
    ) {
      const attachment = { name: next.name, blob: result.blob }
      setFile(attachment)
      onChange(attachment)
    } else {
      onChange(undefined)
      setError(
        result.kind === 'size'
          ? 'سقف حجم هر پیوست گفتگو ۵ مگابایت است.'
          : result.kind === 'processing'
            ? 'فایل قابل پردازش نیست.'
            : 'فرمت فایل مجاز نیست.',
      )
    }
    setBusy(false)
  }
  function clear() {
    selection.current++
    setBusy(false)
    setFile(undefined)
    setError('')
    onChange(undefined)
  }
  return { file, error, busy, choose, clear }
}
