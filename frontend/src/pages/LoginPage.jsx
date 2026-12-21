import { useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CloudSun,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Sprout,
  User,
  Wand2,
} from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import heroLeafImg from '../assets/images/hero-leaf.webp'
import BrandLogo from '../components/BrandLogo'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const DEMO_ACCOUNT_EMAIL = 'demo@agrivision.ai'
const DEMO_ACCOUNT_PASSWORD = 'AgriVision@Demo123'
const CURRENT_YEAR = new Date().getFullYear()

/**
 * Split-screen Farmer-First Authentication page (/login).
 * Supports real Supabase Auth, Forgot Password recovery, Resend Confirmation email,
 * and 1-click Auto-Fill Demo Account.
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
  const redirectTarget = location.state?.from || '/dashboard'
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [resending, setResending] = useState(false)
  const [canResendVerification, setCanResendVerification] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const setMode = (nextMode) => {
    setError('')
    setNotice('')
    setCanResendVerification(false)
    if (nextMode === 'signin') {
      setSearchParams({}, { replace: true })
    } else {
      setSearchParams({ mode: nextMode }, { replace: true })
    }
  }

  if (!authLoading && accessToken) {
    return <Navigate to={redirectTarget} replace />
  }

  const handleAutoFillDemo = () => {
    setError('')
    setNotice('')
    setCanResendVerification(false)
    if (mode !== 'signin') {
      setMode('signin')
    }
    setEmail(DEMO_ACCOUNT_EMAIL)
    setPassword(DEMO_ACCOUNT_PASSWORD)
    notify({
      type: 'info',
      title: 'Demo credentials filled',
      message: 'Click Sign In to explore the sample farm plots, scans, and live weather.',
    })
    window.setTimeout(() => {
      submitBtnRef.current?.focus()
    }, 60)
  }

  const handleResendVerification = async () => {
    const cleanedEmail = email.trim().toLowerCase()
    if (!cleanedEmail) {
      setError('Enter your email address first to resend the verification email.')
      return
    }
    setResending(true)
    setError('')
    try {
      await resendVerificationEmail(cleanedEmail)
      setNotice(`Verification email resent to ${cleanedEmail}. Check your inbox or spam folder.`)
      notify({
        type: 'success',
        title: 'Verification email sent',
        message: `We resent a confirmation link to ${cleanedEmail}.`,
      })
    } catch (err) {
      setError(err?.message || 'Could not resend verification email. Please try again shortly.')
    } finally {
      setResending(false)
    }
  }

  const handleForgotSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setNotice('')
    const cleanedEmail = email.trim().toLowerCase()

    if (!cleanedEmail) {
      setError('Please enter your account email address.')
      return
    }
    if (cleanedEmail === DEMO_ACCOUNT_EMAIL) {
      setError('Password reset is disabled for the shared Demo Account.')
      return
    }
    if (!supabaseConfigured) {
      setError('Password reset requires Supabase Auth configuration.')
      return
    }

    setSubmitting(true)
    try {
      await requestPasswordReset(cleanedEmail)
      setNotice(
        `Password reset link sent to ${cleanedEmail}. Open the email link to choose a new password.`
      )
      notify({
        type: 'success',
        title: 'Reset email sent',
        message: 'Check your inbox for the AgriVision AI password recovery link.',
      })
    } catch (err) {
      setError(err?.message || 'Unable to send password reset email.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmit = async (event) => {
    if (mode === 'forgot') {
      return handleForgotSubmit(event)
    }

    event.preventDefault()
    setError('')
    setNotice('')
    setCanResendVerification(false)

    const cleanedEmail = email.trim().toLowerCase()
    if (!cleanedEmail || !password.trim()) {
      setError('Please enter both your email address and password.')
      return
    }

    if (mode === 'signup' && password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setSubmitting(true)
    try {
      const isDemoCredentials =
        mode === 'signin' &&
        cleanedEmail === DEMO_ACCOUNT_EMAIL &&
        password === DEMO_ACCOUNT_PASSWORD

      if (mode === 'signup') {
        if (!supabaseConfigured) {
          setError('Creating a standard account requires Supabase credentials.')
          setSubmitting(false)
          return
        }
        const data = await signUp(cleanedEmail, password, fullName.trim())
        if (data?.session) {
          notify({
            type: 'success',
            title: 'Account created',
            message: 'Welcome to AgriVision AI! Loading your farm dashboard.',
          })
          navigate(redirectTarget, { replace: true })
        } else {
          setCanResendVerification(true)
          setNotice(
            'Account created! Please check your email inbox to confirm your address before signing in.'
          )
          notify({
            type: 'info',
            title: 'Confirm your email',
            message: 'We sent a confirmation link to your inbox.',
          })
        }
      } else if (isDemoCredentials && !supabaseConfigured && demoModeEnabled) {
        await signInDemo(cleanedEmail, password)
        notify({
          type: 'success',
          title: 'Demo session ready',
          message: 'Signed in with isolated sample farm plots and scans.',
        })
        navigate(redirectTarget, { replace: true })
      } else if (supabaseConfigured) {
        await signIn(cleanedEmail, password)
        notify({
          type: 'success',
          title: isDemoCredentials ? 'Demo account signed in' : 'Welcome back',
          message: 'Opening your live plant health dashboard.',
        })
        navigate(redirectTarget, { replace: true })
      } else {
        setError('Supabase credentials are not configured yet.')
      }
    } catch (err) {
      const rawMsg = err?.detail || err?.message || 'Authentication failed. Please check your credentials.'
      if (/email not confirmed|confirm your email/i.test(rawMsg)) {
        setCanResendVerification(true)
      }
      setError(rawMsg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAF7] grid lg:grid-cols-12">
      {/* Left Botanical Showcase Panel */}
      <aside className="relative hidden overflow-hidden bg-gradient-to-b from-[#0B3B1E] via-[#0B361C] to-[#072613] p-10 text-white lg:col-span-5 lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-80 opacity-45"
        >
          <img
            src={heroLeafImg}
            alt=""
            className="h-full w-full object-cover object-left-bottom"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0B3B1E] via-[#0B3B1E]/60 to-transparent" />
        </div>

        <div className="relative z-10">
          <BrandLogo light to="/" />
          <h2 className="mt-10 text-3xl font-extrabold tracking-tight leading-tight">
            Smart Plant Health Made Simple for Every Farmer.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/75">
            Instant leaf disease scanning, daily rain &amp; fungal risk warnings, and step-by-step
            care plans in your language.
          </p>

          <div className="mt-8 space-y-4">
            <div className="flex items-center gap-4 rounded-2xl border border-white/12 bg-white/8 p-4 backdrop-blur-xs">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
                <Camera className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-bold text-white">Snap Any Leaf for Instant Check</p>
                <p className="text-xs text-white/70">Clear health colors &amp; printable PDF cure guides</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-white/12 bg-white/8 p-4 backdrop-blur-xs">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
                <CloudSun className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-bold text-white">Daily Rain &amp; Fungal Warnings</p>
                <p className="text-xs text-white/70">Know the safest time to water and spray crops</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-white/12 bg-white/8 p-4 backdrop-blur-xs">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
                <Globe className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-bold text-white">Crop Advice in English, हिन्दी &amp; বাংলা</p>
                <p className="text-xs text-white/70">Switch anytime inside Profile &amp; Settings</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 inline-flex items-center gap-2 self-start rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-[#86EFAC] backdrop-blur-xs">
          <Sprout className="h-4 w-4" aria-hidden="true" />
          <span>10+ Crops Supported • Free Weather Risk</span>
        </div>
      </aside>

      {/* Right Clean Auth Form Column */}
      <div className="flex flex-col justify-between px-4 py-6 sm:px-8 lg:col-span-7 lg:px-12">
        <div className="mx-auto flex w-full max-w-md items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#166534] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
          <div className="lg:hidden">
            <BrandLogo to="/" />
          </div>
        </div>

        <main className="mx-auto my-8 w-full max-w-md rounded-3xl border border-[#166534]/12 bg-white p-6 shadow-xl shadow-[#166534]/5 sm:p-8">
          {mode !== 'forgot' ? (
            <div className="grid grid-cols-2 rounded-2xl bg-[#F8FAF7] p-1 border border-[#166534]/10 mb-6">
              <button
                type="button"
                onClick={() => setMode('signin')}
                className={`btn-snappy rounded-xl py-2.5 text-xs font-bold cursor-pointer ${
                  mode === 'signin'
                    ? 'bg-[#166534] text-white shadow-xs'
                    : 'text-[#17231B]/70 hover:text-[#166534]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('signup')}
                className={`btn-snappy rounded-xl py-2.5 text-xs font-bold cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-[#166534] text-white shadow-xs'
                    : 'text-[#17231B]/70 hover:text-[#166534]'
                }`}
              >
                Create Account
              </button>
            </div>
          ) : (
            <div className="mb-5 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-bold text-[#166534]">
                <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                Password Recovery
              </span>
              <button
                type="button"
                onClick={() => setMode('signin')}
                className="text-xs font-bold text-[#166534] hover:underline cursor-pointer"
              >
                Back to Sign In
              </button>
            </div>
          )}

          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#17231B]">
              {mode === 'forgot'
                ? 'Reset Your Password'
                : mode === 'signup'
                  ? 'Create Farm Account'
                  : 'Welcome Back, Farmer!'}
            </h1>
            {mode !== 'forgot' && (
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#DCFCE7] text-[#166534]">
                <Sprout className="h-4 w-4" aria-hidden="true" />
              </span>
            )}
          </div>
          <p className="mt-1.5 text-sm text-[#17231B]/70">
            {mode === 'forgot'
              ? 'Enter your email and we will send a secure password recovery link.'
              : mode === 'signup'
                ? 'Save your crops, scan history, and personalized AI care plans.'
                : 'Sign in to view your farm plots, leaf scans, and weather alerts.'}
          </p>

          {!supabaseConfigured && backendSupabaseStatus !== 'connected' && (
            <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              Supabase credentials are not configured yet — you can still try the local Demo Account below.
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'signup' && (
              <div>
                <label htmlFor="full-name" className="block text-xs font-bold text-[#17231B]">
                  Full Name
                </label>
                <div className="relative mt-1.5">
                  <User
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#17231B]/45"
                    aria-hidden="true"
                  />
                  <input
                    id="full-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Rajesh Kumar"
                    className="w-full rounded-2xl border border-[#166534]/20 bg-[#F8FAF7] py-3 pr-4 pl-10 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-xs font-bold text-[#17231B]">
                Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#17231B]/45"
                  aria-hidden="true"
                />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="farmer@example.com"
                  className="w-full rounded-2xl border border-[#166534]/20 bg-[#F8FAF7] py-3 pr-4 pl-10 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="password" className="block text-xs font-bold text-[#17231B]">
                    Password
                  </label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => setMode('forgot')}
                      className="text-xs font-bold text-[#166534] hover:underline cursor-pointer"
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
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-2xl border border-[#166534]/20 bg-[#F8FAF7] py-3 pr-11 pl-10 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-[#17231B]/50 hover:text-[#166534] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800 space-y-2"
              >
                <p>{error}</p>
                {canResendVerification && supabaseConfigured && (
                  <button
                    type="button"
                    disabled={resending}
                    onClick={handleResendVerification}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#166534] border border-[#166534]/20 hover:bg-[#DCFCE7]/50 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${resending ? 'animate-spin' : ''}`} />
                    <span>{resending ? 'Resending...' : 'Resend verification email'}</span>
                  </button>
                )}
              </div>
            )}

            {notice && (
              <div className="rounded-2xl border border-[#22C55E]/35 bg-[#ECFDF5] px-3.5 py-2.5 text-xs font-semibold text-[#166534] space-y-2">
                <p>{notice}</p>
                {canResendVerification && supabaseConfigured && (
                  <button
                    type="button"
                    disabled={resending}
                    onClick={handleResendVerification}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#166534] border border-[#166534]/20 hover:bg-[#DCFCE7]/50 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${resending ? 'animate-spin' : ''}`} />
                    <span>{resending ? 'Resending...' : 'Resend verification email'}</span>
                  </button>
                )}
              </div>
            )}

            <button
              ref={submitBtnRef}
              type="submit"
              disabled={submitting}
              className="btn-snappy inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#166534] py-3.5 text-sm font-bold text-white shadow-md shadow-[#166534]/15 hover:bg-[#14532d] disabled:opacity-50 cursor-pointer"
            >
              <span>
                {submitting
                  ? 'Please wait...'
                  : mode === 'forgot'
                    ? 'Send Reset Link'
                    : mode === 'signup'
                      ? 'Create Free Account'
                      : 'Sign In to My Farm'}
              </span>
              {!submitting && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
            </button>
          </form>

          {mode !== 'forgot' && (
            <div className="mt-6">
              <div className="relative flex items-center justify-center">
                <div className="w-full border-t border-[#166534]/12" />
                <span className="bg-white px-3 text-[11px] font-bold uppercase tracking-wider text-[#17231B]/45 whitespace-nowrap">
                  Or Try Instantly
                </span>
                <div className="w-full border-t border-[#166534]/12" />
              </div>

              <div className="mt-4 rounded-2xl border border-[#22C55E]/30 bg-[#ECFDF5] p-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
                    <Sparkles className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[#166534]">Want to explore first?</p>
                    <p className="mt-0.5 text-xs text-[#17231B]/70">
                      Try sample farm plots, leaf scans, and AI doctor — no signup needed.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleAutoFillDemo}
                  disabled={submitting}
                  className="btn-snappy mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#166534]/25 bg-white px-4 py-2.5 text-xs font-bold text-[#166534] shadow-2xs hover:bg-[#DCFCE7]/60 cursor-pointer disabled:opacity-50"
                >
                  <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Auto-Fill Demo Account</span>
                </button>
              </div>
            </div>
          )}
        </main>

        <p className="flex items-center justify-center gap-1.5 text-center text-xs text-[#17231B]/60">
          <ShieldCheck className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
          <span>© {CURRENT_YEAR} AgriVision AI — Your farm data stays private &amp; secure</span>
        </p>
      </div>
    </div>
  )
}

export default LoginPage
