import { Suspense, lazy, useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthProvider'
import { FarmDataProvider } from './context/FarmDataProvider'
import { PreferencesProvider } from './context/PreferencesProvider'
import { ToastProvider } from './context/ToastProvider'
import { WeatherProvider } from './context/WeatherProvider'
import { checkBackendHealth } from './services/api'

const DashboardLayout = lazy(() => import('./layouts/DashboardLayout'))
const AIAssistantPage = lazy(() => import('./pages/AIAssistantPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const HealthHistoryPage = lazy(() => import('./pages/HealthHistoryPage'))
const LandingPage = lazy(() => import('./pages/LandingPage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const MyPlantsPage = lazy(() => import('./pages/MyPlantsPage'))
const PlantLibraryPage = lazy(() => import('./pages/PlantLibraryPage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'))
const ScanPlantPage = lazy(() => import('./pages/ScanPlantPage'))
const WeatherRiskPage = lazy(() => import('./pages/WeatherRiskPage'))

function RouteFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[60vh] items-center justify-center px-4 py-12"
    >
      <div className="flex items-center gap-3 rounded-2xl border border-[#166534]/12 bg-white px-5 py-3.5 shadow-xs">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#166534]/25 border-t-[#166534]" />
        <span className="text-sm font-medium text-[#17231B]/75">Loading AgriVision AI…</span>
      </div>
    </div>
  )
}

function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1))
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' })
        return
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname, hash])

  return null
}

function App() {
  const [apiStatus, setApiStatus] = useState('checking')
  const [backendSupabaseStatus, setBackendSupabaseStatus] = useState('unknown')
  const [demoModeEnabled, setDemoModeEnabled] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    checkBackendHealth(controller.signal)
      .then((data) => {
        setApiStatus('connected')
        setBackendSupabaseStatus(data?.supabase || 'unknown')
        setDemoModeEnabled(Boolean(data?.demo_mode_enabled))
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        setApiStatus('error')
        setBackendSupabaseStatus('unreachable')
        setDemoModeEnabled(false)
      })

    return () => controller.abort()
  }, [])

  return (
    <PreferencesProvider>
      <ToastProvider>
        <AuthProvider demoModeEnabled={demoModeEnabled}>
          <FarmDataProvider>
            <WeatherProvider>
              <BrowserRouter>
            <ScrollToTop />
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route path="/" element={<LandingPage apiStatus={apiStatus} />} />
                <Route element={<ProtectedRoute />}>
                  <Route element={<DashboardLayout apiStatus={apiStatus} />}>
                    <Route
                      path="/dashboard"
                      element={
                        <DashboardPage backendSupabaseStatus={backendSupabaseStatus} />
                      }
                    />
                    <Route
                      path="/my-plants"
                      element={
                        <MyPlantsPage backendSupabaseStatus={backendSupabaseStatus} />
                      }
                    />
                    <Route
                      path="/scan"
                      element={
                        <ScanPlantPage backendSupabaseStatus={backendSupabaseStatus} />
                      }
                    />
                    <Route
                      path="/history"
                      element={
                        <HealthHistoryPage backendSupabaseStatus={backendSupabaseStatus} />
                      }
                    />
                    <Route
                      path="/weather-risk"
                      element={
                        <WeatherRiskPage backendSupabaseStatus={backendSupabaseStatus} />
                      }
                    />
                    <Route
                      path="/ai-assistant"
                      element={
                        <AIAssistantPage backendSupabaseStatus={backendSupabaseStatus} />
                      }
                    />
                    <Route path="/plant-library" element={<PlantLibraryPage />} />
                    <Route path="/notifications" element={<Navigate to="/dashboard" replace />} />
                    <Route
                      path="/profile"
                      element={
                        <ProfilePage backendSupabaseStatus={backendSupabaseStatus} />
                      }
                    />
                  </Route>
                </Route>
                <Route
                  path="/login"
                  element={<LoginPage backendSupabaseStatus={backendSupabaseStatus} />}
                />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
              </BrowserRouter>
            </WeatherProvider>
          </FarmDataProvider>
        </AuthProvider>
      </ToastProvider>
    </PreferencesProvider>
  )
}

export default App
