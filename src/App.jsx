// Routeur principal de l'application Hax-ISA
import React, { Suspense, lazy } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from './components/layout/MainLayout'
import AdminLayout from './components/layout/AdminLayout'
import LoadingScreen from './components/common/LoadingScreen'
import ScrollToTop from './components/common/ScrollToTop'
import { useAuth } from './context/AuthContext'

// Chargement différé des pages (code splitting)
const HomePage        = lazy(() => import('./pages/HomePage'))
const CataloguePage   = lazy(() => import('./pages/CataloguePage'))
const VehicleDetail   = lazy(() => import('./pages/VehicleDetailPage'))
const CreditPage      = lazy(() => import('./pages/CreditPage'))
const OrderPage       = lazy(() => import('./pages/OrderPage'))
const OrderConfirm    = lazy(() => import('./pages/OrderConfirmPage'))
const ContactPage     = lazy(() => import('./pages/ContactPage'))
const AboutPage       = lazy(() => import('./pages/AboutPage'))
const NotFoundPage    = lazy(() => import('./pages/NotFoundPage'))

// Pages CMS Admin
const AdminLogin      = lazy(() => import('./pages/admin/AdminLoginPage'))
const AdminDashboard  = lazy(() => import('./pages/admin/DashboardPage'))
const AdminVehicles   = lazy(() => import('./pages/admin/VehiclesPage'))
const AdminOrders     = lazy(() => import('./pages/admin/OrdersPage'))
const AdminUsers      = lazy(() => import('./pages/admin/UsersPage'))
const AdminContent    = lazy(() => import('./pages/admin/ContentPage'))

// Garde de route pour l'admin
const PrivateRoute = ({ children }) => {
  const { isAdmin, loading } = useAuth()
  if (loading) return <LoadingScreen />
  return isAdmin ? children : <Navigate to="/admin/login" replace />
}

export default function App() {
  return (
    <>
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          {/* ─── Routes publiques avec layout principal ─── */}
          <Route element={<MainLayout />}>
            <Route path="/"                    element={<HomePage />} />
            <Route path="/catalogo"            element={<CataloguePage />} />
            <Route path="/veicolo/:id"         element={<VehicleDetail />} />
            <Route path="/credito/:id"         element={<CreditPage />} />
            <Route path="/ordine/:id"          element={<OrderPage />} />
            <Route path="/conferma/:orderId"   element={<OrderConfirm />} />
            <Route path="/chi-siamo"           element={<AboutPage />} />
            <Route path="/contatti"            element={<ContactPage />} />
            <Route path="*"                    element={<NotFoundPage />} />
          </Route>

          {/* ─── Routes CMS Admin ─── */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={
            <PrivateRoute>
              <AdminLayout />
            </PrivateRoute>
          }>
            <Route index                      element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard"           element={<AdminDashboard />} />
            <Route path="veicoli"             element={<AdminVehicles />} />
            <Route path="ordini"              element={<AdminOrders />} />
            <Route path="utenti"              element={<AdminUsers />} />
            <Route path="contenuto"           element={<AdminContent />} />
          </Route>
        </Routes>
      </Suspense>
      <ScrollToTop />
    </>
  )
}
