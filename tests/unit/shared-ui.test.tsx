// @vitest-environment jsdom
import {
  fireEvent,
  cleanup,
  render,
  screen,
  within,
} from '@testing-library/react'
import { ArrowLeft } from 'lucide-react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  Alert,
  EmptyState,
  ErrorState,
  LoadingIndicator,
  Skeleton,
  Toast,
} from '@/components/feedback/Feedback'
import { Button, IconButton, TextLink } from '@/components/ui/Actions'
import {
  Checkbox,
  FormField,
  Input,
  RadioGroup,
  Select,
  Textarea,
} from '@/components/ui/Forms'
import { ProgressBar, ProgressRing } from '@/components/ui/Progress'
import { StatusBadge } from '@/components/ui/StatusBadge'

afterEach(cleanup)

describe('shared actions', () => {
  it.each(['primary', 'secondary', 'outline', 'ghost', 'destructive'] as const)(
    'supports the %s button variant with default native button semantics',
    (variant) => {
      const onClick = vi.fn()
      const onSubmit = vi.fn((event) => event.preventDefault())
      render(
        <form onSubmit={onSubmit}>
          <Button variant={variant} onClick={onClick}>
            ادامه
          </Button>
        </form>,
      )
      const button = screen.getByRole('button', { name: 'ادامه' })
      expect(button.getAttribute('data-variant')).toBe(variant)
      expect(button.getAttribute('type')).toBe('button')
      fireEvent.click(button)
      expect(onClick).toHaveBeenCalledOnce()
      expect(onSubmit).not.toHaveBeenCalled()
    },
  )

  it('uses native disabling while pending or disabled and preserves the accessible action name', () => {
    const onClick = vi.fn()
    const onSubmit = vi.fn((event) => event.preventDefault())
    const { rerender } = render(
      <form onSubmit={onSubmit}>
        <Button type="submit" loading onClick={onClick}>
          ذخیره
        </Button>
      </form>,
    )
    const button = screen.getByRole<HTMLButtonElement>('button', {
      name: 'ذخیره',
    })
    expect(button.disabled).toBe(true)
    expect(button.getAttribute('aria-busy')).toBe('true')
    fireEvent.click(button)
    fireEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
    expect(onSubmit).not.toHaveBeenCalled()

    rerender(
      <form onSubmit={onSubmit}>
        <Button type="submit" disabled onClick={onClick}>
          ذخیره
        </Button>
      </form>,
    )
    expect(button.disabled).toBe(true)
    expect(button.hasAttribute('aria-busy')).toBe(false)
    fireEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()

    rerender(
      <form onSubmit={onSubmit}>
        <Button type="submit" onClick={onClick}>
          ذخیره
        </Button>
      </form>,
    )
    fireEvent.click(button)
    expect(onClick).toHaveBeenCalledOnce()
    expect(onSubmit).toHaveBeenCalledOnce()
  })

  it('names icon buttons and keeps the icon out of the accessible name', () => {
    render(<IconButton icon={ArrowLeft} label="بازگشت" directional />)
    const button = screen.getByRole('button', { name: 'بازگشت' })
    expect(button.querySelector('svg')?.getAttribute('aria-hidden')).toBe(
      'true',
    )
    expect(button.querySelector('svg')?.getAttribute('data-directional')).toBe(
      'true',
    )
  })

  it('renders standard and internal links with usable destinations', () => {
    render(
      <MemoryRouter>
        <TextLink href="#forms">فرم‌ها</TextLink>
        <TextLink to="/">صفحهٔ پایه</TextLink>
      </MemoryRouter>,
    )
    expect(
      screen.getByRole('link', { name: 'فرم‌ها' }).getAttribute('href'),
    ).toBe('#forms')
    expect(
      screen.getByRole('link', { name: 'صفحهٔ پایه' }).getAttribute('href'),
    ).toBe('/')
  })
})

describe('shared form controls', () => {
  it('associates the label, hint and changing validation text with the LTR input', () => {
    const field = (error?: string) => (
      <FormField required label="شماره" hint="از ۰۹ شروع کنید." error={error}>
        {(props) => <Input {...props} type="tel" dir="ltr" />}
      </FormField>
    )
    const { rerender } = render(field('شماره ناقص است.'))
    const input = screen.getByRole<HTMLInputElement>('textbox', {
      name: 'شماره',
      description: 'از ۰۹ شروع کنید. شماره ناقص است.',
    })
    expect(input.required).toBe(true)
    expect(input.dir).toBe('ltr')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    rerender(field())
    expect(input.hasAttribute('aria-invalid')).toBe(false)
    expect(
      screen.getByRole('textbox', {
        name: 'شماره',
        description: 'از ۰۹ شروع کنید.',
      }),
    ).toBe(input)
  })

  it('preserves textarea read-only semantics and select changes', () => {
    const onChange = vi.fn()
    render(
      <>
        <FormField label="یادداشت">
          {(props) => <Textarea {...props} readOnly defaultValue="متن نمونه" />}
        </FormField>
        <FormField label="دسته">
          {(props) => (
            <Select {...props} onChange={onChange}>
              <option value="a">الف</option>
              <option value="b">ب</option>
            </Select>
          )}
        </FormField>
      </>,
    )
    expect(
      screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'یادداشت' })
        .readOnly,
    ).toBe(true)
    const select = screen.getByRole<HTMLSelectElement>('combobox', {
      name: 'دسته',
    })
    fireEvent.change(select, { target: { value: 'b' } })
    expect(select.value).toBe('b')
    expect(onChange).toHaveBeenCalledOnce()
  })

  it('toggles a checkbox through its label and keeps a disabled checkbox unchanged', () => {
    render(
      <>
        <Checkbox label="نمایش راهنما" />
        <Checkbox label="گزینهٔ غیرفعال" disabled />
      </>,
    )
    const checkbox = screen.getByRole<HTMLInputElement>('checkbox', {
      name: 'نمایش راهنما',
    })
    fireEvent.click(screen.getByText('نمایش راهنما'))
    expect(checkbox.checked).toBe(true)
    const disabled = screen.getByRole<HTMLInputElement>('checkbox', {
      name: 'گزینهٔ غیرفعال',
    })
    expect(disabled.disabled).toBe(true)
    disabled.click()
    expect(disabled.checked).toBe(false)
  })

  it('uses a named native radio group and selects just one option', () => {
    const onValueChange = vi.fn()
    render(
      <RadioGroup
        legend="ترتیب"
        name="order"
        defaultValue="first"
        onValueChange={onValueChange}
        options={[
          { value: 'first', label: 'جدیدترین' },
          { value: 'last', label: 'قدیمی‌ترین' },
        ]}
      />,
    )
    const group = within(screen.getByRole('group', { name: 'ترتیب' }))
    const first = group.getByRole<HTMLInputElement>('radio', {
      name: 'جدیدترین',
    })
    const last = group.getByRole<HTMLInputElement>('radio', {
      name: 'قدیمی‌ترین',
    })
    expect(first.checked).toBe(true)
    fireEvent.click(last)
    expect(first.checked).toBe(false)
    expect(last.checked).toBe(true)
    expect(onValueChange).toHaveBeenCalledWith('last')
  })
})

describe('shared status and feedback', () => {
  it.each(['success', 'warning', 'error', 'neutral', 'info'] as const)(
    'renders visible text and an accompanying icon for %s',
    (tone) => {
      render(<StatusBadge tone={tone}>وضعیت نمونه</StatusBadge>)
      const badge = screen.getByText('وضعیت نمونه')
      expect(badge.getAttribute('data-tone')).toBe(tone)
      expect(badge.querySelector('svg')?.getAttribute('aria-hidden')).toBe(
        'true',
      )
    },
  )

  it('exposes determinate bar and ring values and the optional descriptive value text', () => {
    render(
      <>
        <ProgressBar label="زمان گذشته" value={12} max={30} />
        <ProgressRing
          label="مدت دوره"
          value={40}
          max={30}
          valueText="پایان دوره"
        />
      </>,
    )
    const bar = screen.getByRole<HTMLProgressElement>('progressbar', {
      name: 'زمان گذشته',
    })
    const ring = screen.getByRole('progressbar', { name: 'مدت دوره' })
    expect([bar.value, bar.max]).toEqual([12, 30])
    expect(screen.getByText('۴۰٪')).toBeTruthy()
    expect(ring.getAttribute('aria-valuenow')).toBe('30')
    expect(ring.getAttribute('aria-valuetext')).toBe('پایان دوره')
  })

  it('updates one polite toast announcement with a separate dismiss control', () => {
    const onDismiss = vi.fn()
    const { rerender } = render(<Toast onDismiss={onDismiss} />)
    const liveRegion = screen.getByRole('status')
    rerender(
      <Toast tone="success" message="نمونه ذخیره شد." onDismiss={onDismiss} />,
    )
    expect(screen.getByRole('status')).toBe(liveRegion)
    expect(liveRegion.textContent).toBe('نمونه ذخیره شد.')
    fireEvent.click(screen.getByRole('button', { name: 'بستن پیام' }))
    expect(onDismiss).toHaveBeenCalledOnce()
    rerender(<Toast onDismiss={onDismiss} />)
    expect(liveRegion.textContent).toBe('')
  })

  it('offers neutral empty and safe retry states while hiding the skeleton from assistive technology', () => {
    const retry = vi.fn()
    render(
      <>
        <EmptyState />
        <ErrorState action={<Button onClick={retry}>تلاش دوباره</Button>} />
        <Alert tone="error" announce="assertive">
          اتصال برقرار نشد.
        </Alert>
        <LoadingIndicator />
        <Skeleton data-testid="skeleton" />
      </>,
    )
    expect(
      screen.getByRole('heading', { name: 'هنوز موردی وجود ندارد' }),
    ).toBeTruthy()
    expect(screen.getByRole('alert').textContent).toBe('اتصال برقرار نشد.')
    expect(screen.getByRole('status').textContent).toBe('در حال بارگذاری…')
    expect(screen.getByTestId('skeleton').getAttribute('aria-hidden')).toBe(
      'true',
    )
    fireEvent.click(screen.getByRole('button', { name: 'تلاش دوباره' }))
    expect(retry).toHaveBeenCalledOnce()
  })
})
