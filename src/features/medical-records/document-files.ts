import type { DocumentType } from '@/services/medical-records'

export const medicalFileLimit = 10_000_000
export const medicalFileAccept = '.jpg,.jpeg,.png,.pdf'
const extensions: Readonly<Record<string, DocumentType>> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  pdf: 'application/pdf',
}

export async function inspectDocument(
  blob: Blob,
): Promise<DocumentType | undefined> {
  const bytes = new Uint8Array(await blob.slice(0, 8).arrayBuffer())
  const startsWith = (signature: readonly number[]) =>
    signature.every((byte, index) => byte === bytes[index])
  const type = startsWith([0x25, 0x50, 0x44, 0x46, 0x2d])
    ? 'application/pdf'
    : startsWith([0xff, 0xd8, 0xff])
      ? 'image/jpeg'
      : startsWith([137, 80, 78, 71, 13, 10, 26, 10])
        ? 'image/png'
        : undefined
  if (!type || (blob.type && blob.type !== type)) return
  if (type === 'application/pdf') {
    const tail = await blob.slice(Math.max(0, blob.size - 1024)).text()
    const offset = Number(/startxref\s+(\d+)\s+%%EOF\s*$/.exec(tail)?.[1])
    if (!Number.isSafeInteger(offset) || offset <= 0 || offset >= blob.size)
      return
    const reference = await blob.slice(offset, offset + 32).text()
    if (!/^(xref\b|\d+\s+\d+\s+obj\b)/.test(reference)) return
  } else if (type === 'image/png') {
    const end = new Uint8Array(await blob.slice(-12).arrayBuffer())
    if (
      ![0, 0, 0, 0, 73, 69, 78, 68].every((byte, index) => byte === end[index])
    )
      return
  } else if (blob.size < 4) {
    return
  }
  return type
}

export type PreparedDocument =
  { kind: 'ready'; blob: Blob } | { kind: 'type' | 'size' | 'processing' }

export async function prepareMedicalFile(
  file: File,
): Promise<PreparedDocument> {
  return prepareImageOrPdf(file, medicalFileLimit)
}

export async function prepareImageOrPdf(
  file: File,
  limit: number,
): Promise<PreparedDocument> {
  if (file.size > limit) return { kind: 'size' }
  const expected = extensions[file.name.split('.').at(-1)?.toLowerCase() ?? '']
  if (!expected || (await inspectDocument(file)) !== expected)
    return { kind: 'type' }
  if (expected === 'application/pdf')
    return { kind: 'ready', blob: file.slice(0, file.size, expected) }
  try {
    const bitmap = await createImageBitmap(file)
    try {
      const canvas = document.createElement('canvas')
      const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height))
      canvas.width = Math.max(1, Math.round(bitmap.width * scale))
      canvas.height = Math.max(1, Math.round(bitmap.height * scale))
      const context = canvas.getContext('2d')
      if (!context) return { kind: 'processing' }
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
      // Re-encode pixels, discarding the source image metadata.
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, expected, 0.9),
      )
      if (blob && blob.size > limit) return { kind: 'size' }
      return blob && blob.type === expected
        ? { kind: 'ready', blob }
        : { kind: 'processing' }
    } finally {
      bitmap.close()
    }
  } catch {
    return { kind: 'processing' }
  }
}
