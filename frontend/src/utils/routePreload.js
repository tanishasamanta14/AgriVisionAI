const ROUTE_LOADERS = {
  '/': () => import('../pages/LandingPage'),
  '/login': () => import('../pages/LoginPage'),
  '/reset-password': () => import('../pages/ResetPasswordPage'),
  '/dashboard': () => import('../pages/DashboardPage'),
  '/my-plants': () => import('../pages/MyPlantsPage'),
  '/scan': () => import('../pages/ScanPlantPage'),
  '/history': () => import('../pages/HealthHistoryPage'),
  '/weather-risk': () => import('../pages/WeatherRiskPage'),
  '/ai-assistant': () => import('../pages/AIAssistantPage'),
  '/plant-library': () => import('../pages/PlantLibraryPage'),
  '/profile': () => import('../pages/ProfilePage'),
}

const PRELOADED = new Set()

export function preloadRoute(path) {
  const loader = ROUTE_LOADERS[path]
  if (!loader || PRELOADED.has(path)) return
  PRELOADED.add(path)
  loader().catch(() => {
    PRELOADED.delete(path)
  })
}

export function preloadAllInnerRoutes() {
  const innerPaths = [
    '/dashboard',
    '/my-plants',
    '/scan',
    '/history',
    '/weather-risk',
    '/ai-assistant',
    '/plant-library',
    '/profile',
  ]
  innerPaths.forEach(preloadRoute)
}
