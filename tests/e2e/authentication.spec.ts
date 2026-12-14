import { expect, test, type Page } from '@playwright/test'
import { requestCode, verifyCode } from './auth-helpers'

const primaryNav = (page: Page) =>
  page.getByRole('navigation', { name: 'ناوبری اصلی' })
const otp = (page: Page) =>
  page.getByRole('textbox', { name: 'کد تأیید شش‌رقمی' })
const resend = (page: Page) =>
  page.getByRole('button', { name: 'ارسال مجدد کد' })

async function snapshot(page: Page, file: string) {
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({
    path: 'test-results/stage-04/' + file + '.png',
    animations: 'disabled',
  })
}

async function completeProfile(page: Page) {
  await page.getByRole('textbox', { name: 'نام', exact: true }).fill('سارا')
  await page.getByRole('radio', { name: 'کاهش وزن', exact: true }).check()
  await page.getByRole('button', { name: 'ذخیره و ادامه' }).click()
  await expect(page).toHaveURL(/\/onboarding\/consent$/)
}

async function expectNoOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    await page.evaluate(() => document.documentElement.clientWidth),
  )
  await expect(primaryNav(page)).toHaveCount(0)
  const invalidTargets = await page.locator('main').evaluate((main) =>
    [...main.querySelectorAll('button, .hf-control, .hf-choice')]
      .filter((element) => {
        const { left, right, width, height } = element.getBoundingClientRect()
        return (
          width < 44 ||
          height < 44 ||
          left < 0 ||
          right > document.documentElement.clientWidth
        )
      })
      .map((element) => element.className),
  )
  expect(invalidTargets).toEqual([])
}

test('registers a new user through all four screens, documents and mandatory-only consent', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.clock.install()
  await page.goto('/')
  await expect(page).toHaveURL(/\/auth$/)
  const send = page.getByRole('button', { name: 'دریافت کد تأیید' })
  await expect(send).toBeDisabled()
  await expectNoOverflow(page)
  await snapshot(page, '01-mobile-entry-390x844')

  await requestCode(page, '۰۹۱۲۰۰۰۰۰۰۰')
  await expect(page.getByText('۰۹۱۲۰۰۰۰۰۰۰', { exact: true })).toBeVisible()
  expect(await otp(page).getAttribute('autocomplete')).toBe('one-time-code')
  await expect(resend(page)).toBeDisabled()
  await expectNoOverflow(page)
  await snapshot(page, '02-otp-390x844')
  await page.getByRole('button', { name: 'ویرایش شماره موبایل' }).focus()
  await page.keyboard.press('Tab')
  await expect(otp(page)).toBeFocused()
  await expect(otp(page)).toHaveCSS('outline-style', 'solid')
  await expect(otp(page)).toHaveCSS('outline-offset', '-2px')
  await snapshot(page, '09-otp-focused-390x844')
  await verifyCode(page, '١٢٣۴۵۶')
  await expect(page.getByText('کد نادرست است', { exact: true })).toBeVisible()
  await expect(otp(page)).toBeFocused()
  await expect(otp(page)).toHaveAttribute('aria-invalid', 'true')
  await expect(otp(page)).toHaveCSS('outline-offset', '-2px')
  await snapshot(page, '03-otp-error-390x844')

  await otp(page).evaluate((element) => {
    const clipboardData = new DataTransfer()
    clipboardData.setData('text/plain', '۲۴۶٨١٠')
    element.dispatchEvent(
      new ClipboardEvent('paste', {
        clipboardData,
        bubbles: true,
        cancelable: true,
      }),
    )
  })
  await expect(otp(page)).toHaveValue('246810')
  await otp(page).press('ArrowLeft')
  await otp(page).press('Backspace')
  await expect(otp(page)).toHaveValue('24680')
  await otp(page).press('1')
  await expect(otp(page)).toHaveValue('246810')
  await page.getByRole('button', { name: 'تأیید و ادامه' }).click()
  await expect(page).toHaveURL(/\/onboarding\/profile$/)
  await expectNoOverflow(page)
  await snapshot(page, '04-profile-390x844')
  await page.getByRole('button', { name: 'ذخیره و ادامه' }).click()
  await expect(
    page.getByRole('textbox', { name: 'نام', exact: true }),
  ).toBeFocused()
  await expect(page.getByText('هدف اصلی خود را انتخاب کنید.')).toBeVisible()
  await page.getByRole('button', { name: 'تاریخ تولد' }).click()
  const date = page.getByRole('dialog', { name: 'انتخاب تاریخ تولد' })
  await date.getByLabel('سال').fill('۱۴۰۰')
  await date.getByLabel('ماه').fill('۱۲')
  await date.getByLabel('روز').fill('۳۰')
  await date.getByRole('button', { name: 'تأیید تاریخ' }).click()
  await expect(
    date.getByText('این تاریخ در تقویم شمسی معتبر نیست.'),
  ).toBeVisible()
  await date.getByLabel('سال').fill('۱۳۹۹')
  await date.getByRole('button', { name: 'تأیید تاریخ' }).click()
  await expect(date).toBeHidden()
  const birthDate = page.getByRole('button', { name: 'تاریخ تولد' })
  await expect(birthDate).toBeFocused()
  await expect(birthDate).toHaveText('۱۳۹۹/۱۲/۳۰')

  await completeProfile(page)
  await expectNoOverflow(page)
  await snapshot(page, '05-registration-consent-390x844')
  const complete = page.getByRole('button', { name: 'تکمیل ثبت‌نام' })
  const terms = page.getByRole('checkbox', { name: /قوانین استفاده/ })
  const privacy = page.getByRole('checkbox', { name: /سیاست حریم خصوصی/ })
  const marketing = page.getByRole('checkbox', { name: /بازاریابی/ })
  for (const option of [terms, privacy, marketing])
    await expect(option).not.toBeChecked()
  await marketing.check()
  await expect(complete).toBeDisabled()
  const document = page.getByRole('button', {
    name: 'قوانین استفاده',
    exact: true,
  })
  await document.click()
  await expect(page.getByRole('dialog')).toContainText('نسخهٔ ۲')
  await page.keyboard.press('Escape')
  await expect(document).toBeFocused()
  await expect(terms).not.toBeChecked()
  await terms.check()
  await expect(complete).toBeDisabled()
  await privacy.check()
  await terms.uncheck()
  await expect(complete).toBeDisabled()
  await terms.check()
  await marketing.uncheck()
  await expect(complete).toBeEnabled()
  await complete.click()
  await expect(page).toHaveURL(/\/$/)
  await expect(
    primaryNav(page).getByRole('link', { name: 'خانه' }),
  ).toHaveAttribute('aria-current', 'page')
  await expect(
    page.getByRole('heading', { name: 'سلام، سارا', level: 1 }),
  ).toBeVisible()
  await expect(
    page.getByRole('heading', { name: 'به هیل‌فیت خوش آمدید', level: 2 }),
  ).toBeVisible()
  await expect(page.getByRole('link', { name: 'مشاهده پزشکان' })).toBeVisible()
  await snapshot(page, '06-newly-onboarded-home-390x844')
})

test('returning user opens the intended protected URL and retains the session on reload', async ({
  page,
}) => {
  await page.goto('/account/orders')
  await expect(page).toHaveURL(/\/auth$/)
  await expect(
    page.getByRole('heading', { name: 'سفارش‌ها و پرداخت‌ها' }),
  ).toHaveCount(0)
  await requestCode(page, '+۹۸۹۱۲۳۴۵۶۷۸۹')
  await verifyCode(page)
  await expect(page).toHaveURL(/\/account\/orders$/)
  await page.reload()
  await expect(primaryNav(page)).toBeVisible()
  await expect(
    page.getByRole('heading', { name: 'سفارش‌ها و پرداخت‌ها' }),
  ).toBeVisible()
})

test('enforces cooldown, invalidates the first OTP after resend and handles expiry without waiting', async ({
  page,
}) => {
  await page.clock.install()
  await page.goto('/auth')
  await requestCode(page, '09123456789')
  await expect(resend(page)).toBeDisabled()
  await page.clock.fastForward(60_000)
  await expect(resend(page)).toBeEnabled()
  await resend(page).click()
  await expect(
    page
      .getByRole('status', { name: '' })
      .filter({ hasText: 'کد جدید در نمونه آماده است.' }),
  ).toBeVisible()
  await expect(resend(page)).toBeDisabled()
  await verifyCode(page, '246810')
  await expect(page.getByText('کد نادرست است', { exact: true })).toBeVisible()
  await page.clock.fastForward(120_000)
  await expect(
    page.getByText('کد منقضی شده؛ دوباره درخواست کنید'),
  ).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'تأیید و ادامه' }),
  ).toBeDisabled()
  await resend(page).click()
  await expect(
    page.getByText('سقف درخواست در این بازه پر شده است.'),
  ).toBeVisible()
  await verifyCode(page, '246812')
  await expect(primaryNav(page)).toBeVisible()
})

test('restores incomplete profile and cannot skip consent by direct link', async ({
  page,
}) => {
  await page.goto('/onboarding/consent')
  await expect(page).toHaveURL(/\/auth$/)
  await requestCode(page, '09120000002')
  await verifyCode(page)
  await expect(page).toHaveURL(/\/onboarding\/profile$/)
  await expect(
    page.getByRole('textbox', { name: 'نام', exact: true }),
  ).toHaveValue('سارا')
  await page.getByLabel('نام خانوادگی').fill('آزمایشی')
  await page.getByRole('button', { name: 'ذخیره و ادامه' }).click()
  await expect(page.getByText('هدف اصلی خود را انتخاب کنید.')).toBeVisible()
  await expect(page).toHaveURL(/\/onboarding\/profile$/)
  await page.goto('/onboarding/consent')
  await expect(page).toHaveURL(/\/onboarding\/profile$/)
  await page.goto('/messages')
  await expect(page).toHaveURL(/\/onboarding\/profile$/)
  await expect(page.getByLabel('نام خانوادگی')).toHaveValue('آزمایشی')
  await completeProfile(page)
  await page.goto('/account')
  await expect(page).toHaveURL(/\/onboarding\/consent$/)
  await expect(primaryNav(page)).toHaveCount(0)
})

test('requests acceptance for an outdated mandatory document only', async ({
  page,
}) => {
  await page.goto('/auth/verify')
  await expect(page).toHaveURL(/\/auth$/)
  await requestCode(page, '09120000003')
  await verifyCode(page)
  await expect(
    page.getByRole('heading', { name: 'نسخه جدید قوانین و حریم خصوصی' }),
  ).toBeVisible()
  await expect(page.getByRole('checkbox')).toHaveCount(1)
  await page.getByRole('checkbox', { name: /قوانین استفاده/ }).check()
  await page.getByRole('button', { name: 'پذیرش و ادامه' }).click()
  await expect(primaryNav(page)).toBeVisible()
})

test('expires the mock session while the page is open and keeps protected content hidden', async ({
  page,
}) => {
  await page.clock.install()
  await page.goto('/messages')
  await requestCode(page, '09120000007')
  await verifyCode(page)
  await expect(page).toHaveURL(/\/messages$/)
  await page.clock.fastForward(15_000)
  await expect(page.getByRole('alert')).toContainText('نشست شما منقضی شده است.')
  await expect(primaryNav(page)).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'پیام‌ها' })).toHaveCount(0)
})

test('keeps a restricted account outside protected routes and provides support', async ({
  page,
}) => {
  await page.goto('/auth')
  await requestCode(page, '09120000004')
  await verifyCode(page)
  await expect(page).toHaveURL(/\/auth\/restricted$/)
  await page.getByRole('button', { name: 'تماس با پشتیبانی' }).click()
  await expect(
    page.getByRole('dialog', { name: 'پشتیبانی هیلفیت' }),
  ).toBeVisible()
  await page.keyboard.press('Escape')
  await page.goto('/account/orders')
  await expect(page).toHaveURL(/\/auth\/restricted$/)
  await expect(primaryNav(page)).toHaveCount(0)
  await expect(page.getByRole('alert')).toContainText('حساب محدود شده')
})

test('recovers from SMS errors, permits phone correction and can sign out', async ({
  page,
}) => {
  await page.goto('/auth')
  const phone = page.getByLabel('شماره موبایل', { exact: true })
  await phone.fill('09120000005')
  await page.getByRole('button', { name: 'دریافت کد تأیید' }).click()
  await expect(page.getByRole('alert')).toContainText('ارسال ممکن نشد')
  await expect(phone).toHaveValue('09120000005')
  await requestCode(page, '09120000000')
  await page.getByRole('button', { name: 'ویرایش شماره موبایل' }).click()
  await expect(phone).toHaveValue('۰۹۱۲۰۰۰۰۰۰۰')
  await requestCode(page, '09123456789')
  await verifyCode(page)
  await primaryNav(page).getByRole('link', { name: 'حساب من' }).click()
  await page.getByRole('button', { name: 'خروج از حساب' }).click()
  await page.getByRole('button', { name: 'تأیید خروج' }).click()
  await page.reload()
  await expect(page).toHaveURL(/\/auth$/)
  await expect(primaryNav(page)).toHaveCount(0)
})

for (const width of [320, 360, 390, 430, 768, 1280]) {
  test('fits all auth forms at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/auth')
    await expect(page.getByLabel('شماره موبایل', { exact: true })).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    await expectNoOverflow(page)
    if (width === 1280) await snapshot(page, '08-desktop-1280x844')
    await requestCode(page, '09120000000')
    await expect(otp(page)).toBeVisible()
    await expectNoOverflow(page)
    if (width === 320) await snapshot(page, '07-narrow-320x844')
    await verifyCode(page)
    await expect(page).toHaveURL(/\/onboarding\/profile$/)
    await expect(
      page.getByRole('textbox', { name: 'نام', exact: true }),
    ).toBeVisible()
    await expectNoOverflow(page)
    if (width === 320) {
      await page.setViewportSize({ width, height: 410 })
      const save = page.getByRole('button', { name: 'ذخیره و ادامه' })
      await save.focus()
      await expect(save).toBeInViewport()
      await expectNoOverflow(page)
      await page.setViewportSize({ width, height: 844 })
    }
    await completeProfile(page)
    await expect(
      page.getByRole('checkbox', { name: /قوانین استفاده/ }),
    ).toBeVisible()
    await expectNoOverflow(page)
    await expect(
      page.getByRole('button', { name: 'تکمیل ثبت‌نام' }),
    ).toBeDisabled()
  })
}
