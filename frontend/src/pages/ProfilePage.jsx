import { useEffect, useState } from 'react'
import { CheckCircle2, Mail, MapPin, Shield, User } from 'lucide-react'
import DemoModeBanner from '../components/dashboard/DemoModeBanner'
import SupabaseConnectionBanner from '../components/dashboard/SupabaseConnectionBanner'
import { useAuth } from '../context/AuthContext'
import DashboardLayout from '../layouts/DashboardLayout'
import { updateCurrentUserProfile } from '../services/api'

/**
 * Authenticated User Profile & Settings page (/profile).
 */
function ProfilePage({ apiStatus, backendSupabaseStatus }) {
  const {
    supabaseConfigured,
    accessToken,
    profile,
    user,
    isDemoUser,
    authMode,
    refreshProfile,
  } = useAuth()
  const [fullName, setFullName] = useState('')
  const [location, setLocation] = useState('')
  const [saving, setSaving] = useState(false)
  const [savedNotice, setSavedNotice] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    setFullName(profile?.full_name || user?.user_metadata?.full_name || '')
    setLocation(profile?.location || '')
  }, [profile, user])

  const handleSave = async (event) => {
    event.preventDefault()
    if (!accessToken) return
    setSaving(true)
    setError('')
    setSavedNotice('')
    try {
      await updateCurrentUserProfile(accessToken, {
        full_name: fullName.trim(),
        location: location.trim(),
      })
      await refreshProfile()
      setSavedNotice('Profile updated in Supabase.')
    } catch (err) {
      setError(err.detail || err.message || 'Failed to update profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <DashboardLayout
      title="Profile & Settings"
      subtitle="Manage your authenticated AgriVision AI profile"
      apiStatus={apiStatus}
    >
      <div className="mx-auto max-w-4xl space-y-6">
        <DemoModeBanner isDemoUser={isDemoUser} authMode={authMode} />

        <SupabaseConnectionBanner
          supabaseConfigured={supabaseConfigured}
          isAuthenticated={Boolean(accessToken)}
          backendSupabaseStatus={backendSupabaseStatus}
          isDemoUser={isDemoUser}
        />

        {accessToken && (
          <div className="rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-xs sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#166534]/10 pb-6">
              <div className="flex items-center gap-4">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#166534] text-white">
                  <User className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-xl font-bold text-[#17231B]">
                    {profile?.full_name || user?.email || 'Authenticated User'}
                  </h2>
                  <p className="text-sm text-[#17231B]/65 capitalize">
                    Role: {isDemoUser ? 'Plant Enthusiast' : profile?.role || 'user'} •
                    Account Type: {isDemoUser ? 'Demo User' : 'Standard'}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-semibold text-[#166534]">
                <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                RLS Protected
              </span>
            </div>

            <form onSubmit={handleSave} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#17231B]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your name"
                    className="mt-1.5 w-full rounded-xl border border-[#166534]/20 bg-[#F8FAF7] px-3.5 py-2.5 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-[#17231B]">
                    <MapPin className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
                    Farm / City Location (used for Weather API)
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Kolkata, IN"
                    className="mt-1.5 w-full rounded-xl border border-[#166534]/20 bg-[#F8FAF7] px-3.5 py-2.5 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-[#166534]/10 bg-[#F8FAF7] p-4 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#17231B]/70">
                  <Mail className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
                  Account Email:
                </span>{' '}
                <span className="font-bold text-[#17231B]">
                  {profile?.email || user?.email}
                </span>
              </div>

              {error && (
                <p className="text-xs font-semibold text-rose-700" role="alert">
                  {error}
                </p>
              )}
              {savedNotice && (
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#166534]">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  {savedNotice}
                </p>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#166534] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#14532d] disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

export default ProfilePage
