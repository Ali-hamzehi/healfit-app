import type {
  ClinicalAuthor,
  ClinicalMessage,
} from '@/services/clinical-messaging'
import type { SubscriptionView } from '@/services/subscriptions'
import { catalogDoctors } from './catalog-fixtures'

export const automaticAuthor: ClinicalAuthor = {
  id: 'clinical-system',
  name: 'پیام خودکار',
  role: 'system',
}

export function careParticipants(
  period: SubscriptionView,
): readonly ClinicalAuthor[] {
  const doctor = period.purchase.doctor
  return [
    { id: doctor.id, name: doctor.name, role: 'doctor' },
    ...(doctor.id === catalogDoctors[0].id
      ? [
          {
            id: 'demo-care-member-mahsa-01',
            name: 'مریم احمدی',
            role: 'care-team',
          } as const,
        ]
      : []),
  ]
}

export function sampleClinicalPdf() {
  const stream = 'BT /F1 20 Tf 40 95 Td (Healfit synthetic attachment) Tj ET'
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 360 160] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream',
  ]
  let file = '%PDF-1.4\n'
  const references = ['0000000000 65535 f \n']
  objects.forEach((value, index) => {
    references.push(String(file.length).padStart(10, '0') + ' 00000 n \n')
    file += index + 1 + ' 0 obj\n' + value + '\nendobj\n'
  })
  const xref = file.length
  file +=
    'xref\n0 6\n' +
    references.join('') +
    'trailer\n<< /Root 1 0 R /Size 6 >>\nstartxref\n' +
    xref +
    '\n%%EOF\n'
  return new Blob([file], { type: 'application/pdf' })
}

export function seedClinicalMessages(
  period: SubscriptionView,
  patient: ClinicalAuthor,
  participants: readonly ClinicalAuthor[],
  now: number,
) {
  const conversation = period.conversation
  const treatment = period.treatment
  if (!conversation || !treatment || conversation.id.startsWith('clinical-'))
    return { messages: [], blobs: new Map<string, Blob>() }
  const start = Date.parse(treatment.startAt)
  const end = Date.parse(treatment.expiresAt)
  const anchor = Math.max(start, Math.min(end - 1, now) - 48 * 60_000)
  const at = (offset: number) =>
    new Date(Math.min(anchor + offset * 60_000, now, end - 1)).toISOString()
  const doctor = participants[0]!
  const team = participants[1] ?? doctor
  const pdf = sampleClinicalPdf()
  const attachment = {
    id: conversation.id + '-sample-file',
    name: 'یادداشت-نمونه.pdf',
    mime: pdf.type,
    size: pdf.size,
  }
  const readAt = at(45)
  const messages: ClinicalMessage[] = [
    {
      id: conversation.id + '-m1',
      author: patient,
      text: 'سلام، یادداشت نمونه را فرستادم.',
      at: at(0),
      readAt,
    },
    {
      id: conversation.id + '-m2',
      author: patient,
      text: '',
      at: at(5),
      attachment,
      readAt,
    },
    {
      id: conversation.id + '-m3',
      author: team,
      text: 'سلام، فایل نمونه در این گفتگو ثبت شد.',
      at: at(14),
      readAt: (conversation.unread ?? 0) >= 2 ? undefined : readAt,
    },
    {
      id: conversation.id + '-m4',
      author: doctor,
      text: 'یادداشت نمونه در سوابق ثبت شد.',
      at: at(22),
      readAt: conversation.unread ? undefined : readAt,
    },
  ]
  if (period.status === 'expired' && messages[0] && messages[1]) {
    messages[0] = { ...messages[0], attachment, text: 'یادداشت نمونهٔ دوره' }
    messages.splice(1, 1)
  }
  return { messages, blobs: new Map([[attachment.id, pdf]]) }
}
