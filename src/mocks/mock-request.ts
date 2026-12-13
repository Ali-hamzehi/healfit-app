export async function waitForMock(signal: AbortSignal, delay: number) {
  signal.throwIfAborted()
  if (delay === 0) return
  await new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(() => {
      signal.removeEventListener('abort', abort)
      resolve()
    }, delay)
    function abort() {
      clearTimeout(timeout)
      reject(signal.reason)
    }
    signal.addEventListener('abort', abort, { once: true })
  })
}

export function mockTabStorage() {
  try {
    return window.sessionStorage
  } catch {
    return undefined
  }
}
