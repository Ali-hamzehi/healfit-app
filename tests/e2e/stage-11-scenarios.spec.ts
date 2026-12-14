import { mkdir } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { openReturningSession } from './auth-helpers'

const screenshots = 'test-results/stage-11'
const emergency = 'این گفتگو جایگزین اورژانس نیست — ۱۱۵'
const textBox = (page: Page) =>
  page.getByRole('textbox', { name: 'پیام خود را بنویسید…' })
const history = (page: Page) =>
  page.getByRole('region', { name: 'تاریخچهٔ پیام‌ها' })
const consoleTitle = 'سناریوهای توسعهٔ پیام‌رسانی'

test.beforeEach(async ({ page }) => {
  await mkdir(screenshots, { recursive: true })
  await page.setViewportSize({ width: 390, height: 844 })
  await openReturningSession(page)
})

async function scenario(page: Page, id: string) {
  await page.goto('/__messaging-scenarios')
  await page.getByLabel('سناریوی پیام‌رسانی').selectOption(id)
  await page.getByRole('button', { name: 'مشاهدهٔ سناریو' }).click()
}
async function capture(page: Page, name: string, fullPage = false) {
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({
    path: screenshots + '/' + name + '.png',
    fullPage,
    animations: 'disabled',
  })
}

test('captures all six approved compositions and preserves the focused and parent navigation', async ({
  page,
}) => {
  await scenario(page, 'hub')
  const nav = page.getByRole('navigation', { name: 'ناوبری اصلی' })
  await expect(page.getByText('۲ پیام خوانده‌نشده')).toBeVisible()
  await expect(
    nav.getByRole('link', { name: 'پیام‌ها', exact: true }),
  ).toHaveAttribute('aria-current', 'page')
  await capture(page, '11A-messages-hub-390x844')
  await capture(page, '11A-messages-hub-full', true)
  await page.getByRole('link', { name: /ادامه گفتگو/ }).click()
  await expect(textBox(page)).toBeVisible()
  await expect(page.getByText(emergency)).toBeVisible()
  await expect(page.getByText('۲۴ ساعت کاری')).toBeVisible()
  await expect(nav).toHaveCount(0)
  await capture(page, '11B-active-clinical-390x844')
  await page.getByRole('button', { name: 'بازگشت' }).click()
  await page.getByRole('link', { name: 'مشاهده گفتگو', exact: true }).click()
  await expect(
    page.getByText('ارسال پیام جدید در این گفتگو امکان‌پذیر نیست.'),
  ).toBeVisible()
  await expect(textBox(page)).toHaveCount(0)
  await expect(page.getByText(emergency)).toBeVisible()
  await capture(page, '11C-expired-clinical-390x844')
  await page.screenshot({
    path: screenshots + '/11C-expired-clinical-full.png',
    fullPage: true,
    animations: 'disabled',
    style:
      '.hf-app-shell[data-thread-page] { block-size: auto } .hf-thread-history { overflow: visible }',
  })
  await page.getByRole('button', { name: 'بازگشت' }).click()
  await page.getByRole('link', { name: /مشاهده تیکت‌ها/ }).click()
  await expect(page.getByText('HF-45821')).toBeVisible()
  await expect(
    nav.getByRole('link', { name: 'پیام‌ها', exact: true }),
  ).toHaveAttribute('aria-current', 'page')
  await capture(page, '11D-support-list-390x844')
  await capture(page, '11D-support-list-full', true)
  await page.getByRole('link', { name: 'ثبت درخواست جدید' }).click()
  await expect(page.getByRole('radio', { name: /^پرداخت/ })).not.toBeChecked()
  await expect(
    page.getByRole('button', { name: 'ثبت درخواست', exact: true }),
  ).toBeDisabled()
  await expect(nav).toHaveCount(0)
  await capture(page, '11E-create-ticket-390x844')
  await capture(page, '11E-create-ticket-full', true)
  await page.getByRole('button', { name: 'بازگشت' }).click()
  await page.getByRole('link', { name: /HF-45821/ }).click()
  await expect(
    page.getByRole('textbox', { name: 'پاسخ خود را بنویسید…' }),
  ).toBeVisible()
  await expect(page.getByRole('button', { name: 'ارسال پاسخ' })).toBeDisabled()
  await expect(page.getByText(emergency)).toHaveCount(0)
  await expect(nav).toHaveCount(0)
  await capture(page, '11F-ticket-detail-390x844')
})

test('preserves newlines and a failed draft, retries and authorizes viewing the sent attachment', async ({
  page,
}) => {
  await scenario(page, 'failed')
  await expect(textBox(page)).toBeVisible()
  await page.getByRole('button', { name: 'افزودن پیوست' }).click()
  await page.getByLabel('انتخاب فایل', { exact: true }).setInputFiles({
    name: 'invalid.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('fake payload'),
  })
  await expect(page.getByText('فرمت فایل مجاز نیست.')).toBeVisible()
  await page.getByRole('button', { name: 'پاک کردن خطای پیوست' }).click()
  await page.getByRole('button', { name: 'افزودن پیوست' }).click()
  await page
    .getByLabel('انتخاب تصویر', { exact: true })
    .setInputFiles('src/mocks/nutrition-assets/sample-plan.png')
  await expect(
    page.getByRole('img', { name: 'پیش‌نمایش تصویر انتخاب‌شده' }),
  ).toBeVisible()
  await capture(page, '11B-attachment-preview-390x844')
  await textBox(page).fill('آزمون ارسال\nخط دوم نمونه')
  await page.getByRole('button', { name: 'ارسال پیام', exact: true }).click()
  await expect(
    history(page).getByText('در حال ارسال', { exact: true }),
  ).toBeVisible()
  await expect(
    history(page).getByText('ارسال نشد', { exact: true }),
  ).toBeVisible()
  await capture(page, '11B-failed-390x844')
  await history(page).getByRole('button', { name: 'تلاش مجدد' }).click()
  const bubble = history(page)
    .locator('article')
    .filter({ hasText: /آزمون ارسال/ })
  await expect(bubble).toHaveCount(1)
  await expect(bubble.getByText('ارسال‌شده', { exact: true })).toBeVisible()
  await expect(bubble.locator('p')).toHaveText('آزمون ارسال\nخط دوم نمونه')
  await expect(bubble.getByText('خوانده‌شده')).toHaveCount(0)
  await bubble.getByRole('button', { name: /sample-plan.png/ }).click()
  await expect(
    page
      .getByRole('dialog')
      .getByRole('img', { name: 'پیش‌نمایش پیوست گفتگو' }),
  ).toBeVisible()
  await expect(page.getByRole('link', { name: 'دریافت فایل' })).toHaveAttribute(
    'href',
    /^blob:/,
  )
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('shows an offline snapshot, queues a message and delivers the same item on reconnect', async ({
  page,
}) => {
  await scenario(page, 'clinical')
  await expect(textBox(page)).toBeVisible()
  await page.context().setOffline(true)
  await expect(page.getByText(/آفلاین — آخرین به‌روزرسانی/)).toBeVisible()
  await capture(page, '11B-offline-history-390x844')
  await textBox(page).fill('پیام ساختگی آفلاین')
  await page.getByRole('button', { name: 'ارسال پیام', exact: true }).click()
  await expect(history(page).getByText('در صف ارسال')).toBeVisible()
  await capture(page, '11B-queued-390x844')
  await page.context().setOffline(false)
  const bubble = history(page)
    .locator('article')
    .filter({ hasText: 'پیام ساختگی آفلاین' })
  await expect(bubble).toHaveCount(1)
  await expect(bubble.getByText('ارسال‌شده')).toBeVisible()
  await expect(page.getByText(/آفلاین — آخرین/)).toHaveCount(0)
})

test('distinguishes no snapshot and reconciles a committed clinical message after acknowledgement loss', async ({
  page,
}) => {
  await scenario(page, 'offline')
  await expect(
    page.getByText('در حال حاضر نسخهٔ آفلاین گفتگو در دسترس نیست.'),
  ).toBeVisible()
  await expect(textBox(page)).toHaveCount(0)
  await capture(page, '11B-offline-no-history-390x844')
  await scenario(page, 'uncertain')
  await expect(textBox(page)).toBeVisible()
  await textBox(page).fill('ثبت نمونه با تأیید نامشخص')
  await page.getByRole('button', { name: 'ارسال پیام', exact: true }).click()
  await expect(page.getByText('نتیجهٔ ارسال هنوز مشخص نیست')).toBeVisible()
  await page.getByRole('button', { name: 'بررسی وضعیت ارسال' }).click()
  const bubble = history(page)
    .locator('article')
    .filter({ hasText: 'ثبت نمونه با تأیید نامشخص' })
  await expect(bubble).toHaveCount(1)
  await expect(bubble.getByText('ارسال‌شده')).toBeVisible()
})

test('produces the configured system reply outside working hours', async ({
  page,
}) => {
  await scenario(page, 'outside')
  await expect(textBox(page)).toBeVisible()
  await expect(page.getByText(/آغاز نوبت بعدی پاسخگویی/)).toBeVisible()
  await textBox(page).fill('پیام ساختگی خارج از ساعت')
  await page.getByRole('button', { name: 'ارسال پیام', exact: true }).click()
  await expect(
    history(page).getByText('پیام خودکار', { exact: true }),
  ).toBeVisible()
  await capture(page, '11B-automatic-reply-390x844')
})

test('updates Home unread counts after an authorized clinical read', async ({
  page,
}) => {
  await scenario(page, 'outside')
  await expect(textBox(page)).toBeVisible()
  await page.goBack()
  await expect(page.getByText(consoleTitle)).toBeVisible()
  await page.getByRole('button', { name: 'پیام ورودی از پزشک نمونه' }).click()
  await page.getByRole('link', { name: 'مرکز پیام‌ها' }).click()
  await expect(page.getByText('۱ پیام خوانده‌نشده')).toBeVisible()
  await page.getByRole('navigation').getByRole('link', { name: 'خانه' }).click()
  await expect(page.getByText('۱ پیام خوانده‌نشده')).toBeVisible()
  await page.getByRole('link', { name: 'پیام به تیم' }).click()
  await expect(history(page).getByText(/شمارش پیام‌های تازه/)).toBeVisible()
  await page.getByRole('button', { name: 'بازگشت' }).click()
  await expect(page.getByText('پیام خوانده‌نشده‌ای ندارید')).toBeVisible()
})

test('retains the unsent message after permission expiry but admits an eligible staff reply', async ({
  page,
}) => {
  await scenario(page, 'clinical')
  await expect(textBox(page)).toBeVisible()
  await page.context().setOffline(true)
  await expect(page.getByText(/آفلاین — آخرین/)).toBeVisible()
  await textBox(page).fill('این پیام هنوز ارسال نشده است')
  await page.getByRole('button', { name: 'ارسال پیام', exact: true }).click()
  await expect(page.getByText('در صف ارسال')).toBeVisible()
  await page.goBack()
  await expect(page.getByText(consoleTitle)).toBeVisible()
  await page.getByRole('button', { name: 'انقضای دوره پیش از ارسال' }).click()
  await page.getByRole('button', { name: 'پاسخ تیم به پیام پیشین' }).click()
  await page.context().setOffline(false)
  await page.getByRole('link', { name: 'باز کردن همان گفتگو' }).click()
  await expect(
    page.getByText('ارسال پیام جدید در این گفتگو امکان‌پذیر نیست.'),
  ).toBeVisible()
  await expect(
    history(page).getByText(/اجازهٔ ارسال برای این دوره/),
  ).toBeVisible()
  await expect(
    history(page).getByText('این پیام هنوز ارسال نشده است'),
  ).toBeVisible()
  await expect(
    history(page).getByText('پاسخ ساختگی به یادداشت قبلی ثبت شد.'),
  ).toBeVisible()
  await expect(textBox(page)).toHaveCount(0)
  await capture(page, '11C-expired-with-unsent-390x844')
})

test('shows independent empty states and a recoverable support loading error', async ({
  page,
}) => {
  await scenario(page, 'free')
  await expect(
    page.getByText('در حال حاضر گفتگوی درمانی فعالی ندارید.'),
  ).toBeVisible()
  await capture(page, '11A-no-clinical-390x844')
  await page.getByRole('link', { name: /مشاهده تیکت‌ها/ }).click()
  await expect(
    page.getByText('هنوز درخواست پشتیبانی ثبت نکرده‌اید.'),
  ).toBeVisible()
  await capture(page, '11D-empty-390x844')
  await scenario(page, 'support-error')
  await expect(page.getByText('ارتباط برقرار نشد')).toBeVisible()
  await page.getByRole('button', { name: 'تلاش مجدد' }).click()
  await expect(page.getByText('HF-45821')).toBeVisible()
  await page.getByRole('button', { name: 'بسته‌شده' }).click()
  await expect(page.getByText('HF-45821')).toHaveCount(0)
  await expect(page.getByText('HF-45209')).toBeVisible()
})

test('validates ticket form, routes complaint privately and recovers one acknowledged creation', async ({
  page,
}) => {
  await scenario(page, 'support-uncertain')
  await expect(page.getByRole('radio')).toHaveCount(6)
  await page.getByRole('radio', { name: /^شکایت/ }).check()
  const body = page.getByRole('textbox', { name: 'توضیحات درخواست' })
  await body.fill('   ')
  await expect(page.getByText('توضیحات درخواست را وارد کنید.')).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'ثبت درخواست', exact: true }),
  ).toBeDisabled()
  await capture(page, '11E-complaint-validation-full', true)
  await page
    .getByRole('textbox', { name: /عنوان درخواست/ })
    .fill('شکایت ساختگی آزمایشی')
  await body.fill('توضیحات ساخته‌شده برای آزمون مسیر شکایت')
  await expect(page.getByText(/مسیر مدیریتی محدود/)).toBeVisible()
  await capture(page, '11E-complaint-selected-390x844')
  await page.getByRole('button', { name: 'ثبت درخواست', exact: true }).click()
  await expect(page.getByText('درخواست شما ثبت شد.')).toBeVisible()
  await expect(page.getByText('HF-45822')).toBeVisible()
  await page.getByRole('button', { name: 'بازگشت' }).click()
  await expect(
    page.getByRole('link', { name: /شکایت ساختگی آزمایشی/ }),
  ).toHaveCount(1)
})

test('reopens an eligible closed ticket and creates a different linked ticket after seven days', async ({
  page,
}) => {
  await scenario(page, 'closed')
  await expect(page.getByText('HF-45209')).toBeVisible()
  await expect(
    page.getByText('با ارسال پاسخ، همین درخواست دوباره باز می‌شود.'),
  ).toBeVisible()
  await capture(page, '11F-closed-390x844')
  const url = page.url()
  await page
    .getByRole('textbox', { name: 'پاسخ خود را بنویسید…' })
    .fill('پاسخ آزمایشی برای بازگشایی')
  await page.getByRole('button', { name: 'ارسال پاسخ' }).click()
  await expect(
    history(page).getByText('پاسخ آزمایشی برای بازگشایی'),
  ).toBeVisible()
  await expect(page.getByText('باز', { exact: true })).toBeVisible()
  expect(page.url()).toBe(url)
  await capture(page, '11F-reopened-390x844')
  await scenario(page, 'linked')
  await expect(
    page.getByText('مهلت بازگشایی این درخواست به پایان رسیده است.'),
  ).toBeVisible()
  await expect(
    page.getByRole('textbox', { name: 'پاسخ خود را بنویسید…' }),
  ).toHaveCount(0)
  await page.getByRole('link', { name: 'ثبت درخواست جدید' }).click()
  await expect(page.getByText('HF-44877')).toBeVisible()
  await page.getByRole('radio', { name: /^بازپرداخت/ }).check()
  await page
    .getByRole('textbox', { name: 'توضیحات درخواست' })
    .fill('درخواست مرتبط ساختگی')
  await page.getByRole('button', { name: 'ثبت درخواست', exact: true }).click()
  await expect(page.getByText('HF-45822')).toBeVisible()
  await expect(
    page.getByRole('link', { name: /درخواست قبلی HF-44877/ }),
  ).toBeVisible()
  await capture(page, '11F-linked-390x844')
})

test('checks narrow, mobile and desktop layout, keyboard focus and the visible composer after viewport resize', async ({
  page,
}) => {
  await scenario(page, 'hub')
  await expect(page.getByRole('link', { name: /ادامه گفتگو/ })).toBeVisible()
  for (const width of [320, 360, 390, 430, 768, 1280]) {
    const height = width >= 768 ? 900 : 844
    await page.setViewportSize({ width, height })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width)
    if (width === 320 || width === 1280)
      await capture(page, '11A-layout-' + width, true)
    await page.getByRole('link', { name: /ادامه گفتگو/ }).click()
    await expect(textBox(page)).toBeVisible()
    await textBox(page).focus()
    await expect(textBox(page)).toBeFocused()
    const size = (await page
      .getByRole('button', { name: 'ارسال پیام', exact: true })
      .boundingBox())!
    expect(size.width).toBeGreaterThanOrEqual(44)
    expect(size.height).toBeGreaterThanOrEqual(44)
    expect(size.y + size.height).toBeLessThanOrEqual(height)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width)
    if (width === 320 || width === 1280)
      await capture(page, '11B-layout-' + width)
    await page.getByRole('button', { name: 'بازگشت' }).click()
  }
  await page.setViewportSize({ width: 390, height: 540 })
  await page.getByRole('link', { name: /ادامه گفتگو/ }).click()
  await textBox(page).fill('صفحه‌کلید\nآزمون')
  await textBox(page).press('Enter')
  await expect(textBox(page)).toHaveValue('صفحه‌کلید\nآزمون\n')
  await expect(page.getByText(emergency)).toBeInViewport()
  await expect(
    page.getByRole('button', { name: 'ارسال پیام', exact: true }),
  ).toBeInViewport()
  await capture(page, '11B-short-viewport-390')
  await page.setViewportSize({ width: 390, height: 360 })
  await expect(page.getByText(emergency)).toBeInViewport()
  await expect(
    page.getByRole('button', { name: 'ارسال پیام', exact: true }),
  ).toBeInViewport()
  await capture(page, '11B-keyboard-height-390')
})
