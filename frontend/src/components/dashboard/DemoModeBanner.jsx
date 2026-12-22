import { Info } from 'lucide-react'
import { usePreferences } from '../../context/PreferencesContext'

/**
 * Subtle indicator shown only when signed in with the development Demo Account.
 */
function DemoModeBanner({ isDemoUser, authMode }) {
  const { t } = usePreferences()
  if (!isDemoUser) return null

  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#166534]/20 bg-[#DCFCE7]/65 px-4 py-3 text-xs text-[#17231B]"
    >
      <div className="flex items-center gap-2.5">
        <span className="inline-flex items-center rounded-full bg-[#166534] px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase">
          {t('demo.badge', 'DEMO ACCOUNT')}
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium">
          <Info className="h-3.5 w-3.5 shrink-0 text-[#166534]" aria-hidden="true" />
          <span>{t('demo.exploring', 'You are exploring AgriVision AI using demonstration data.')}</span>
        </span>
      </div>

      <span className="text-[11px] font-medium text-[#166534]">
        {authMode === 'local_demo'
          ? t('demo.localStore', 'Local development demo store')
          : t('demo.isolated', 'Isolated Supabase demo records')}
      </span>
    </div>
  )
}

export default DemoModeBanner
