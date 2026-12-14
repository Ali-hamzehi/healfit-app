import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { openReturningSession } from './auth-helpers'
import { nav, verifyGeometry } from './stage-06-helpers'

const tool = '/__medical-scenarios'
const saveStatus = (page: Page) => page.locator('.hf-med-save-status')

test.use({ viewport: { width: 390, height: 844 } })

async function show(page: Page, scenario: string) {
  await page.goto(tool)
  await page.getByLabel('سناریوی پرونده').selectOption(scenario)
  await page.getByRole('button', { name: 'مشاهدهٔ سناریوی پرونده' }).click()
  if (scenario !== 'expired-session')
    await expect(page.locator('main .hf-med')).toBeVisible()
}

async function shot(page: Page, name: string, fullPage = false) {
  await page.mouse.move(0, 0)
  await page.evaluate(async () => {
    await document.fonts.ready
    window.scrollTo(0, 0)
  })
  await page.screenshot({
    path: 'test-results/stage-09/' + name + '.png',
    fullPage,
    animations: 'disabled',
    style: fullPage
      ? '.hf-bottom-nav { position: static; inline-size: calc(100% - 2 * var(--nav-edge-inset)); } .hf-app-shell[data-has-nav] .hf-app-main { padding-block-end: 1rem; }'
      : undefined,
  })
}

const syntheticPdf = readFileSync('src/mocks/nutrition-assets/sample-plan.pdf')
const attachPdf = (page: Page) =>
  page.getByLabel('انتخاب فایل').setInputFiles({
    name: 'synthetic-test.pdf',
    mimeType: 'application/pdf',
    buffer: syntheticPdf,
  })

async function registerPdf(page: Page, label: string) {
  await page.getByRole('button', { name: label, exact: true }).click()
  await attachPdf(page)
  await page.getByRole('button', { name: 'ثبت مدرک', exact: true }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
}

test('09A uses two versioned document views with one unchecked medical acceptance', async ({
  page,
}) => {
  await openReturningSession(page)
  await show(page, 'consent')
  const control = page.getByRole('checkbox')
  const accept = page.getByRole('button', { name: 'پذیرش و ادامه' })
  await expect(control).not.toBeChecked()
  await expect(accept).toBeDisabled()
  await expect(nav(page)).toHaveCount(0)
  await shot(page, '09A-medical-consent-390x844')
  await page
    .getByRole('button', { name: /رضایت‌نامه خدمات از راه دور.*متن کامل/ })
    .click()
  await expect(page.getByRole('dialog')).toContainText('این سند ساختگی')
  await page.getByRole('button', { name: 'بستن', exact: true }).click()
  await expect(control).not.toBeChecked()
  await page
    .getByRole('button', { name: /پردازش اطلاعات سلامت.*متن کامل/ })
    .click()
  await expect(page.getByRole('dialog')).toContainText('مدت نگهداری')
  await page.getByRole('button', { name: 'بستن', exact: true }).click()
  await control.check()
  await accept.click()
  await expect(page).toHaveURL(/\/care\/medical-record\/intake\?/)
  await expect(page.getByText('مرحله ۱ از ۴', { exact: true })).toBeVisible()
})

test('consent recovers from loading and acceptance failures, requires new versions and skips valid ones', async ({
  page,
}) => {
  await openReturningSession(page)
  await show(page, 'consent-error')
  await expect(
    page.getByRole('heading', { name: 'دریافت اطلاعات انجام نشد' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'تلاش مجدد' }).click()
  await expect(page.getByRole('checkbox')).not.toBeChecked()
  await show(page, 'accept-error')
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'پذیرش و ادامه' }).click()
  await expect(
    page.getByText('ثبت رضایت انجام نشد. دوباره تلاش کنید.'),
  ).toBeVisible()
  await expect(page).toHaveURL(/medical-consent/)
  await page.getByRole('button', { name: 'پذیرش و ادامه' }).click()
  await expect(page).toHaveURL(/\/medical-record\/intake/)
  await show(page, 'updated-consent')
  await expect(
    page.getByText('متن رضایت‌نامه به‌روزرسانی شده است.'),
  ).toBeVisible()
  await expect(page.getByRole('checkbox')).not.toBeChecked()
  await show(page, 'valid-consent')
  await expect(page).toHaveURL(/\/medical-record\/intake/)
})

test('09B and 09C render assigned counts, source and inline required validation', async ({
  page,
}) => {
  await openReturningSession(page)
  await show(page, 'overview')
  await expect(
    page.getByRole('progressbar', { name: 'تکمیل اطلاعات ضروری' }),
  ).toHaveAttribute('aria-valuenow', '6')
  await expect(
    page.getByRole('progressbar', { name: 'تکمیل اطلاعات ضروری' }),
  ).toHaveAttribute('aria-valuemax', '8')
  await expect(page.getByText('اطلاعات اختیاری · ۲ از ۴')).toBeVisible()
  await expect(
    nav(page).getByRole('link', { name: 'مراقبت من' }),
  ).toHaveAttribute('aria-current', 'page')
  await shot(page, '09B-record-overview-390x844')
  await shot(page, '09B-record-overview-full-390', true)
  await page.getByRole('link', { name: 'ادامه تکمیل پرونده' }).click()
  const height = page.getByRole('textbox', { name: 'قد شما', exact: true })
  await expect(height).toHaveValue('۱۶۸')
  await expect(nav(page)).toHaveCount(0)
  await expect(page.getByText(/منبع اطلاعات ثبت‌شده: سنجش آزاد/)).toBeVisible()
  await shot(page, '09C-dynamic-intake-390x844')
  await shot(page, '09C-dynamic-intake-full-390', true)
  await height.fill('')
  await page.getByRole('button', { name: 'مرحله بعدی' }).click()
  await expect(page.getByText('این فیلد الزامی است.')).toBeVisible()
  await expect(height).toBeFocused()
  await expect(
    page.getByRole('textbox', { name: 'وزن شما', exact: true }),
  ).toHaveValue('۷۲')
  await shot(page, 'required-field-error-390x844')
})

test('acknowledged values resume in-app and stale save acknowledgements preserve newer edits', async ({
  page,
}) => {
  await openReturningSession(page)
  await show(page, 'intake')
  const height = page.getByRole('textbox', { name: 'قد شما' })
  await height.fill('۱۷۰')
  await expect(saveStatus(page)).toContainText('در حال ذخیره')
  await height.fill('۱۷۲')
  await expect(saveStatus(page)).toContainText('ذخیره شد')
  await expect(height).toHaveValue('۱۷۲')
  await page.getByRole('button', { name: 'مرحله بعدی' }).click()
  await expect(page.getByText('مرحله ۲ از ۴', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'ذخیره و خروج' }).click()
  await expect(page).toHaveURL(/\/medical-record\?subscription=/)
  await page.getByRole('link', { name: 'ادامه تکمیل پرونده' }).click()
  await expect(page.getByText('مرحله ۲ از ۴', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'مرحله قبل' }).click()
  await expect(height).toHaveValue('۱۷۲')
})

test('failed save keeps raw input and concurrent update blocks overwrite', async ({
  page,
}) => {
  await openReturningSession(page)
  await show(page, 'save-error')
  const input = page.getByRole('textbox', { name: 'قد شما' })
  await input.fill('٠')
  await expect(saveStatus(page)).toContainText('ذخیره انجام نشد')
  await expect(input).toHaveValue('٠')
  await shot(page, 'save-failure-390x844', true)
  await page.getByRole('button', { name: 'تلاش مجدد' }).click()
  await expect(saveStatus(page)).toContainText('ذخیره شد')
  await show(page, 'conflict')
  await input.fill('۱۶۹')
  await expect(saveStatus(page)).toContainText('در دستگاه دیگری تغییر کرده است')
  await expect(input).toHaveValue('۱۶۹')
  await expect(page.getByRole('button', { name: 'مرحله بعدی' })).toBeDisabled()
  page.once('dialog', (dialog) => void dialog.accept())
  await page.getByRole('button', { name: 'بارگیری نسخهٔ ثبت‌شده' }).click()
  await expect(input).toHaveValue('۱۶۸')
})

test('alternate two-step assignment requires its own document and submits without starting treatment', async ({
  page,
}) => {
  await openReturningSession(page)
  await show(page, 'alternative')
  await expect(page.getByText('مرحله ۱ از ۲', { exact: true })).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'قد شما' })).toHaveCount(0)
  await shot(page, 'alternate-form-390x844', true)
  await page.getByRole('textbox', { name: 'کد نمونه' }).fill('١۲3')
  await page
    .getByRole('textbox', { name: 'تاریخ ثبت اطلاعات' })
    .fill('۱۴۰۵/۰۹/۲۰')
  await page.getByRole('button', { name: 'مرحله بعدی' }).click()
  await expect(page.getByText('مرحله ۲ از ۲', { exact: true })).toBeVisible()
  const submit = page.getByRole('button', { name: 'ارسال پرونده برای بررسی' })
  await submit.click()
  await expect(page.getByText('این فیلد الزامی است.')).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await registerPdf(page, 'افزودن مدرک')
  await expect(saveStatus(page)).toContainText('ذخیره شد')
  await submit.click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'ارسال برای بررسی', exact: true })
    .click()
  await expect(
    page.getByRole('heading', { name: 'پرونده پزشکی شما ارسال شد.' }),
  ).toBeVisible()
  await expect(page.getByText('تأییدشده', { exact: true })).toHaveCount(0)
  await nav(page).getByRole('link', { name: 'خانه' }).click()
  await expect(
    page.getByRole('heading', { name: 'پزشک در حال آماده‌سازی برنامه شماست' }),
  ).toBeVisible()
  await page.getByRole('link', { name: 'مشاهده وضعیت بررسی' }).click()
  await page.getByRole('link', { name: 'بازگشت به مراقبت من' }).click()
  await expect(page.getByText('در انتظار شروع', { exact: true })).toBeVisible()
  await expect(page.getByRole('progressbar')).toHaveCount(0)
})

test('09D filters documents, validates uploads, processes an image and revokes temporary preview', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const revoke = URL.revokeObjectURL.bind(URL)
    const observed: string[] = []
    Object.defineProperty(window, 'healfitTestRevocations', { value: observed })
    URL.revokeObjectURL = (url) => {
      observed.push(url)
      revoke(url)
    }
  })
  await openReturningSession(page)
  await show(page, 'documents')
  await expect(page.getByText('۳ مدرک', { exact: true })).toBeVisible()
  await shot(page, '09D-medical-documents-390x844')
  await shot(page, '09D-medical-documents-full-390', true)
  await page.getByRole('button', { name: 'تصویربرداری', exact: true }).click()
  await expect(page.getByText('مدرکی در این دسته ندارید.')).toBeVisible()
  await expect(
    page.getByText('آزمایش دوره‌ای نمونه', { exact: true }),
  ).toHaveCount(0)
  await page.getByRole('button', { name: 'مشاهده همه مدارک' }).click()
  await page
    .getByRole('button', { name: 'افزودن مدرک پزشکی', exact: true })
    .click()
  await page.getByLabel('انتخاب فایل').setInputFiles({
    name: 'synthetic-oversized.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.alloc(10_000_001),
  })
  await expect(
    page.getByText('حجم فایل بیشتر از ۱۰ مگابایت است.'),
  ).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'ثبت مدرک', exact: true }),
  ).toBeDisabled()
  await expect(page.getByLabel('انتخاب فایل')).toHaveAttribute(
    'aria-invalid',
    'true',
  )
  await shot(page, 'oversized-document-390x844')
  await page.getByLabel('انتخاب فایل').setInputFiles({
    name: 'synthetic-unsupported.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('synthetic'),
  })
  await expect(page.getByText('فرمت فایل مجاز نیست.')).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'ثبت مدرک', exact: true }),
  ).toBeDisabled()
  const png = await page.evaluate(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 64
    canvas.height = 64
    canvas.getContext('2d')?.fillRect(0, 0, 64, 64)
    return canvas.toDataURL('image/png').split(',')[1]!
  })
  await page.getByLabel('انتخاب فایل').setInputFiles({
    name: 'synthetic-photo.png',
    mimeType: 'image/png',
    buffer: Buffer.from(png, 'base64'),
  })
  await page.getByRole('button', { name: 'ثبت مدرک', exact: true }).click()
  await expect(page.getByText('در حال بارگذاری…')).toBeVisible()
  await expect(page.getByRole('button', { name: 'تلاش مجدد' })).toHaveCount(0)
  await shot(page, 'upload-in-progress-390x844')
  await expect(page.getByText('مدرک ثبت شد.', { exact: true })).toBeVisible()
  await expect(page.getByText('۴ مدرک', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: /آزمایش نمونه.*PNG/ }).click()
  const image = page.getByRole('img', { name: 'آزمایش نمونه' })
  await expect(image).toBeVisible()
  const blobUrl = await image.getAttribute('src')
  expect(blobUrl).toMatch(/^blob:/)
  await page.getByRole('button', { name: 'بستن', exact: true }).click()
  await expect
    .poll(() =>
      page.evaluate(
        () => Reflect.get(window, 'healfitTestRevocations') as string[],
      ),
    )
    .toContain(blobUrl)
})

test('upload interruption retries the whole file and empty library stays distinct', async ({
  page,
}) => {
  await openReturningSession(page)
  await show(page, 'empty')
  await expect(page.getByText('هنوز مدرک پزشکی ثبت نکرده‌اید.')).toBeVisible()
  await expect(page.getByText('۰ مدرک')).toBeVisible()
  await shot(page, 'empty-document-library-390x844')
  await show(page, 'upload-error')
  await page
    .getByRole('button', { name: 'افزودن مدرک پزشکی', exact: true })
    .click()
  await attachPdf(page)
  await page.getByRole('button', { name: 'ثبت مدرک', exact: true }).click()
  await expect(
    page.getByText('بارگذاری انجام نشد. می‌توانید دوباره تلاش کنید.'),
  ).toBeVisible()
  await page.getByRole('button', { name: 'تلاش مجدد', exact: true }).click()
  await expect(page.getByText('۴ مدرک', { exact: true })).toBeVisible()
})

test('09E only shows actual review events and historical records remain read-only', async ({
  page,
}) => {
  await openReturningSession(page)
  await show(page, 'reviewing')
  await expect(
    page.getByRole('heading', { name: 'پرونده پزشکی شما در حال بررسی است.' }),
  ).toBeVisible()
  await expect(page.locator('.hf-med-review-events > li')).toHaveCount(2)
  await expect(page.getByText('نیازمند تکمیل', { exact: true })).toHaveCount(0)
  await shot(page, '09E-record-review-390x844')
  await shot(page, '09E-record-review-full-390', true)
  await show(page, 'approved')
  await expect(
    page.getByRole('heading', { name: 'پرونده پزشکی شما تأیید شده است.' }),
  ).toBeVisible()
  await show(page, 'in-person')
  await expect(page.getByText('درخواست بررسی حضوری پزشک')).toBeVisible()
  await show(page, 'historical')
  await expect(page.getByText('پروندهٔ تاریخی، فقط خواندنی')).toBeVisible()
  await expect(
    page.getByRole('link', { name: 'ادامه تکمیل پرونده' }),
  ).toHaveCount(0)
  await shot(page, 'historic-record-read-only-390x844', true)
  await page.getByRole('link', { name: /مدارک پزشکی من/ }).click()
  await expect(
    page.getByRole('button', { name: 'افزودن مدرک پزشکی' }),
  ).toHaveCount(0)
  await expect(
    page.getByRole('button', { name: /آزمایش دوره‌ای نمونه/ }),
  ).toBeVisible()
})

test('09F requires only requested fields and the acknowledged file before sending', async ({
  page,
}) => {
  await openReturningSession(page)
  await show(page, 'request')
  const submit = page.getByRole('button', {
    name: 'ارسال اطلاعات تکمیلی',
    exact: true,
  })
  await expect(submit).toBeDisabled()
  await expect(page.getByText('بارگذاری نشده', { exact: true })).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'قد شما' })).toHaveCount(0)
  await shot(page, '09F-completion-request-390x844')
  await shot(page, '09F-completion-request-full-390', true)
  await page.getByText('تکمیل اطلاعات', { exact: true }).click()
  await page
    .getByRole('textbox', { name: 'اطلاعات داروهای مصرفی' })
    .fill('پاسخ تکمیلی ساختگی برای آزمون')
  await expect(saveStatus(page)).toContainText('ذخیره شد')
  await expect(submit).toBeDisabled()
  await registerPdf(page, 'افزودن مدرک')
  await expect(submit).toBeEnabled()
  await shot(page, 'completion-ready-390x844', true)
  await submit.click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'ارسال برای بررسی' })
    .click()
  await expect(
    page.getByRole('heading', { name: 'پرونده پزشکی شما ارسال شد.' }),
  ).toBeVisible()
  await expect(page.locator('.hf-med-review-events > li')).toHaveCount(4)
  await page.getByRole('link', { name: 'مشاهده اطلاعات ثبت‌شده' }).click()
  await expect(page.getByText('۱۶۸ سانتی‌متر', { exact: true })).toBeVisible()
  await expect(
    page.getByText('پاسخ تکمیلی ساختگی برای آزمون', { exact: true }),
  ).toBeVisible()
})

test('denied and expired sessions clear protected medical content', async ({
  page,
}) => {
  await openReturningSession(page)
  await show(page, 'denied')
  await expect(
    page.getByRole('heading', { name: 'این اطلاعات پرونده در دسترس نیست' }),
  ).toBeVisible()
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  await show(page, 'expired-session')
  await expect(page).toHaveURL(/\/auth$/)
  await expect(page.getByRole('textbox', { name: 'قد شما' })).toHaveCount(0)
})

for (const width of [320, 360, 390, 430, 768, 1280]) {
  test(`Group 09 fits ${width}px and retains 44px controls`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 })
    await openReturningSession(page)
    for (const [scenario, copy] of [
      ['consent', 'پذیرش و ادامه'],
      ['overview', 'وضعیت پرونده پزشکی'],
      ['intake', 'مرحله ۱ از ۴'],
      ['documents', 'کتابخانه مدارک من'],
      ['reviewing', 'پرونده پزشکی شما در حال بررسی است.'],
      ['request', 'موارد درخواستی'],
    ] as const) {
      await show(page, scenario)
      await expect(page.getByText(copy, { exact: true }).first()).toBeVisible()
      await verifyGeometry(page)
      if (scenario === 'request') {
        const toggle = page.locator('.hf-med-request-details > summary')
        expect((await toggle.boundingBox())?.height).toBeGreaterThanOrEqual(44)
      }
      if (scenario === 'intake' && width === 320)
        await shot(page, 'dynamic-intake-320x844')
      if (scenario === 'overview' && width === 1280)
        await shot(page, 'record-overview-1280x844')
    }
  })
}
