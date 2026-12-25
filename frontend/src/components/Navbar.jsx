import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { usePreferences } from '../context/PreferencesContext'
import { getLandingCopy } from '../i18n/landingTranslations'
import BrandLogo from './BrandLogo'
import LanguageTogglePill from './LanguageTogglePill'

const NAV_LINKS = [
  { key: 'home', href: '#home' },
  { key: 'features', href: '#features' },
  { key: 'howItWorks', href: '#how-it-works' },
  { key: 'supportedPlants', href: '#supported-plants' },
  { key: 'about', href: '#why-choose-us' },
]

/**
 * Sticky top navigation bar with scroll-reactive elevation, language switcher,
 * and responsive mobile drawer.
 */
function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { accessToken } = useAuth()
  const { language } = usePreferences()
  const copy = getLandingCopy(language).nav
  const getStartedTarget = accessToken ? '/dashboard' : '/login?mode=signup'

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleNavClick = () => {
    setMobileOpen(false)
  }

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-all duration-200 backdrop-blur-md ${
        scrolled
          ? 'border-[#166534]/15 bg-[#F8FAF7]/95 shadow-sm shadow-[#166534]/5'
          : 'border-[#166534]/10 bg-[#F8FAF7]/90'
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8"
      >
        <BrandLogo to="#home" />

        <ul className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                className="nav-link-underline text-sm font-medium text-[#17231B]/80 transition-colors hover:text-[#166534] whitespace-nowrap"
              >
                {copy[item.key]}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2.5 lg:flex">
          <LanguageTogglePill />
          {!accessToken && (
            <Link
              to="/login"
              className="btn-snappy rounded-xl px-3.5 py-2 text-sm font-semibold text-[#166534] hover:bg-[#DCFCE7]/70 whitespace-nowrap"
            >
              {copy.login}
            </Link>
          )}
          <Link
            to={getStartedTarget}
            className="btn-snappy rounded-xl bg-[#166534] px-4.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:-translate-y-0.5 hover:bg-[#14532d] hover:shadow-md whitespace-nowrap"
          >
            {accessToken ? copy.goToDashboard : copy.getStarted}
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <LanguageTogglePill compact />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="btn-snappy inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#166534]/15 bg-white text-[#17231B] hover:bg-[#DCFCE7]/50 cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div
          id="mobile-nav-menu"
          className="dropdown-panel border-t border-[#166534]/10 bg-[#F8FAF7] px-4 py-4 shadow-sm lg:hidden"
        >
          <ul className="space-y-1">
            {NAV_LINKS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={handleNavClick}
                  className="block rounded-xl px-3 py-2.5 text-sm font-medium text-[#17231B]/85 transition-colors hover:bg-[#DCFCE7]/60 hover:text-[#166534]"
                >
                  {copy[item.key]}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-col gap-2.5 border-t border-[#166534]/10 pt-4 sm:flex-row">
            {!accessToken && (
              <Link
                to="/login"
                onClick={handleNavClick}
                className="btn-snappy w-full rounded-xl border border-[#166534]/20 bg-white px-4 py-2.5 text-center text-sm font-semibold text-[#166534] hover:bg-[#DCFCE7]/50"
              >
                {copy.login}
              </Link>
            )}
            <Link
              to={getStartedTarget}
              onClick={handleNavClick}
              className="btn-snappy w-full rounded-xl bg-[#166534] px-4 py-2.5 text-center text-sm font-semibold text-white shadow-sm hover:bg-[#14532d]"
            >
              {accessToken ? copy.goToDashboard : copy.getStarted}
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
