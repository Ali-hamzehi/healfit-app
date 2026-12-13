import type {
  ConsentBundle,
  ConsentDocument,
  Draft,
  PublishedTemplate,
} from '@/services/medical-records'
import type { SubscriptionView } from '@/services/subscriptions'

export const generalIntake: PublishedTemplate = {
  id: 'demo-general-intake',
  version: 'v1',
  title: 'فرم نمونهٔ اطلاعات سلامت',
  sections: [
    {
      id: 'general',
      title: 'اطلاعات عمومی',
      order: 1,
      fields: [
        {
          id: 'height',
          label: 'قد شما',
          type: 'number',
          unit: 'سانتی‌متر',
          required: true,
          order: 1,
        },
        {
          id: 'weight',
          label: 'وزن شما',
          type: 'number',
          unit: 'کیلوگرم',
          required: true,
          order: 2,
        },
        {
          id: 'birthDate',
          label: 'تاریخ تولد',
          type: 'date',
          required: true,
          order: 3,
        },
        {
          id: 'gender',
          label: 'جنسیت',
          type: 'single',
          required: true,
          order: 4,
          options: [
            { id: 'female', label: 'زن' },
            { id: 'male', label: 'مرد' },
            { id: 'unspecified', label: 'ترجیح می‌دهم پاسخ ندهم' },
          ],
        },
      ],
    },
    {
      id: 'history',
      title: 'سوابق سلامت',
      order: 2,
      fields: [
        {
          id: 'health-history',
          label: 'توضیح سوابق سلامت',
          type: 'multiline',
          required: true,
          maxLength: 500,
          order: 1,
        },
        {
          id: 'sample-screening',
          label: 'سابقهٔ جراحی در سناریوی نمونه',
          description: 'این پرسش اختیاری فقط برای آزمون نمایش فرم است.',
          type: 'single',
          options: [
            { id: 'yes', label: 'بله' },
            { id: 'no', label: 'خیر' },
          ],
          order: 2,
        },
      ],
    },
    {
      id: 'medication',
      title: 'داروها و حساسیت‌ها',
      order: 3,
      fields: [
        {
          id: 'medication-summary',
          label: 'اطلاعات داروهای مصرفی',
          type: 'multiline',
          required: true,
          maxLength: 500,
          order: 1,
        },
        {
          id: 'allergies',
          label: 'توضیح حساسیت‌ها',
          type: 'text',
          maxLength: 120,
          order: 2,
        },
      ],
    },
    {
      id: 'lifestyle',
      title: 'سبک زندگی و تغذیه',
      order: 4,
      fields: [
        {
          id: 'nutrition-goal',
          label: 'هدف از دریافت خدمات',
          type: 'text',
          required: true,
          maxLength: 120,
          order: 1,
        },
        {
          id: 'sleep-note',
          label: 'توضیح الگوی خواب',
          type: 'text',
          required: true,
          maxLength: 120,
          order: 2,
        },
        {
          id: 'activities',
          label: 'فعالیت‌های روزانه',
          type: 'multiple',
          order: 3,
          options: [
            { id: 'walking', label: 'پیاده‌روی' },
            { id: 'exercise', label: 'ورزش' },
            { id: 'other', label: 'سایر' },
          ],
        },
        {
          id: 'supporting-file',
          label: 'مدرک تکمیلی',
          type: 'file',
          category: 'other',
          order: 4,
        },
      ],
    },
  ],
}

export const alternativeIntake: PublishedTemplate = {
  id: 'demo-extended-intake',
  version: 'v2',
  title: 'فرم نمونهٔ دو بخشی',
  sections: [
    {
      id: 'summary',
      title: 'اطلاعات موردنیاز',
      order: 1,
      fields: [
        {
          id: 'reference',
          label: 'کد نمونه',
          description: 'یک کد ساختگی سه‌رقمی وارد کنید.',
          type: 'text',
          pattern: '^[0-9۰-۹٠-٩]{3}$',
          required: true,
          order: 1,
        },
        {
          id: 'visit-date',
          label: 'تاریخ ثبت اطلاعات',
          type: 'date',
          required: true,
          order: 2,
        },
        { id: 'notes', label: 'توضیحات تکمیلی', type: 'multiline', order: 3 },
      ],
    },
    {
      id: 'evidence',
      title: 'مدرک پشتیبان',
      order: 2,
      fields: [
        {
          id: 'intake-file',
          label: 'مدرک نمونهٔ موردنیاز',
          type: 'file',
          category: 'lab',
          required: true,
          order: 1,
        },
      ],
    },
  ],
}

// Published assignment outcomes for known fictional purchases. This mapping
// deliberately has no doctor/package precedence logic.
export function assignedTemplate(period: SubscriptionView) {
  const { id, version } = period.purchase.package
  if (
    id === 'demo-package-home-01' ||
    (id === 'demo-package-mahsa-01' && version === 'v1')
  )
    return generalIntake
  if (id === 'demo-package-mahsa-02' && version === 'v1')
    return alternativeIntake
}

export function medicalDocumentsFor(
  version: string,
): ConsentBundle['documents'] {
  const documents: readonly ConsentDocument[] = [
    {
      id: 'remote-care',
      version,
      title: 'رضایت‌نامه خدمات از راه دور',
      body: 'این سند ساختگی برای بررسی نحوهٔ نمایش رضایت خدمات از راه دور تدوین شده است. در این نمونه، پذیرش تنها ورود به فرم آزمایشی را فعال می‌کند. متن رسمی خدمات، محدودیت‌ها و حقوق بیمار در انتظار تأیید حقوقی و پزشکی است.',
    },
    {
      id: 'health-data',
      version,
      title: 'پردازش اطلاعات سلامت',
      body: 'این سند ساختگی نحوهٔ نمایش اطلاعات پردازش داده را نشان می‌دهد. برای آزمون از اطلاعات نمونه استفاده کنید. متن رسمی باید هدف پردازش، حدود دسترسی و مدت نگهداری اطلاعات سلامت را تعیین کند.',
    },
  ]
  return documents
}

export function emptyDraft(sectionId: string): Draft {
  return { revision: 0, sectionId, answers: {} }
}

export function fictionalPdf(): Blob {
  const body = 'BT /F1 14 Tf 50 740 Td (Synthetic Healfit document) Tj ET'
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Length ' + body.length + ' >>\nstream\n' + body + '\nendstream',
  ]
  let content = '%PDF-1.4\n'
  const offsets = objects.map((object, index) => {
    const offset = content.length
    content += index + 1 + ' 0 obj\n' + object + '\nendobj\n'
    return offset
  })
  const xref = content.length
  content +=
    'xref\n0 6\n0000000000 65535 f \n' +
    offsets
      .map((offset) => String(offset).padStart(10, '0') + ' 00000 n \n')
      .join('') +
    'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' +
    xref +
    '\n%%EOF'
  return new Blob([content], { type: 'application/pdf' })
}
