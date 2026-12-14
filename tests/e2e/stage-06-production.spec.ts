import { expect, test } from '@playwright/test'
import { openReturningSession, requestCode, verifyCode } from './auth-helpers'
import {
  capture,
  cards,
  directory,
  mahsa,
  nav,
  nazanin,
  packageOne,
  packageTwo,
  referralForm,
  referralStatus,
  registerFreeAccount,
  verifyGeometry,
} from './stage-06-helpers'

test.use({ viewport: { width: 390, height: 844 } })

test('guests can browse public catalog and full doctor details while private routes go to login', async ({
  page,
}) => {
  await page.goto(directory)
  await expect(cards(page)).toHaveCount(3)
  await expect(nav(page).locator('[aria-current=page]')).toHaveCount(1)
  await expect(
    nav(page).getByRole('link', { name: 'پزشکان و پکیج‌ها' }),
  ).toHaveAttribute('aria-current', 'page')
  await expect(
    nav(page).getByRole('link', { name: 'خانه' }),
  ).not.toHaveAttribute('aria-current', 'page')
  await expect(cards(page).getByRole('link')).toHaveCount(3)
  await capture(page, '18-guest-directory-390x844')

  await page
    .getByRole('link', { name: 'مشاهده پروفایل دکتر نازنین شریفی' })
    .click()
  await expect(page).toHaveURL(new RegExp(nazanin + '$'))
  await expect(page.getByText('ظرفیت تکمیل', { exact: true })).toBeVisible()
  await expect(page.getByText('پکیج عمومی در دسترس نیست')).toBeVisible()
  await capture(page, '13-full-capacity-profile-390x844')
  await page.goto(mahsa + '/packages/unknown')
  await expect(
    page.getByText('این پکیج در حال حاضر در دسترس نیست'),
  ).toBeVisible()
  for (const route of [
    '/account',
    '/account/orders',
    '/account/subscriptions',
    '/care/medical-record',
    '/messages/care',
    '/education',
    referralForm,
    referralStatus,
    referralForm + '/recommendations',
  ]) {
    await page.goto(route)
    await expect(page).toHaveURL(/\/auth$/)
  }
})

test('guest checkout preserves the package and version through login without creating an order', async ({
  page,
}) => {
  await page.goto(packageOne)
  await expect(page.getByText('۱٬۲۵۰٬۰۰۰ تومان').first()).toBeVisible()
  await page.getByRole('link', { name: 'ورود برای ادامهٔ خرید' }).click()
  await expect(page).toHaveURL(/\/auth$/)
  await requestCode(page, '09123456789')
  await verifyCode(page)
  await expect(page).toHaveURL(
    new RegExp(packageOne + '/checkout\\?version=v1$'),
  )
  await expect(page.getByRole('heading', { name: 'خلاصهٔ سفارش' })).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'ادامه برای تأیید سفارش' }),
  ).toBeVisible()
  await expect(page.getByText('سفارش شما ثبت شد')).toHaveCount(0)
  await expect(page.locator('a[href*="/account/orders/payment"]')).toHaveCount(
    0,
  )
  await expect(page.getByText('۱٬۲۵۰٬۰۳۷ تومان')).toHaveCount(0)
  await expect(nav(page)).toHaveCount(0)
  await page.goto('/account/orders')
  await expect(page.getByText('هنوز سفارشی ثبت نکرده‌اید')).toBeVisible()
  await page.goto(packageOne + '/checkout?version=old')
  await expect(
    page.getByText(
      'نسخهٔ پکیج تغییر کرده است. شرایط نسخهٔ فعلی را دوباره بررسی کنید.',
    ),
  ).toBeVisible()
  await page.getByRole('link', { name: 'بازبینی جزئیات پکیج' }).click()
  await expect(page).toHaveURL(new RegExp(packageOne + '$'))
})

test('keyboard search, filter draft, clearing and back preserve directory results', async ({
  page,
}) => {
  await page.goto(directory + '?view=suggested')
  await expect(cards(page)).toHaveCount(3)
  const search = page.getByRole('textbox', { name: 'جست‌وجوی پزشک' })
  await search.fill('  مهسا رضايي ')
  await expect(cards(page)).toHaveCount(1)
  await expect(cards(page).first()).toContainText('دکتر مهسا رضایی')
  const filters = page.getByRole('button', { name: /فیلترها/ })
  await filters.focus()
  await page.keyboard.press('Enter')
  const sheet = page.getByRole('dialog', { name: 'فیلتر پزشکان' })
  await sheet.getByLabel('حوزه تخصصی').selectOption('athletes')
  await page.keyboard.press('Escape')
  await expect(filters).toBeFocused()
  await expect(cards(page)).toHaveCount(1)
  await page.getByRole('button', { name: 'پاک کردن جست‌وجو' }).click()
  await page.getByRole('button', { name: 'تغذیه ورزشی', exact: true }).click()
  await expect(cards(page)).toHaveCount(1)
  await expect(cards(page).first()).toContainText('دکتر آرمان صادقی')
  await capture(page, '11-filtered-directory-390x844')
  await page
    .getByRole('link', { name: 'مشاهده پروفایل دکتر آرمان صادقی' })
    .click()
  const back = page.getByRole('button', { name: 'بازگشت', exact: true })
  await back.click()
  await expect(
    page.getByRole('button', { name: 'تغذیه ورزشی', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
  await expect(cards(page)).toHaveCount(1)
  await filters.click()
  await sheet.getByLabel('حوزه تخصصی').selectOption('diabetes')
  await sheet.getByRole('button', { name: 'اعمال فیلترها' }).click()
  await expect(page.getByText('پزشکی با این فیلترها پیدا نشد')).toBeVisible()
  await expect(cards(page)).toHaveCount(0)
  await capture(page, '12-empty-filter-results-390x844')
  await page.getByRole('button', { name: 'نمایش همه پزشکان' }).click()
  await expect(cards(page)).toHaveCount(3)
})

test('the public profile and both package pages render canonical amounts and configured terms', async ({
  page,
}) => {
  await page.goto(mahsa)
  const portrait = page.locator('main img').first()
  await expect(portrait).toHaveAttribute('src', /portrait-mahsa-reference/)
  await expect(page.getByText('دکتری تخصصی علوم تغذیه')).toBeVisible()
  await expect(page.getByText('نمونه نمایشی', { exact: false })).toBeVisible()
  await expect(page.getByText('۹ تا ۱۷', { exact: true })).toBeVisible()
  await expect(page.getByText('۲۴ ساعت کاری')).toHaveCount(0)
  await expect(
    page.getByText('نمایش محتوای آموزشی در این نسخه در دسترس نیست.'),
  ).toBeVisible()
  await page.getByRole('link', { name: 'جزئیات دوره تغذیه ۳۰ روزه' }).click()
  await expect(page).toHaveURL(new RegExp(packageOne + '$'))
  await expect(page.locator('main .hf-package-hero img')).toHaveAttribute(
    'src',
    /portrait-mahsa-reference/,
  )
  for (const value of [
    '۱ برنامه غذایی',
    '۲ نوبت اصلاح رژیم',
    'گفتگوی درمانی درون‌برنامه‌ای',
    '۲۴ ساعت کاری',
  ]) {
    await expect(
      page.getByText(value, { exact: value !== '۲۴ ساعت کاری' }),
    ).toBeVisible()
  }
  await expect(
    page.getByText(/۱۴ روز پس از تأیید پرداخت تکمیل نشود/),
  ).toBeVisible()
  await expect(page.getByText(/۳ و ۱ روز پیش از شروع خودکار/)).toBeVisible()
  await expect(
    page.getByText(/سیاست بازپرداخت در انتظار تأیید است/),
  ).toBeVisible()
  await page.goto(packageTwo)
  await expect(page.getByText('۲٬۳۰۰٬۰۰۰ تومان').first()).toBeVisible()
  await expect(page.getByText('۲ برنامه غذایی', { exact: true })).toBeVisible()
  await expect(
    page.getByText('۴ نوبت اصلاح رژیم', { exact: true }),
  ).toBeVisible()
  await expect(page.getByText('زمان پاسخ اعلام نشده است.')).toBeVisible()
})

test('free account submits once, reopens from Home, survives reload and is isolated after logout', async ({
  page,
}) => {
  await registerFreeAccount(page)
  await page.getByRole('link', { name: 'کمک در انتخاب' }).click()
  await expect(page).toHaveURL(new RegExp(referralForm + '$'))
  await expect(nav(page)).toHaveCount(0)
  const submit = page.getByRole('button', { name: 'ثبت درخواست راهنمایی' })
  await submit.click()
  await expect(page.getByRole('radio', { name: 'کاهش وزن' })).toBeFocused()
  await page.getByRole('radio', { name: 'کاهش وزن' }).check()
  await page.getByLabel('شرایط خاص').fill('متن آزمون محرمانه')
  await page.getByRole('radio', { name: 'تفاوتی ندارد' }).check()
  await submit.evaluate((button: HTMLButtonElement) => {
    button.form?.requestSubmit(button)
    button.form?.requestSubmit(button)
  })
  await expect(
    page.getByText('درخواست شما ثبت شد', { exact: true }),
  ).toBeVisible()
  const requestUrl = new URL(page.url())
  expect(requestUrl.pathname).toBe(referralStatus)
  expect(requestUrl.searchParams.get('referral')).toMatch(/^ref-/)
  expect(requestUrl.searchParams.size).toBe(1)
  const stored = await page.evaluate(() =>
    JSON.parse(
      sessionStorage.getItem(
        'healfit:fictional-referral:v1:demo-onboarding-user-01',
      ) ?? '[]',
    ),
  )
  expect(stored).toEqual([
    { id: requestUrl.searchParams.get('referral'), status: 'registered' },
  ])
  await page.reload()
  await expect(
    page.getByText('درخواست شما ثبت شد', { exact: true }),
  ).toBeVisible()
  await page.getByRole('link', { name: 'بازگشت به خانه' }).click()
  await page.getByRole('link', { name: 'مشاهده وضعیت' }).click()
  await expect(page).toHaveURL(requestUrl.toString())
  await nav(page).getByRole('link', { name: 'حساب من' }).click()
  await page.getByRole('button', { name: 'خروج از حساب' }).click()
  await page.getByRole('button', { name: 'تأیید خروج' }).click()
  await expect(page).toHaveURL(/\/auth$/)
  await requestCode(page, '09123456789')
  await verifyCode(page)
  await expect(page).toHaveURL(/\/account$/)
  await nav(page).getByRole('link', { name: 'خانه' }).click()
  await expect(page.getByText('دکتر نیلوفر احمدی')).toBeVisible()
  await page.goto(requestUrl.pathname + requestUrl.search)
  await expect(
    page.getByText('درخواست ارجاع در دسترس نیست', { exact: true }),
  ).toBeVisible()
  await expect(
    page.getByText(requestUrl.searchParams.get('referral') ?? 'missing'),
  ).toHaveCount(0)
})

for (const width of [320, 360, 390, 430, 768, 1280]) {
  test(
    'catalog and referral controls fit at ' + width + ' pixels',
    async ({ page }) => {
      await page.setViewportSize({ width, height: 844 })
      await registerFreeAccount(page)
      await page.getByRole('link', { name: 'مشاهده پزشکان' }).click()
      await expect(cards(page)).toHaveCount(3)
      await verifyGeometry(page)
      if (width === 390 || width === 320 || width === 1280)
        await capture(
          page,
          (width === 390 ? '01' : width === 320 ? '07' : '09') +
            '-directory-' +
            width +
            'x844',
        )
      await cards(page).first().getByRole('link').click()
      await expect(page.getByText('دکتری تخصصی علوم تغذیه')).toBeVisible()
      await verifyGeometry(page)
      if (width === 390) {
        await capture(page, '02-doctor-profile-390x844')
        await capture(page, '02B-doctor-profile-full-390', true)
      }
      await page
        .getByRole('link', { name: 'جزئیات دوره تغذیه ۳۰ روزه' })
        .click()
      await expect(
        page.getByRole('link', { name: 'ادامهٔ ثبت سفارش' }),
      ).toBeVisible()
      await verifyGeometry(page)
      const refund = page.getByText(/سیاست بازپرداخت در انتظار/)
      await refund.scrollIntoViewIfNeeded()
      await page.evaluate(() =>
        window.scrollTo(0, document.documentElement.scrollHeight),
      )
      const purchase = page.locator('.hf-purchase-bar')
      expect(
        (await refund.boundingBox())!.y + (await refund.boundingBox())!.height,
      ).toBeLessThan((await purchase.boundingBox())!.y)
      if (width === 390 || width === 1280)
        await capture(
          page,
          (width === 390 ? '03' : '10') + '-package-' + width + 'x844',
        )
      if (width === 390) await capture(page, '03B-package-full-390', true)
      await page.goto(referralForm)
      await page.getByRole('radio', { name: 'کاهش وزن' }).check()
      await page.getByRole('radio', { name: 'تفاوتی ندارد' }).check()
      await verifyGeometry(page)
      if (width === 390 || width === 320)
        await capture(
          page,
          (width === 390 ? '04' : '08') + '-referral-form-' + width + 'x844',
        )
      if (width === 390) await capture(page, '04B-referral-form-full-390', true)
    },
  )
}

test('scenario tooling is excluded from production and cannot change catalog responses', async ({
  page,
}) => {
  await page.goto('/doctors?scenario=full-package')
  await expect(cards(page)).toHaveCount(3)
  await expect(page.locator('a[href*="__doctor-scenarios"]')).toHaveCount(0)
  await openReturningSession(page)
  await page.goto('/__doctor-scenarios')
  await expect(
    page.getByRole('heading', { name: 'صفحه پیدا نشد' }),
  ).toBeVisible()
  await expect(
    page.getByRole('combobox', { name: 'سناریوی نمونه' }),
  ).toHaveCount(0)
})
