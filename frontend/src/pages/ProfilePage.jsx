import { useRef, useState } from 'react'
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  HelpCircle,
  Lock,
  Mail,
  MapPin,
  Save,
  Shield,
  Thermometer,
  Trash2,
  User,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import DemoModeBanner from '../components/dashboard/DemoModeBanner'
import SupabaseConnectionBanner from '../components/dashboard/SupabaseConnectionBanner'
import { useAuth } from '../context/AuthContext'
import { usePreferences } from '../context/PreferencesContext'
import { useToast } from '../context/ToastContext'
import { TRANSLATIONS } from '../i18n/translations'
import { updateCurrentUserProfile } from '../services/api'

function resizeAvatarToDataUrl(file, size = 160) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('Canvas context unavailable'))
          return
        }
        const side = Math.min(img.width, img.height)
        const sx = (img.width - side) / 2
        const sy = (img.height - side) / 2
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size)
        resolve(canvas.toDataURL('image/jpeg', 0.85))
      }
      img.onerror = () => reject(new Error('Invalid image file'))
      img.src = String(reader.result || '')
    }
    reader.onerror = () => reject(new Error('Could not read image file'))
    reader.readAsDataURL(file)
  })
}

/**
 * Farmer-First Profile & Settings Page (/profile).
 * Hosts the dedicated Language Switcher (English / हिन्दी / বাংলা), Temperature Unit (°C / °F),
 * Avatar upload/removal, Farm Location, and Account Security.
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
      setSavedNotice('Profile saved successfully.')
      notify({
        type: 'success',
        title: 'Profile saved',
        message: 'Your farmer profile and location have been updated.',
      })
    } catch (err) {
      setError(err.detail || err.message || 'Failed to update profile.')
    } finally {
      setSaving(false)
    }
  }

  const handleAvatarSelected = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || !accessToken) return
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPG, PNG, or WebP).')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Avatar image must be smaller than 5 MB.')
      return
    }

    setUploadingAvatar(true)
    setError('')
    try {
      const dataUrl = await resizeAvatarToDataUrl(file, 160)
      await updateCurrentUserProfile(accessToken, { avatar_url: dataUrl })
      await refreshProfile()
      notify({
        type: 'success',
        title: 'Avatar updated',
        message: 'Your profile photo is now synced across the portal.',
      })
    } catch (err) {
      setError(err.detail || err.message || 'Failed to upload profile photo.')
    } finally {
      setUploadingAvatar(false)
    }
  }

  const handleRemoveAvatar = async () => {
    if (!accessToken) return
    setUploadingAvatar(true)
    setError('')
    try {
      await updateCurrentUserProfile(accessToken, { avatar_url: '' })
      await refreshProfile()
      notify({
        type: 'info',
        title: 'Avatar removed',
        message: 'Reverted to default profile icon.',
      })
    } catch (err) {
      setError(err.detail || err.message || 'Failed to remove avatar.')
    } finally {
      setUploadingAvatar(false)
    }
  }

  const handlePasswordChange = async (event) => {
    event.preventDefault()
    setPasswordError('')
    setPasswordSaved('')

    if (isDemoUser) {
      setPasswordError('Password changes are disabled on the shared Demo Account.')
      return
    }
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.')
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
      setPasswordError(err?.message || 'Unable to update password.')
    } finally {
      setUpdatingPassword(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <DemoModeBanner isDemoUser={isDemoUser} authMode={authMode} />

      <SupabaseConnectionBanner
        supabaseConfigured={supabaseConfigured}
        isAuthenticated={Boolean(accessToken)}
        backendSupabaseStatus={backendSupabaseStatus}
        isDemoUser={isDemoUser}
      />

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800"
        >
          {error}
        </div>
      )}

      {savedNotice && (
        <div className="flex items-center gap-2 rounded-2xl border border-[#22C55E]/35 bg-[#ECFDF5] px-4 py-3 text-sm font-semibold text-[#166534]">
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          <span>{savedNotice}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Left Column (7 cols): Farmer Profile & Account Security */}
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-3xl border border-[#166534]/12 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#166534]/10 pb-5">
              <div className="flex items-center gap-4">
                <div className="relative">
                  {profile?.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt={fullName || 'Farmer avatar'}
                      className="h-20 w-20 rounded-full object-cover ring-4 ring-[#DCFCE7]"
                    />
                  ) : (
                    <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#DCFCE7] text-[#166534] ring-4 ring-[#ECFDF5]">
                      <User className="h-9 w-9" aria-hidden="true" />
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={uploadingAvatar}
                    onClick={() => avatarInputRef.current?.click()}
                    aria-label="Upload profile photo"
                    className="btn-snappy absolute -right-1 -bottom-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#166534] text-white shadow-sm hover:bg-[#14532d] cursor-pointer disabled:opacity-50"
                  >
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleAvatarSelected}
                    className="hidden"
                  />
                </div>

                <div>
                  <h2 className="text-xl font-extrabold text-[#17231B]">
                    {fullName || t('profile.detailsTitle', 'My Farmer Profile')}
                  </h2>
                  <p className="text-xs font-medium text-[#17231B]/65">
                    {isDemoUser
                      ? t('profile.demoAccount', 'Demo Account')
                      : t('profile.personalAccount', 'Personal Account')}{' '}
                    • {t('profile.rlsProtected', 'RLS Protected')}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={uploadingAvatar}
                      onClick={() => avatarInputRef.current?.click()}
                      className="text-xs font-bold text-[#166534] hover:underline cursor-pointer disabled:opacity-50"
                    >
                      {uploadingAvatar
                        ? t('profile.uploading', 'Uploading...')
                        : t('profile.uploadPhoto', 'Upload photo')}
                    </button>
                    {profile?.avatar_url && (
                      <button
                        type="button"
                        disabled={uploadingAvatar}
                        onClick={handleRemoveAvatar}
                        className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 hover:underline cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        <span>{t('common.remove', 'Remove')}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-bold text-[#166534]">
                <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                {t('profile.rlsProtected', 'RLS Protected')}
              </span>
            </div>

            <form onSubmit={handleSave} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#17231B]">
                  {t('profile.fullNameLabel', 'Full Name')}
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullNameDraft(e.target.value)}
                  placeholder={t('profile.fullNamePlaceholder', 'Enter your name')}
                  className="mt-1.5 w-full rounded-2xl border border-[#166534]/20 bg-[#F8FAF7] px-4 py-3 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-[#17231B]">
                  <MapPin className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
                  <span>{t('profile.locationLabel', 'Farm / Village / City Location')}</span>
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocationDraft(e.target.value)}
                  placeholder="e.g. Kolkata, IN"
                  className="mt-1.5 w-full rounded-2xl border border-[#166534]/20 bg-[#F8FAF7] px-4 py-3 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-[#17231B]/60">
                  {t(
                    'profile.locationHelp',
                    'Used automatically for your daily weather & fungal spray alerts.'
                  )}
                </p>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-[#17231B]">
                  <Mail className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
                  <span>{t('profile.emailLabel', 'Account Email')}</span>
                </label>
                <input
                  type="email"
                  readOnly
                  value={profile?.email || user?.email || ''}
                  className="mt-1.5 w-full rounded-2xl border border-[#166534]/12 bg-[#F8FAF7]/80 px-4 py-3 text-sm text-[#17231B]/65"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="btn-snappy inline-flex items-center gap-2 rounded-2xl bg-[#166534] px-6 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-[#14532d] disabled:opacity-50 cursor-pointer"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>
                  {saving ? t('common.saving', 'Saving...') : t('profile.saveBtn', 'Save Profile Changes')}
                </span>
              </button>
            </form>
          </section>

          {/* Account Security */}
          <section className="rounded-3xl border border-[#166534]/12 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#166534]">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="text-base font-extrabold text-[#17231B]">
                {t('profile.securityTitle', 'Password & Account Safety')}
              </h2>
            </div>

            {isDemoUser ? (
              <div className="mt-4 rounded-2xl border border-[#22C55E]/25 bg-[#ECFDF5] p-4 text-xs leading-relaxed text-[#166534]">
                {t(
                  'profile.demoSecurityNote',
                  'Password updates are disabled on the shared Demo Account so everyone can continue using quick demo sign-in. Create a free personal account to manage your own password.'
                )}
              </div>
            ) : (
              <form onSubmit={handlePasswordChange} className="mt-4 space-y-3.5">
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-[#17231B]">
                      {t('profile.newPassword', 'New Password')}
                    </label>
                    <div className="relative mt-1">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full rounded-2xl border border-[#166534]/20 bg-[#F8FAF7] py-2.5 pr-10 pl-3.5 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((p) => !p)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute top-1/2 right-3 -translate-y-1/2 text-[#17231B]/50 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#17231B]">
                      {t('profile.confirmPassword', 'Confirm New Password')}
                    </label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="mt-1 w-full rounded-2xl border border-[#166534]/20 bg-[#F8FAF7] px-3.5 py-2.5 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {passwordError && (
                  <p role="alert" className="text-xs font-bold text-rose-700">
                    {passwordError}
                  </p>
                )}
                {passwordSaved && (
                  <p className="text-xs font-bold text-[#166534]">{passwordSaved}</p>
                )}

                <button
                  type="submit"
                  disabled={updatingPassword}
                  className="btn-snappy rounded-2xl bg-[#166534] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#14532d] disabled:opacity-50 cursor-pointer"
                >
                  {updatingPassword
                    ? 'Updating...'
                    : t('profile.changePasswordBtn', 'Update Password')}
                </button>
              </form>
            )}
          </section>
        </div>

        {/* Right Column (5 cols): Dedicated Language & Temperature Preferences */}
        <div className="space-y-6 lg:col-span-5">
          <section className="rounded-3xl border border-[#166534]/12 bg-white p-6 shadow-xs space-y-6">
            <h2 className="text-base font-extrabold text-[#17231B]">
              {t('profile.preferencesTitle', 'Language & Display')}
            </h2>

            {/* Big Tactile Native-Script Language Cards */}
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-[#17231B]">
                <Globe className="h-4 w-4 text-[#166534]" aria-hidden="true" />
                <span>{t('profile.languageLabel', 'Choose Your Language')}</span>
              </div>
              <p className="mt-1 text-xs text-[#17231B]/65">
                {t(
                  'profile.languageHelp',
                  'Updates portal menus, AI Crop Doctor replies, scan diagnoses, and PDF reports.'
                )}
              </p>

              <div className="mt-3 grid grid-cols-3 gap-2.5">
                {languages.map((lang) => {
                  const active = language === lang.code
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        setLanguage(lang.code)
                        const nextDict = TRANSLATIONS[lang.code] || TRANSLATIONS.en
                        notify({
                          type: 'success',
                          title: lang.nativeLabel,
                          message: nextDict['profile.languageHelp'],
                        })
                      }}
                      className={`btn-snappy relative flex flex-col items-center justify-center rounded-2xl border-2 px-2 py-4 text-center cursor-pointer ${
                        active
                          ? 'border-[#166534] bg-[#ECFDF5] text-[#166534] shadow-xs'
                          : 'border-[#166534]/12 bg-[#F8FAF7] text-[#17231B] hover:border-[#166534]/30'
                      }`}
                    >
                      {active && (
                        <CheckCircle2
                          className="absolute top-2 right-2 h-4 w-4 text-[#166534]"
                          aria-hidden="true"
                        />
                      )}
                      <span className="text-lg font-extrabold leading-tight">
                        {lang.nativeLabel}
                      </span>
                      <span className="mt-1 text-[11px] font-semibold opacity-70">{lang.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Big Temperature Unit Toggle Cards */}
            <div className="border-t border-[#166534]/10 pt-5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#17231B] mb-3">
                <Thermometer className="h-4 w-4 text-[#166534]" aria-hidden="true" />
                <span>{t('profile.tempUnitLabel', 'Temperature Unit')}</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  {
                    unit: 'C',
                    title: t('profile.celsiusTitle', 'Celsius (°C)'),
                    sub: t('profile.celsiusSub', 'Standard metric'),
                  },
                  {
                    unit: 'F',
                    title: t('profile.fahrenheitTitle', 'Fahrenheit (°F)'),
                    sub: t('profile.fahrenheitSub', 'Imperial display'),
                  },
                ].map((opt) => {
                  const active = tempUnit === opt.unit
                  return (
                    <button
                      key={opt.unit}
                      type="button"
                      onClick={() => {
                        setTempUnit(opt.unit)
                        notify({
                          type: 'success',
                          title: `Temperature unit: °${opt.unit}`,
                          message: `Weather & Dashboard readings now display in ${opt.title}.`,
                        })
                      }}
                      className={`btn-snappy rounded-2xl border-2 p-3.5 text-left cursor-pointer ${
                        active
                          ? 'border-[#166534] bg-[#ECFDF5] text-[#166534]'
                          : 'border-[#166534]/12 bg-[#F8FAF7] text-[#17231B] hover:border-[#166534]/30'
                      }`}
                    >
                      <p className="text-sm font-extrabold">{opt.title}</p>
                      <p className="mt-0.5 text-[11px] opacity-70">{opt.sub}</p>
                    </button>
                  )
                })}
              </div>
            </div>
          </section>

          {/* Friendly Need Help Card */}
          <section className="rounded-3xl border border-[#22C55E]/25 bg-[#ECFDF5] p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#166534]">
              <HelpCircle className="h-4.5 w-4.5" aria-hidden="true" />
              <span>{t('profile.helpTitle', 'Need Live Local Weather?')}</span>
            </div>
            <p className="text-xs leading-relaxed text-[#17231B]/75">
              {t(
                'profile.helpBody',
                'Save your nearest town or village in your profile above, or use one-tap GPS inside Weather & Risk to get accurate fungal spray warnings every morning.'
              )}
            </p>
            <Link
              to="/weather-risk"
              className="btn-snappy inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#166534]/20 px-4 py-2 text-xs font-extrabold text-[#166534] hover:bg-[#DCFCE7]/50"
            >
              <span>{t('profile.openWeatherBtn', 'Open Weather & Risk')}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </section>
        </div>
      </div>
    </div>
  )
}

export default ProfilePage
