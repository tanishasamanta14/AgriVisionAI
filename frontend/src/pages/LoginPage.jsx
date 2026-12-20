import { useRef, useState } from 'react'
import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  User,
  Wand2,
} from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const DEMO_ACCOUNT_EMAIL = 'demo@agrivision.ai'
const DEMO_ACCOUNT_PASSWORD = 'AgriVision@Demo123'
const CURRENT_YEAR = new Date().getFullYear()

/**
 * Authentication page (/login) supporting real Supabase Auth, Forgot Password
 * recovery, Resend Confirmation email, and Demo Account auto-fill.
 */
function LoginPage({ backendSupabaseStatus }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const submitBtnRef = useRef(null)
  const { notify } = useToast()
  const {
    accessToken,
    loading: authLoading,
    supabaseConfigured,
    demoModeEnabled,
    signIn,
    signUp,
    signInDemo,
    requestPasswordReset,
    resendVerificationEmail,
  } = useAuth()

  const rawMode = searchParams.get('mode')
  const mode = rawMode === 'signup' ? 'signup' : rawMode === 'forgot' ? 'forgot' : 'signin'

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [resending, setResending] = useState(false)
  const [canResendConfirm, setCanResendConfirm] = useState(false)
  const [error, setError] = useState('')
  const [infoMessage, setInfoMessage] = useState('')

  const fromLocation = location.state?.from
  const redirectTarget = fromLocation?.pathname
    ? `${fromLocation.pathname}${fromLocation.search || ''}`
    : '/dashboard'
  const redirectedFromProtected = Boolean(location.state?.authRequired)

  if (!authLoading && accessToken) {
    return <Navigate to={redirectTarget} replace />
  }

  const switchMode = (nextMode) => {
    setError('')
    setInfoMessage('')
    setCanResendConfirm(false)
    if (nextMode === 'signup' || nextMode === 'forgot') {
      setSearchParams({ mode: nextMode }, { replace: true })
    } else if (searchParams.has('mode')) {
      setSearchParams({}, { replace: true })
    }
  }

  const handleAutoFillDemo = () => {
    switchMode('signin')
    setEmail(DEMO_ACCOUNT_EMAIL)
    setPassword(DEMO_ACCOUNT_PASSWORD)
    setInfoMessage('Demo account credentials filled. Click Sign In to continue.')
    notify({
      type: 'info',
      title: 'Demo credentials filled',
      message: `${DEMO_ACCOUNT_EMAIL} ready — click Sign In to enter the dashboard.`,
    })
    window.requestAnimationFrame(() => {
      submitBtnRef.current?.focus()
    })
  }

  const handleResendConfirmation = async () => {
    const trimmedEmail = email.trim()
    if (!trimmedEmail || resending) return
    setResending(true)
    setError('')
    try {
      await resendVerificationEmail(trimmedEmail)
      setInfoMessage(`Verification email resent to ${trimmedEmail}. Please check your inbox.`)
      notify({
        type: 'success',
        title: 'Verification email sent',
        message: `Check ${trimmedEmail} for your confirmation link.`,
      })
    } catch (err) {
      setError(err.message || 'Unable to resend verification email.')
    } finally {
      setResending(false)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setInfoMessage('')
    setCanResendConfirm(false)

    const trimmedEmail = email.trim()
    const normalizedEmail = trimmedEmail.toLowerCase()

    if (mode === 'forgot') {
      if (!supabaseConfigured) {
        setError('Supabase credentials are required to send password reset emails.')
        return
      }
      if (normalizedEmail === DEMO_ACCOUNT_EMAIL) {
        setError('Password reset is disabled for the shared Demo Account.')
        return
      }
      setSubmitting(true)
      try {
        await requestPasswordReset(trimmedEmail)
        setInfoMessage(
          `Password reset link sent to ${trimmedEmail}. Open the link in your email to set a new password.`
        )
        notify({
          type: 'success',
          title: 'Reset email sent',
          message: `Check ${trimmedEmail} for your password recovery link.`,
        })
      } catch (err) {
        setError(err.message || 'Unable to send password reset email.')
      } finally {
        setSubmitting(false)
      }
      return
    }

    if (
      mode === 'signin' &&
      !supabaseConfigured &&
      demoModeEnabled &&
      normalizedEmail === DEMO_ACCOUNT_EMAIL
    ) {
      setSubmitting(true)
      try {
        await signInDemo(normalizedEmail, password)
        navigate(redirectTarget, { replace: true })
      } catch (err) {
        setError(err.detail || err.message || 'Demo authentication failed.')
      } finally {
        setSubmitting(false)
      }
      return
    }

    if (!supabaseConfigured) {
      setError(
        'Supabase credentials are not configured in frontend/.env. Configure Supabase for standard accounts, or enable development Demo Mode.'
      )
      return
    }

    setSubmitting(true)
    try {
      if (mode === 'signin') {
        await signIn(trimmedEmail, password)
        navigate(redirectTarget, { replace: true })
      } else {
        const result = await signUp(trimmedEmail, password, fullName.trim())
        if (result?.session) {
          navigate(redirectTarget, { replace: true })
        } else {
          setCanResendConfirm(true)
          setInfoMessage(
            'Account created. Check your email to confirm your address before signing in.'
          )
        }
      }
    } catch (err) {
      const msg = err.message || 'Authentication failed.'
      setError(msg)
      if (/confirm|verified/i.test(msg)) {
        setCanResendConfirm(true)
      }
    } finally {
      setSubmitting(false)
    }
  }

  const canAuthenticate = supabaseConfigured || demoModeEnabled

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#DCFCE7]/45 via-[#F8FAF7] to-[#F8FAF7] flex flex-col justify-between px-4 py-8 sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#166534] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
      </div>

      <main className="animate-card-pop mx-auto my-8 w-full max-w-md rounded-3xl border border-[#166534]/12 bg-white p-8 shadow-xl shadow-[#166534]/8">
        <div className="flex justify-center">
          <BrandLogo to="/" />
        </div>

        <div className="mt-6 text-center">
          <h1 className="text-2xl font-extrabold text-[#17231B]">
            {mode === 'signin'
              ? 'Sign In to AgriVision AI'
              : mode === 'signup'
                ? 'Create Your Account'
                : 'Reset Your Password'}
          </h1>
          <p className="mt-1.5 text-sm text-[#17231B]/70">
            {mode === 'forgot'
              ? 'Enter your account email and we will send a password recovery link.'
              : 'Access your plant health dashboard and synchronized scan history.'}
          </p>
        </div>

        {redirectedFromProtected && mode !== 'forgot' && (
          <div
            role="status"
            className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#166534]/15 bg-[#DCFCE7]/50 px-4 py-3 text-xs text-[#166534]"
          >
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p className="font-medium leading-relaxed">
              Please sign in or create an account first to view your AgriVision AI dashboard.
            </p>
          </div>
        )}

        {!supabaseConfigured && (
          <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950 flex items-start gap-2.5">
            <KeyRound className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-bold">Supabase Credentials Missing</p>
              <p className="mt-1 leading-relaxed">
                Configure <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
                <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> in{' '}
                <code className="font-mono">frontend/.env</code> for standard user accounts
                (backend status: <span className="font-semibold">{backendSupabaseStatus}</span>).
              </p>
            </div>
          </div>
        )}

        {mode !== 'forgot' && (
          <div className="relative mt-6 grid grid-cols-2 rounded-xl bg-[#F8FAF7] p-1 border border-[#166534]/12">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-0.25rem)] rounded-lg bg-[#166534] shadow-xs transition-transform duration-200 ease-out"
              style={{ transform: mode === 'signup' ? 'translateX(100%)' : 'translateX(0%)' }}
            />
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className={`relative z-10 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'signin' ? 'text-white' : 'text-[#17231B]/70 hover:text-[#166534]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className={`relative z-10 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'signup' ? 'text-white' : 'text-[#17231B]/70 hover:text-[#166534]'
              }`}
            >
              Create Account
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === 'signup' && (
            <div>
              <label htmlFor="login-name" className="block text-xs font-semibold text-[#17231B]">
                Full Name
              </label>
              <div className="relative mt-1.5">
                <User
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#17231B]/45"
                  aria-hidden="true"
                />
                <input
                  id="login-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-[#166534]/20 bg-[#F8FAF7] py-2.5 pr-4 pl-10 text-sm text-[#17231B] focus:border-[#166534] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-[#17231B]">
              Email Address
            </label>
            <div className="relative mt-1.5">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#17231B]/45"
                aria-hidden="true"
              />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="grower@example.com"
                className="w-full rounded-xl border border-[#166534]/20 bg-[#F8FAF7] py-2.5 pr-4 pl-10 text-sm text-[#17231B] focus:border-[#166534] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-[#17231B]"
                >
                  Password
                </label>
                {mode === 'signin' && supabaseConfigured && (
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="text-xs font-semibold text-[#166534] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative mt-1.5">
                <Lock
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#17231B]/45"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-xl border border-[#166534]/20 bg-[#F8FAF7] py-2.5 pr-10 pl-10 text-sm text-[#17231B] focus:border-[#166534] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-[#17231B]/50 hover:text-[#166534] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          )}

          <button
            ref={submitBtnRef}
            type="submit"
            disabled={submitting || !canAuthenticate}
            className="btn-snappy w-full rounded-xl bg-[#166534] py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#14532d] disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
          >
            {submitting
              ? 'Processing...'
              : mode === 'signin'
                ? 'Sign In'
                : mode === 'signup'
                  ? 'Create Account'
                  : 'Send Reset Link'}
          </button>

          {mode === 'forgot' && (
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className="w-full text-center text-xs font-semibold text-[#166534] hover:underline cursor-pointer"
            >
              Back to Sign In
            </button>
          )}
        </form>

        {error && (
          <div role="alert" className="mt-4 space-y-2">
            <p className="text-xs font-semibold text-rose-700">{error}</p>
            {canResendConfirm && email.trim() && (
              <button
                type="button"
                onClick={handleResendConfirmation}
                disabled={resending}
                className="btn-snappy inline-flex items-center gap-1.5 rounded-lg border border-[#166534]/20 bg-[#F8FAF7] px-3 py-1.5 text-xs font-semibold text-[#166534] hover:bg-[#DCFCE7]/60 disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${resending ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{resending ? 'Resending...' : 'Resend verification email'}</span>
              </button>
            )}
          </div>
        )}

        {infoMessage && (
          <div
            role="status"
            className="mt-4 rounded-xl bg-[#DCFCE7] p-3 text-xs font-medium text-[#166534] space-y-2"
          >
            <p>{infoMessage}</p>
            {canResendConfirm && email.trim() && (
              <button
                type="button"
                onClick={handleResendConfirmation}
                disabled={resending}
                className="btn-snappy inline-flex items-center gap-1.5 rounded-lg border border-[#166534]/25 bg-white px-3 py-1.5 text-xs font-semibold text-[#166534] hover:bg-[#F8FAF7] disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${resending ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{resending ? 'Resending...' : 'Resend verification email'}</span>
              </button>
            )}
          </div>
        )}

        {canAuthenticate && mode !== 'forgot' && (
          <div className="mt-6 border-t border-[#166534]/10 pt-5">
            <div className="rounded-2xl border border-[#166534]/15 bg-[#F8FAF7] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#166534]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Quick Demo Access
                </span>
                <span className="rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-bold text-[#166534]">
                  DEMO ONLY
                </span>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-[#17231B]/75">
                Auto-fill the isolated demo account (<span className="font-mono">{DEMO_ACCOUNT_EMAIL}</span>)
                to explore sample plants, scans, and alerts faster.
              </p>
              <button
                type="button"
                onClick={handleAutoFillDemo}
                disabled={submitting}
                className="btn-snappy mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#166534]/25 bg-white px-4 py-2.5 text-xs font-semibold text-[#166534] hover:bg-[#DCFCE7]/60 cursor-pointer disabled:opacity-50"
              >
                <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Auto-Fill Demo Account</span>
              </button>
            </div>
          </div>
        )}
      </main>

      <p className="text-center text-xs text-[#17231B]/55">
        © {CURRENT_YEAR} AgriVision AI — Secured by Auth &amp; RLS
      </p>
    </div>
  )
}

export default LoginPage
