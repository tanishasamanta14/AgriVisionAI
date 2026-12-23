import { Globe } from 'lucide-react'
import { usePreferences } from '../context/PreferencesContext'

/**
 * Compact, tactile native-script language switcher (EN | हिन्दी | বাংলা)
 * for public entry pages (Landing Page Navbar & Login Page).
 */
function LanguageTogglePill({ compact = false, className = '' }) {
  const { language, setLanguage, languages } = usePreferences()

  return (
    <div
      role="group"
      aria-label="Choose language"
      className={`inline-flex items-center gap-0.5 rounded-full border border-[#166534]/15 bg-white p-1 shadow-2xs ${className}`}
    >
      <Globe className="ml-1.5 mr-1 h-3.5 w-3.5 shrink-0 text-[#166534]" aria-hidden="true" />
      {languages.map((lang) => {
        const active = language === lang.code
        const label = compact ? lang.short : lang.code === 'en' ? 'EN' : lang.nativeLabel
        return (
          <button
            key={lang.code}
            type="button"
            onClick={() => setLanguage(lang.code)}
            aria-pressed={active}
            title={`${lang.nativeLabel} (${lang.label})`}
            className={`btn-snappy rounded-full px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
              active
                ? 'bg-[#166534] text-white shadow-2xs'
                : 'text-[#17231B]/75 hover:bg-[#DCFCE7]/60 hover:text-[#166534]'
            }`}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}

export default LanguageTogglePill
