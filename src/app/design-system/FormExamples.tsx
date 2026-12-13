import { useState } from 'react'
import { Button } from '@/components/ui/Actions'
import {
  Checkbox,
  FormField,
  Input,
  RadioGroup,
  Select,
  Textarea,
} from '@/components/ui/Forms'
import { Card, SectionHeader } from '@/components/ui/Surfaces'
import { normalizeDigits } from '@/utils/localization'
import type { FormEvent } from 'react'

export function FormExamples() {
  const [submitted, setSubmitted] = useState(false)
  const [phone, setPhone] = useState('')
  const [saved, setSaved] = useState(false)
  const error =
    submitted && !/^09[0-9]{9}$/.test(phone)
      ? 'شماره را با ۱۱ رقم وارد کنید.'
      : undefined

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    const valid = /^09[0-9]{9}$/.test(phone)
    setSaved(valid)
    if (!valid) event.currentTarget.querySelector('input')?.focus()
  }

  return (
    <section id="forms" className="ds-section">
      <SectionHeader
        title="کنترل‌های فرم"
        description="برچسب، راهنما، خطا و جهت متن"
      />
      <div className="ds-grid">
        <Card>
          <form className="ds-stack" onSubmit={handleSubmit} noValidate>
            <FormField
              id="form-phone"
              label="شمارهٔ همراه نمونه"
              required
              hint="با ۰۹ شروع کنید."
              error={error}
            >
              {(field) => (
                <Input
                  {...field}
                  type="tel"
                  dir="ltr"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="09…"
                  value={phone}
                  onChange={(event) => {
                    setSaved(false)
                    setPhone(normalizeDigits(event.currentTarget.value))
                  }}
                />
              )}
            </FormField>
            <FormField label="موضوع نمونه">
              {(field) => <Input {...field} defaultValue="پیگیری درخواست" />}
            </FormField>
            <FormField
              label="یادداشت"
              hint="متن فارسی می‌تواند در چند خط ادامه پیدا کند."
            >
              {(field) => <Textarea {...field} placeholder="یادداشت آزمایشی" />}
            </FormField>
            <div className="ds-actions">
              <Button type="submit">بررسی شمارهٔ نمونه</Button>
              <span role="status">{saved ? 'شمارهٔ نمونه معتبر است.' : ''}</span>
            </div>
          </form>
        </Card>
        <Card className="ds-stack">
          <FormField label="شناسهٔ نمونه (فقط‌خواندنی)">
            {(field) => (
              <Input
                {...field}
                readOnly
                defaultValue="HF-140509-0231"
                dir="ltr"
              />
            )}
          </FormField>
          <FormField label="گزینهٔ غیرفعال">
            {(field) => (
              <Input {...field} disabled defaultValue="در دسترس نیست" />
            )}
          </FormField>
          <FormField label="دسته‌بندی">
            {(field) => (
              <Select {...field} defaultValue="">
                <option value="" disabled>
                  انتخاب کنید
                </option>
                <option value="general">پرسش عمومی</option>
                <option value="technical">اشکال فنی</option>
              </Select>
            )}
          </FormField>
          <Checkbox label="نمایش راهنمای نمونه" />
          <RadioGroup
            legend="روش نمایش یادداشت"
            defaultValue="short"
            options={[
              { value: 'short', label: 'خلاصه' },
              { value: 'full', label: 'کامل' },
            ]}
          />
        </Card>
      </div>
    </section>
  )
}
