import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { openReturningSession } from './auth-helpers'

test.beforeEach(({ page }) => openReturningSession(page))

function navigation(page: Page) {
  return page.getByRole('navigation', { name: 'ناوبری اصلی' })
}

async function startScenario(page: Page, scenario: string) {
  await page.goto('/__navigation')
  await page
    .getByRole('combobox', { name: 'وضعیت نمونه' })
    .selectOption(scenario)
  await page.getByRole('link', { name: 'مشاهدهٔ پوسته' }).click()
  await expect(
    page.getByRole('heading', { name: 'سلام، سارا', level: 1 }),
  ).toBeVisible()
}

async function assertNavigationGeometry(page: Page, rightmost: string) {
  const visual = await navigation(page).evaluate((nav) => {
    const navRect = nav.getBoundingClientRect()
    const links = [...nav.querySelectorAll('a')]
      .map((link) => {
        const area = link.getBoundingClientRect()
        const label = link.querySelector('span')!
        const labelStyle = getComputedStyle(label)
        const icon = link.querySelector('svg')!.getBoundingClientRect()
        return {
          label: label.textContent,
          left: area.left,
          right: area.right,
          top: area.top,
          width: area.width,
          height: area.height,
          clipped:
            label.scrollWidth > label.clientWidth + 1 ||
            label.scrollHeight > label.clientHeight + 1,
          labelHeight: label.getBoundingClientRect().height,
          labelSize: labelStyle.fontSize,
          labelLineHeight: labelStyle.lineHeight,
          iconWidth: icon.width,
          iconTop: icon.top,
        }
      })
      .sort((a, b) => a.left - b.left)
    return {
      links,
      navLeft: navRect.left,
      navRight: navRect.right,
      navTop: navRect.top,
      navHeight: navRect.height,
      navRadius: getComputedStyle(nav).borderTopLeftRadius,
      bottomGap: window.innerHeight - navRect.bottom,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      rootFontSize: getComputedStyle(document.documentElement).fontSize,
    }
  })
  expect(visual.links.map(({ label }) => label)).toEqual([
    'حساب من',
    'آموزش',
    'خانه',
    'پیام‌ها',
    rightmost,
  ])
  const home = visual.links[2]!
  expect(
    Math.abs((home.left + home.right - visual.navLeft - visual.navRight) / 2),
  ).toBeLessThan(1)
  expect(Math.abs(home.width - home.height)).toBeLessThan(1)
  expect(home.top).toBeLessThan(visual.navTop)
  expect(
    visual.links.every(
      ({ width, height, clipped }) => width >= 44 && height >= 44 && !clipped,
    ),
  ).toBe(true)
  expect(
    visual.links.every(
      ({ left }, index) =>
        index === 0 || left >= visual.links[index - 1]!.right - 1,
    ),
  ).toBe(true)
  expect(visual.bottomGap).toBeGreaterThanOrEqual(12)
  expect(visual.scrollWidth).toBe(visual.clientWidth)

  if (
    [320, 390].includes(visual.clientWidth) &&
    visual.rootFontSize === '16px'
  ) {
    expect(visual.navLeft).toBe(8)
    expect(visual.clientWidth - visual.navRight).toBe(8)
    expect(visual.navHeight).toBe(64)
    expect(visual.navTop - home.top).toBe(8)
    expect([home.width, home.height]).toEqual([56, 56])
    expect(visual.navRadius).toBe('26px')
    expect(visual.bottomGap).toBe(12)
    expect(
      visual.links.every(
        ({ labelSize, labelLineHeight }) =>
          labelSize === '11px' && labelLineHeight === '16px',
      ),
    ).toBe(true)
    const regular = visual.links.filter((link) => link !== home)
    expect(
      regular.every(
        ({ iconWidth, iconTop }) =>
          iconWidth === 22 && iconTop === regular[0]!.iconTop,
      ),
    ).toBe(true)
    expect(home.iconWidth).toBe(24)
    if (rightmost === 'پزشکان و پکیج‌ها') {
      expect(regular.at(-1)?.labelHeight).toBe(32)
    }
  }
}

async function assertHeaderBrand(page: Page) {
  const brand = page.getByRole('banner').locator('.hf-header-brand')
  const images = await brand.locator('img').evaluateAll(async (nodes) => {
    const images = nodes as HTMLImageElement[]
    await Promise.all(images.map((image) => image.decode()))
    return images.map((image) => {
      const { x, width, height } = image.getBoundingClientRect()
      return {
        x,
        width,
        height,
        alt: image.alt,
        file: new URL(image.src).pathname.split('/').at(-1),
        naturalRatio: image.naturalWidth / image.naturalHeight,
      }
    })
  })
  expect(images.map(({ alt, file }) => [alt, file])).toEqual([
    ['', 'apple-icon.webp'],
    ['هیلفیت', 'healfit-logo.webp'],
  ])
  const [icon, wordmark] = images
  expect(icon!.x + icon!.width).toBeLessThan(wordmark!.x)
  expect(icon!.width).toBe(24)
  expect(icon!.height).toBe(24)
  expect(wordmark!.width / wordmark!.height).toBeCloseTo(
    wordmark!.naturalRatio,
    2,
  )
  await expect(brand).toHaveCSS('width', '104px')
}

for (const width of [320, 360, 390, 430, 768, 1280]) {
  test(
    'keeps canonical RTL geometry at ' + width + 'px',
    async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: 844 })
      await startScenario(page, 'no-subscription')
      await page.evaluate(() => document.fonts.ready)
      await expect(page.locator('html')).toHaveCSS('font-size', '16px')
      await assertNavigationGeometry(page, 'پزشکان و پکیج‌ها')
      const home = navigation(page).getByRole('link', { name: 'خانه' })
      await expect(home).toHaveAttribute('aria-current', 'page')
      await expect(home).toHaveCSS('background-color', 'rgb(215, 25, 53)')
      if (width === 320) {
        await assertHeaderBrand(page)
        await page.screenshot({
          path: testInfo.outputPath('narrow-320x844.png'),
        })
      }
      if (width === 1280) {
        const bounds = await navigation(page).boundingBox()
        expect(bounds?.width).toBeLessThan(640)
        await page.screenshot({
          path: testInfo.outputPath('desktop-1280x844.png'),
        })
      }
      if (width === 390) {
        await assertHeaderBrand(page)
        const doctors = navigation(page).getByRole('link', {
          name: 'پزشکان و پکیج‌ها',
        })
        await doctors.click()
        await expect(doctors).toHaveAttribute('aria-current', 'page')
        await expect(home).not.toHaveAttribute('aria-current')
        await expect(home).toHaveCSS('background-color', 'rgb(48, 48, 52)')
        await assertNavigationGeometry(page, 'پزشکان و پکیج‌ها')
        await page.screenshot({
          path: testInfo.outputPath('doctors-390x844.png'),
        })
        const session = await page.context().newCDPSession(page)
        await session.send('Emulation.setSafeAreaInsetsOverride', {
          insets: { bottom: 20 },
        })
        await expect(navigation(page)).toHaveCSS('bottom', '32px')
        await session.detach()
      }
    },
  )
}

test('captures active, account, care, shared and focused shells on the same fictional session', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await startScenario(page, 'active')
  await page.evaluate(() => document.fonts.ready)
  const nav = navigation(page)
  const bell = page.getByRole('link', { name: 'اعلان‌ها، ۳ اعلان خوانده‌نشده' })
  await expect(bell).toBeVisible()
  await assertNavigationGeometry(page, 'مراقبت من')
  await page.screenshot({
    path: testInfo.outputPath('home-active-390x844.png'),
  })

  const account = nav.getByRole('link', { name: 'حساب من' })
  await account.click()
  await expect(account).toHaveAttribute('aria-current', 'page')
  await expect(nav.locator('[aria-current="page"]')).toHaveCount(1)
  await page.screenshot({ path: testInfo.outputPath('account-390x844.png') })

  const care = nav.getByRole('link', { name: 'مراقبت من' })
  await care.click()
  await expect(care).toHaveAttribute('aria-current', 'page')
  await page.screenshot({ path: testInfo.outputPath('care-390x844.png') })

  await bell.click()
  await expect(page).toHaveURL(/\/notifications$/)
  await expect(nav.locator('[aria-current]')).toHaveCount(0)
  await page.screenshot({
    path: testInfo.outputPath('notifications-390x844.png'),
  })
  await page.getByRole('button', { name: 'بازگشت' }).click()
  await expect(care).toHaveAttribute('aria-current', 'page')

  await nav.getByRole('link', { name: 'پیام‌ها', exact: true }).click()
  await page.getByRole('link', { name: 'گفتگوی درمانی' }).click()
  await expect(
    page.getByRole('heading', { name: 'گفتگوی درمانی' }),
  ).toBeFocused()
  await expect(nav).toHaveCount(0)
  await page.screenshot({ path: testInfo.outputPath('focused-390x844.png') })
  await page.getByRole('button', { name: 'بازگشت' }).click()
  await expect(
    nav.getByRole('link', { name: 'پیام‌ها', exact: true }),
  ).toHaveAttribute('aria-current', 'page')
})

test('keeps mock and notification state separate and resets the tool selection on reload', async ({
  page,
}) => {
  await startScenario(page, 'expired-only')
  await navigation(page).getByRole('link', { name: 'حساب من' }).click()
  await page.getByRole('link', { name: 'سوابق اشتراک‌ها' }).click()
  await expect(
    page.getByRole('heading', { name: 'سوابق اشتراک‌ها' }),
  ).toBeVisible()
  await expect(
    navigation(page).getByRole('link', { name: 'حساب من' }),
  ).toHaveAttribute('aria-current', 'page')
  await expect(
    navigation(page).getByRole('link', { name: 'پزشکان و پکیج‌ها' }),
  ).toBeVisible()
  await page.reload()
  await navigation(page)
    .getByRole('link', { name: 'پیام‌ها', exact: true })
    .click()
  await expect(
    page.getByRole('link', {
      name: 'اعلان‌ها، ۳ اعلان خوانده‌نشده',
      exact: true,
    }),
  ).toBeVisible()
})

test('supports route focus, nested selection and browser Back and Forward', async ({
  page,
}) => {
  await page.goto('/')
  const nav = navigation(page)
  await nav.getByRole('link', { name: 'پیام‌ها', exact: true }).click()
  await page.getByRole('link', { name: 'پشتیبانی هیلفیت' }).click()
  await expect(
    page.getByRole('heading', { name: 'پشتیبانی هیلفیت' }),
  ).toBeFocused()
  await expect(
    nav.getByRole('link', { name: 'پیام‌ها', exact: true }),
  ).toHaveAttribute('aria-current', 'page')
  await page.goBack()
  await expect(page.getByRole('heading', { name: 'پیام‌ها' })).toBeFocused()
  await page.goForward()
  await expect(
    page.getByRole('heading', { name: 'پشتیبانی هیلفیت' }),
  ).toBeFocused()
  await page.getByRole('button', { name: 'بازگشت' }).click()
  await expect(page).toHaveURL(/\/messages$/)
})

test('uses safe, relevant fallbacks without an internal origin and preserves deferred education', async ({
  page,
}) => {
  await page.goto('/notifications')
  const back = page.getByRole('button', { name: 'بازگشت' })
  await expect(back.locator('svg')).toHaveCSS(
    'transform',
    'matrix(-1, 0, 0, 1, 0, 0)',
  )
  await back.click()
  await expect(
    page.getByRole('heading', { name: 'سلام، سارا', level: 1 }),
  ).toBeVisible()
  await page.goto('/account/orders')
  await back.click()
  await expect(page.getByRole('heading', { name: 'حساب من' })).toBeVisible()
  await navigation(page).getByRole('link', { name: 'آموزش' }).click()
  await expect(
    page.getByText('طراحی بصری بخش آموزش به مرحلهٔ بعدی طراحی موکول شده است.'),
  ).toBeVisible()
  await page.goto('/messages/unknown-path')
  await expect(
    page.getByRole('heading', { name: 'صفحه پیدا نشد' }),
  ).toBeVisible()
  await back.click()
  await expect(page).toHaveURL(/\/$/)
})

test('clears the fixed navigation after scroll, restores history and reflows on browser resize', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 340 })
  await startScenario(page, 'no-subscription')
  await navigation(page)
    .getByRole('link', { name: 'پیام‌ها', exact: true })
    .click()
  await page.addStyleTag({ content: 'html { font-size: 200% }' })
  await page.evaluate(() => document.fonts.ready)
  const historyRegion = page.getByRole('region', { name: 'گفتگوهای قبلی' })
  await expect(
    historyRegion.getByRole('link', { name: 'مشاهده گفتگو' }),
  ).toBeVisible()
  await assertNavigationGeometry(page, 'پزشکان و پکیج‌ها')

  const nav = navigation(page)
  await expect
    .poll(() =>
      nav.evaluate((element) => {
        const measured = parseFloat(
          getComputedStyle(element).getPropertyValue('--shell-nav-height'),
        )
        return Math.abs(measured - element.getBoundingClientRect().height)
      }),
    )
    .toBeLessThan(1)

  await page.evaluate(() =>
    window.scrollTo(0, document.documentElement.scrollHeight),
  )
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(0)
  const y = await page.evaluate(() => window.scrollY)
  const card = await historyRegion.boundingBox()
  const dock = await nav.boundingBox()
  expect(card!.y + card!.height).toBeLessThan(dock!.y)

  await nav.getByRole('link', { name: 'آموزش' }).click()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  await page.goBack()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(y)

  await page.setViewportSize({ width: 768, height: 700 })
  await assertNavigationGeometry(page, 'پزشکان و پکیج‌ها')
})

test('supports a visible keyboard skip link and primary navigation focus', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.getByRole('main')).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'پرش به محتوا' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
  await expect(page.getByRole('link', { name: 'مشاهده رژیم' })).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'مشاهده رژیم' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'پیام به تیم' })).toBeFocused()
  await page.keyboard.press('Tab')
  const rightmost = navigation(page).getByRole('link', {
    name: 'مراقبت من',
  })
  await expect(rightmost).toBeFocused()
  await expect(rightmost).toHaveCSS('outline-style', 'solid')
  await expect(rightmost).toHaveCSS('outline-width', '2px')
})
