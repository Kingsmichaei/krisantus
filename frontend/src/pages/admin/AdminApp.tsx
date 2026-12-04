import { lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from '../../context/AuthContext'
import AdminLayout from '../../layouts/AdminLayout'
import Dashboard from './Dashboard'
import Enquiries from './Enquiries'
import Login from './Login'

const Settings = lazy(() => import('./Settings'))
const Content = lazy(() => import('./ContentPages').then((m) => ({ default: m.ServicesPage })))
const Categories = lazy(() => import('./ContentPages').then((m) => ({ default: m.CategoriesPage })))
const Showcase = lazy(() => import('./ContentPages').then((m) => ({ default: m.ShowcasePage })))
const Faqs = lazy(() => import('./ContentPages').then((m) => ({ default: m.FaqsPage })))
const Testimonials = lazy(() => import('./ContentPages').then((m) => ({ default: m.TestimonialsPage })))

/** Content management is owner-only; staff are sent back to the dashboard. */
function OwnerOnly({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  return user?.role === 'owner' ? <>{children}</> : <Navigate to="/admin" replace />
}

export default function AdminApp() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="login" element={<Login />} />
        <Route element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="enquiries" element={<Enquiries />} />
          <Route path="services" element={<OwnerOnly><Content /></OwnerOnly>} />
          <Route path="categories" element={<OwnerOnly><Categories /></OwnerOnly>} />
          <Route path="showcase" element={<OwnerOnly><Showcase /></OwnerOnly>} />
          <Route path="faqs" element={<OwnerOnly><Faqs /></OwnerOnly>} />
          <Route path="testimonials" element={<OwnerOnly><Testimonials /></OwnerOnly>} />
          <Route path="settings" element={<OwnerOnly><Settings /></OwnerOnly>} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
    </AuthProvider>
  )
}
