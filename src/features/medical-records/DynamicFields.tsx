import { useId } from 'react'
import {
  Checkbox,
  FormField,
  Input,
  RadioGroup,
  Textarea,
} from '@/components/ui/Forms'
import { StatusBadge } from '@/components/ui/StatusBadge'
import type {
  DraftTarget,
  FieldDefinition,
  FieldInput,
  FormInputs,
  SavedAnswer,
} from '@/services/medical-records'
import { MedicalUpload } from './MedicalUpload'
import type { MedicalProps } from './MedicalUI'
import { fieldValue } from './form-values'

const sources = {
  patient: 'بیمار',
  'care-team': 'تیم درمان',
  clinic: 'کلینیک حضوری',
  assessment: 'سنجش آزاد',
}

function DynamicField({
  field,
  value,
  error,
  prior,
  onChange,
  target,
  context,
  service,
}: MedicalProps & {
  field: FieldDefinition
  value?: FieldInput
  error?: string
  prior?: SavedAnswer
  onChange: (value: FieldInput) => void
  target: DraftTarget
}) {
  const id = useId()
  const provenance = prior
    ? 'منبع اطلاعات ثبت‌شده: ' + sources[prior.source]
    : undefined
  const hint = [
    field.description,
    field.type === 'number' && field.unit,
    field.type === 'date' && 'به ترتیب سال، ماه و روز شمسی، مانند ۱۳۷۵/۰۸/۲۱',
    provenance,
  ]
    .filter(Boolean)
    .join(' · ')
  const disabled = field.editable === false
  const stringValue = typeof value === 'string' ? value : ''
  const descriptionId = id + '-description'
  if (
    field.type === 'single' ||
    field.type === 'multiple' ||
    field.type === 'file'
  ) {
    const legend = (
      <>
        {field.label}
        {field.required && <span className="hf-required">الزامی</span>}
      </>
    )
    return (
      <div data-med-field={field.id} className="hf-med-field">
        {field.type === 'single' ? (
          <RadioGroup
            legend={field.label}
            required={field.required}
            value={stringValue}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={descriptionId}
            options={field.options.map((option) => ({
              value: option.id,
              label: option.label,
              disabled,
            }))}
            onValueChange={onChange}
          />
        ) : (
          <fieldset
            disabled={disabled}
            aria-describedby={descriptionId}
            aria-invalid={Boolean(error) || undefined}
          >
            <legend className="hf-label">{legend}</legend>
            {field.type === 'multiple' ? (
              <div className="hf-options">
                {field.options.map((option) => {
                  const chosen = Array.isArray(value) ? value : []
                  return (
                    <Checkbox
                      key={option.id}
                      label={option.label}
                      checked={chosen.includes(option.id)}
                      onChange={(event) =>
                        onChange(
                          event.target.checked
                            ? [...chosen, option.id]
                            : chosen.filter((key) => key !== option.id),
                        )
                      }
                    />
                  )
                })}
              </div>
            ) : (
              field.type === 'file' && (
                <>
                  {typeof value === 'object' && 'documentId' in value && (
                    <p className="text-hint">مدرک ثبت شد.</p>
                  )}
                  {!disabled && (
                    <MedicalUpload
                      context={context}
                      service={service}
                      fixedCategory={field.category}
                      binding={{ ...target, fieldId: field.id }}
                      label={
                        typeof value === 'object' && 'documentId' in value
                          ? 'انتخاب مدرک جدید'
                          : 'افزودن مدرک'
                      }
                      onRegistered={(document) =>
                        onChange({ documentId: document.id })
                      }
                    />
                  )}
                </>
              )
            )}
          </fieldset>
        )}
        <div id={descriptionId} aria-live="polite">
          {hint && <p className="hf-hint">{hint}</p>}
          {error && <p className="hf-hint hf-field-error">{error}</p>}
        </div>
      </div>
    )
  }
  return (
    <FormField
      data-med-field={field.id}
      label={field.label}
      hint={hint}
      error={error}
      required={field.required}
    >
      {(control) =>
        field.type === 'multiline' ? (
          <Textarea
            {...control}
            readOnly={disabled}
            value={stringValue}
            onChange={(event) => onChange(event.target.value)}
          />
        ) : (
          <Input
            {...control}
            readOnly={disabled}
            value={stringValue}
            inputMode={
              field.type === 'number'
                ? 'decimal'
                : field.type === 'date'
                  ? 'numeric'
                  : 'text'
            }
            onChange={(event) => onChange(event.target.value)}
          />
        )
      }
    </FormField>
  )
}

export function DynamicFields({
  fields,
  values,
  prior,
  errors,
  onChange,
  checklist,
  ...context
}: MedicalProps & {
  fields: readonly FieldDefinition[]
  values: FormInputs
  prior: Readonly<Record<string, SavedAnswer>>
  errors: Readonly<Record<string, string>>
  onChange: (id: string, value: FieldInput) => void
  target: DraftTarget
  checklist?: boolean
}) {
  return (
    <div className="hf-med-stack">
      {[...fields]
        .sort((a, b) => a.order - b.order)
        .map((field) => {
          const registered =
            fieldValue(field, prior[field.id]?.value).value !== undefined
          const input = (
            <DynamicField
              {...context}
              field={field}
              value={values[field.id]}
              error={errors[field.id]}
              prior={prior[field.id]}
              onChange={(value) => onChange(field.id, value)}
            />
          )
          if (!checklist) return <div key={field.id}>{input}</div>
          return (
            <div key={field.id} className="hf-med-request-item">
              <StatusBadge tone={registered ? 'success' : 'warning'}>
                {registered
                  ? 'تکمیل‌شده'
                  : field.type === 'file'
                    ? 'بارگذاری نشده'
                    : 'تکمیل نشده'}
              </StatusBadge>
              {field.type === 'file' ? (
                input
              ) : (
                <>
                  <strong>{field.label}</strong>
                  <details className="hf-med-request-details">
                    <summary className="hf-button" data-variant="outline">
                      {registered ? 'مشاهده یا اصلاح اطلاعات' : 'تکمیل اطلاعات'}
                    </summary>
                    {input}
                  </details>
                </>
              )}
            </div>
          )
        })}
    </div>
  )
}
