import { useState } from 'react'
import {
  Activity,
  Bell,
  BookOpen,
  CheckCircle2,
  CloudSunRain,
  History,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  ScanLine,
  Sprout,
  User,
  X,
  XCircle,
} from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import { DEMO_USER } from '../data/dashboardPreviewData'

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'My Plants', to: '/my-plants', icon: Sprout },
  { label: 'Scan Plant', to: '/scan', icon: ScanLine },
  { label: 'Health History', to: '/history', icon: History },
  { label: 'Weather & Risk', to: '/weather-risk', icon: CloudSunRain },
  { label: 'Notifications', to: '/notifications', icon: Bell },
  { label: 'Plant Library', to: '/plant-library', icon: BookOpen },
  { label: 'Profile', to: '/profile', icon: User },
]

/**
 * Shared responsive sidebar layout for all User Dashboard routes.
 */
function DashboardLayout({ title, subtitle, apiStatus, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navigate = useNavigate()

  const handleLogout = () => {
    setSidebarOpen(false)
    navigate('/login')
  }

  const renderNavContent = (onItemClick) => (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex items-center justify-between px-4 py-5 border-b border-[#166534]/10">
          <BrandLogo to="/" />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-[#17231B]/70 hover:bg-[#DCFCE7]/60 lg:hidden cursor-pointer"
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
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[#166534] text-white shadow-sm'
                      : 'text-[#17231B]/75 hover:bg-[#DCFCE7]/60 hover:text-[#166534]'
                  }`
                }
              >
                <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>
      </div>

      <div className="border-t border-[#166534]/10 p-3 space-y-1.5">
        <Link
          to="/"
          onClick={onItemClick}
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#17231B]/75 transition-colors hover:bg-[#DCFCE7]/50 hover:text-[#166534]"
        >
          <Home className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-50 cursor-pointer"
        >
          <LogOut className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#F8FAF7] text-[#17231B] flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#166534]/12 bg-white lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          {renderNavContent(() => {})}
        </div>
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#17231B]/45 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white shadow-2xl">
            {renderNavContent(() => setSidebarOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-[#166534]/10 bg-[#F8FAF7]/90 backdrop-blur-md">
          <div className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar navigation"
                className="inline-flex items-center justify-center rounded-xl border border-[#166534]/15 bg-white p-2 text-[#17231B] hover:bg-[#DCFCE7]/50 lg:hidden cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-lg font-bold text-[#17231B] sm:text-xl">
                  {title}
                </h1>
                {subtitle && (
                  <p className="truncate text-xs text-[#17231B]/65">{subtitle}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="hidden items-center gap-1.5 rounded-full border border-[#166534]/15 bg-white px-3 py-1 text-xs font-medium sm:inline-flex">
                {apiStatus === 'checking' && (
                  <>
                    <Activity className="h-3.5 w-3.5 animate-pulse text-amber-500" aria-hidden="true" />
                    <span className="text-[#17231B]/70">API: Checking</span>
                  </>
                )}
                {apiStatus === 'connected' && (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#22C55E]" aria-hidden="true" />
                    <span className="text-[#166534]">API: Connected</span>
                  </>
                )}
                {apiStatus === 'error' && (
                  <>
                    <XCircle className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
                    <span className="text-rose-700">API: Offline</span>
                  </>
                )}
              </div>

              <Link
                to="/scan"
                className="hidden items-center gap-1.5 rounded-xl bg-[#166534] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#14532d] sm:inline-flex"
              >
                <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Scan Plant</span>
              </Link>

              <Link
                to="/profile"
                title={DEMO_USER.name}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DCFCE7] text-xs font-bold text-[#166534] ring-1 ring-[#166534]/20 hover:bg-[#166534] hover:text-white transition-colors"
              >
                {DEMO_USER.initials}
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  )
}

export default DashboardLayout
