import { mkdir } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { openReturningSession } from './auth-helpers'

const scenarioPath = '/__account-notification-scenarios'
const nav = (page: Page) =>
  page.getByRole('navigation', { name: 'ناوبری اصلی' })
const notices = (page: Page) => page.locator('.hf-notice-item')
const summary = (page: Page) => page.locator('.hf-notices-summary')
const unread = (page: Page) => page.locator('.hf-notice-item[data-unread]')
const save = (page: Page) =>
  page.getByRole('button', { name: 'ذخیره تغییرات', exact: true })

async function capture(page: Page, name: string, fullPage = false) {
  await mkdir('test-results/stage-12', { recursive: true })
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({
    path: 'test-results/stage-12/' + name + '.png',
    fullPage,
    animations: 'disabled',
  })
}

async function scenario(page: Page, value: string) {
  await page.goto(scenarioPath)
  await page.getByLabel('سناریوی حساب و اعلان').selectOption(value)
  await page.getByRole('button', { name: 'مشاهدهٔ سناریوی مرحله ۱۲' }).click()
}

test.use({ viewport: { width: 390, height: 844 } })
test.beforeEach(async ({ page }) => openReturningSession(page))

test('captures all four Group 13 and 14 screens and canonical navigation', async ({
  page,
}) => {
  await nav(page).getByRole('link', { name: 'حساب من' }).click()
  await expect(page.getByRole('heading', { name: 'سارا احمدی' })).toBeVisible()
  await expect(
    nav(page).getByRole('link', { name: 'حساب من' }),
  ).toHaveAttribute('aria-current', 'page')
  await capture(page, '13A-my-account-390x844')
  await capture(page, '13A-my-account-full', true)
  await page.getByRole('link', { name: 'ویرایش اطلاعات شخصی' }).click()
  await expect(save(page)).toBeDisabled()
  await expect(nav(page)).toHaveCount(0)
  await capture(page, '13B-edit-profile-390x844')
  await page.getByRole('button', { name: 'بازگشت' }).click()
  await page.getByRole('link', { name: 'حریم خصوصی و رضایت‌نامه‌ها' }).click()
  await expect(page.getByText('رضایت شما فعال است.')).toBeVisible()
  await expect(nav(page)).toHaveCount(0)
  await capture(page, '13C-privacy-consents-390x844')
  await capture(page, '13C-privacy-consents-full', true)
  await page.getByRole('button', { name: 'بازگشت' }).click()
  await expect(page.getByRole('heading', { name: 'سارا احمدی' })).toBeVisible()
  await page
    .getByRole('link', { name: 'اعلان‌ها، ۳ اعلان خوانده‌نشده' })
    .click()
  await expect(summary(page)).toContainText('۳ اعلان جدید')
  await expect(nav(page).locator('[aria-current]')).toHaveCount(0)
  await capture(page, '14A-notification-center-390x844')
  await capture(page, '14A-mixed-notifications-full', true)
  await page.getByRole('button', { name: 'بازگشت' }).click()
  await expect(page).toHaveURL(/\/account$/)
})

test('validates, saves and projects the same profile to Home while keeping mobile immutable', async ({
  page,
}) => {
  await nav(page).getByRole('link', { name: 'حساب من' }).click()
  await page.getByRole('link', { name: 'ویرایش اطلاعات شخصی' }).click()
  const firstName = page.getByRole('textbox', { name: 'نام', exact: true })
  await expect(firstName).toHaveValue('سارا')
  const mobile = page.getByRole('textbox', {
    name: 'شماره موبایل',
    exact: true,
  })
  await expect(mobile).toHaveValue('۰۹۱۲۳۴۵۶۷۸۹')
  await expect(mobile).toHaveAttribute('readonly', '')
  await firstName.fill(' ')
  await expect(page.getByText('نام خود را وارد کنید.')).toBeVisible()
  await expect(save(page)).toBeDisabled()
  await capture(page, '13B-profile-validation-error')
  await page.getByRole('button', { name: 'بازگشت' }).click()
  await expect(page.getByRole('dialog')).toContainText('تغییرات ذخیره نشده‌اند')
  await page.getByRole('button', { name: 'ادامه ویرایش' }).click()
  await expect(firstName).toHaveValue(' ')
  await firstName.fill('آوا')
  await page.getByRole('textbox', { name: 'نام خانوادگی' }).fill('')
  await save(page).click()
  await expect(page.getByText('تغییرات ذخیره شد.')).toBeVisible()
  await nav(page).getByRole('link', { name: 'خانه' }).click()
  await expect(page.getByRole('heading', { name: /آوا/ })).toBeVisible()
  await nav(page).getByRole('link', { name: 'حساب من' }).click()
  await expect(
    page.getByRole('heading', { name: 'آوا', exact: true }),
  ).toBeVisible()
  expect(
    await page.evaluate(() =>
      Object.values(sessionStorage).some((value) => value.includes('آوا')),
    ),
  ).toBe(false)
})

test('handles profile save failure, retry and browser Back without silently discarding', async ({
  page,
}) => {
  await scenario(page, 'profile-error')
  const name = page.getByRole('textbox', { name: 'نام', exact: true })
  await name.fill('مهسا')
  await save(page).click()
  await expect(page.getByRole('alert')).toContainText('ذخیره تغییرات انجام نشد')
  await expect(name).toHaveValue('مهسا')
  await capture(page, '13B-profile-save-failure', true)
  await page.evaluate(() => history.back())
  await expect(page.getByRole('dialog')).toContainText('تغییرات ذخیره نشده‌اند')
  await page.getByRole('button', { name: 'ادامه ویرایش' }).click()
  await save(page).click()
  await expect(page.getByRole('heading', { name: 'مهسا احمدی' })).toBeVisible()
})

test('uses existing support drafts for mobile recovery and deletion, with no automatic ticket', async ({
  page,
}) => {
  await scenario(page, 'account')
  await page
    .getByRole('button', { name: 'تغییر شماره موبایل', exact: true })
    .click()
  await page
    .getByRole('link', { name: 'درخواست تغییر شماره موبایل', exact: true })
    .click()
  await expect(page).toHaveURL(/\/messages\/support\/new$/)
  await expect(page.getByRole('textbox', { name: /عنوان/ })).toHaveValue(
    'تغییر شماره موبایل یا بازیابی حساب',
  )
  await expect(page.getByRole('radio', { name: /^سایر/ })).toBeChecked()
  await expect(
    page.getByRole('button', { name: 'ثبت درخواست', exact: true }),
  ).toBeDisabled()
  await page.getByRole('button', { name: 'بازگشت' }).click()
  await page.getByRole('link', { name: 'حریم خصوصی و رضایت‌نامه‌ها' }).click()
  await page
    .getByRole('link', { name: /درخواست حذف حساب از طریق پشتیبانی/ })
    .click()
  await expect(page.getByRole('textbox', { name: /عنوان/ })).toHaveValue(
    'درخواست حذف حساب',
  )
  await page
    .getByRole('textbox', { name: 'توضیحات درخواست' })
    .fill('درخواست ساختگی برای بررسی حساب')
  await page.getByRole('button', { name: 'ثبت درخواست', exact: true }).click()
  await expect(page.getByText('درخواست شما ثبت شد.')).toBeVisible()
})

test('opens versioned consent text and withdraws marketing with confirmation, keeping essential notices', async ({
  page,
}) => {
  await scenario(page, 'marketing')
  await page.getByRole('button', { name: /^قوانین استفاده/ }).click()
  await expect(page.getByRole('dialog')).toContainText('متن نمونهٔ نمایشی')
  await expect(page.getByRole('dialog')).toContainText('demo-terms-v2')
  await page.keyboard.press('Escape')
  await page
    .getByRole('button', { name: 'لغو رضایت بازاریابی', exact: true })
    .click()
  await capture(page, '13C-marketing-withdrawal-confirmation')
  await page.getByRole('button', { name: 'تأیید لغو رضایت' }).click()
  await expect(page.getByText('رضایت بازاریابی فعال نیست.')).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'لغو رضایت بازاریابی', exact: true }),
  ).toHaveCount(0)
  await expect(
    page.getByRole('button', { name: /قوانین استفاده.*پذیرفته شده/ }),
  ).toBeVisible()
  await capture(page, '13C-marketing-withdrawn', true)
  await page.getByRole('button', { name: 'بازگشت' }).click()
  await expect(
    page.getByRole('link', { name: 'اعلان‌ها، ۳ اعلان خوانده‌نشده' }),
  ).toBeVisible()
})

test('forces the existing registration reacceptance flow when the mandatory version changes', async ({
  page,
}) => {
  await scenario(page, 'new-version')
  await expect(page).toHaveURL(/\/onboarding\/consent$/)
  await expect(
    page.getByRole('heading', { name: 'نسخه جدید قوانین و حریم خصوصی' }),
  ).toBeVisible()
  await expect(page.getByRole('checkbox', { name: /بازاریابی/ })).toHaveCount(0)
  await page.getByRole('checkbox', { name: /قوانین استفاده/ }).check()
  await page.getByRole('button', { name: 'پذیرش و ادامه' }).click()
  await expect(page).toHaveURL(/\/account\/privacy$/)
  await expect(
    page.getByRole('button', { name: /قوانین استفاده.*پذیرفته شده/ }),
  ).toBeVisible()
})

test('captures logout warning and retains the unsent draft when the user stays', async ({
  page,
}) => {
  await scenario(page, 'logout')
  await page
    .getByRole('textbox', { name: 'پیام خود را بنویسید…' })
    .fill('پیش‌نویس ساختگی')
  await page.getByRole('button', { name: 'بازگشت' }).click()
  await nav(page).getByRole('link', { name: 'حساب من' }).click()
  await page.getByRole('button', { name: 'خروج از حساب' }).click()
  await expect(page.getByRole('dialog')).toContainText('پیش‌نویس ارسال‌نشده')
  await capture(page, '13A-logout-confirmation')
  await page.getByRole('button', { name: 'ماندن در حساب' }).click()
  await nav(page).getByRole('link', { name: 'پیام‌ها', exact: true }).click()
  await page.getByRole('link', { name: /ادامه گفتگو/ }).click()
  await expect(
    page.getByRole('textbox', { name: 'پیام خود را بنویسید…' }),
  ).toHaveValue('پیش‌نویس ساختگی')
})

test('filters notices and updates the shared bell without using the clinical counter', async ({
  page,
}) => {
  await nav(page).getByRole('link', { name: 'پیام‌ها', exact: true }).click()
  await page.getByRole('link', { name: /ادامه گفتگو/ }).click()
  await expect(
    page.getByRole('textbox', { name: 'پیام خود را بنویسید…' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'بازگشت' }).click()
  await page
    .getByRole('link', { name: 'اعلان‌ها، ۳ اعلان خوانده‌نشده' })
    .click()
  await page
    .getByRole('button', { name: 'خوانده‌نشده‌ها', exact: true })
    .click()
  await expect(notices(page)).toHaveCount(3)
  await capture(page, '14A-unread-filter')
  await notices(page).filter({ hasText: 'پیام جدید از تیم درمان' }).click()
  await expect(page).toHaveURL(/\/messages\/care\?subscription=demo-sub-01$/)
  await page.getByRole('button', { name: 'بازگشت' }).click()
  await expect(summary(page)).toContainText('۲ اعلان جدید')
  await expect(notices(page)).toHaveCount(2)
  await page.getByRole('button', { name: 'بازگشت' }).click()
  await expect(
    page.getByRole('link', { name: 'اعلان‌ها، ۲ اعلان خوانده‌نشده' }),
  ).toBeVisible()
})

test('shows empty history, no unread items, and network retry as distinct states', async ({
  page,
}) => {
  await scenario(page, 'empty')
  await expect(page.getByText('هنوز اعلانی ندارید')).toBeVisible()
  await capture(page, '14A-empty-notifications')
  await scenario(page, 'read')
  await expect(summary(page)).toContainText('اعلان خوانده‌نشده‌ای ندارید')
  await expect(notices(page).first()).toBeVisible()
  await expect(unread(page)).toHaveCount(0)
  await capture(page, '14A-all-read')
  await scenario(page, 'refresh-error')
  await expect(page.getByText('به‌روزرسانی اعلان‌ها انجام نشد.')).toBeVisible()
  await expect(summary(page)).toContainText('شمار اعلان‌ها در دسترس نیست')
  await page.getByRole('button', { name: 'تلاش مجدد' }).click()
  await expect(summary(page)).toContainText('۳ اعلان جدید')
})

test('retains the unread notice through a failed write and retries to an authorized ticket', async ({
  page,
}) => {
  await scenario(page, 'read-error')
  await notices(page).filter({ hasText: 'پاسخ جدید پشتیبانی' }).first().click()
  await expect(page.getByRole('alert')).toContainText(
    'ثبت خواندن اعلان انجام نشد',
  )
  await expect(summary(page)).toContainText('۳ اعلان جدید')
  await capture(page, '14A-read-update-failure')
  await page.getByRole('button', { name: 'تلاش مجدد' }).click()
  await expect(page).toHaveURL(/\/messages\/support\/ticket-hf-45821$/)
  await expect(
    page.getByRole('heading', { name: 'جزئیات درخواست پشتیبانی' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'بازگشت' }).click()
  await expect(summary(page)).toContainText('۲ اعلان جدید')
})

test('deduplicates an incoming producer event and excludes arrivals during mark-all', async ({
  page,
}) => {
  await scenario(page, 'incoming')
  await expect(summary(page)).toContainText('۴ اعلان جدید')
  await expect(
    notices(page).filter({ hasText: 'پیام جدید از تیم درمان' }),
  ).toHaveCount(2)
  await scenario(page, 'read-all-arrival')
  await expect(summary(page)).toContainText('۳ اعلان جدید')
  await page.getByRole('button', { name: 'خواندن همه اعلان‌ها' }).click()
  await expect(summary(page)).toContainText('۱ اعلان جدید')
  await expect(unread(page)).toHaveCount(1)
  await expect(unread(page)).toContainText('پیام جدید از تیم درمان')
})

test('keeps recalled and unauthorized destinations inside the safe center', async ({
  page,
}) => {
  await scenario(page, 'recalled')
  await notices(page)
    .filter({ hasText: 'نسخهٔ جدید برنامه غذایی آماده است' })
    .click()
  await expect(page.getByRole('alert')).toContainText(
    'مقصد این اعلان در دسترس نیست',
  )
  await expect(page).toHaveURL(/\/notifications$/)
  await capture(page, '14A-unavailable-destination')
  await scenario(page, 'unauthorized')
  await notices(page).filter({ hasText: 'پرداخت شما تأیید شد' }).click()
  await expect(page.getByRole('alert')).toContainText(
    'مقصد این اعلان در دسترس نیست',
  )
  await expect(page).toHaveURL(/\/notifications$/)
})

test('uses authorized session memory offline and refreshes on reconnect', async ({
  page,
}) => {
  await scenario(page, 'mixed')
  await expect(unread(page)).toHaveCount(3)
  await page.context().setOffline(true)
  await expect(
    page.getByText('آخرین بررسی موفق', { exact: false }),
  ).toBeVisible()
  await expect(unread(page).first()).toBeDisabled()
  await capture(page, '14A-offline-session-memory')
  await page.context().setOffline(false)
  await expect(
    page.getByText('آخرین بررسی موفق', { exact: false }),
  ).toHaveCount(0)
  await expect(unread(page).first()).toBeEnabled()
  await scenario(page, 'offline-empty')
  await expect(summary(page)).toContainText('شمار اعلان‌ها در دسترس نیست')
  await expect(notices(page)).toHaveCount(0)
  await expect(page.getByText('هنوز اعلانی ندارید')).toHaveCount(0)
})

test('opens the authorized period for the deterministic near-expiry reminder', async ({
  page,
}) => {
  await scenario(page, 'expiry-reminder')
  await expect(unread(page)).toHaveCount(1)
  await expect(page.getByRole('heading', { name: 'امروز' })).toBeVisible()
  await unread(page).filter({ hasText: 'دوره شما به پایان نزدیک است' }).click()
  await expect(page).toHaveURL(/\/care\/periods\/demo-sub-mahsa-current-01$/)
  await expect(page.getByRole('heading', { name: 'جزئیات دوره' })).toBeVisible()
})

test('keeps focus and bottom clearance with larger text and reduced motion', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 730 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.getByRole('link', { name: 'حساب من', exact: true }).click()
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '150%'
  })
  const logout = page.getByRole('button', { name: 'خروج از حساب' })
  await logout.focus()
  await expect(logout).toBeFocused()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  )
  await page.evaluate(() =>
    window.scrollTo(0, document.documentElement.scrollHeight),
  )
  const dock = await nav(page).boundingBox()
  const action = await logout.boundingBox()
  expect(action!.y + action!.height).toBeLessThan(dock!.y)
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(logout).toBeFocused()
})

for (const width of [320, 360, 390, 430, 768, 1280]) {
  test(
    'fits all four screens at ' + width + ' CSS px with 44 px controls',
    async ({ page }) => {
      await page.setViewportSize({ width, height: 844 })
      for (const [path, name] of [
        ['/account', 'account'],
        ['/account/profile', 'profile'],
        ['/account/privacy', 'privacy'],
        ['/notifications', 'notifications'],
      ]) {
        await page.goto(path!)
        await expect(page.locator('.hf-account, .hf-notices')).toBeVisible()
        if (name === 'notifications') await expect(unread(page)).toHaveCount(3)
        const badSizes = await page
          .locator('main :is(button, a[href], input:not([type=radio]), select)')
          .evaluateAll((controls) =>
            controls
              .filter((control) => {
                const { height, width } = control.getBoundingClientRect()
                return width > 0 && height > 0 && (width < 44 || height < 44)
              })
              .map((control) => control.textContent),
          )
        expect(badSizes).toEqual([])
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width)
        if (width === 320 || width === 1280)
          await capture(page, name + '-' + width + 'x844')
      }
    },
  )
}
