import { useRef, useState } from 'react'
import {
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  Lock,
  Mail,
  MapPin,
  Shield,
  Thermometer,
  Trash2,
  User,
} from 'lucide-react'
import DemoModeBanner from '../components/dashboard/DemoModeBanner'
import SupabaseConnectionBanner from '../components/dashboard/SupabaseConnectionBanner'
import { useAuth } from '../context/AuthContext'
import { usePreferences } from '../context/PreferencesContext'
import { useToast } from '../context/ToastContext'
import { updateCurrentUserProfile } from '../services/api'

/**
 * Resize uploaded avatar image to a crisp 160x160 center-cropped JPEG data URL.
 */
function resizeAvatarToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      try {
        const size = 160
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')
        if (!ctx) throw new Error('Canvas unavailable')
        const minSide = Math.min(img.width, img.height)
        const sx = (img.width - minSide) / 2
        const sy = (img.height - minSide) / 2
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size)
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82)
        URL.revokeObjectURL(objectUrl)
        resolve(dataUrl)
      } catch (err) {
        URL.revokeObjectURL(objectUrl)
        reject(err)
      }
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Unable to read image file.'))
    }
    img.src = objectUrl
  })
}

/**
 * Authenticated User Profile & Settings page (/profile).
 * Supports avatar upload, profile editing, °C/°F temperature units,
 * English / Hindi / Bengali language switching, and password updates.
 */
function ProfilePage({ backendSupabaseStatus }) {
  const {
    supabaseConfigured,
    accessToken,
    profile,
    user,
    isDemoUser,
    authMode,
    refreshProfile,
    updatePassword,
  } = useAuth()
  const { language, setLanguage, languages, tempUnit, setTempUnit, t } = usePreferences()
  const { notify } = useToast()
  const avatarInputRef = useRef(null)

  const [fullNameDraft, setFullNameDraft] = useState(null)
  const [locationDraft, setLocationDraft] = useState(null)
  const [saving, setSaving] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [savedNotice, setSavedNotice] = useState('')
  const [error, setError] = useState('')

  // Password change state
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [updatingPassword, setUpdatingPassword] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [passwordSaved, setPasswordSaved] = useState('')

  const fullName = fullNameDraft ?? (profile?.full_name || user?.user_metadata?.full_name || '')
  const location = locationDraft ?? (profile?.location || '')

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
      setFullNameDraft(null)
      setLocationDraft(null)
      setSavedNotice('Profile updated in Supabase.')
      notify({
        type: 'success',
        title: 'Profile saved',
        message: 'Your account profile has been updated.',
      })
    } catch (err) {
      setError(err.detail || err.message || 'Failed to update profile.')
    } finally {
      setSaving(false)
    }
  }

  const handleAvatarSelected = async (file) => {
    if (!file || !accessToken) return
    if (!file.type.startsWith('image/')) {
      notify({
        type: 'warning',
        title: 'Invalid image',
        message: 'Please select a JPG, PNG, or WebP photo.',
      })
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      notify({
        type: 'warning',
        title: 'Image too large',
        message: 'Avatar photo must be under 5 MB.',
      })
      return
    }

    setUploadingAvatar(true)
    setError('')
    try {
      const dataUrl = await resizeAvatarToDataUrl(file)
      await updateCurrentUserProfile(accessToken, { avatar_url: dataUrl })
      await refreshProfile()
      notify({
        type: 'success',
        title: 'Avatar updated',
        message: 'Your profile photo is now synced across the portal.',
      })
    } catch (err) {
      const msg = err.detail || err.message || 'Failed to update profile avatar.'
      setError(msg)
      notify({ type: 'error', title: 'Upload failed', message: msg })
    } finally {
      setUploadingAvatar(false)
      if (avatarInputRef.current) avatarInputRef.current.value = ''
    }
  }

  const handleRemoveAvatar = async () => {
    if (!accessToken || uploadingAvatar) return
    setUploadingAvatar(true)
    try {
      await updateCurrentUserProfile(accessToken, { avatar_url: '' })
      await refreshProfile()
      notify({
        type: 'info',
        title: 'Avatar removed',
        message: 'Reverted to default profile icon.',
      })
    } catch (err) {
      notify({
        type: 'error',
        title: 'Remove failed',
        message: err.detail || err.message || 'Could not remove avatar.',
      })
    } finally {
      setUploadingAvatar(false)
    }
  }

  const handlePasswordChange = async (event) => {
    event.preventDefault()
    setPasswordError('')
    setPasswordSaved('')

    if (isDemoUser) {
      setPasswordError('Password changes are disabled for the shared Demo Account.')
      return
    }
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters long.')
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match.')
      return
    }

    setUpdatingPassword(true)
    try {
      await updatePassword(newPassword)
      setNewPassword('')
      setConfirmPassword('')
      setPasswordSaved('Password updated successfully.')
      notify({
        type: 'success',
        title: 'Password updated',
        message: 'Your account password has been changed.',
      })
    } catch (err) {
      setPasswordError(err.message || 'Unable to update password.')
    } finally {
      setUpdatingPassword(false)
    }
  }

  const handleTempUnitChange = (unit) => {
    setTempUnit(unit)
    notify({
      type: 'info',
      title: `Temperature unit: °${unit}`,
      message: `Weather & Dashboard readings now display in ${
        unit === 'C' ? 'Celsius (°C)' : 'Fahrenheit (°F)'
      }.`,
    })
  }

  const handleLanguageChange = (code) => {
    setLanguage(code)
    const match = languages.find((l) => l.code === code)
    notify({
      type: 'info',
      title: `Language: ${match?.nativeLabel || code}`,
      message: 'Portal labels and Gemini AI responses updated.',
    })
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <DemoModeBanner isDemoUser={isDemoUser} authMode={authMode} />

      <SupabaseConnectionBanner
        supabaseConfigured={supabaseConfigured}
        isAuthenticated={Boolean(accessToken)}
        backendSupabaseStatus={backendSupabaseStatus}
        isDemoUser={isDemoUser}
      />

      {accessToken && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Column: Account Profile + Avatar */}
          <div className="lg:col-span-7 rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-xs sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#166534]/10 pb-6">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => handleAvatarSelected(e.target.files?.[0])}
                    className="hidden"
                    aria-label="Upload profile avatar photo"
                  />
                  {profile?.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt={profile.full_name || 'User avatar'}
                      className="h-16 w-16 rounded-2xl object-cover ring-2 ring-[#DCFCE7]"
                    />
                  ) : (
                    <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#166534] text-white">
                      <User className="h-7 w-7" aria-hidden="true" />
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={uploadingAvatar}
                    onClick={() => avatarInputRef.current?.click()}
                    title="Change profile photo"
                    aria-label="Change profile photo"
                    className="btn-snappy absolute -right-1.5 -bottom-1.5 flex h-7 w-7 items-center justify-center rounded-full border border-[#166534]/20 bg-white text-[#166534] shadow-sm hover:bg-[#DCFCE7] disabled:opacity-50 cursor-pointer"
                  >
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div>
                  <h2 className="text-xl font-bold text-[#17231B]">
                    {profile?.full_name || user?.email || 'Authenticated User'}
                  </h2>
                  <p className="text-sm text-[#17231B]/65 capitalize">
                    Role: {isDemoUser ? 'Plant Enthusiast' : profile?.role || 'user'} • Account
                    Type: {isDemoUser ? 'Demo User' : 'Standard'}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={uploadingAvatar}
                      onClick={() => avatarInputRef.current?.click()}
                      className="text-xs font-semibold text-[#166534] hover:underline cursor-pointer disabled:opacity-50"
                    >
                      {uploadingAvatar ? 'Uploading photo...' : 'Upload photo'}
                    </button>
                    {profile?.avatar_url && (
                      <button
                        type="button"
                        disabled={uploadingAvatar}
                        onClick={handleRemoveAvatar}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:underline cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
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
                    onChange={(e) => setFullNameDraft(e.target.value)}
                    placeholder="Enter your name"
                    className="mt-1.5 w-full rounded-xl border border-[#166534]/20 bg-[#F8FAF7] px-3.5 py-2.5 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-[#17231B]">
                    <MapPin className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
                    Farm / City Location (used for Live Weather)
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocationDraft(e.target.value)}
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
                  className="btn-snappy rounded-xl bg-[#166534] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#14532d] disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'Saving...' : t('profile.saveBtn', 'Save Profile')}
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Regional Preferences + Account Security */}
          <div className="lg:col-span-5 space-y-6">
            {/* Display & Regional Preferences */}
            <section className="rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-xs space-y-5">
              <div>
                <h2 className="text-base font-bold text-[#17231B]">
                  {t('profile.preferencesTitle', 'Display & Regional Preferences')}
                </h2>
                <p className="mt-0.5 text-xs text-[#17231B]/65">
                  Saved instantly in your browser and applied to Weather &amp; Gemini AI.
                </p>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-[#17231B]">
                  <Thermometer className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
                  <span>{t('profile.tempUnitLabel', 'Temperature Unit')}</span>
                </label>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {[
                    { code: 'C', label: 'Celsius (°C)' },
                    { code: 'F', label: 'Fahrenheit (°F)' },
                  ].map((option) => (
                    <button
                      key={option.code}
                      type="button"
                      onClick={() => handleTempUnitChange(option.code)}
                      className={`btn-snappy rounded-xl px-3.5 py-2.5 text-xs font-semibold cursor-pointer ${
                        tempUnit === option.code
                          ? 'bg-[#166534] text-white shadow-xs'
                          : 'border border-[#166534]/15 bg-[#F8FAF7] text-[#17231B]/80 hover:bg-[#DCFCE7]/50'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-[#17231B]">
                  <Globe className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
                  <span>{t('profile.languageLabel', 'Portal & AI Language')}</span>
                </label>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => handleLanguageChange(lang.code)}
                      className={`btn-snappy rounded-xl px-3 py-2.5 text-xs font-semibold cursor-pointer ${
                        language === lang.code
                          ? 'bg-[#166534] text-white shadow-xs'
                          : 'border border-[#166534]/15 bg-[#F8FAF7] text-[#17231B]/80 hover:bg-[#DCFCE7]/50'
                      }`}
                    >
                      {lang.nativeLabel}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Account Security (Change Password) */}
            <section className="rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2">
                <Lock className="h-4.5 w-4.5 text-[#166534]" aria-hidden="true" />
                <h2 className="text-base font-bold text-[#17231B]">
                  {t('profile.securityTitle', 'Account Security')}
                </h2>
              </div>

              {isDemoUser ? (
                <p className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900">
                  Password updates are disabled on the shared Demo Account so everyone can continue
                  using the quick demo sign-in. Create a standard account to manage your own password.
                </p>
              ) : (
                <form onSubmit={handlePasswordChange} className="space-y-3">
                  <div>
                    <label
                      htmlFor="profile-new-password"
                      className="block text-xs font-semibold text-[#17231B]"
                    >
                      New Password
                    </label>
                    <div className="relative mt-1">
                      <input
                        id="profile-new-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Minimum 6 characters"
                        className="w-full rounded-xl border border-[#166534]/20 bg-[#F8FAF7] py-2 pr-10 pl-3.5 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute top-1/2 right-3 -translate-y-1/2 text-[#17231B]/50 hover:text-[#166534] cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="profile-confirm-password"
                      className="block text-xs font-semibold text-[#17231B]"
                    >
                      Confirm New Password
                    </label>
                    <input
                      id="profile-confirm-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="mt-1 w-full rounded-xl border border-[#166534]/20 bg-[#F8FAF7] px-3.5 py-2 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
                    />
                  </div>

                  {passwordError && (
                    <p role="alert" className="text-xs font-semibold text-rose-700">
                      {passwordError}
                    </p>
                  )}
                  {passwordSaved && (
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#166534]">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      {passwordSaved}
                    </p>
                  )}

                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      disabled={updatingPassword}
                      className="btn-snappy rounded-xl bg-[#166534] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14532d] disabled:opacity-60 cursor-pointer"
                    >
                      {updatingPassword
                        ? 'Updating...'
                        : t('profile.changePasswordBtn', 'Update Password')}
                    </button>
                  </div>
                </form>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  )
}

export default ProfilePage
