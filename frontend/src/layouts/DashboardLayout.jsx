import { useEffect, useState } from 'react'
import {
  Activity,
  Bell,
  BookOpen,
  CheckCircle2,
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
import { Link, NavLink, useNavigate } from 'react-router-dom'
import heroLeafImg from '../assets/images/hero-leaf.jpg'
import BrandLogo from '../components/BrandLogo'
import { useAuth } from '../context/AuthContext'
import { fetchNotifications } from '../services/api'

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: Home },
  { label: 'My Plants', to: '/my-plants', icon: Sprout },
  { label: 'Scan Plant', to: '/scan', icon: ScanLine },
  { label: 'Health History', to: '/history', icon: History },
  { label: 'Weather & Risk', to: '/weather-risk', icon: CloudSun },
  { label: 'AI Assistant', to: '/ai-assistant', icon: Sparkles },
  { label: 'Plant Library', to: '/plant-library', icon: BookOpen },
  { label: 'Notifications', to: '/notifications', icon: Bell, showUnreadCount: true },
  { label: 'Profile & Settings', to: '/profile', icon: Settings },
]

/**
 * Shared dark-forest sidebar & light header layout wired to real auth & unread notifications.
 */
function DashboardLayout({ title, subtitle, apiStatus, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [unreadCount, setUnreadCount] = useState(0)
  const navigate = useNavigate()
  const { accessToken, profile, user, supabaseConfigured, isDemoUser, signOut } = useAuth()

  useEffect(() => {
    if (!accessToken) {
      setUnreadCount(0)
      return
    }
    const controller = new AbortController()
    fetchNotifications(accessToken, controller.signal)
      .then((rows) => {
        if (Array.isArray(rows)) {
          setUnreadCount(rows.filter((item) => !item.is_read).length)
        }
      })
      .catch(() => setUnreadCount(0))

    return () => controller.abort()
  }, [accessToken])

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
                        className={`h-4.5 w-4.5 shrink-0 ${
                          isActive ? 'text-[#86EFAC]' : 'text-white/75 group-hover:text-white'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.label}</span>
                    </span>

                    {item.showUnreadCount && unreadCount > 0 && (
                      <span className="ml-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#22C55E] px-1.5 text-[11px] font-bold text-[#082611]">
                        {unreadCount}
                      </span>
                    )}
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
            <span>{accessToken ? 'Logout' : 'Sign In'}</span>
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
            className="fixed inset-0 bg-[#17231B]/50 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-68 max-w-[85vw] shadow-2xl">
            {renderNavContent(() => setSidebarOpen(false))}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
        <header className="sticky top-0 z-30 border-b border-[#166534]/10 bg-white/95 backdrop-blur-md">
          <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-7">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar navigation"
                className="inline-flex items-center justify-center rounded-xl border border-[#166534]/15 bg-[#F8FAF7] p-2 text-[#17231B] hover:bg-[#DCFCE7]/50 lg:hidden cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>

              <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534] sm:inline-flex">
                <LayoutGrid className="h-4.5 w-4.5" aria-hidden="true" />
              </span>

              <div className="min-w-0">
                <h1 className="truncate text-lg font-bold text-[#17231B] leading-tight">
                  {title}
                </h1>
                {subtitle && (
                  <p className="truncate text-xs text-[#17231B]/60">{subtitle}</p>
                )}
              </div>
            </div>

            <form
              onSubmit={handleSearchSubmit}
              className="hidden max-w-sm flex-1 md:block"
            >
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#17231B]/45"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search supported crops..."
                  aria-label="Search supported crops"
                  className="w-full rounded-full border border-[#166534]/15 bg-[#F8FAF7] py-2 pr-4 pl-10 text-xs text-[#17231B] placeholder:text-[#17231B]/45 focus:border-[#166534] focus:bg-white focus:outline-none"
                />
              </div>
            </form>

            <div className="flex items-center gap-3 shrink-0">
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

              <Link
                to="/notifications"
                aria-label="Notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#166534]/12 bg-[#F8FAF7] text-[#17231B]/80 transition-colors hover:bg-[#DCFCE7]/60 hover:text-[#166534]"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
                )}
              </Link>

              <Link
                to="/profile"
                className="flex items-center gap-2.5 rounded-full py-1 pr-2 pl-1 transition-colors hover:bg-[#F8FAF7]"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DCFCE7] text-[#166534] ring-2 ring-[#DCFCE7]">
                  <User className="h-4 w-4" aria-hidden="true" />
                </span>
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

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  )
}

export default DashboardLayout
