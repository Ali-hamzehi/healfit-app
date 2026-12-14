import type { SelectedAttachment } from '@/services/clinical-messaging'
import {
  inspectDocument,
  prepareImageOrPdf,
} from '@/features/medical-records/document-files'

export const clinicalAttachmentPolicy = {
  limit: 5_000_000,
  accept: '.jpg,.jpeg,.png,.pdf',
  images: '.jpg,.jpeg,.png',
} as const

export const prepareClinicalAttachment = (file: File) =>
  prepareImageOrPdf(file, clinicalAttachmentPolicy.limit)

export async function validateClinicalAttachment({
  name,
  blob,
}: SelectedAttachment) {
  if (blob.size > clinicalAttachmentPolicy.limit) return false
  const type = await inspectDocument(blob).catch(() => undefined)
  if (type === 'application/pdf') return /\.pdf$/i.test(name)
  if (type === 'image/png') return /\.png$/i.test(name)
  return type === 'image/jpeg' && /\.jpe?g$/i.test(name)
}
