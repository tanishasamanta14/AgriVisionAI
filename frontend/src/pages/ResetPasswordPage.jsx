import { useState } from 'react'
import { ArrowLeft, CheckCircle2, Eye, EyeOff, KeyRound, Lock } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const CURRENT_YEAR = new Date().getFullYear()

/**
 * Password recovery landing page (/reset-password) triggered by Supabase reset email links.
 */
function ResetPasswordPage() {
  const navigate = useNavigate()
  const { accessToken, loading, updatePassword } = useAuth()
  const { notify } = useToast()

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      await updatePassword(password)
      setDone(true)
      notify({
        type: 'success',
        title: 'Password updated',
        message: 'Your password has been reset successfully.',
      })
      window.setTimeout(() => {
        navigate('/dashboard', { replace: true })
      }, 1200)
    } catch (err) {
      setError(err.message || 'Unable to update password. Please request a fresh reset link.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#DCFCE7]/45 via-[#F8FAF7] to-[#F8FAF7] flex flex-col justify-between px-4 py-8 sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#166534] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Sign In</span>
        </Link>
      </div>

      <main className="animate-card-pop mx-auto my-8 w-full max-w-md rounded-3xl border border-[#166534]/12 bg-white p-8 shadow-xl shadow-[#166534]/8">
        <div className="flex justify-center">
          <BrandLogo to="/" />
        </div>

        <div className="mt-6 text-center">
          <h1 className="text-2xl font-extrabold text-[#17231B]">Set a New Password</h1>
          <p className="mt-1.5 text-sm text-[#17231B]/70">
            Choose a strong password for your AgriVision AI account.
          </p>
        </div>

        {loading ? (
          <div className="mt-6 space-y-3" aria-label="Verifying recovery link">
            <div className="skeleton-shimmer h-10 w-full rounded-xl" />
            <div className="skeleton-shimmer h-10 w-full rounded-xl" />
          </div>
        ) : done ? (
          <div className="mt-6 rounded-2xl border border-[#22C55E]/30 bg-[#DCFCE7]/60 p-5 text-center space-y-2">
            <CheckCircle2 className="mx-auto h-7 w-7 text-[#166534]" aria-hidden="true" />
            <p className="text-sm font-bold text-[#166534]">Password updated!</p>
            <p className="text-xs text-[#17231B]/75">Redirecting you to your dashboard...</p>
          </div>
        ) : !accessToken ? (
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-center space-y-3">
            <KeyRound className="mx-auto h-6 w-6 text-amber-700" aria-hidden="true" />
            <p className="text-sm font-bold text-amber-950">Recovery link required</p>
            <p className="text-xs leading-relaxed text-amber-900">
              This link may have expired or was opened directly. Request a new password reset email from Sign In.
            </p>
            <Link
              to="/login?mode=forgot"
              className="btn-snappy inline-flex items-center justify-center rounded-xl bg-[#166534] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14532d]"
            >
              Request Reset Email
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="reset-password" className="block text-xs font-semibold text-[#17231B]">
                New Password
              </label>
              <div className="relative mt-1.5">
                <Lock
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#17231B]/45"
                  aria-hidden="true"
                />
                <input
                  id="reset-password"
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

            <div>
              <label htmlFor="reset-confirm" className="block text-xs font-semibold text-[#17231B]">
                Confirm New Password
              </label>
              <div className="relative mt-1.5">
                <Lock
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#17231B]/45"
                  aria-hidden="true"
                />
                <input
                  id="reset-confirm"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full rounded-xl border border-[#166534]/20 bg-[#F8FAF7] py-2.5 pr-4 pl-10 text-sm text-[#17231B] focus:border-[#166534] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="text-xs font-semibold text-rose-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-snappy w-full rounded-xl bg-[#166534] py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#14532d] disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Updating...' : 'Save New Password'}
            </button>
          </form>
        )}
      </main>

      <p className="text-center text-xs text-[#17231B]/55">
        © {CURRENT_YEAR} AgriVision AI — Secured by Auth &amp; RLS
      </p>
    </div>
  )
}

export default ResetPasswordPage
