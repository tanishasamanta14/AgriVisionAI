import { useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  CloudRain,
  Droplets,
  Eye,
  LocateFixed,
  MapPin,
  RefreshCw,
  Search,
  Sparkles,
  Wind,
} from 'lucide-react'
import DemoModeBanner from '../components/dashboard/DemoModeBanner'
import SupabaseConnectionBanner from '../components/dashboard/SupabaseConnectionBanner'
import WeatherIcon from '../components/weather/WeatherIcon'
import { useAuth } from '../context/AuthContext'
import { usePreferences } from '../context/PreferencesContext'
import { useToast } from '../context/ToastContext'
import { useWeather } from '../context/WeatherContext'

const QUICK_CITIES = ['Kolkata, IN', 'Pune, IN', 'Bengaluru, IN', 'Ludhiana, IN']

const ADVICE_VISUALS = [
  { icon: Droplets, bg: 'bg-sky-100 text-sky-700', tagKey: 'weather.tagSpray', fallback: 'Spray & Wind' },
  { icon: Sparkles, bg: 'bg-[#DCFCE7] text-[#166534]', tagKey: 'weather.tagIrrigation', fallback: 'Irrigation' },
  { icon: Eye, bg: 'bg-amber-100 text-amber-800', tagKey: 'weather.tagLeafCheck', fallback: 'Leaf Check' },
]

/**
 * Farmer-First Weather & Fungal Disease Risk Page (/weather-risk).
 * Features a bold botanical weather hero, 3-step semicircular Fungal Disease Risk Meter,
 * pictorial Today's Simple Farm Advice cards, and 24-hour outlook strip.
 */
function WeatherRiskPage({ backendSupabaseStatus }) {
  const { supabaseConfigured, accessToken, profile, isDemoUser, authMode } = useAuth()
  const { tempUnit, setTempUnit, formatTemp, t } = usePreferences()
  const { notify } = useToast()
  const { weather, loading, error, activeQuery, fetchWeather, refreshWeather } = useWeather()
  const [locationDraft, setLocationDraft] = useState(null)
  const [locating, setLocating] = useState(false)

  const locationInput = locationDraft ?? activeQuery ?? weather?.location ?? profile?.location ?? ''

  const handleSubmit = (event) => {
    event.preventDefault()
    const trimmed = locationInput.trim()
    if (!trimmed) return
    fetchWeather({ location: trimmed })
  }

  const handleQuickSelect = (city) => {
    setLocationDraft(city)
    fetchWeather({ location: city })
  }

  const handleUseMyLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      notify({
        type: 'warning',
        title: 'Geolocation unavailable',
        message: 'Enter a city or village name above to check live weather.',
      })
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false)
        const lat = Number(pos.coords.latitude.toFixed(4))
        const lon = Number(pos.coords.longitude.toFixed(4))
        fetchWeather({ location: '', coords: { lat, lon } })
        notify({
          type: 'success',
          title: 'Location detected',
          message: 'Loaded live local weather and fungal disease risk.',
        })
      },
      () => {
        setLocating(false)
        notify({
          type: 'warning',
          title: 'Location permission needed',
          message: 'Allow location access or select a city above.',
        })
      },
      { enableHighAccuracy: false, timeout: 8000 }
    )
  }

  const riskTier =
    weather?.risk_tier ||
    (weather?.risk_level?.toLowerCase().includes('high')
      ? 'high'
      : weather?.risk_level?.toLowerCase().includes('moderate')
        ? 'moderate'
        : 'low')

  const meterAngle = riskTier === 'high' ? 60 : riskTier === 'moderate' ? 0 : -60
  const meterBadgeStyle =
    riskTier === 'high'
      ? 'bg-rose-100 text-rose-700'
      : riskTier === 'moderate'
        ? 'bg-amber-100 text-amber-900'
        : 'bg-[#DCFCE7] text-[#166534]'

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <DemoModeBanner isDemoUser={isDemoUser} authMode={authMode} />

      <SupabaseConnectionBanner
        supabaseConfigured={supabaseConfigured}
        isAuthenticated={Boolean(accessToken)}
        backendSupabaseStatus={backendSupabaseStatus}
        isDemoUser={isDemoUser}
      />

      {/* Clean Location Search & Quick Cities Toolbar */}
      {accessToken && (
        <section className="rounded-3xl border border-[#166534]/12 bg-white p-5 shadow-xs space-y-3.5">
          <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#17231B]/45"
                aria-hidden="true"
              />
              <input
                type="text"
                value={locationInput}
                onChange={(e) => setLocationDraft(e.target.value)}
                placeholder={t(
                  'weather.searchPlaceholder',
                  'Enter city or farm location (e.g. Kolkata, IN)'
                )}
                aria-label="Farm weather location"
                className="w-full rounded-2xl border border-[#166534]/20 bg-[#F8FAF7] py-3 pr-4 pl-10 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="submit"
                disabled={loading || locating}
                className="btn-snappy rounded-2xl bg-[#166534] px-5 py-3 text-sm font-extrabold text-white shadow-xs hover:bg-[#14532d] disabled:opacity-60 cursor-pointer"
              >
                {loading
                  ? t('weather.checking', 'Checking...')
                  : t('weather.checkBtn', 'Check Weather')}
              </button>
              <button
                type="button"
                onClick={handleUseMyLocation}
                disabled={loading || locating}
                className="btn-snappy inline-flex items-center gap-2 rounded-2xl border border-[#166534]/20 bg-[#ECFDF5] px-4 py-3 text-sm font-bold text-[#166534] hover:bg-[#DCFCE7] disabled:opacity-60 cursor-pointer"
              >
                <LocateFixed className="h-4 w-4" aria-hidden="true" />
                <span>
                  {locating
                    ? t('weather.locating', 'Locating...')
                    : t('weather.useLocation', 'Use My Location')}
                </span>
              </button>
            </div>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-[#17231B]/60">
                {t('weather.quickCities', 'Quick cities:')}
              </span>
              {QUICK_CITIES.map((city) => {
                const active = locationInput.toLowerCase() === city.toLowerCase()
                return (
                  <button
                    key={city}
                    type="button"
                    onClick={() => handleQuickSelect(city)}
                    className={`btn-snappy rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${
                      active
                        ? 'bg-[#166534] text-white'
                        : 'border border-[#166534]/15 bg-[#F8FAF7] text-[#17231B]/75 hover:bg-[#DCFCE7]/50'
                    }`}
                  >
                    {city}
                  </button>
                )
              })}
            </div>

            {/* Crisp °C / °F Pill */}
            <div className="inline-flex rounded-full border border-[#166534]/15 bg-[#F8FAF7] p-0.5 text-xs font-bold">
              {['C', 'F'].map((unit) => (
                <button
                  key={unit}
                  type="button"
                  onClick={() => setTempUnit(unit)}
                  className={`rounded-full px-3 py-1 transition-colors cursor-pointer ${
                    tempUnit === unit
                      ? 'bg-[#166534] text-white'
                      : 'text-[#17231B]/70 hover:text-[#166534]'
                  }`}
                >
                  °{unit}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {loading && !weather ? (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="h-64 rounded-3xl bg-[#0B3B1E]/15 animate-pulse lg:col-span-7" />
          <div className="h-64 rounded-3xl bg-white border border-[#166534]/10 animate-pulse lg:col-span-5" />
        </div>
      ) : weather ? (
        <>
          {/* Bold 2-Column Hero Split: Botanical Weather Hero + Semicircular Fungal Risk Meter */}
          <div className="grid gap-5 lg:grid-cols-12">
            <section
              className={`rounded-3xl p-6 text-white shadow-lg lg:col-span-7 flex flex-col justify-between ${
                weather.is_day === false
                  ? 'bg-gradient-to-br from-[#071F17] via-[#0E312E] to-[#081929]'
                  : 'bg-gradient-to-br from-[#0B3B1E] via-[#13532C] to-[#082611]'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-xs font-semibold text-[#86EFAC]">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{weather.location} • Open-Meteo Live</span>
                  </span>

                  <div className="mt-4 flex items-center gap-4">
                    <p className="text-5xl font-extrabold tracking-tight leading-none tabular-nums sm:text-6xl">
                      {formatTemp(weather.temperature_c)}
                    </p>
                    <WeatherIcon
                      weatherCode={weather.weather_code}
                      isDay={weather.is_day}
                      condition={weather.condition}
                      surface="dark"
                      className="h-16 w-16"
                    />
                  </div>

                  <p className="mt-2 text-sm text-white/80 font-medium">
                    {weather.condition}
                    {weather.feels_like_c != null
                      ? ` • ${t('weather.feelsLike', 'Feels like')} ${formatTemp(weather.feels_like_c)}`
                      : ''}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={refreshWeather}
                  disabled={loading}
                  aria-label="Refresh weather"
                  className="btn-snappy inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/20 cursor-pointer"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                  <span>{t('common.refresh', 'Refresh')}</span>
                </button>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-white/10 p-3.5 backdrop-blur-xs">
                  <Droplets className="h-4.5 w-4.5 text-[#86EFAC]" aria-hidden="true" />
                  <p className="mt-2 text-xl font-extrabold tabular-nums">{weather.humidity_pct}%</p>
                  <p className="text-[11px] text-white/75">{t('weather.humidity', 'Humidity')}</p>
                </div>
                <div className="rounded-2xl bg-white/10 p-3.5 backdrop-blur-xs">
                  <CloudRain className="h-4.5 w-4.5 text-[#86EFAC]" aria-hidden="true" />
                  <p className="mt-2 text-xl font-extrabold tabular-nums">
                    {weather.rainfall_probability_pct}%
                  </p>
                  <p className="text-[11px] text-white/75">{t('weather.rainProb', 'Rain Chance')}</p>
                </div>
                <div className="rounded-2xl bg-white/10 p-3.5 backdrop-blur-xs">
                  <Wind className="h-4.5 w-4.5 text-[#86EFAC]" aria-hidden="true" />
                  <p className="mt-2 text-xl font-extrabold tabular-nums">{weather.wind_kmh} km/h</p>
                  <p className="text-[11px] text-white/75">{t('weather.windSpeed', 'Wind Speed')}</p>
                </div>
              </div>
            </section>

            {/* Semicircular Fungal Disease Risk Meter */}
            <section className="rounded-3xl border border-[#166534]/12 bg-white p-6 shadow-xs lg:col-span-5 flex flex-col justify-between">
              <div>
                <h2 className="text-base font-extrabold text-[#17231B]">
                  {t('weather.riskMeterTitle', 'Fungal Disease Risk Meter')}
                </h2>

                <div className="mt-4 flex flex-col items-center">
                  <svg viewBox="0 0 220 120" className="w-56 h-30" aria-hidden="true">
                    {/* Green Safe Arc */}
                    <path
                      d="M 22 108 A 88 88 0 0 1 70 29"
                      fill="none"
                      stroke="#22C55E"
                      strokeWidth="16"
                      strokeLinecap="round"
                    />
                    {/* Amber Moderate Arc */}
                    <path
                      d="M 80 25 A 88 88 0 0 1 140 25"
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="16"
                      strokeLinecap="round"
                    />
                    {/* Red High Risk Arc */}
                    <path
                      d="M 150 29 A 88 88 0 0 1 198 108"
                      fill="none"
                      stroke="#EF4444"
                      strokeWidth="16"
                      strokeLinecap="round"
                    />
                    {/* Pointer Needle */}
                    <g transform={`translate(110, 106) rotate(${meterAngle})`}>
                      <line
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="-66"
                        stroke="#17231B"
                        strokeWidth="4"
                        strokeLinecap="round"
                      />
                      <circle cx="0" cy="0" r="8" fill="#17231B" />
                      <circle cx="0" cy="0" r="3.5" fill="#FFFFFF" />
                    </g>
                  </svg>

                  <span
                    className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-extrabold ${meterBadgeStyle}`}
                  >
                    {riskTier === 'low' ? (
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{weather.risk_level}</span>
                  </span>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-[#166534]/10 bg-[#F8FAF7] p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#166534]">
                  {t('weather.advisoryTitle', 'Disease Pressure Verdict')}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#17231B]/85">
                  {weather.advisory}
                </p>
              </div>
            </section>
          </div>

          {/* Today's Simple Farm Advice (3 Pictorial Action Cards) */}
          {Array.isArray(weather.crop_guidance) && weather.crop_guidance.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-extrabold text-[#17231B]">
                {t('weather.guidanceTitle', "Today's Simple Farm Advice")}
              </h2>
              <div className="grid gap-4 md:grid-cols-3">
                {weather.crop_guidance.slice(0, 3).map((tip, idx) => {
                  const visual = ADVICE_VISUALS[idx % ADVICE_VISUALS.length]
                  const Icon = visual.icon
                  return (
                    <div
                      key={idx}
                      className="card-lift rounded-3xl border border-[#166534]/12 bg-white p-5 shadow-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`flex h-11 w-11 items-center justify-center rounded-2xl ${visual.bg}`}
                        >
                          <Icon className="h-5.5 w-5.5" aria-hidden="true" />
                        </span>
                        <span className="rounded-full bg-[#F8FAF7] border border-[#166534]/12 px-2.5 py-1 text-[11px] font-bold text-[#166534]">
                          {t(visual.tagKey, visual.fallback)}
                        </span>
                      </div>
                      <p className="mt-3.5 text-sm font-semibold leading-relaxed text-[#17231B]">
                        {tip}
                      </p>
                    </div>
                  )
                })}
              </div>
            </section>
          )}

          {/* Next 24-Hour Outlook Strip */}
          {Array.isArray(weather.hourly_forecast) && weather.hourly_forecast.length > 0 && (
            <section className="rounded-3xl border border-[#166534]/12 bg-white p-5 shadow-xs">
              <div className="flex items-center gap-2 mb-4">
                <Clock className="h-4.5 w-4.5 text-[#166534]" aria-hidden="true" />
                <h2 className="text-base font-extrabold text-[#17231B]">
                  {t('weather.outlookTitle', 'Next 24-Hour Outlook')}
                </h2>
              </div>

              <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
                {weather.hourly_forecast.map((slot, idx) => {
                  const isNightSlot = slot.is_day === false
                  return (
                    <div
                      key={`${slot.time_label}-${idx}`}
                      className={`rounded-2xl border p-3.5 text-center transition-colors ${
                        isNightSlot
                          ? 'border-[#1E3A5F]/20 bg-gradient-to-b from-[#0F2438] to-[#132F3B] text-white shadow-xs'
                          : 'border-[#166534]/12 bg-[#F8FAF7] text-[#17231B]'
                      }`}
                    >
                      <p
                        className={`text-xs font-bold ${
                          isNightSlot ? 'text-[#BAE6FD]' : 'text-[#17231B]/65'
                        }`}
                      >
                        {slot.time_label}
                      </p>
                      <div className="my-2 flex justify-center">
                        <WeatherIcon
                          weatherCode={slot.weather_code}
                          isDay={slot.is_day}
                          condition={slot.condition}
                          timeLabel={slot.time_label}
                          surface={isNightSlot ? 'dark' : 'light'}
                          className="h-11 w-11"
                        />
                      </div>
                      <p
                        className={`text-lg font-extrabold tabular-nums ${
                          isNightSlot ? 'text-white' : 'text-[#17231B]'
                        }`}
                      >
                        {formatTemp(slot.temperature_c)}
                      </p>
                      <p
                        className={`mt-1 truncate text-[11px] ${
                          isNightSlot ? 'text-white/75' : 'text-[#17231B]/65'
                        }`}
                      >
                        {slot.condition}
                      </p>
                      <div className="mt-2 flex items-center justify-center gap-1.5 text-[11px] font-bold">
                        <span
                          className={`rounded-full px-2 py-0.5 ${
                            isNightSlot
                              ? 'bg-sky-400/20 text-sky-200'
                              : 'bg-sky-100 text-sky-700'
                          }`}
                        >
                          {slot.rainfall_probability_pct}%
                        </span>
                        <span className={isNightSlot ? 'text-white/65' : 'text-[#17231B]/55'}>
                          {slot.humidity_pct}%
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )}
        </>
      ) : (
        <div className="rounded-3xl border border-dashed border-[#166534]/25 bg-white p-12 text-center">
          <MapPin className="mx-auto h-10 w-10 text-[#166534]" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-extrabold text-[#17231B]">
            {t('weather.chooseLocation', 'Choose a Farm Location for Live Weather')}
          </h2>
          <p className="mt-2 text-sm text-[#17231B]/70">
            {error || t('dashboard.setLocationSub', 'Enter your village or city above, or click Use My Location.')}
          </p>
        </div>
      )}
    </div>
  )
}

export default WeatherRiskPage
