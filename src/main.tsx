import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/vazirmatn'
import { AppRoutes } from '@/app/AppRoutes'
import '@/styles/global.css'

const root = document.getElementById('root')

if (!root) {
  throw new Error('Missing application root element')
}

createRoot(root).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AppRoutes />
    </BrowserRouter>
  </StrictMode>,
)
