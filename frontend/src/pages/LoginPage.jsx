import { useState } from 'react'
import { ArrowLeft, Eye, EyeOff, Info, Lock, Mail } from 'lucide-react'
import { Link } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'

/**
 * Login page (/login) prepared for Phase 3 Supabase Authentication.
 */
function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submittedNotice, setSubmittedNotice] = useState(false)

  const handleSubmit = (event) => {
    event.preventDefault()
    setSubmittedNotice(true)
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

      <main className="mx-auto my-8 w-full max-w-md rounded-3xl border border-[#166534]/12 bg-white p-8 shadow-xl shadow-[#166534]/8">
        <div className="flex justify-center">
          <BrandLogo to="/" />
        </div>

        <div className="mt-6 text-center">
          <h1 className="text-2xl font-extrabold text-[#17231B]">Sign In to AgriVision AI</h1>
          <p className="mt-1.5 text-sm text-[#17231B]/70">
            Access your plant health dashboard and synchronized scan history.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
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
            className="w-full rounded-xl bg-[#166534] py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#14532d] cursor-pointer"
          >
            Sign In
          </button>
        </form>

        {submittedNotice && (
          <div
            role="status"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#166534]/20 bg-[#DCFCE7]/55 p-3.5 text-xs text-[#17231B]/85"
          >
            <Info className="h-4 w-4 shrink-0 text-[#166534] mt-0.5" aria-hidden="true" />
            <span>
              Live Supabase Authentication will be connected in Phase 3. You can explore the
              UI preview right now via the button below.
            </span>
          </div>
        )}

        <div className="mt-6 border-t border-[#166534]/10 pt-5 text-center">
          <Link
            to="/dashboard"
            className="inline-flex w-full items-center justify-center rounded-xl border border-[#166534]/20 bg-[#F8FAF7] px-4 py-2.5 text-sm font-semibold text-[#166534] transition-colors hover:bg-[#DCFCE7]/60"
          >
            Open User Dashboard Preview
          </Link>
        </div>
      </main>

      <p className="text-center text-xs text-[#17231B]/55">
        © {new Date().getFullYear()} AgriVision AI — Role-based Supabase Auth ready
      </p>
    </div>
  )
}

export default LoginPage
