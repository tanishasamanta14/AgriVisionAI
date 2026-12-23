import { Activity, CheckCircle2, XCircle } from 'lucide-react'
import { usePreferences } from '../context/PreferencesContext'
import { getLandingCopy } from '../i18n/landingTranslations'
import BrandLogo from './BrandLogo'

const CURRENT_YEAR = new Date().getFullYear()

/**
 * Site footer with navigation links, legal links, and live API connectivity status.
 */
function Footer({ apiStatus, onOpenModal }) {
  const { language } = usePreferences()
  const copy = getLandingCopy(language).footer

  return (
    <footer className="border-t border-[#166534]/15 bg-[#17231B] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <BrandLogo light />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
              {copy.tagline}
            </p>
          </div>

          <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm font-medium text-white/80">
            <a href="#why-choose-us" className="transition-colors hover:text-[#22C55E]">
              {copy.about}
            </a>
            <a href="#features" className="transition-colors hover:text-[#22C55E]">
              {copy.features}
            </a>
            <button
              type="button"
              onClick={() => onOpenModal('contact')}
              className="transition-colors hover:text-[#22C55E] cursor-pointer"
            >
              {copy.contact}
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('privacy')}
              className="transition-colors hover:text-[#22C55E] cursor-pointer"
            >
              {copy.privacy}
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('terms')}
              className="transition-colors hover:text-[#22C55E] cursor-pointer"
            >
              {copy.terms}
            </button>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/60 sm:flex-row sm:items-center">
          <p>© {CURRENT_YEAR} AgriVision AI. {copy.rights}</p>

          {/* Preserves and surfaces Phase 1 backend health connectivity */}
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
            {apiStatus === 'checking' && (
              <>
                <Activity className="h-3.5 w-3.5 animate-pulse text-amber-300" aria-hidden="true" />
                <span className="text-white/80">{copy.apiChecking}</span>
              </>
            )}
            {apiStatus === 'connected' && (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-[#22C55E]" aria-hidden="true" />
                <span className="text-[#DCFCE7]">{copy.apiConnected}</span>
              </>
            )}
            {apiStatus === 'error' && (
              <>
                <XCircle className="h-3.5 w-3.5 text-rose-400" aria-hidden="true" />
                <span className="text-rose-200">{copy.apiOffline}</span>
              </>
            )}
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
