// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it } from 'vitest'
import { AppRoutes } from '@/app/AppRoutes'
import { createMockAuthentication } from '@/mocks/mock-authentication'

afterEach(cleanup)

it('renders the Persian Home for the authenticated returning account', async () => {
  const service = createMockAuthentication()
  await service.requestOtp('09123456789')
  const state = service.restoreSession()
  if (state.kind !== 'guest' || !state.challenge)
    throw new Error('Expected challenge')
  await service.verifyOtp(state.challenge.id, '246810')
  render(
    <MemoryRouter>
      <AppRoutes authentication={service} />
    </MemoryRouter>,
  )

  const main = within(await screen.findByRole('main', { name: 'سلام، سارا' }))
  expect(
    main.getByRole('heading', { name: 'سلام، سارا', level: 1 }),
  ).toBeInstanceOf(HTMLHeadingElement)
  expect(await main.findByRole('link', { name: 'مشاهده رژیم' })).toBeTruthy()
})
