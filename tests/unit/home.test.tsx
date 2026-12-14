// @vitest-environment jsdom
import { act, cleanup, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { AppRoutes } from '@/app/AppRoutes'
import { HomeStateContent } from '@/features/home/HomeStateContent'
import { homeActions } from '@/features/home/home-actions'
import { validHomeDuration } from '@/features/home/home-duration'
import { homeDoctor } from '@/mocks/home-fixtures'
import { homeFixtures } from '@/mocks/home-scenario-fixtures'
import { createMockHome } from '@/mocks/mock-home'
import { createMockAuthentication } from '@/mocks/mock-authentication'
import type { AuthenticationService } from '@/services/authentication'
import type { HomeResult, HomeService, HomeSnapshot } from '@/services/home'

afterEach(cleanup)

const active = {
  ...homeFixtures.active.snapshot,
  accountId: 'demo-patient-01',
} satisfies HomeSnapshot

const duration = {
  currentDay: 12,
  elapsedDays: 12,
  totalDays: 30,
  remainingDays: 18,
}

function renderHome(home: HomeSnapshot) {
  render(
    <MemoryRouter>
      <HomeStateContent home={home} cached={false} showPhoto />
    </MemoryRouter>,
  )
}

describe('Home duration', () => {
  it('uses the given 12/30 duration and exposes the correct accessible value', () => {
    expect(validHomeDuration(duration)).toEqual(duration)
    renderHome(active)
    const bar = screen.getByRole<HTMLProgressElement>('progressbar')
    expect([bar.value, bar.max]).toEqual([12, 30])
    expect(bar.position).toBe(0.4)
    expect(bar.getAttribute('aria-valuetext')).toBe('۴۰٪ از مدت دوره سپری شده')
    expect(bar.closest('[dir]')?.getAttribute('dir')).toBe('rtl')
    expect(screen.getAllByText('۴۰٪ از مدت دوره سپری شده')).toHaveLength(1)
  })

  it.each([
    undefined,
    { ...duration, totalDays: 0 },
    { ...duration, elapsedDays: -1 },
    { ...duration, remainingDays: 17 },
    { ...duration, currentDay: 31 },
    { ...duration, elapsedDays: NaN },
    { ...duration, elapsedDays: 12.5, remainingDays: 17.5 },
  ])('does not present a percentage for %j', (invalid) => {
    expect(validHomeDuration(invalid)).toBeUndefined()
    renderHome({
      ...active,
      subscription: { id: 'demo-sub-01', status: 'active', duration: invalid },
    })
    expect(screen.queryByRole('progressbar')).toBeNull()
    expect(screen.getByText('اطلاعات مدت دوره در دسترس نیست')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'مشاهده رژیم' })).toBeTruthy()
  })

  it.each([0, 1, 7, 365])(
    'supports supplied duration units at the edges (%d elapsed)',
    (elapsedDays) => {
      const day = {
        currentDay: elapsedDays,
        elapsedDays,
        totalDays: 365,
        remainingDays: 365 - elapsedDays,
      }
      expect(validHomeDuration(day)).toEqual(day)
    },
  )
})

describe('Home permissions and context', () => {
  it('retains the Home-specific doctor identity without linking the static doctor row', () => {
    expect(active.doctor).toEqual(homeDoctor)
    expect(active.doctor?.id).toBe('demo-doctor-home-01')
    renderHome(active)
    expect(screen.getByText('دکتر نیلوفر احمدی')).toBeTruthy()
    expect(screen.queryByRole('link', { name: /نیلوفر/ })).toBeNull()
  })

  it.each(['missing', 'unauthorized', 'recalled', 'unavailable'] as const)(
    'shows no plan viewer for %s visibility',
    (visibility) => {
      renderHome({ ...active, doctor: undefined, plan: { visibility } })
      expect(screen.queryByRole('link', { name: 'مشاهده رژیم' })).toBeNull()
      expect(screen.queryByText('دکتر نیلوفر احمدی')).toBeNull()
      expect(
        screen.getByText('برنامه غذایی در حال حاضر در دسترس نیست'),
      ).toBeTruthy()
      expect(screen.getByRole('link', { name: 'پیام به تیم' })).toBeTruthy()
      expect(screen.queryByRole('img')).toBeNull()
    },
  )

  it.each([
    [0, 'پیام خوانده‌نشده‌ای ندارید'],
    [undefined, 'تعداد پیام‌ها در دسترس نیست'],
    [120, '۱۲۰ پیام خوانده‌نشده'],
    [-1, 'تعداد پیام‌ها در دسترس نیست'],
  ] as const)(
    'renders the supplied unread count %s without changing entitlement',
    (unread, label) => {
      renderHome({ ...active, messaging: { ...active.messaging, unread } })
      expect(screen.getByText(label)).toBeTruthy()
      expect(screen.getByRole('link', { name: 'پیام به تیم' })).toBeTruthy()
    },
  )

  it('keeps the plan action when the last update date is unavailable', () => {
    renderHome({
      ...active,
      plan: {
        visibility: 'published',
        id: 'demo-plan-01',
        updatedAt: 'invalid',
      },
    })
    expect(screen.getByText('تاریخ به‌روزرسانی در دسترس نیست')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'مشاهده رژیم' })).toBeTruthy()
  })

  it('keeps the active primary even if an unpaid order coexists', () => {
    expect(
      homeActions({ ...active, order: homeFixtures.unpaid.snapshot.order })
        .primary?.route,
    ).toBe('nutritionPlan')
    expect(
      homeActions({ ...active, order: homeFixtures.unpaid.snapshot.order })
        .secondary,
    ).toBeUndefined()
  })

  it('requires both unpaid status and cancellation permission', () => {
    const unpaid = {
      ...homeFixtures.unpaid.snapshot,
      accountId: active.accountId,
    }
    expect(homeActions(unpaid).secondary?.route).toBe('cancelOrder')
    const order = unpaid.order!
    expect(
      homeActions({ ...unpaid, order: { ...order, canCancel: false } })
        .secondary,
    ).toBeUndefined()
    expect(
      homeActions({ ...unpaid, order: { ...order, status: 'payment-review' } })
        .secondary,
    ).toBeUndefined()
  })

  it('keeps authorized history but suppresses sending for expiry even with a mismatched flag', () => {
    const expired = {
      ...homeFixtures.expired.snapshot,
      accountId: active.accountId,
      messaging: active.messaging,
    }
    expect(homeActions(expired).team).toBeUndefined()
    expect(homeActions(expired).currentPlan).toBeUndefined()
    expect(homeActions(expired).secondary?.route).toBe('history')
    expect(
      homeActions({ ...expired, canViewHistory: false }).secondary,
    ).toBeUndefined()

    const near = {
      ...homeFixtures['near-expiry'].snapshot,
      accountId: active.accountId,
    }
    expect(homeActions(near).currentPlan?.route).toBe('nutritionPlan')
    expect(homeActions(near).team?.route).toBe('careConversation')
    expect(
      homeActions({ ...near, plan: { visibility: 'unauthorized' } })
        .currentPlan,
    ).toBeUndefined()
  })
})

async function signIn(auth: AuthenticationService, phone: string) {
  await auth.requestOtp(phone)
  const state = auth.restoreSession()
  if (state.kind !== 'guest' || !state.challenge)
    throw new Error('Expected challenge')
  await auth.verifyOtp(state.challenge.id, '246810')
}

it('aborts the old account load and ignores a late result after logout and account switching', async () => {
  const auth = createMockAuthentication()
  const delegate = createMockHome()
  let release: ((result: HomeResult) => void) | undefined
  let oldSignal: AbortSignal | undefined
  const home: HomeService = {
    navigationFor: delegate.navigationFor,
    load(accountId, signal) {
      if (accountId !== active.accountId)
        return delegate.load(accountId, signal)
      oldSignal = signal
      return new Promise((resolve) => {
        release = resolve
      })
    },
  }
  await signIn(auth, '09123456789')
  render(
    <MemoryRouter>
      <AppRoutes authentication={auth} home={home} />
    </MemoryRouter>,
  )
  await waitFor(() => expect(oldSignal).toBeDefined())
  expect(screen.getByRole('status').textContent).toContain('در حال بارگذاری')

  act(() => auth.signOut())
  expect(oldSignal?.aborted).toBe(true)
  expect(screen.queryByRole('navigation')).toBeNull()

  await act(async () => {
    await signIn(auth, '09120000000')
    expect(
      (
        await auth.updateInitialProfile({
          firstName: 'آوا',
          lastName: '',
          birthDate: '',
          gender: '',
          goal: 'sports',
        })
      ).ok,
    ).toBe(true)
    expect(
      (
        await auth.submitConsents({
          mandatory: { terms: 'demo-terms-v2', privacy: 'demo-privacy-v1' },
        })
      ).ok,
    ).toBe(true)
  })
  expect(await screen.findByRole('heading', { name: 'سلام، آوا' })).toBeTruthy()
  expect(
    await screen.findByRole('heading', { name: 'به هیل‌فیت خوش آمدید' }),
  ).toBeTruthy()
  await act(async () =>
    release?.({
      kind: 'ready',
      snapshot: active,
      navigation: homeFixtures.active.navigation,
    }),
  )
  expect(screen.queryByRole('link', { name: 'مشاهده رژیم' })).toBeNull()
  expect(screen.queryByRole('link', { name: 'مراقبت من' })).toBeNull()
  expect(screen.queryByText('دکتر نیلوفر احمدی')).toBeNull()
})

it('discards a service payload scoped to another account', async () => {
  const auth = createMockAuthentication()
  await signIn(auth, '09123456789')
  const home: HomeService = {
    navigationFor: () => undefined,
    load: async () => ({
      kind: 'ready',
      snapshot: { ...active, accountId: 'wrong-account' },
      navigation: homeFixtures.active.navigation,
    }),
  }
  render(
    <MemoryRouter>
      <AppRoutes authentication={auth} home={home} />
    </MemoryRouter>,
  )
  await waitFor(() =>
    expect(screen.getByText('به این بخش دسترسی ندارید')).toBeTruthy(),
  )
  expect(screen.queryByText('دکتر نیلوفر احمدی')).toBeNull()
  expect(screen.queryByRole('navigation')).toBeNull()
})
