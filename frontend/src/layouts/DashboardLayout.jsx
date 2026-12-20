import { Suspense, useEffect, useState } from 'react'
import {
  Activity,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  CloudSun,
  Globe,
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
import { usePreferences } from '../context/PreferencesContext'
import { fetchNotifications } from '../services/api'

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
 * Persistent dark-forest sidebar & locked-grid header layout wired to auth,
 * unified notifications, profile avatar, and regional language toggle.
 */
function DashboardLayout({ title, subtitle, apiStatus, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [notifications, setNotifications] = useState([])
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { accessToken, profile, user, supabaseConfigured, isDemoUser, signOut } = useAuth()
  const { language, setLanguage, languages, t } = usePreferences()

  const metaKeys = ROUTE_META_KEYS[pathname] || ROUTE_META_KEYS['/dashboard']
  const resolvedTitle = title || t(metaKeys.titleKey, 'Dashboard')
  const resolvedSubtitle = subtitle ?? t(metaKeys.subtitleKey, '')

  useEffect(() => {
    if (!accessToken) return
    const controller = new AbortController()
    fetchNotifications(accessToken, controller.signal)
      .then((rows) => {
        setNotifications(Array.isArray(rows) ? rows : [])
      })
      .catch(() => setNotifications([]))

    return () => controller.abort()
  }, [accessToken])

  const visibleNotifications = accessToken ? notifications : []
  const unreadCount = visibleNotifications.filter((item) => !item.is_read).length

  const handleNotificationUpdated = (updated) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    )
  }

  const handleAllMarkedRead = (updatedList) => {
    if (Array.isArray(updatedList) && updatedList.length > 0) {
      const byId = new Map(updatedList.map((item) => [item.id, item]))
      setNotifications((prev) =>
        prev.map((item) => byId.get(item.id) || { ...item, is_read: true })
      )
    } else {
      setNotifications((prev) => prev.map((item) => ({ ...item, is_read: true })))
    }
  }

  const handleNotificationDeleted = (deletedId) => {
    setNotifications((prev) => prev.filter((item) => item.id !== deletedId))
  }

  const handleAllCleared = () => {
    setNotifications([])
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

  const handleCycleLanguage = () => {
    const idx = languages.findIndex((l) => l.code === language)
    const next = languages[(idx + 1) % languages.length]
    setLanguage(next.code)
  }

  const activeLang = languages.find((l) => l.code === language) || languages[0]

  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.email ||
    (supabaseConfigured ? 'Guest User' : 'Setup Required')

  const displayRole = isDemoUser
    ? 'Plant Enthusiast • Demo'
    : profile?.role
      ? profile.role === 'admin'
        ? 'Administrator'
        : 'Plant Enthusiast'
      : supabaseConfigured
        ? 'Not Signed In'
        : 'Supabase Pending'

  const renderNavContent = (onItemClick) => (
    <div className="relative flex h-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#0E3F1E] via-[#0B3418] to-[#082611] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-48 overflow-hidden opacity-45"
      >
        <img
          src={heroLeafImg}
          alt=""
          className="h-full w-full object-cover object-left-bottom"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#082611] via-[#082611]/55 to-transparent" />
      </div>

      <div className="relative z-10 flex flex-1 flex-col overflow-y-auto">
        <div className="flex items-center justify-between px-4 py-5 border-b border-white/10">
          <BrandLogo light to="/" />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-white/75 hover:bg-white/10 lg:hidden cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Dashboard navigation" className="px-3 py-4 space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onItemClick}
                className={({ isActive }) =>
                  `group relative flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-white/15 text-white shadow-xs'
                      : 'text-white/80 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#22C55E]"
                      />
                    )}
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`h-4.5 w-4.5 shrink-0 transition-colors duration-200 ${
                          isActive ? 'text-[#86EFAC]' : 'text-white/75 group-hover:text-white'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{t(item.labelKey)}</span>
                    </span>
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>

        <div className="mt-2 px-3 pt-3 border-t border-white/10">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <LogOut className="h-4.5 w-4.5 shrink-0 text-white/75" aria-hidden="true" />
            <span>{accessToken ? t('nav.logout', 'Logout') : t('nav.signIn', 'Sign In')}</span>
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#F5F7F4] text-[#17231B] flex">
      <aside className="hidden w-56 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{renderNavContent(() => {})}</div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="modal-backdrop fixed inset-0 bg-[#17231B]/50 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="drawer-panel relative z-10 w-68 max-w-[85vw] shadow-2xl">
            {renderNavContent(() => setSidebarOpen(false))}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col overflow-x-clip">
        <header className="sticky top-0 z-30 border-b border-[#166534]/10 bg-white/95 backdrop-blur-md">
          <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-7 md:grid md:grid-cols-[minmax(0,1fr)_minmax(14rem,22rem)_minmax(0,1fr)] md:items-center">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar navigation"
                className="btn-snappy inline-flex items-center justify-center rounded-xl border border-[#166534]/15 bg-[#F8FAF7] p-2 text-[#17231B] hover:bg-[#DCFCE7]/50 lg:hidden cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>

              <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534] sm:inline-flex">
                <LayoutGrid className="h-4.5 w-4.5" aria-hidden="true" />
              </span>

              <div key={pathname} className="animate-title-fade min-w-0">
                <h1 className="truncate text-lg font-bold text-[#17231B] leading-tight">
                  {resolvedTitle}
                </h1>
                {resolvedSubtitle && (
                  <p className="truncate text-xs text-[#17231B]/60">{resolvedSubtitle}</p>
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
                  placeholder={t('header.searchPlaceholder', 'Search supported crops...')}
                  aria-label="Search supported crops"
                  className="w-full rounded-full border border-[#166534]/15 bg-[#F8FAF7] py-2 pr-4 pl-10 text-xs text-[#17231B] placeholder:text-[#17231B]/45 focus:border-[#166534] focus:bg-white focus:outline-none"
                />
              </div>
            </form>

            <div className="flex items-center justify-end gap-2.5 shrink-0">
              <div
                title="FastAPI Backend Connection"
                className="hidden items-center gap-1.5 rounded-full border border-[#166534]/12 bg-[#F8FAF7] px-2.5 py-1 text-[11px] font-medium xl:inline-flex"
              >
                {apiStatus === 'checking' && (
                  <>
                    <Activity className="h-3 w-3 animate-pulse text-amber-500" aria-hidden="true" />
                    <span className="text-[#17231B]/70">API: Checking</span>
                  </>
                )}
                {apiStatus === 'connected' && (
                  <>
                    <CheckCircle2 className="h-3 w-3 text-[#22C55E]" aria-hidden="true" />
                    <span className="text-[#166534]">API: Connected</span>
                  </>
                )}
                {apiStatus === 'error' && (
                  <>
                    <XCircle className="h-3 w-3 text-rose-500" aria-hidden="true" />
                    <span className="text-rose-700">API: Offline</span>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={handleCycleLanguage}
                title={`Switch language (current: ${activeLang.label})`}
                aria-label={`Switch portal language, current ${activeLang.label}`}
                className="btn-snappy inline-flex h-9 items-center gap-1 rounded-full border border-[#166534]/15 bg-[#F8FAF7] px-2.5 text-[11px] font-bold text-[#166534] hover:bg-[#DCFCE7]/60 cursor-pointer"
              >
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{activeLang.short}</span>
              </button>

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
                className="flex items-center gap-2.5 rounded-full py-1 pr-2 pl-1 transition-colors hover:bg-[#F8FAF7]"
              >
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={displayName}
                    className="h-9 w-9 rounded-full object-cover ring-2 ring-[#DCFCE7]"
                  />
                ) : (
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DCFCE7] text-[#166534] ring-2 ring-[#DCFCE7]">
                    <User className="h-4 w-4" aria-hidden="true" />
                  </span>
                )}
                <div className="hidden text-left sm:block">
                  <p className="max-w-[140px] truncate text-xs font-bold text-[#17231B] leading-tight">
                    {displayName}
                  </p>
                  <p className="text-[11px] text-[#17231B]/60 leading-tight">
                    {displayRole}
                  </p>
                </div>
                <ChevronDown
                  className="hidden h-3.5 w-3.5 text-[#17231B]/50 sm:block"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </header>

        <main key={pathname} className="animate-page-enter flex-1 p-4 sm:p-6">
          <Suspense
            fallback={
              <div
                role="status"
                aria-live="polite"
                className="flex min-h-[45vh] items-center justify-center"
              >
                <div className="flex items-center gap-2.5 rounded-2xl border border-[#166534]/12 bg-white px-4 py-3 text-sm font-medium text-[#17231B]/75 shadow-xs">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#166534]/25 border-t-[#166534]" />
                  <span>Loading section…</span>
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
