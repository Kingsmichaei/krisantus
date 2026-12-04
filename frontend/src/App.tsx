import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { LoadingBlock } from './components/StateViews'
import MainLayout from './layouts/MainLayout'
import About from './pages/About'
import Contact from './pages/Contact'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import PrintingSurulere from './pages/PrintingSurulere'
import ServiceDetail from './pages/ServiceDetail'
import Services from './pages/Services'
import Showcase from './pages/Showcase'
import { ROUTES } from './lib/routes'

// The admin area is code-split so public visitors never download it.
const AdminApp = lazy(() => import('./pages/admin/AdminApp'))

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path={ROUTES.home} element={<Home />} />
        <Route path={ROUTES.services} element={<Services />} />
        <Route path="/services/:slug" element={<ServiceDetail />} />
        <Route path={ROUTES.localPrinting} element={<PrintingSurulere />} />
        <Route path={ROUTES.showcase} element={<Showcase />} />
        <Route path={ROUTES.about} element={<About />} />
        <Route path={ROUTES.contact} element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route
        path="/admin/*"
        element={
          <Suspense fallback={<LoadingBlock label="Loading admin…" />}>
            <AdminApp />
          </Suspense>
        }
      />
    </Routes>
  )
}
