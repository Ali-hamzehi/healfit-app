import { useId } from 'react'
import type { ComponentPropsWithRef, ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { Icon } from './Icon'

type FieldControlProps = {
  id: string
  required?: boolean
  'aria-invalid'?: true
  'aria-describedby'?: string
}

type FormFieldProps = Omit<ComponentPropsWithRef<'div'>, 'id' | 'children'> & {
  id?: string
  label: ReactNode
  hint?: string
  error?: string
  required?: boolean
  describedBy?: string
  children: (props: FieldControlProps) => ReactNode
}

export function FormField({
  id,
  label,
  hint,
  error,
  required,
  describedBy,
  children,
  className = '',
  ...props
}: FormFieldProps) {
  const generatedId = useId()
  const controlId = id ?? generatedId
  const hintId = controlId + '-hint'
  const errorId = controlId + '-error'
  const descriptionIds = [describedBy, hint && hintId, error && errorId]
    .filter(Boolean)
    .join(' ')

  return (
    <div {...props} className={'hf-field ' + className}>
      <label className="hf-label" htmlFor={controlId}>
        {label}
        {required && (
          <span className="hf-required" aria-hidden="true">
            الزامی
          </span>
        )}
      </label>
      {children({
        id: controlId,
        required,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': descriptionIds || undefined,
      })}
      {hint && (
        <p className="hf-hint" id={hintId}>
          {hint}
        </p>
      )}
      <div aria-live="polite">
        {error && (
          <p className="hf-hint hf-field-error" id={errorId}>
            {error}
          </p>
        )}
      </div>
    </div>
  )
}

export function Input({
  className = '',
  ...props
}: ComponentPropsWithRef<'input'>) {
  return <input {...props} className={'hf-control ' + className} />
}

export function Textarea({
  className = '',
  ...props
}: ComponentPropsWithRef<'textarea'>) {
  return (
    <textarea {...props} className={'hf-control hf-textarea ' + className} />
  )
}

export function FilePicker({
  id,
  label,
  caption,
  ...props
}: Omit<ComponentPropsWithRef<'input'>, 'type' | 'children' | 'id'> & {
  id: string
  label: ReactNode
  caption?: string
}) {
  return (
    <div className="hf-med-file-picker">
      <input {...props} id={id} type="file" className="sr-only" />
      <label className="hf-button" htmlFor={id} aria-hidden="true">
        {label}
      </label>
      {caption && <bdi>{caption}</bdi>}
    </div>
  )
}

export function Select({
  className = '',
  children,
  multiple,
  size,
  ...props
}: ComponentPropsWithRef<'select'>) {
  const isDropdown = !multiple && (size === undefined || size <= 1)

  return (
    <div className="hf-select-wrap">
      <select
        {...props}
        multiple={multiple}
        size={size}
        className={'hf-control hf-select ' + className}
        data-dropdown={isDropdown || undefined}
      >
        {children}
      </select>
      {isDropdown && <Icon icon={ChevronDown} size={16} />}
    </div>
  )
}

type CheckboxProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'children'
> & {
  label: ReactNode
}

export function Checkbox({ label, className = '', ...props }: CheckboxProps) {
  return (
    <label className="hf-choice">
      <input
        {...props}
        type="checkbox"
        className={'hf-choice-control ' + className}
      />
      <span>
        {label}
        {props.required && (
          <span className="hf-required" aria-hidden="true">
            الزامی
          </span>
        )}
      </span>
    </label>
  )
}

type RadioOption = { value: string; label: ReactNode; disabled?: boolean }

type RadioGroupProps = Omit<
  ComponentPropsWithRef<'fieldset'>,
  'children' | 'onChange'
> & {
  legend: ReactNode
  options: readonly RadioOption[]
  value?: string
  defaultValue?: string
  required?: boolean
  onValueChange?: (value: string) => void
}

export function RadioGroup({
  legend,
  options,
  name,
  value,
  defaultValue,
  required,
  onValueChange,
  className = '',
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...props
}: RadioGroupProps) {
  const generatedName = useId()
  return (
    <fieldset
      {...props}
      className={'hf-radio-group ' + className}
      aria-describedby={describedBy}
      aria-invalid={invalid}
    >
      <legend className="hf-label">
        {legend}
        {required && (
          <span className="hf-required" aria-hidden="true">
            الزامی
          </span>
        )}
      </legend>
      <div className="hf-options">
        {options.map((option) => (
          <label className="hf-choice" key={option.value}>
            <input
              type="radio"
              name={name ?? generatedName}
              value={option.value}
              checked={value === undefined ? undefined : value === option.value}
              defaultChecked={
                value === undefined && defaultValue === option.value
                  ? true
                  : undefined
              }
              onChange={() => onValueChange?.(option.value)}
              disabled={option.disabled}
              required={required}
              aria-describedby={describedBy}
              aria-invalid={invalid}
              className="hf-choice-control"
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
