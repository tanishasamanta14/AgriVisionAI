import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import BrandLogo from './BrandLogo'

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Supported Plants', href: '#supported-plants' },
  { label: 'About', href: '#why-choose-us' },
]

/**
 * Sticky top navigation bar with responsive mobile drawer.
 */
function Navbar({ onOpenModal }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleNavClick = () => {
    setMobileOpen(false)
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#166534]/10 bg-[#F8FAF7]/90 backdrop-blur-md">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8"
      >
        <BrandLogo />

        <ul className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                className="text-sm font-medium text-[#17231B]/80 transition-colors hover:text-[#166534]"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-3 lg:flex">
          <button
            type="button"
            onClick={() => onOpenModal('login')}
            className="rounded-xl px-4 py-2 text-sm font-semibold text-[#166534] transition-colors hover:bg-[#DCFCE7]/70 cursor-pointer"
          >
            Login
          </button>
          <a
            href="#how-it-works"
            className="rounded-xl bg-[#166534] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#14532d] hover:shadow-md"
          >
            Get Started
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-menu"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex items-center justify-center rounded-xl border border-[#166534]/15 bg-white p-2 text-[#17231B] transition-colors hover:bg-[#DCFCE7]/50 lg:hidden cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {mobileOpen && (
        <div
          id="mobile-nav-menu"
          className="border-t border-[#166534]/10 bg-[#F8FAF7] px-4 py-4 shadow-sm lg:hidden"
        >
          <ul className="space-y-1">
            {NAV_LINKS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={handleNavClick}
                  className="block rounded-xl px-3 py-2.5 text-sm font-medium text-[#17231B]/85 transition-colors hover:bg-[#DCFCE7]/60 hover:text-[#166534]"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-col gap-2.5 border-t border-[#166534]/10 pt-4 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false)
                onOpenModal('login')
              }}
              className="w-full rounded-xl border border-[#166534]/20 bg-white px-4 py-2.5 text-sm font-semibold text-[#166534] transition-colors hover:bg-[#DCFCE7]/50 cursor-pointer"
            >
              Login
            </button>
            <a
              href="#how-it-works"
              onClick={handleNavClick}
              className="w-full rounded-xl bg-[#166534] px-4 py-2.5 text-center text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#14532d]"
            >
              Get Started
            </a>
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
