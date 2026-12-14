import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import '@fontsource-variable/vazirmatn'
import { AppRoutes } from '@/app/AppRoutes'
import { trackInstallation } from '@/app/pwa/installation'
import '@/styles/global.css'

const root = document.getElementById('root')

if (!root) {
  throw new Error('Missing application root element')
}

trackInstallation()

const router = createBrowserRouter([{ path: '*', element: <AppRoutes /> }], {
  basename: import.meta.env.BASE_URL,
})

createRoot(root).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
