// @vitest-environment jsdom
import { useState } from 'react'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { afterAll, afterEach, beforeAll, expect, it } from 'vitest'
import { Button } from '@/components/ui/Actions'
import { BottomSheet, Dialog } from '@/components/ui/Overlays'

const dialogPrototype = HTMLDialogElement.prototype
const nativeShow = Object.getOwnPropertyDescriptor(dialogPrototype, 'showModal')
const nativeClose = Object.getOwnPropertyDescriptor(dialogPrototype, 'close')

// jsdom does not implement modal dialog methods. Native behavior is exercised in Playwright.
beforeAll(() => {
  Object.defineProperties(dialogPrototype, {
    showModal: {
      configurable: true,
      value(this: HTMLDialogElement) {
        this.open = true
      },
    },
    close: {
      configurable: true,
      value(this: HTMLDialogElement) {
        this.open = false
      },
    },
  })
})

afterEach(cleanup)

afterAll(() => {
  if (nativeShow)
    Object.defineProperty(dialogPrototype, 'showModal', nativeShow)
  else Reflect.deleteProperty(dialogPrototype, 'showModal')
  if (nativeClose) Object.defineProperty(dialogPrototype, 'close', nativeClose)
  else Reflect.deleteProperty(dialogPrototype, 'close')
})

function Example({
  sheet = false,
  dismissible = true,
}: {
  sheet?: boolean
  dismissible?: boolean
}) {
  const [open, setOpen] = useState(false)
  const Overlay = sheet ? BottomSheet : Dialog
  return (
    <>
      <Button onClick={() => setOpen(true)}>باز کردن</Button>
      <Overlay
        open={open}
        onOpenChange={setOpen}
        dismissible={dismissible}
        title="نمونهٔ پنجره"
        description="توضیح پنجره"
      >
        <Button onClick={() => setOpen(false)}>اعمال</Button>
      </Overlay>
    </>
  )
}

it('opens a named, described dialog and restores the trigger focus when canceled', () => {
  render(<Example />)
  const trigger = screen.getByRole('button', { name: 'باز کردن' })
  trigger.focus()
  fireEvent.click(trigger)
  const dialog = screen.getByRole<HTMLDialogElement>('dialog', {
    name: 'نمونهٔ پنجره',
    description: 'توضیح پنجره',
  })
  expect(dialog.open).toBe(true)
  expect(document.activeElement).toBe(within(dialog).getByRole('heading'))
  const cancel = new Event('cancel', { cancelable: true })
  fireEvent(dialog, cancel)
  expect(cancel.defaultPrevented).toBe(true)
  expect(dialog.open).toBe(false)
  expect(document.activeElement).toBe(trigger)
})

it('shares dialog semantics with the bottom sheet and closes when an action is confirmed', () => {
  render(<Example sheet />)
  const trigger = screen.getByRole('button', { name: 'باز کردن' })
  trigger.focus()
  fireEvent.click(trigger)
  const sheet = screen.getByRole<HTMLDialogElement>('dialog', {
    name: 'نمونهٔ پنجره',
  })
  expect(sheet.getAttribute('data-placement')).toBe('sheet')
  fireEvent.click(within(sheet).getByRole('button', { name: 'اعمال' }))
  expect(sheet.open).toBe(false)
  expect(document.activeElement).toBe(trigger)
})

it('honors an explicit nondismissible modal setting', () => {
  render(<Example dismissible={false} />)
  fireEvent.click(screen.getByRole('button', { name: 'باز کردن' }))
  const dialog = screen.getByRole<HTMLDialogElement>('dialog')
  const cancel = new Event('cancel', { cancelable: true })
  fireEvent(dialog, cancel)
  expect(cancel.defaultPrevented).toBe(true)
  expect(dialog.open).toBe(true)
  expect(within(dialog).queryByRole('button', { name: 'بستن' })).toBeNull()
  fireEvent.click(within(dialog).getByRole('button', { name: 'اعمال' }))
  expect(dialog.open).toBe(false)
})
