import { Suspense, useEffect, useState } from 'react'
import {
  Activity,
  BookOpen,
  ChevronDown,
  CloudSun,
  History,
  Home,
  LayoutGrid,
  LogOut,
  Menu,
  ScanLine,
  Search,
  Settings,
  Sparkles,
  Sprout,
  User,
  X,
  XCircle,
} from 'lucide-react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import heroLeafImg from '../assets/images/hero-leaf.webp'
import BrandLogo from '../components/BrandLogo'
import NotificationPopover from '../components/dashboard/NotificationPopover'
import { useAuth } from '../context/AuthContext'
import { useFarmData } from '../context/FarmDataContext'
import { usePreferences } from '../context/PreferencesContext'
import { preloadAllInnerRoutes, preloadRoute } from '../utils/routePreload'

const SIDEBAR_ITEMS = [
  { labelKey: 'nav.dashboard', to: '/dashboard', icon: Home },
  { labelKey: 'nav.myPlants', to: '/my-plants', icon: Sprout },
  { labelKey: 'nav.scanPlant', to: '/scan', icon: ScanLine },
  { labelKey: 'nav.healthHistory', to: '/history', icon: History },
  { labelKey: 'nav.weatherRisk', to: '/weather-risk', icon: CloudSun },
  { labelKey: 'nav.aiAssistant', to: '/ai-assistant', icon: Sparkles },
  { labelKey: 'nav.plantLibrary', to: '/plant-library', icon: BookOpen },
  { labelKey: 'nav.profile', to: '/profile', icon: Settings },
]

const ROUTE_META_KEYS = {
  '/dashboard': { titleKey: 'nav.dashboard', subtitleKey: 'route.dashboard.subtitle' },
  '/my-plants': { titleKey: 'nav.myPlants', subtitleKey: 'route.myPlants.subtitle' },
  '/scan': { titleKey: 'nav.scanPlant', subtitleKey: 'route.scan.subtitle' },
  '/history': { titleKey: 'nav.healthHistory', subtitleKey: 'route.history.subtitle' },
  '/weather-risk': { titleKey: 'nav.weatherRisk', subtitleKey: 'route.weather.subtitle' },
  '/ai-assistant': { titleKey: 'nav.aiAssistant', subtitleKey: 'route.ai.subtitle' },
  '/plant-library': { titleKey: 'nav.plantLibrary', subtitleKey: 'route.library.subtitle' },
  '/profile': { titleKey: 'nav.profile', subtitleKey: 'route.profile.subtitle' },
}

/**
 * Farmer-First Botanical App Shell.
 * Preserves the signature deep forest green (#0B3B1E) sidebar with sunlit botanical leaf
 * backdrop, clean non-overlapping flex layout, and uncluttered top bar (language selection
 * lives exclusively in Profile & Settings).
 */
function DashboardLayout({ title, subtitle, apiStatus, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { accessToken, profile, user, supabaseConfigured, isDemoUser, signOut } = useAuth()
  const { notifications, ensureNotifications, setNotificationsCache } = useFarmData()
  const { t } = usePreferences()

  const metaKeys = ROUTE_META_KEYS[pathname] || ROUTE_META_KEYS['/dashboard']
  const resolvedTitle = title || t(metaKeys.titleKey, 'Dashboard')
  const resolvedSubtitle = subtitle ?? t(metaKeys.subtitleKey, '')

  useEffect(() => {
    if (!accessToken) return
    ensureNotifications()
  }, [accessToken, ensureNotifications])

  // Background idle preload of all inner route chunks so sidebar switches are instantaneous
  useEffect(() => {
    if (typeof window === 'undefined') return
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(() => preloadAllInnerRoutes(), { timeout: 1200 })
      return () => window.cancelIdleCallback(id)
    }
    const timer = window.setTimeout(() => preloadAllInnerRoutes(), 450)
    return () => window.clearTimeout(timer)
  }, [])

  const visibleNotifications = accessToken ? notifications : []
  const unreadCount = visibleNotifications.filter((item) => !item.is_read).length

  const handleNotificationUpdated = (updated) => {
    setNotificationsCache((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    )
  }

  const handleAllMarkedRead = (updatedList) => {
    if (Array.isArray(updatedList) && updatedList.length > 0) {
      const byId = new Map(updatedList.map((item) => [item.id, item]))
      setNotificationsCache((prev) =>
        prev.map((item) => byId.get(item.id) || { ...item, is_read: true })
      )
    } else {
      setNotificationsCache((prev) => prev.map((item) => ({ ...item, is_read: true })))
    }
  }

  const handleNotificationDeleted = (deletedId) => {
    setNotificationsCache((prev) => prev.filter((item) => item.id !== deletedId))
  }

  const handleAllCleared = () => {
    setNotificationsCache([])
  }

  const handleLogout = async () => {
    setSidebarOpen(false)
    await signOut()
    navigate('/login')
  }

  const handleSearchSubmit = (event) => {
    event.preventDefault()
    const trimmed = searchQuery.trim()
    navigate(trimmed ? `/plant-library?q=${encodeURIComponent(trimmed)}` : '/plant-library')
  }

  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    'Grower'

  const displayRole = isDemoUser
    ? t('header.demoFarmer', 'Demo Farmer')
    : accessToken
      ? profile?.role === 'admin'
        ? t('header.admin', 'Admin')
        : t('header.farmer', 'Farmer')
      : supabaseConfigured
        ? t('nav.signIn', 'Sign In')
        : t('header.offline', 'Offline')

  const renderNavContent = (onItemClick) => (
    <div className="relative flex h-full flex-col overflow-hidden bg-gradient-to-b from-[#0B3B1E] via-[#0B361C] to-[#072613] text-white select-none">
      {/* Signature sunlit botanical leaf backdrop blended into lower sidebar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-56 overflow-hidden opacity-55"
      >
        <img
          src={heroLeafImg}
          alt=""
          className="h-full w-full object-cover object-left-bottom"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#092E18] via-[#092E18]/60 to-[#072613]/30" />
      </div>

      <div className="relative z-10 flex flex-1 flex-col overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
          <BrandLogo light to="/" />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-white/75 hover:bg-white/10 lg:hidden cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Dashboard navigation" className="flex-1 px-3.5 py-4 space-y-1.5">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onItemClick}
                onMouseEnter={() => preloadRoute(item.to)}
                onFocus={() => preloadRoute(item.to)}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3 rounded-2xl px-4 py-3 text-[14px] font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-[#6BFF8F] text-[#072613] shadow-md shadow-black/15'
                      : 'text-white/85 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`h-5 w-5 shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                        isActive ? 'text-[#072613]' : 'text-[#86EFAC]/85 group-hover:text-white'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{t(item.labelKey)}</span>
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>

        <div className="mt-auto px-3.5 py-4 border-t border-white/12 bg-[#072613]/55 backdrop-blur-[2px]">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold text-white/90 transition-colors hover:bg-white/15 hover:text-white cursor-pointer"
          >
            <LogOut className="h-4.5 w-4.5 shrink-0 text-[#86EFAC]" aria-hidden="true" />
            <span>{accessToken ? t('nav.logout', 'Logout') : t('nav.signIn', 'Sign In')}</span>
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#F8FAF7] text-[#17231B] flex">
      {/* Desktop Non-Overlapping Fixed-Width Sidebar */}
      <aside className="hidden w-[256px] shrink-0 lg:block print-hide">
        <div className="sticky top-0 h-screen">{renderNavContent(() => {})}</div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden print-hide">
          <div
            className="modal-backdrop fixed inset-0 bg-[#17231B]/55 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="drawer-panel relative z-10 w-72 max-w-[85vw] shadow-2xl">
            {renderNavContent(() => setSidebarOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-x-clip">
        <header className="sticky top-0 z-30 border-b border-[#166534]/10 bg-white/95 backdrop-blur-md print-hide">
          <div className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-7 md:grid md:grid-cols-[minmax(0,1fr)_minmax(14rem,22rem)_minmax(0,1fr)] md:items-center">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar navigation"
                className="btn-snappy inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#166534]/15 bg-[#F8FAF7] text-[#17231B] hover:bg-[#DCFCE7]/50 lg:hidden cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>

              <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#166534] sm:inline-flex">
                <LayoutGrid className="h-5 w-5" aria-hidden="true" />
              </span>

              <div key={pathname} className="animate-title-fade min-w-0">
                <h1 className="truncate text-lg font-extrabold tracking-tight text-[#17231B] leading-tight">
                  {resolvedTitle}
                </h1>
                {resolvedSubtitle && (
                  <p className="truncate text-xs text-[#17231B]/65">{resolvedSubtitle}</p>
                )}
              </div>
            </div>

            <form onSubmit={handleSearchSubmit} className="hidden w-full md:block">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#17231B]/45"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('header.searchPlaceholder', 'Search crops or plots...')}
                  aria-label="Search crops or plots"
                  className="w-full rounded-full border border-[#166534]/15 bg-[#F8FAF7] py-2.5 pr-4 pl-10 text-xs text-[#17231B] placeholder:text-[#17231B]/45 focus:border-[#166534] focus:bg-white focus:outline-none"
                />
              </div>
            </form>

            <div className="flex items-center justify-end gap-2.5 shrink-0">
              <div
                title="FastAPI Backend Connection"
                className="hidden items-center gap-1.5 rounded-full border border-[#166534]/15 bg-[#ECFDF5] px-3 py-1.5 text-xs font-semibold xl:inline-flex"
              >
                {apiStatus === 'checking' && (
                  <>
                    <Activity className="h-3.5 w-3.5 animate-pulse text-amber-500" aria-hidden="true" />
                    <span className="text-[#17231B]/75">{t('header.checking', 'Checking')}</span>
                  </>
                )}
                {apiStatus === 'connected' && (
                  <>
                    <span className="h-2 w-2 rounded-full bg-[#22C55E] animate-pulse" aria-hidden="true" />
                    <span className="text-[#166534]">{t('header.live', 'Live')}</span>
                  </>
                )}
                {apiStatus === 'error' && (
                  <>
                    <XCircle className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
                    <span className="text-rose-700">{t('header.offline', 'Offline')}</span>
                  </>
                )}
              </div>

              <NotificationPopover
                notifications={visibleNotifications}
                unreadCount={unreadCount}
                accessToken={accessToken}
                onNotificationUpdated={handleNotificationUpdated}
                onAllMarkedRead={handleAllMarkedRead}
                onNotificationDeleted={handleNotificationDeleted}
                onAllCleared={handleAllCleared}
              />

              <Link
                to="/profile"
                className="flex items-center gap-2.5 rounded-full border border-[#166534]/12 bg-[#F8FAF7] py-1 pr-3 pl-1 transition-colors hover:border-[#166534]/25 hover:bg-[#ECFDF5]"
              >
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={displayName}
                    className="h-9 w-9 rounded-full object-cover ring-2 ring-[#DCFCE7]"
                  />
                ) : (
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DCFCE7] text-[#166534] ring-2 ring-white">
                    <User className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                )}
                <div className="hidden text-left sm:block">
                  <p className="max-w-[130px] truncate text-xs font-bold text-[#17231B] leading-tight">
                    {displayName}
                  </p>
                  <p className="text-[11px] text-[#17231B]/60 leading-tight">{displayRole}</p>
                </div>
                <ChevronDown
                  className="hidden h-3.5 w-3.5 text-[#17231B]/50 sm:block"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-7">
          <Suspense
            fallback={
              <div
                role="status"
                aria-live="polite"
                className="flex min-h-[45vh] items-center justify-center"
              >
                <div className="flex items-center gap-2.5 rounded-2xl border border-[#166534]/12 bg-white px-5 py-3.5 text-sm font-medium text-[#17231B]/75 shadow-xs">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#166534]/25 border-t-[#166534]" />
                  <span>{t('header.loadingSection', 'Loading section…')}</span>
                </div>
              </div>
            }
          >
            {children ?? <Outlet />}
          </Suspense>
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout
