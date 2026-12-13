import type {
  AnswerValue,
  Draft,
  FieldDefinition,
  FieldInput,
  PublishedTemplate,
} from '@/services/medical-records'
import { parseJalaliDate } from '@/utils/jalali'
import { normalizeDigits } from '@/utils/localization'

export const sectionsOf = (template: PublishedTemplate) =>
  [...template.sections].sort((a, b) => a.order - b.order)
export const fieldsOf = (template: PublishedTemplate) =>
  sectionsOf(template).flatMap(({ fields }) =>
    [...fields].sort((a, b) => a.order - b.order),
  )

export function fieldValue(
  field: FieldDefinition,
  raw: FieldInput | undefined,
): { value?: AnswerValue; error?: string } {
  const clean = typeof raw === 'string' ? raw.trim() : raw
  const blank =
    clean === undefined ||
    clean === '' ||
    (Array.isArray(clean) && clean.length === 0)
  if (blank) return field.required ? { error: 'این فیلد الزامی است.' } : {}
  const invalid = { error: 'مقدار واردشده با محدودهٔ تعریف‌شده مطابقت ندارد.' }
  if (field.type === 'file') {
    return typeof clean === 'object' &&
      'documentId' in clean &&
      clean.documentId
      ? { value: clean }
      : { error: 'مدرک تأییدشده را اضافه کنید.' }
  }
  if (field.type === 'multiple' || field.type === 'single') {
    const values =
      typeof clean === 'string' ? [clean] : Array.isArray(clean) ? clean : []
    if (
      values.length &&
      values.every((id) => field.options.some((option) => option.id === id)) &&
      (field.type === 'multiple' || typeof clean === 'string')
    )
      return {
        value: field.type === 'multiple' ? [...new Set(values)] : values[0],
      }
    return { error: 'یکی از گزینه‌های مجاز را انتخاب کنید.' }
  }
  if (typeof clean !== 'string') return invalid
  if (field.type === 'number') {
    const normalized = normalizeDigits(clean)
      .replace(/[٬,]/g, '')
      .replace(/٫/g, '.')
    const value = Number(normalized)
    return /^-?(?:\d+(?:\.\d+)?|\.\d+)$/.test(normalized) &&
      Number.isFinite(value) &&
      (field.min === undefined || value >= field.min) &&
      (field.max === undefined || value <= field.max)
      ? { value }
      : invalid
  }
  if (field.type === 'date') {
    const parsed = parseJalaliDate(clean)
    if (!parsed.value) return { error: 'تاریخ شمسی معتبر وارد کنید.' }
    if (
      (field.min && parsed.value < field.min) ||
      (field.max && parsed.value > field.max)
    )
      return invalid
    return { value: parsed.value }
  }
  if (field.type !== 'text' && field.type !== 'multiline') return invalid
  if (field.maxLength !== undefined && clean.length > field.maxLength)
    return invalid
  if (field.pattern) {
    try {
      if (!new RegExp(field.pattern, 'u').test(clean)) return invalid
    } catch {
      return { error: 'تنظیم اعتبارسنجی فیلد در دسترس نیست.' }
    }
  }
  return { value: clean }
}

export function completion(
  fields: readonly FieldDefinition[],
  draft: Draft,
  required: boolean,
) {
  const applicable = fields.filter(
    (field) => Boolean(field.required) === required,
  )
  return {
    done: applicable.filter(
      (field) =>
        fieldValue(field, draft.answers[field.id]?.value).value !== undefined,
    ).length,
    total: applicable.length,
  }
}

export function draftInputs(draft: Draft): Record<string, FieldInput> {
  return Object.fromEntries(
    Object.entries(draft.answers).map(([id, answer]) => [id, answer.value]),
  )
}
