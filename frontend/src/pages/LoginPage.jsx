import { useState } from 'react'
import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, Mail, Sparkles, User } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import { useAuth } from '../context/AuthContext'

/**
 * Authentication page (/login) supporting real Supabase Auth and
 * development-only Demo Account access when enabled on the backend.
 */
function LoginPage({ backendSupabaseStatus }) {
  const navigate = useNavigate()
  const { supabaseConfigured, demoModeEnabled, signIn, signUp, signInDemo } = useAuth()

  const [mode, setMode] = useState('signin')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [infoMessage, setInfoMessage] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setInfoMessage('')

    const normalizedEmail = email.trim().toLowerCase()
    if (mode === 'signin' && demoModeEnabled && normalizedEmail === 'demo@agrivision.ai') {
      setSubmitting(true)
      try {
        await signInDemo(normalizedEmail, password)
        navigate('/dashboard')
      } catch (err) {
        setError(err.detail || err.message || 'Demo authentication failed.')
      } finally {
        setSubmitting(false)
      }
      return
    }

    if (!supabaseConfigured) {
      setError(
        'Supabase credentials are not configured in frontend/.env. Configure Supabase for standard accounts, or use the development Demo Account below.'
      )
      return
    }

    setSubmitting(true)
    try {
      if (mode === 'signin') {
        await signIn(email.trim(), password)
        navigate('/dashboard')
      } else {
        const result = await signUp(email.trim(), password, fullName.trim())
        if (result?.session) {
          navigate('/dashboard')
        } else {
          setInfoMessage(
            'Account created. Check your email to confirm your address before signing in.'
          )
        }
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDemoQuickLogin = async () => {
    setError('')
    setInfoMessage('')
    setSubmitting(true)
    try {
      await signInDemo('demo@agrivision.ai', 'AgriVision@Demo123')
      navigate('/dashboard')
    } catch (err) {
      setError(err.detail || err.message || 'Unable to start demo session.')
    } finally {
      setSubmitting(false)
    }
  }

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
            {mode === 'signin' ? 'Sign In to AgriVision AI' : 'Create Your Account'}
          </h1>
          <p className="mt-1.5 text-sm text-[#17231B]/70">
            Access your plant health dashboard and synchronized scan history.
          </p>
        </div>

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

        <div className="relative mt-6 grid grid-cols-2 rounded-xl bg-[#F8FAF7] p-1 border border-[#166534]/12">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-0.25rem)] rounded-lg bg-[#166534] shadow-xs transition-transform duration-200 ease-out"
            style={{ transform: mode === 'signup' ? 'translateX(100%)' : 'translateX(0%)' }}
          />
          <button
            type="button"
            onClick={() => {
              setMode('signin')
              setError('')
              setInfoMessage('')
            }}
            className={`relative z-10 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'signin' ? 'text-white' : 'text-[#17231B]/70 hover:text-[#166534]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup')
              setError('')
              setInfoMessage('')
            }}
            className={`relative z-10 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'signup' ? 'text-white' : 'text-[#17231B]/70 hover:text-[#166534]'
            }`}
          >
            Create Account
          </button>
        </div>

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

          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold text-[#17231B]">
              Password
            </label>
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

          <button
            type="submit"
            disabled={submitting || (!supabaseConfigured && !demoModeEnabled)}
            className="w-full rounded-xl bg-[#166534] py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#14532d] disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
          >
            {submitting
              ? 'Processing...'
              : mode === 'signin'
                ? 'Sign In'
                : 'Create Account'}
          </button>
        </form>

        {error && (
          <p role="alert" className="mt-4 text-xs font-semibold text-rose-700">
            {error}
          </p>
        )}

        {infoMessage && (
          <p
            role="status"
            className="mt-4 rounded-xl bg-[#DCFCE7] p-3 text-xs font-medium text-[#166534]"
          >
            {infoMessage}
          </p>
        )}

        {demoModeEnabled && (
          <div className="mt-6 border-t border-[#166534]/10 pt-5 space-y-3">
            <div className="rounded-2xl border border-[#166534]/15 bg-[#F8FAF7] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#166534]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Development Demo Account
                </span>
                <span className="rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-bold text-[#166534]">
                  DEMO
                </span>
              </div>
              <p className="mt-1.5 text-[11px] text-[#17231B]/75">
                Explore the full dashboard with isolated sample data (Alex Green, 5
                plants, 24 scans). Disabled in production.
              </p>
              <button
                type="button"
                onClick={handleDemoQuickLogin}
                disabled={submitting}
                className="mt-3 inline-flex w-full items-center justify-center rounded-xl border border-[#166534]/25 bg-white px-4 py-2.5 text-xs font-semibold text-[#166534] transition-colors hover:bg-[#DCFCE7]/60 cursor-pointer disabled:opacity-50"
              >
                Sign In as Demo Account (demo@agrivision.ai)
              </button>
            </div>
          </div>
        )}
      </main>

      <p className="text-center text-xs text-[#17231B]/55">
        © {new Date().getFullYear()} AgriVision AI — Secured by Auth &amp; RLS
      </p>
    </div>
  )
}

export default LoginPage
