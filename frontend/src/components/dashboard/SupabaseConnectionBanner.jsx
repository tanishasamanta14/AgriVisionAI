import { AlertCircle, KeyRound, LogIn } from 'lucide-react'
import { Link } from 'react-router-dom'

/**
 * Displays an explicit connection-required or sign-in-required notice
 * without ever fabricating fallback data.
 */
function SupabaseConnectionBanner({
  supabaseConfigured,
  isAuthenticated,
  backendSupabaseStatus,
  isDemoUser = false,
}) {
  if (isDemoUser || (supabaseConfigured && isAuthenticated)) {
    return null
  }

  if (!supabaseConfigured || backendSupabaseStatus === 'not_configured') {
    return (
      <div
        role="status"
        className="rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-3">
          <KeyRound className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" aria-hidden="true" />
          <div className="text-xs sm:text-sm text-amber-950">
            <p className="font-bold">Supabase Connection Required</p>
            <p className="mt-1 leading-relaxed text-amber-900">
              Valid Supabase credentials are not configured yet. Add{' '}
              <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[11px]">
                VITE_SUPABASE_URL
              </code>{' '}
              and{' '}
              <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[11px]">
                VITE_SUPABASE_ANON_KEY
              </code>{' '}
              to <code className="font-mono text-[11px]">frontend/.env</code>, or sign in
              with the local development Demo Account.
            </p>
          </div>
        </div>

        <Link
          to="/login"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#166534] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#14532d]"
        >
          <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Sign In / Demo</span>
        </Link>
      </div>
    )
  }

  return (
    <div
      role="status"
      className="rounded-2xl border border-[#166534]/20 bg-[#DCFCE7]/60 p-4 sm:p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="h-5 w-5 shrink-0 text-[#166534] mt-0.5" aria-hidden="true" />
        <div className="text-xs sm:text-sm text-[#17231B]">
          <p className="font-bold">Sign in to view your live plant data</p>
          <p className="mt-0.5 text-[#17231B]/75">
            Authenticate with your Supabase account to load your personal scans, plants,
            and analytics protected by Row Level Security.
          </p>
        </div>
      </div>
      <Link
        to="/login"
        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#166534] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#14532d]"
      >
        <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Sign In</span>
      </Link>
    </div>
  )
}

export default SupabaseConnectionBanner
