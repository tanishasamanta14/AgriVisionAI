import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { PreferencesProvider } from './context/PreferencesContext'
import { ToastProvider } from './context/ToastContext'
import { WeatherProvider } from './context/WeatherContext'
import ProtectedRoute from './components/ProtectedRoute'
import DashboardLayout from './layouts/DashboardLayout'
import AIAssistantPage from './pages/AIAssistantPage'
import DashboardPage from './pages/DashboardPage'
import HealthHistoryPage from './pages/HealthHistoryPage'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import MyPlantsPage from './pages/MyPlantsPage'
import PlantLibraryPage from './pages/PlantLibraryPage'
import ProfilePage from './pages/ProfilePage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import ScanPlantPage from './pages/ScanPlantPage'
import WeatherRiskPage from './pages/WeatherRiskPage'
import { checkBackendHealth } from './services/api'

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
          <WeatherProvider>
            <BrowserRouter>
            <ScrollToTop />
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
            </BrowserRouter>
          </WeatherProvider>
        </AuthProvider>
      </ToastProvider>
    </PreferencesProvider>
  )
}

export default App
