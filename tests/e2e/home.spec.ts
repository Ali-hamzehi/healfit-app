import { expect, test, type Page } from '@playwright/test'
import { openReturningSession } from './auth-helpers'

const nav = (page: Page) =>
  page.getByRole('navigation', { name: 'ناوبری اصلی' })
const primary = (page: Page) => page.locator('[data-home-primary]')
const primaryPlan = (page: Page) =>
  page.getByRole('link', { name: 'مشاهده رژیم' })
const team = (page: Page) => page.getByRole('link', { name: 'پیام به تیم' })

async function preview(page: Page, scenario: string, condition = 'ready') {
  await page.goto('/__home-scenarios')
  await page
    .getByRole('combobox', { name: 'وضعیت خانه', exact: true })
    .selectOption(scenario)
  await page
    .getByRole('combobox', { name: 'وضعیت فنی یا دادهٔ نمونه' })
    .selectOption(condition)
  await page.getByRole('button', { name: 'مشاهدهٔ خانه' }).click()
  await expect(page).toHaveURL(/\/$/)
}

async function capture(page: Page, name: string) {
  await page.mouse.move(0, 0)
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(
      [...document.images].map((image) =>
        image.decode().catch(() => undefined),
      ),
    )
  })
  await page.screenshot({
    path: 'test-results/stage-05/' + name + '.png',
    animations: 'disabled',
  })
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await openReturningSession(page)
})

const cases = [
  {
    id: 'newly-onboarded',
    shot: '01-newly-onboarded-390x844',
    heading: 'به هیل‌فیت خوش آمدید',
    primary: 'مشاهده پزشکان',
    to: '/doctors',
    target: 'پزشکان و پکیج‌ها',
    secondary: ['کمک در انتخاب', '/doctors/referral'],
  },
  {
    id: 'free',
    shot: '02-free-390x844',
    heading: 'پزشکان مناسب هدف شما',
    primary: 'پزشکان پیشنهادی',
    to: '/doctors?view=suggested',
    target: 'پزشکان و پکیج‌ها',
    secondary: ['محتوای رایگان', '/education?view=free'],
  },
  {
    id: 'awaiting-recommendation',
    shot: '03-awaiting-recommendation-390x844',
    heading: 'درخواست شما در حال بررسی است',
    primary: 'مشاهده وضعیت',
    to: '/doctors/referral/status?referral=ref-demo-01',
    target: 'وضعیت درخواست معرفی پزشک',
  },
  {
    id: 'unpaid',
    shot: '04-unpaid-390x844',
    heading: 'سفارش منتظر پرداخت است',
    primary: 'مشاهدهٔ سفارش',
    to: '/account/orders/payment?order=HF-140509-0231',
    target: 'جزئیات سفارش و پرداخت',
    secondary: ['لغو', '/account/orders/cancel?order=HF-140509-0231'],
  },
  {
    id: 'payment-review',
    shot: '05-payment-review-390x844',
    heading: 'پرداخت شما در حال بررسی است',
    primary: 'مشاهده جزئیات',
    to: '/account/orders/details?order=HF-140509-0231',
    target: 'جزئیات سفارش و پرداخت',
  },
  {
    id: 'incomplete-record',
    shot: '06-incomplete-record-390x844',
    heading: 'برای شروع، پرونده را کامل کنید',
    primary: 'ادامه تکمیل پرونده',
    to: '/care/medical-record?record=demo-home-intake-01',
    target: 'تکمیل پرونده پزشکی',
    care: true,
  },
  {
    id: 'awaiting-plan',
    shot: '07-awaiting-plan-390x844',
    heading: 'پزشک در حال آماده‌سازی برنامه شماست',
    primary: 'شروع آموزش هفته اول',
    to: '/education?view=first-week&content=demo-home-week-one',
    target: 'آموزش',
    care: true,
  },
  {
    id: 'near-expiry',
    shot: '09-near-expiry-390x844',
    heading: 'دوره شما ۳ روز دیگر تمام می‌شود',
    primary: 'تمدید',
    to: '/care/renewal?subscription=demo-sub-01',
    target: 'تمدید دوره',
    secondary: [
      'مشاهده سوابق',
      '/account/subscriptions?subscription=demo-sub-01',
    ],
    care: true,
    team: true,
  },
  {
    id: 'expired',
    shot: '09-expired-390x844',
    heading: 'دوره شما تمام شد',
    primary: 'تمدید',
    to: '/care/renewal?subscription=demo-sub-01',
    target: 'تمدید دوره',
    secondary: [
      'مشاهده سوابق',
      '/account/subscriptions?subscription=demo-sub-01',
    ],
  },
]

for (const state of cases) {
  test(`shows ${state.id} with one primary and opens its destination`, async ({
    page,
  }) => {
    await preview(page, state.id)
    await expect(
      page.getByRole('heading', { name: state.heading, level: 2 }),
    ).toBeVisible()
    await expect(primary(page)).toHaveCount(1)
    await expect(primary(page)).toHaveText(state.primary)
    await expect(primary(page)).toHaveAttribute('href', state.to)
    await expect(nav(page).getByRole('link').first()).toHaveText(
      state.care ? 'مراقبت من' : 'پزشکان و پکیج‌ها',
    )
    await expect(nav(page).getByRole('link', { name: 'خانه' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    if (state.id === 'incomplete-record') {
      const progress = page.getByRole('progressbar', {
        name: 'تکمیل پرونده پزشکی',
      })
      await expect(progress).toHaveAttribute('value', '2')
      await expect(progress).toHaveAttribute('max', '5')
      await expect(progress).toHaveAttribute('aria-valuetext', '۲ از ۵')
      await expect(progress).toHaveCSS('direction', 'rtl')
      await expect(page.getByText('۲ از ۵')).toBeVisible()
    } else {
      await expect(page.getByRole('progressbar')).toHaveCount(0)
    }
    await expect(primaryPlan(page)).toHaveCount(0)
    await expect(team(page)).toHaveCount(state.team ? 1 : 0)
    if (state.secondary) {
      await expect(
        page.getByRole('link', { name: state.secondary[0], exact: true }),
      ).toHaveAttribute('href', state.secondary[1]!)
    }
    if (state.id === 'unpaid') {
      await expect(page.getByText('۱٬۲۵۰٬۰۳۷ تومان')).toBeVisible()
      await expect(page.getByText('HF-140509-0231')).toHaveAttribute(
        'dir',
        'ltr',
      )
    } else {
      await expect(
        page.getByRole('link', { name: 'لغو', exact: true }),
      ).toHaveCount(0)
    }
    if (state.id === 'free') {
      await expect(page.getByText('هدف ثبت‌شده')).toBeVisible()
      await expect(page.getByText('کاهش وزن')).toBeVisible()
    }
    if (state.id === 'awaiting-recommendation')
      await expect(page.getByText('ref-demo-01')).toBeVisible()
    if (state.id === 'payment-review') {
      await expect(page.getByText('HF-140509-0231')).toBeVisible()
      await expect(
        page.getByRole('link', { name: 'مشاهدهٔ سفارش', exact: true }),
      ).toHaveCount(0)
    }
    if (state.id === 'awaiting-plan') {
      await expect(page.getByText('دکتر نیلوفر احمدی')).toBeVisible()
      await expect(
        page.getByText('آموزش هفتهٔ اول در این نسخه هنوز در دسترس نیست.'),
      ).toBeVisible()
    }
    const currentPlan = page.getByRole('link', {
      name: 'برنامهٔ فعلی',
      exact: true,
    })
    if (state.id === 'near-expiry') {
      await expect(currentPlan).toHaveAttribute(
        'href',
        '/care/nutrition-plan?plan=demo-plan-01&subscription=demo-sub-01',
      )
    } else {
      await expect(currentPlan).toHaveCount(0)
    }
    await capture(page, state.shot)

    await page.setViewportSize({ width: 320, height: 844 })
    const cardLayout = await primary(page).evaluate((action) => {
      const content = action.closest('.hf-hero-content')!
      const targets = [...content.querySelectorAll('a')].map((link) =>
        link.getBoundingClientRect(),
      )
      return {
        noOverflow:
          document.documentElement.scrollWidth ===
          document.documentElement.clientWidth,
        fullWidth:
          Math.abs(
            action.getBoundingClientRect().width -
              content.getBoundingClientRect().width,
          ) < 1,
        hasTouchTargets: targets.every(
          ({ width, height }) => width >= 44 && height >= 44,
        ),
      }
    })
    expect(cardLayout).toEqual({
      noOverflow: true,
      fullWidth: true,
      hasTouchTargets: true,
    })
    if (state.id === 'near-expiry') {
      await currentPlan.click()
      await expect(
        page.getByRole('heading', { name: 'برنامه غذایی من', level: 1 }),
      ).toBeVisible()
      await page.goBack()
      await expect(team(page)).toBeVisible()
    }

    await primary(page).click()
    await expect(
      page.getByRole('heading', { name: state.target, level: 1 }),
    ).toBeVisible()
    if (state.id === 'newly-onboarded' || state.id === 'free') {
      await expect(
        page.getByRole('link', { name: 'مشاهده پروفایل دکتر مهسا رضایی' }),
      ).toBeVisible()
    } else if (state.id === 'awaiting-recommendation') {
      await expect(
        page.getByRole('heading', { name: 'درخواست شما در حال بررسی است' }),
      ).toBeVisible()
      await expect(page.getByText('ref-demo-01', { exact: true })).toBeVisible()
    } else if (state.id === 'unpaid' || state.id === 'payment-review') {
      await expect(
        page.getByRole('heading', { name: 'نمونهٔ قدیمی سفارش' }),
      ).toBeVisible()
      await expect(
        page.getByText('HF-140509-0231', { exact: true }),
      ).toBeVisible()
    } else if (state.id === 'near-expiry' || state.id === 'expired') {
      await expect(
        page.getByRole('heading', {
          name: 'نسخهٔ قابل خرید این پکیج در دسترس نیست',
        }),
      ).toBeVisible()
      await expect(
        page.getByRole('main').getByRole('link', { name: 'پزشکان و پکیج‌ها' }),
      ).toBeVisible()
    } else if (state.id === 'incomplete-record') {
      await expect(
        page.getByRole('heading', { name: 'وضعیت پرونده پزشکی' }),
      ).toBeVisible()
      await expect(
        page.getByRole('link', { name: /مدارک پزشکی من/ }),
      ).toBeVisible()
    } else {
      await expect(
        page.getByRole('heading', { name: 'نمای موقت' }),
      ).toBeVisible()
    }
    await expect(page).toHaveURL(
      (url) => url.pathname + url.search === state.to,
    )
    await page.goBack()
    await expect(primary(page)).toHaveText(state.primary)
  })
}

for (const width of [320, 360, 390, 430, 768, 1280]) {
  test(`reflows the active Home at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await expect(primaryPlan(page)).toBeVisible()
    await expect(
      page.getByRole('heading', { name: 'سلام، سارا', level: 1 }),
    ).toBeVisible()
    await expect(page.getByText('روز ۱۲ از ۳۰ — برنامه فعلی')).toBeVisible()
    await expect(page.getByText('۱۸ روز باقی‌مانده')).toBeVisible()
    await expect(page.getByText('۱۸ آذر ۱۴۰۵')).toBeVisible()
    await expect(
      page.getByText('۲ پیام خوانده‌نشده', { exact: true }),
    ).toHaveCount(1)
    await expect(
      page.getByRole('link', { name: 'اعلان‌ها، ۳ اعلان خوانده‌نشده' }),
    ).toBeVisible()
    await expect(primary(page)).toHaveCount(1)
    await expect(page.getByRole('progressbar')).toHaveAttribute(
      'aria-valuetext',
      '۴۰٪ از مدت دوره سپری شده',
    )

    if ([320, 390, 430, 1280].includes(width)) {
      await capture(page, '08-active-' + width + 'x844')
    }

    const dimensions = await page.evaluate(() => {
      const { clientWidth, scrollWidth } = document.documentElement
      const hero = document
        .querySelector('.hf-home-subscription')!
        .getBoundingClientRect()
      const plan = document
        .querySelector('.hf-home-plan')!
        .getBoundingClientRect()
      const strip = document
        .querySelector('.hf-home-communication')!
        .getBoundingClientRect()
      const actions = [...document.querySelectorAll('.hf-home a')].map(
        (link) => {
          const { left, right, width, height } = link.getBoundingClientRect()
          return { left, right, width, height }
        },
      )
      const home = document
        .querySelector('[data-destination="home"]')!
        .getBoundingClientRect()
      return {
        clientWidth,
        scrollWidth,
        hero: hero.toJSON(),
        plan: plan.toJSON(),
        strip: strip.toJSON(),
        actions,
        center: home.left + home.width / 2,
      }
    })
    expect(dimensions.scrollWidth).toBe(dimensions.clientWidth)
    expect(dimensions.center).toBeCloseTo(width / 2, 0)
    expect(dimensions.hero.height).toBeGreaterThanOrEqual(224)
    expect(dimensions.plan.height).toBeGreaterThanOrEqual(212)
    expect(dimensions.strip.height).toBeGreaterThanOrEqual(64)
    expect(dimensions.plan.top - dimensions.hero.bottom).toBeCloseTo(12, 0)
    expect(dimensions.strip.top - dimensions.plan.bottom).toBeCloseTo(12, 0)
    expect(
      dimensions.actions.every(
        (action) =>
          action.width >= 44 &&
          action.height >= 44 &&
          action.left >= 0 &&
          action.right <= width,
      ),
    ).toBe(true)
    if (width === 390) {
      expect(dimensions.hero.x).toBeCloseTo(16, 0)
      expect(dimensions.hero.width).toBeCloseTo(358, 0)
    }
    if (width === 1280) {
      const image = page.locator('.hf-home-plan-image img')
      const asset = await image.evaluate((img: HTMLImageElement) => ({
        renderedWidth: img.getBoundingClientRect().width,
        renderedHeight: img.getBoundingClientRect().height,
        nativeWidth: img.naturalWidth,
        nativeHeight: img.naturalHeight,
      }))
      expect(asset.renderedWidth).toBeLessThanOrEqual(asset.nativeWidth)
      expect(asset.renderedHeight).toBeLessThanOrEqual(asset.nativeHeight)
    }

    await page.evaluate(() =>
      window.scrollTo(0, document.documentElement.scrollHeight),
    )
    const strip = await page.locator('.hf-home-communication').boundingBox()
    const dock = await nav(page)
      .getByRole('link', { name: 'خانه' })
      .boundingBox()
    expect(strip!.y + strip!.height).toBeLessThan(dock!.y)
  })
}

test('paints exactly 40% from the right with distinct fill and track and one label', async ({
  page,
}) => {
  await expect(primaryPlan(page)).toBeVisible()
  const bar = page.getByRole('progressbar')
  await expect(bar).toHaveAttribute('value', '12')
  await expect(bar).toHaveAttribute('max', '30')
  await expect(bar).toHaveCSS('direction', 'rtl')
  const screenshot = await bar.screenshot()
  const pixels = await page.evaluate(async (data) => {
    const image = new Image()
    image.src = 'data:image/png;base64,' + data
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = image.height
    const context = canvas.getContext('2d')!
    context.drawImage(image, 0, 0)
    const row = context.getImageData(
      0,
      Math.floor(image.height / 2),
      image.width,
      1,
    ).data
    const red = Array.from(
      { length: image.width },
      (_, x) => row[x * 4]! > 200 && row[x * 4 + 1]! < 105,
    )
    function luminanceAt(x: number) {
      return [0.2126, 0.7152, 0.0722].reduce((luminance, weight, channel) => {
        const value = row[x * 4 + channel]! / 255
        const linear =
          value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
        return luminance + weight * linear
      }, 0)
    }
    return {
      width: image.width,
      height: image.height,
      fill: red.filter(Boolean).length,
      left: red[10],
      right: red.at(-10),
      contrast:
        (luminanceAt(image.width - 10) + 0.05) / (luminanceAt(10) + 0.05),
    }
  }, screenshot.toString('base64'))
  expect(pixels.height).toBe(10)
  expect(pixels.width).toBeCloseTo(326, 0)
  expect(Math.abs(pixels.fill - pixels.width * 0.4)).toBeLessThan(3)
  expect(pixels.left).toBe(false)
  expect(pixels.right).toBe(true)
  expect(pixels.contrast).toBeGreaterThanOrEqual(3)
  await expect(
    page.getByText('۴۰٪ از مدت دوره سپری شده', { exact: true }),
  ).toHaveCount(1)
  await expect(page.getByRole('link', { name: /نیلوفر/ })).toHaveCount(0)
})

test('preserves the plan and conversation IDs, navigation history and unread status', async ({
  page,
}) => {
  await primaryPlan(page).click()
  await expect(page).toHaveURL(
    /\/care\/nutrition-plan\?plan=demo-plan-01&subscription=demo-sub-01$/,
  )
  await expect(
    page.getByRole('heading', { name: 'برنامه غذایی من', level: 1 }),
  ).toBeVisible()
  await page.getByRole('link', { name: 'مشاهدهٔ برنامه', exact: true }).click()
  await expect(page).toHaveURL(
    /\/care\/nutrition-plan\/view\/demo-plan-01\?subscription=demo-sub-01$/,
  )
  await expect(page.locator('canvas:visible')).toBeVisible()
  await expect(nav(page)).toHaveCount(0)
  await page.getByRole('button', { name: 'بازگشت' }).click()
  await page.getByRole('button', { name: 'بازگشت' }).click()
  await expect(page.getByText('۲ پیام خوانده‌نشده')).toBeVisible()
  await team(page).click()
  await expect(page).toHaveURL(
    /\/messages\/care\?conversation=demo-conv-01&subscription=demo-sub-01$/,
  )
  await expect(
    page.getByText('این گفتگو جایگزین اورژانس نیست — ۱۱۵'),
  ).toBeVisible()
  await expect(
    page.getByRole('textbox', { name: 'پیام خود را بنویسید…' }),
  ).toBeVisible()
  await page.goBack()
  await expect(page.getByText('پیام خوانده‌نشده‌ای ندارید')).toBeVisible()
})

test('links to authorized expiry history and leaves general support reachable', async ({
  page,
}) => {
  await preview(page, 'expired')
  await expect(team(page)).toHaveCount(0)
  await page.getByRole('link', { name: 'مشاهده سوابق' }).click()
  await expect(
    page.getByRole('heading', { name: 'سوابق اشتراک‌ها' }),
  ).toBeVisible()
  await nav(page).getByRole('link', { name: 'پیام‌ها', exact: true }).click()
  await page.getByRole('link', { name: 'پشتیبانی هیلفیت' }).click()
  await expect(
    page.getByRole('heading', { name: 'پشتیبانی هیلفیت' }),
  ).toBeVisible()
})

test('keeps cancellation at a safe destination and hides it when denied', async ({
  page,
}) => {
  await preview(page, 'unpaid')
  await page.getByRole('link', { name: 'لغو', exact: true }).click()
  await expect(
    page.getByText(
      'عملیات لغو سفارش در این مرحله در دسترس نیست. سفارش تغییری نکرده است.',
    ),
  ).toBeVisible()
  await page.goBack()
  await expect(primary(page)).toHaveText('مشاهدهٔ سفارش')
  await preview(page, 'unpaid', 'denied-cancellation')
  await expect(primary(page)).toHaveText('مشاهدهٔ سفارش')
  await expect(
    page.getByRole('link', { name: 'لغو', exact: true }),
  ).toHaveCount(0)
})

test('uses the shell during loading with no premature primary action', async ({
  page,
}) => {
  await preview(page, 'active', 'loading')
  await expect(page.getByRole('status')).toHaveText('در حال بارگذاری')
  await expect(nav(page).getByRole('link', { name: 'مراقبت من' })).toBeVisible()
  await expect(primary(page)).toHaveCount(0)
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  await capture(page, '10-loading-390x844')
})

test('refreshes without replacing valid content with skeletons', async ({
  page,
}) => {
  await preview(page, 'active', 'refreshing')
  await expect(primaryPlan(page)).toBeVisible()
  await page.evaluate(() => window.dispatchEvent(new Event('online')))
  await expect(page.getByRole('status')).toHaveText('در حال به‌روزرسانی')
  await expect(primary(page)).toHaveCount(1)
  await expect(page.getByRole('progressbar')).toHaveCount(1)
  await expect(page.getByRole('status')).toHaveCount(0)
})

test('replaces the resolved business state and navigation on refresh', async ({
  page,
}) => {
  await preview(page, 'payment-review', 'resolved-after-refresh')
  await expect(primary(page)).toHaveText('مشاهده جزئیات')
  await expect(
    nav(page).getByRole('link', { name: 'پزشکان و پکیج‌ها' }),
  ).toBeVisible()
  await page.evaluate(() => window.dispatchEvent(new Event('online')))
  await expect(primaryPlan(page)).toBeVisible()
  await expect(primary(page)).toHaveCount(1)
  await expect(nav(page).getByRole('link', { name: 'مراقبت من' })).toBeVisible()
})

test('recovers from a network failure on retry', async ({ page }) => {
  await preview(page, 'active', 'network')
  await expect(
    page.getByRole('heading', { name: 'ارتباط برقرار نشد. دوباره تلاش کنید.' }),
  ).toBeVisible()
  await expect(primary(page)).toHaveCount(0)
  await capture(page, '11-network-error-390x844')
  await page.getByRole('button', { name: 'تلاش مجدد' }).click()
  await expect(primaryPlan(page)).toBeVisible()
})

test('keeps the subscription and plan during a partial messaging failure', async ({
  page,
}) => {
  await preview(page, 'active', 'partial')
  await expect(page.getByText('اطلاعات این بخش در دسترس نیست')).toBeVisible()
  await expect(page.getByText('تعداد پیام‌ها در دسترس نیست')).toBeVisible()
  await expect(primaryPlan(page)).toBeVisible()
  await expect(team(page)).toBeVisible()
  await page.getByRole('button', { name: 'تلاش مجدد' }).click()
  await expect(page.getByText('۲ پیام خوانده‌نشده')).toBeVisible()
})

test('handles offline without cache and reconnects in the ordinary account', async ({
  page,
  context,
}) => {
  await expect(primaryPlan(page)).toBeVisible()
  await context.setOffline(true)
  await expect(
    page.getByText('آفلاین هستید و اطلاعات ذخیره‌شده‌ای در دسترس نیست'),
  ).toBeVisible()
  await expect(primary(page)).toHaveCount(0)
  await expect(page.getByText('دکتر نیلوفر احمدی')).toHaveCount(0)
  await context.setOffline(false)
  await expect(primaryPlan(page)).toBeVisible()
})

test('shows simulated authorized cached metadata with no actionable cached content', async ({
  page,
}) => {
  await preview(page, 'active', 'cached')
  await expect(
    page.getByText('آفلاین — آخرین به‌روزرسانی ۱۸ آذر ۱۴۰۵'),
  ).toBeVisible()
  await expect(page.getByText('۱۸ روز باقی‌مانده')).toBeVisible()
  await expect(page.getByText('۲ پیام خوانده‌نشده')).toBeVisible()
  await expect(primary(page)).toHaveCount(0)
  await expect(team(page)).toHaveCount(0)
  await page.evaluate(() => window.dispatchEvent(new Event('online')))
  await expect(primaryPlan(page)).toBeVisible()
})

for (const condition of [
  'missing-plan',
  'unauthorized-plan',
  'recalled-plan',
]) {
  test(`hides the plan date and action for ${condition}`, async ({ page }) => {
    await preview(page, 'active', condition)
    await expect(
      page.getByText('برنامه غذایی در حال حاضر در دسترس نیست'),
    ).toBeVisible()
    await expect(primary(page)).toHaveCount(0)
    await expect(page.locator('main time')).toHaveCount(0)
    await expect(page.getByRole('progressbar')).toBeVisible()
    await expect(team(page)).toBeVisible()
    if (condition === 'missing-plan')
      await capture(page, '12-missing-plan-390x844')
  })
}

test('retains the plan when only the decorative photo fails to load', async ({
  page,
}) => {
  await page.route(
    '**/assets/authentication/nutrition-reference.jpg',
    (route) => route.abort(),
  )
  await page.reload()
  await expect(primaryPlan(page)).toBeVisible()
  await expect(page.locator('.hf-home-plan-image img')).toHaveCount(0)
  await expect(page.locator('.hf-home-plan-image')).toHaveCSS(
    'background-color',
    'rgb(252, 232, 235)',
  )
  await expect(page.getByText('۱۸ آذر ۱۴۰۵')).toBeVisible()
})

for (const [condition, message] of [
  ['empty', 'اطلاعاتی برای نمایش وجود ندارد'],
  ['restricted', 'دسترسی حساب محدود است'],
  ['forbidden', 'به این بخش دسترسی ندارید'],
  ['activation-pending', 'در حال فعال‌سازی'],
] as const) {
  test(`keeps ${condition} separate from the nine business states`, async ({
    page,
  }) => {
    await preview(page, 'active', condition)
    await expect(page.getByText(message, { exact: true })).toBeVisible()
    await expect(primary(page)).toHaveCount(0)
    await expect(page.getByRole('progressbar')).toHaveCount(0)
    await expect(team(page)).toHaveCount(0)
    if (condition === 'forbidden')
      await expect(
        page.getByRole('heading', { name: 'خانه', level: 1 }),
      ).toBeVisible()
  })
}

test('a session-expired Home response enters the existing login flow', async ({
  page,
}) => {
  await page.goto('/__home-scenarios')
  await page
    .getByRole('combobox', { name: 'وضعیت فنی یا دادهٔ نمونه' })
    .selectOption('expired-session')
  await page.getByRole('button', { name: 'مشاهدهٔ خانه' }).click()
  await expect(page).toHaveURL(/\/auth$/)
  await expect(
    page.getByText('نشست شما منقضی شده است. دوباره وارد شوید.'),
  ).toBeVisible()
  await expect(nav(page)).toHaveCount(0)
  await expect(primary(page)).toHaveCount(0)
})

test('supports 200% text, shorter viewport scrolling and reduced motion', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 380 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addStyleTag({ content: 'html { font-size: 200% }' })
  await expect(primaryPlan(page)).toHaveCSS('transition-duration', '0s, 0s')
  await expect(page.getByRole('heading', { name: 'سلام، سارا' })).toHaveCSS(
    'font-size',
    '48px',
  )
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  )
  await page.evaluate(() =>
    window.scrollTo(0, document.documentElement.scrollHeight),
  )
  const strip = await page.locator('.hf-home-communication').boundingBox()
  const dock = await nav(page).getByRole('link', { name: 'خانه' }).boundingBox()
  expect(strip!.y + strip!.height).toBeLessThan(dock!.y)
})
