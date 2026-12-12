// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it } from 'vitest'
import { AppRoutes } from '@/app/AppRoutes'

afterEach(cleanup)

it('renders the temporary Persian entry route', () => {
  render(
    <MemoryRouter>
      <AppRoutes />
    </MemoryRouter>,
  )

  const main = within(screen.getByRole('main'))
  expect(
    main.getByRole('heading', { name: 'هیلفیت', level: 1 }),
  ).toBeInstanceOf(HTMLHeadingElement)
})
