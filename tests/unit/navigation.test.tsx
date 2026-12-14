// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { AppRoutes } from '@/app/AppRoutes'
import { resolveCareDestination } from '@/app/navigation-state'
import { layouts, matchPatientRoute } from '@/app/routes'
import { NotificationBell } from '@/components/layout/AppHeader'
import { BottomNavigation } from '@/components/layout/BottomNavigation'
import { createMockAuthentication } from '@/mocks/mock-authentication'

afterEach(cleanup)

describe('rightmost destination', () => {
  it.each([
    ['no-subscription', 'doctors'],
    ['recommendation-pending', 'doctors'],
    ['unpaid-order', 'doctors'],
    ['payment-under-review', 'doctors'],
    ['awaiting-start', 'care'],
    ['active', 'care'],
    ['nearing-expiration', 'care'],
    ['expired-only', 'doctors'],
    ['queued-renewal', 'care'],
  ] as const)('maps %s to %s', (care, destination) => {
    expect(resolveCareDestination(care)).toBe(destination)
  })

  it('uses the visual reading order, highlights one real destination, and retains the center link', () => {
    render(
      <MemoryRouter>
        <BottomNavigation care="active" selected="account" />
      </MemoryRouter>,
    )
    const nav = screen.getByRole('navigation', { name: 'ناوبری اصلی' })
    expect(nav.getAttribute('dir')).toBe('rtl')
    const links = within(nav).getAllByRole('link')
    expect(links.map((link) => link.textContent)).toEqual([
      'مراقبت من',
      'پیام‌ها',
      'خانه',
      'آموزش',
      'حساب من',
    ])
    expect(
      links.filter((link) => link.getAttribute('aria-current') === 'page'),
    ).toEqual([within(nav).getByRole('link', { name: 'حساب من' })])
  })
})

describe('route policy', () => {
  it('gives mapped account and message routes a real parent and hides tabs on the focused route', () => {
    expect(matchPatientRoute('/account/orders').section).toBe('account')
    expect(matchPatientRoute('/messages/support').section).toBe('messages')
    const conversation = matchPatientRoute('/messages/care')
    expect(conversation.section).toBe('messages')
    expect(layouts[conversation.layout].bottomNavigation).toBe(false)
    expect(layouts.authentication.bottomNavigation).toBe(false)
    expect(layouts.blocking.bottomNavigation).toBe(false)
  })

  it('resolves the owned active conversation on a direct, focused route', async () => {
    // Warm Vitest's module transform separately from the route assertions.
    await import('@/features/messaging/MessagingRoute')
    const service = createMockAuthentication()
    await service.requestOtp('09123456789')
    const state = service.restoreSession()
    if (state.kind !== 'guest' || !state.challenge)
      throw new Error('Expected challenge')
    await service.verifyOtp(state.challenge.id, '246810')
    render(
      <MemoryRouter initialEntries={['/messages/care']}>
        <AppRoutes authentication={service} />
      </MemoryRouter>,
    )
    expect(
      await screen.findByRole('heading', { name: 'گفتگوی درمانی' }),
    ).toBeTruthy()
    expect(
      await screen.findByText('این گفتگو جایگزین اورژانس نیست — ۱۱۵'),
    ).toBeTruthy()
    expect(
      await screen.findByRole('textbox', { name: 'پیام خود را بنویسید…' }),
    ).toBeTruthy()
    expect(screen.queryByRole('navigation', { name: 'ناوبری اصلی' })).toBeNull()
  })

  it('does not select Home on the shared notifications route or on an unknown route', () => {
    expect(matchPatientRoute('/notifications').section).toBeUndefined()
    expect(matchPatientRoute('/unknown').section).toBeUndefined()
  })
})

describe('notification bell', () => {
  it('uses a Persian count from its boundary and caps only the visual value', () => {
    render(
      <MemoryRouter>
        <NotificationBell unreadCount={108} />
      </MemoryRouter>,
    )
    const bell = screen.getByRole('link', {
      name: 'اعلان‌ها، ۱۰۸ اعلان خوانده‌نشده',
    })
    expect(bell.getAttribute('href')).toBe('/notifications')
    expect(bell.querySelector('bdi')?.textContent).toBe('۹۹+')
    expect(bell.querySelector('bdi')?.getAttribute('aria-hidden')).toBe('true')
  })

  it('has a usable label and no numerical badge when nothing is unread', () => {
    render(
      <MemoryRouter>
        <NotificationBell unreadCount={0} />
      </MemoryRouter>,
    )
    expect(
      screen.getByRole('link', { name: 'اعلان‌ها' }).querySelector('bdi'),
    ).toBeNull()
  })
})
