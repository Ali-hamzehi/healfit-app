import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { openReturningSession } from './auth-helpers'
import { nav, verifyGeometry } from './stage-06-helpers'

test.use({ viewport: { width: 390, height: 844 } })

const tool = '/__nutrition-scenarios'
const library = '/care/nutrition-plan'
const canvas = (page: Page) => page.locator('canvas.hf-nut-pdf-page:visible')
const current = (page: Page) => page.locator('.hf-nut-current')

async function show(page: Page, scenario: string) {
  await page.goto(tool)
  await page.getByLabel('سناریوی برنامهٔ غذایی').selectOption(scenario)
  await page.getByRole('button', { name: 'باز کردن سناریوی برنامه' }).click()
  await expect(page).toHaveURL(/\/care/)
}

async function shot(page: Page, name: string, fullPage = false) {
  await page.mouse.move(0, 0)
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(
      [...document.images].map((image) =>
        image.decode().catch(() => undefined),
      ),
    )
    window.scrollTo(0, 0)
  })
  await page.screenshot({
    path: 'test-results/stage-10/' + name + '.png',
    animations: 'disabled',
    fullPage,
    style: fullPage
      ? '.hf-bottom-nav { position: static; inline-size: calc(100% - 2 * var(--nav-edge-inset)); } .hf-app-shell[data-has-nav] .hf-app-main { padding-block-end: 1rem; }'
      : undefined,
  })
}

async function fill(
  page: Page,
  text = 'توضیح ساختگی برای آزمون ثبت.\nاین سطر باید حفظ شود.',
) {
  await page.getByRole('radio', { name: 'سفر', exact: true }).check()
  await page.getByRole('textbox', { name: /توضیحات شما/ }).fill(text)
  return text
}

test('10A shows the canonical Mahsa fixture, scoped versions and balances in Care navigation', async ({
  page,
}) => {
  await openReturningSession(page)
  await show(page, 'library')
  await expect(current(page)).toContainText('دکتر مهسا رضایی')
  await expect(current(page)).toContainText('نسخهٔ ۲')
  await expect(current(page)).toContainText('۲۸ آذر ۱۴۰۵')
  await expect(current(page)).toContainText('۱۵ دی ۱۴۰۵')
  await expect(current(page)).toContainText('PDF')
  await expect(page.locator('.hf-nut-balances')).toContainText(
    '۱ از ۲ باقی‌مانده',
  )
  await expect(page.locator('.hf-nut-balances')).toContainText(
    '۰ از ۱ باقی‌مانده',
  )
  await expect(page.getByText('نسخهٔ موقت در حافظه')).toHaveCount(0)
  await expect(nav(page).locator('[aria-current="page"]')).toHaveText(
    'مراقبت من',
  )
  await expect(
    nav(page).getByRole('link', { name: 'خانه' }),
  ).not.toHaveAttribute('aria-current')
  await shot(page, '10A-plan-library-390x844')
  await shot(page, '10A-plan-library-full', true)
  await page
    .getByRole('region', { name: 'نسخه‌های قبلی' })
    .getByRole('link', { name: 'مشاهده', exact: true })
    .click()
  await expect(canvas(page)).toBeVisible()
  await expect(
    page.getByRole('heading', { name: /برنامهٔ غذایی نسخهٔ ۱/ }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'بازگشت', exact: true }).click()
  await expect(page).toHaveURL(
    new RegExp(library + '\\?subscription=demo-sub-mahsa-current-01$'),
  )
  await expect(current(page)).toContainText('نسخهٔ ۲')
})

test('10B renders real PDF pages, zooms, and exports identical original bytes without spending balance', async ({
  page,
}) => {
  await openReturningSession(page)
  await show(page, 'pdf')
  await expect(nav(page)).toHaveCount(0)
  await expect(canvas(page)).toBeVisible()
  const pixels = () =>
    canvas(page).evaluate((element: HTMLCanvasElement) => {
      const bytes = element
        .getContext('2d')!
        .getImageData(0, 0, element.width, element.height).data
      let dark = 0
      let vertical = 0
      for (let index = 0; index < bytes.length; index += 20) {
        if (bytes[index]! < 180 && bytes[index + 3]! > 0) {
          dark++
          vertical += Math.floor(index / (element.width * 4))
        }
      }
      return { dark, vertical, width: element.width }
    })
  const first = await pixels()
  expect(first.dark).toBeGreaterThan(200)
  const previous = page.getByRole('button', { name: 'صفحهٔ قبل' })
  const next = page.getByRole('button', { name: 'صفحهٔ بعد' })
  const zoom = page.getByLabel('درصد بزرگ‌نمایی')
  const fitted = await zoom.textContent()
  await expect(previous).toBeDisabled()
  await expect(page.locator('.hf-nut-pagination')).toContainText('صفحهٔ ۱ از ۳')
  await shot(page, '10B-pdf-viewer-390x844')
  await next.click()
  await expect(canvas(page)).toHaveAttribute('aria-label', 'صفحهٔ ۲ سند PDF')
  expect(await pixels()).not.toEqual(first)
  await shot(page, '10B-pdf-page-2')
  await page.getByRole('button', { name: 'بزرگ‌نمایی', exact: true }).click()
  await expect(canvas(page)).toBeVisible()
  expect((await pixels()).width).toBeGreaterThan(first.width)
  await expect(zoom).not.toHaveText(fitted!)
  await shot(page, '10B-pdf-enlarged')
  await page.getByRole('button', { name: 'کوچک‌نمایی' }).click()
  await page.getByRole('button', { name: 'متناسب با عرض' }).click()
  await expect(zoom).toHaveText(fitted!)
  await next.click()
  await expect(canvas(page)).toHaveAttribute('aria-label', 'صفحهٔ ۳ سند PDF')
  await expect(next).toBeDisabled()
  await previous.click()
  await expect(canvas(page)).toHaveAttribute('aria-label', 'صفحهٔ ۲ سند PDF')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'دانلود فایل', exact: true }).click()
  const exported = await download
  expect(exported.suggestedFilename()).toBe('healfit-sample.pdf')
  expect(await readFile(await exported.path())).toEqual(
    await readFile('src/mocks/nutrition-assets/sample-plan.pdf'),
  )
  await page.getByRole('button', { name: 'بازگشت', exact: true }).click()
  await expect(page.locator('.hf-nut-balances')).toContainText(
    '۱ از ۲ باقی‌مانده',
  )
})

test('renders PNG and JPEG without page controls and revokes temporary image content on exit', async ({
  page,
}) => {
  await openReturningSession(page)
  await show(page, 'image')
  const image = page.getByRole('img', { name: 'تصویر سند برنامهٔ غذایی' })
  await expect(image).toBeVisible()
  await expect
    .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0)
  await expect(page.getByText('PNG', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'صفحهٔ بعد' })).toHaveCount(0)
  const blobUrl = await image.getAttribute('src')
  expect(blobUrl).toMatch(/^blob:/)
  await shot(page, '10B-single-image-viewer')
  await page.getByRole('button', { name: 'بازگشت', exact: true }).click()
  await expect(image).toHaveCount(0)
  expect(
    await page.evaluate(
      async (url) =>
        fetch(url!).then(
          () => false,
          () => true,
        ),
      blobUrl,
    ),
  ).toBe(true)
  await show(page, 'jpeg')
  await expect
    .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0)
  await expect(page.getByText('JPEG', { exact: true })).toBeVisible()
})

test('10C and 10D preserve the actual reason, multiline payload and the unchanged balance', async ({
  page,
}) => {
  await openReturningSession(page)
  await show(page, 'form')
  await expect(page.getByRole('radio')).toHaveCount(4)
  await expect(page.getByRole('radio', { checked: true })).toHaveCount(0)
  const input = page.getByRole('textbox', { name: /توضیحات شما/ })
  await expect(input).toHaveValue('')
  const submit = page.getByRole('button', { name: 'ثبت درخواست اصلاح' })
  await expect(submit).toBeDisabled()
  await verifyGeometry(page)
  await shot(page, '10C-revision-request-390x844')
  const explanation = await fill(page)
  await expect(submit).toBeEnabled()
  await submit.evaluate((button: HTMLButtonElement) => {
    button.click()
    button.click()
  })
  await expect(
    page.getByRole('heading', { name: 'درخواست اصلاح رژیم شما ثبت شد.' }),
  ).toBeVisible()
  await expect(page.locator('.hf-nut-request-detail')).toContainText('سفر')
  expect(await page.locator('[data-explanation] dd').textContent()).toBe(
    explanation,
  )
  await expect(page.locator('.hf-nut-request-detail')).toContainText('نسخهٔ ۲')
  await expect(page.locator('.hf-nut-result-balance')).toContainText(
    '۱ از ۲ باقی‌مانده',
  )
  expect(page.url()).not.toContain(encodeURIComponent(explanation))
  await shot(page, '10D-revision-status-390x844')
  await page.getByRole('button', { name: 'بازگشت', exact: true }).click()
  await expect(page.getByRole('link', { name: 'مشاهدهٔ وضعیت' })).toHaveCount(1)
})

test('recovers the exact form draft after a known failure and reconciles uncertain registration once', async ({
  page,
}) => {
  await openReturningSession(page)
  await show(page, 'error')
  const explanation = await fill(page)
  const submit = page.getByRole('button', { name: 'ثبت درخواست اصلاح' })
  await submit.click()
  await expect(page.getByRole('alert')).toContainText(
    'ارتباط با سرویس برقرار نشد.',
  )
  await expect(page.getByRole('radio', { name: 'سفر' })).toBeChecked()
  await expect(page.getByRole('textbox', { name: /توضیحات شما/ })).toHaveValue(
    explanation,
  )
  await shot(page, '10C-revision-submission-error', true)
  await submit.click()
  await expect(
    page.getByRole('heading', { name: 'درخواست اصلاح رژیم شما ثبت شد.' }),
  ).toBeVisible()
  await show(page, 'uncertain')
  await fill(page)
  await submit.click()
  await expect(page.getByRole('alert')).toContainText(
    'نتیجهٔ ثبت هنوز مشخص نیست',
  )
  await expect(
    page.getByRole('heading', { name: 'درخواست اصلاح رژیم شما ثبت شد.' }),
  ).toHaveCount(0)
  page.once('dialog', (dialog) => void dialog.accept())
  await page.getByRole('button', { name: 'بازگشت', exact: true }).click()
  await expect(page.getByRole('link', { name: 'مشاهدهٔ وضعیت' })).toHaveCount(0)
  await page.getByRole('link', { name: 'بررسی وضعیت ثبت' }).click()
  await page.getByRole('button', { name: 'بررسی وضعیت ثبت' }).click()
  await expect(
    page.getByRole('heading', { name: 'درخواست اصلاح رژیم شما ثبت شد.' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'بازگشت', exact: true }).click()
  await expect(page.getByRole('link', { name: 'مشاهدهٔ وضعیت' })).toHaveCount(1)
})

test('publication resolves the linked request, changes revision balance and agrees across Home and My Care', async ({
  page,
}) => {
  await openReturningSession(page)
  await show(page, 'first')
  await expect(page.getByText('اشتراک فعال', { exact: true })).toBeVisible()
  await expect(
    page.getByRole('link', { name: /برنامه غذایی من.*نسخهٔ ۱/ }),
  ).toBeVisible()
  await nav(page).getByRole('link', { name: 'خانه' }).click()
  await expect(page.locator('.hf-home-plan')).toContainText('نسخهٔ ۱')
  await show(page, 'revised')
  await expect(
    page.getByRole('heading', { name: 'نتیجهٔ درخواست اصلاح منتشر شده است.' }),
  ).toBeVisible()
  await expect(
    page.getByText('درخواست شما برای بررسی به تیم درمان ارسال شده است.'),
  ).toHaveCount(0)
  await expect(page.locator('.hf-nut-request-detail')).toContainText('نسخهٔ ۲')
  await expect(page.locator('.hf-nut-result-balance')).toContainText(
    '۰ از ۲ باقی‌مانده',
  )
  await shot(page, '10D-revision-published')
  await page.getByRole('link', { name: 'بازگشت به مراقبت من' }).click()
  await expect(
    page.getByRole('link', { name: /برنامه غذایی من.*نسخهٔ ۳/ }),
  ).toBeVisible()
  await nav(page).getByRole('link', { name: 'خانه' }).click()
  await expect(page.locator('.hf-home-plan')).toContainText('نسخهٔ ۳')
  await page.locator('.hf-home-plan a').click()
  await expect(current(page)).toContainText('نسخهٔ ۳')
  await expect(
    page.getByText('سهمیه تمام شده؛ با تیم درمان در میان بگذارید.'),
  ).toBeVisible()
  await expect(
    page.getByRole('link', { name: 'درخواست اصلاح رژیم' }),
  ).toHaveCount(0)
  await expect(
    page.getByRole('button', { name: 'درخواست اصلاح رژیم' }),
  ).toBeDisabled()
  await shot(page, '10A-exhausted-entitlement', true)
  await show(page, 'correction')
  await expect(page.locator('.hf-nut-result-balance')).toContainText(
    '۱ از ۲ باقی‌مانده',
  )
})

test('keeps historical access, hides recalled versions and handles missing documents', async ({
  page,
}) => {
  await openReturningSession(page)
  await show(page, 'historical')
  await page
    .getByRole('link', { name: /برنامه‌های غذایی|برنامه غذایی/ })
    .click()
  await expect(page.getByText('برنامهٔ فعلی در دسترس نیست')).toBeVisible()
  await expect(page.getByRole('link', { name: /درخواست اصلاح/ })).toHaveCount(0)
  await page.getByRole('link', { name: 'مشاهده', exact: true }).first().click()
  await expect(canvas(page)).toBeVisible()
  await shot(page, '10B-historical-plan')
  await show(page, 'recalled')
  await expect(page.getByText('این نسخه از دسترس خارج شده است.')).toBeVisible()
  await expect(current(page)).toHaveCount(0)
  await expect(
    page.getByRole('region', { name: 'نسخه‌های قبلی' }),
  ).toContainText('نسخهٔ ۱')
  await expect(
    page.getByRole('region', { name: 'نسخه‌های قبلی' }),
  ).not.toContainText('نسخهٔ ۲')
  await shot(page, '10A-recalled-plan')
  await show(page, 'missing')
  await expect(current(page)).toContainText('فایل در دسترس نیست')
  await expect(page.getByRole('link', { name: 'مشاهدهٔ برنامه' })).toHaveCount(0)
  await shot(page, '10A-unavailable-document')
})

test('revalidates downloaded access, recovers a reference and presents an offline copy only when usable', async ({
  page,
  context,
}) => {
  await openReturningSession(page)
  await show(page, 'expired-reference')
  await expect(canvas(page)).toBeVisible()
  await show(page, 'download-error')
  await expect(canvas(page)).toBeVisible()
  await page.getByRole('button', { name: 'دانلود فایل' }).click()
  await expect(page.getByRole('alert')).toContainText(
    'ارتباط با سرویس برقرار نشد.',
  )
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'تلاش مجدد برای دانلود' }).click()
  await download
  await show(page, 'offline-empty')
  await expect(
    page.getByText('نسخه‌ای برای مشاهده در حالت آفلاین در دسترس نیست.'),
  ).toBeVisible()
  await expect(canvas(page)).toHaveCount(0)
  await shot(page, '10B-offline-no-copy')
  await show(page, 'offline-copy')
  await expect(canvas(page)).toBeVisible()
  try {
    await context.setOffline(true)
    await expect(page.getByText('نمایش نسخهٔ موقت در حالت آفلاین')).toBeVisible()
    await expect(page.getByText(/آخرین همگام‌سازی تأییدشده/)).toBeVisible()
    await expect(
      page.getByRole('button', { name: 'دانلود فایل' }),
    ).toBeDisabled()
    await expect(canvas(page)).toBeVisible()
    await shot(page, '10B-offline-memory-copy')
    await page.getByRole('button', { name: 'بازگشت', exact: true }).click()
    await expect(page.getByText(/نسخهٔ موقت در حافظه/)).toBeVisible()
    await page.getByRole('link', { name: 'مشاهدهٔ برنامه', exact: true }).click()
    await expect(page.getByText('نمایش نسخهٔ موقت در حالت آفلاین')).toBeVisible()
    await expect(canvas(page)).toBeVisible()
  } finally {
    await context.setOffline(false)
  }
  await expect(page.getByText('نمایش نسخهٔ موقت در حالت آفلاین')).toHaveCount(0)
  await expect(canvas(page)).toBeVisible()
})

test('keeps library, form, viewer and focused navigation usable at all requested widths', async ({
  page,
}) => {
  await openReturningSession(page)
  await show(page, 'library')
  await expect(current(page)).toBeVisible()
  const view = page.getByRole('link', { name: 'مشاهدهٔ برنامه', exact: true })
  for (const width of [320, 360, 390, 430, 768, 1280]) {
    await page.setViewportSize({ width, height: 844 })
    await verifyGeometry(page)
    const capture = width === 320 || width === 1280
    if (capture) await shot(page, '10A-layout-' + width)
    await view.click()
    await expect(canvas(page)).toBeVisible()
    await verifyGeometry(page)
    if (capture) await shot(page, '10B-layout-' + width)
    await page.getByRole('button', { name: 'بازگشت', exact: true }).click()
    await expect(current(page)).toBeVisible()
    await page.getByRole('link', { name: 'درخواست اصلاح رژیم' }).click()
    await expect(page.getByRole('radio')).toHaveCount(4)
    await verifyGeometry(page)
    if (capture) await shot(page, '10C-layout-' + width)
    await page.getByRole('button', { name: 'بازگشت', exact: true }).click()
    await expect(current(page)).toBeVisible()
  }
  await show(page, 'pending')
  await expect(
    page.getByRole('heading', { name: 'درخواست اصلاح رژیم شما ثبت شد.' }),
  ).toBeVisible()
  for (const width of [320, 360, 390, 430, 768, 1280]) {
    await page.setViewportSize({ width, height: 844 })
    await verifyGeometry(page)
    if (width === 320 || width === 1280) await shot(page, '10D-layout-' + width)
  }
})
