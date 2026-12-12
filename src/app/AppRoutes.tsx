import { Route, Routes } from 'react-router-dom'
import { FoundationPage } from '@/app/FoundationPage'

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<FoundationPage />} />
    </Routes>
  )
}
