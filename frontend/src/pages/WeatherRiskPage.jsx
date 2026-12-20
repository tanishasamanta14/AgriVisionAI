import { useEffect, useState } from 'react'
import {
  CheckCircle2,
  Clock,
  CloudRain,
  CloudSunRain,
  Droplets,
  LocateFixed,
  MapPin,
  RefreshCw,
  Search,
  Thermometer,
  Wind,
} from 'lucide-react'
import DemoModeBanner from '../components/dashboard/DemoModeBanner'
import SupabaseConnectionBanner from '../components/dashboard/SupabaseConnectionBanner'
import Reveal from '../components/motion/Reveal'
import { useAuth } from '../context/AuthContext'
import { usePreferences } from '../context/PreferencesContext'
import { useToast } from '../context/ToastContext'
import { useWeather } from '../context/WeatherContext'

const QUICK_LOCATIONS = ['Kolkata, IN', 'Pune, IN', 'Bengaluru, IN', 'Ludhiana, IN']

function getRiskBadgeClasses(riskLevel = '') {
  const lower = riskLevel.toLowerCase()
  if (lower.includes('high')) {
    return 'bg-rose-100 text-rose-800 border border-rose-200'
  }
  if (lower.includes('moderate')) {
    return 'bg-amber-100 text-amber-800 border border-amber-200'
  }
  return 'bg-[#DCFCE7] text-[#166534] border border-[#22C55E]/25'
}

/**
 * Live Weather & Disease Risk page (/weather-risk) backed by Open-Meteo
 * (zero API key required) or OpenWeatherMap when WEATHER_API_KEY is configured.
 * Reads from shared WeatherContext so telemetry stays intact across route switches.
 */
function WeatherRiskPage({ backendSupabaseStatus }) {
  const { supabaseConfigured, accessToken, profile, isDemoUser, authMode } = useAuth()
  const { formatTemp, t } = usePreferences()
  const { notify } = useToast()
  const { weather, loading, error, activeQuery, fetchWeather, refreshWeather } = useWeather()
  const [locationInput, setLocationInput] = useState(
    () => activeQuery || weather?.location || profile?.location || ''
  )
  const [locating, setLocating] = useState(false)

  useEffect(() => {
    const resolved = activeQuery || weather?.location || profile?.location || ''
    if (resolved && !locationInput) {
      setLocationInput(resolved)
    }
  }, [activeQuery, weather?.location, profile?.location, locationInput])

  const handleSubmit = (event) => {
    event.preventDefault()
    const trimmed = locationInput.trim()
    if (!trimmed) return
    fetchWeather({ location: trimmed })
  }

  const handleQuickSelect = (city) => {
    setLocationInput(city)
    fetchWeather({ location: city })
  }

  const handleUseMyLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      notify({
        type: 'warning',
        title: 'Geolocation unavailable',
        message: 'Your browser does not support location detection. Enter a city name instead.',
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
          message: 'Fetching live local weather and fungal disease risk.',
        })
      },
      () => {
        setLocating(false)
        notify({
          type: 'warning',
          title: 'Location access denied',
          message: 'Enter a city or farm location manually to check live weather.',
        })
      },
      { enableHighAccuracy: false, timeout: 8000 }
    )
  }

  const sourceLabel =
    weather?.source === 'open-meteo'
      ? 'Open-Meteo Live'
      : weather?.source === 'openweathermap'
        ? 'OpenWeatherMap Live'
        : weather?.source || 'Live Telemetry'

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
        <div className="rounded-2xl border border-[#166534]/12 bg-white p-5 shadow-xs space-y-3.5">
          <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#17231B]/45"
                aria-hidden="true"
              />
              <input
                type="text"
                value={locationInput}
                onChange={(e) => setLocationInput(e.target.value)}
                placeholder="Enter city or farm location (e.g. Kolkata, IN)"
                aria-label="Farm weather location"
                className="w-full rounded-xl border border-[#166534]/20 bg-[#F8FAF7] py-2.5 pr-4 pl-10 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="submit"
                disabled={loading || locating}
                className="btn-snappy rounded-xl bg-[#166534] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#14532d] disabled:opacity-60 cursor-pointer"
              >
                {loading ? 'Checking...' : t('weather.checkBtn', 'Check Live Weather')}
              </button>
              <button
                type="button"
                onClick={handleUseMyLocation}
                disabled={loading || locating}
                className="btn-snappy inline-flex items-center gap-1.5 rounded-xl border border-[#166534]/20 bg-[#F8FAF7] px-4 py-2.5 text-sm font-semibold text-[#166534] hover:bg-[#DCFCE7]/60 disabled:opacity-60 cursor-pointer"
              >
                <LocateFixed className="h-4 w-4" aria-hidden="true" />
                <span>{locating ? 'Locating...' : t('weather.useLocation', 'Use My Location')}</span>
              </button>
            </div>
          </form>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-medium text-[#17231B]/60">Quick cities:</span>
            {QUICK_LOCATIONS.map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => handleQuickSelect(city)}
                className="btn-snappy rounded-full border border-[#166534]/15 bg-[#F8FAF7] px-3 py-1 font-medium text-[#17231B]/80 hover:border-[#166534]/35 hover:bg-[#DCFCE7]/50 hover:text-[#166534] cursor-pointer"
              >
                {city}
              </button>
            ))}
          </div>
        </div>
      )}

      {loading && !weather ? (
        <div
          className="rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-xs space-y-6"
          aria-label="Loading live weather telemetry"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="skeleton-shimmer h-5 w-40 rounded-lg" />
              <div className="skeleton-shimmer h-3.5 w-56 rounded-lg" />
            </div>
            <div className="skeleton-shimmer h-7 w-32 rounded-full" />
          </div>
          <div className="grid gap-4 sm:grid-cols-4">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#166534]/10 bg-[#F8FAF7] p-5 space-y-3"
              >
                <div className="skeleton-shimmer h-5 w-5 rounded-md" />
                <div className="skeleton-shimmer h-7 w-20 rounded-lg" />
                <div className="skeleton-shimmer h-3 w-24 rounded-lg" />
              </div>
            ))}
          </div>
        </div>
      ) : weather ? (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4.5 w-4.5 text-[#166534]" aria-hidden="true" />
                  <h2 className="text-lg font-bold text-[#17231B]">{weather.location}</h2>
                </div>
                <p className="mt-1 text-xs text-[#17231B]/65">
                  {weather.condition}
                  {typeof weather.feels_like_c === 'number'
                    ? ` • Feels like ${formatTemp(weather.feels_like_c)}`
                    : ''}
                  {' • '}
                  <span className="font-semibold text-[#166534]">{sourceLabel}</span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-3.5 py-1 text-xs font-semibold ${getRiskBadgeClasses(
                    weather.risk_level
                  )}`}
                >
                  {weather.risk_level}
                </span>
                <button
                  type="button"
                  onClick={refreshWeather}
                  disabled={loading}
                  aria-label="Refresh live weather"
                  title="Refresh live weather"
                  className="btn-snappy inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#166534]/15 bg-[#F8FAF7] text-[#166534] hover:bg-[#DCFCE7]/60 disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>

            <Reveal variant="soft" className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="tile-interactive rounded-2xl border border-[#166534]/10 bg-[#F8FAF7] p-5 hover:bg-white">
                <Thermometer className="h-5 w-5 text-[#166534]" aria-hidden="true" />
                <p className="mt-3 text-2xl font-extrabold text-[#17231B]">
                  {formatTemp(weather.temperature_c)}
                </p>
                <p className="text-xs text-[#17231B]/65">
                  {t('weather.temperature', 'Temperature')}
                </p>
              </div>
              <div className="tile-interactive rounded-2xl border border-[#166534]/10 bg-[#F8FAF7] p-5 hover:bg-white">
                <Droplets className="h-5 w-5 text-sky-600" aria-hidden="true" />
                <p className="mt-3 text-2xl font-extrabold text-[#17231B]">
                  {weather.humidity_pct}%
                </p>
                <p className="text-xs text-[#17231B]/65">
                  {t('weather.humidity', 'Relative Humidity')}
                </p>
              </div>
              <div className="tile-interactive rounded-2xl border border-[#166534]/10 bg-[#F8FAF7] p-5 hover:bg-white">
                <CloudRain className="h-5 w-5 text-sky-600" aria-hidden="true" />
                <p className="mt-3 text-2xl font-extrabold text-[#17231B]">
                  {weather.rainfall_probability_pct}%
                </p>
                <p className="text-xs text-[#17231B]/65">
                  {t('weather.rainProb', '24h Rain Probability')}
                </p>
              </div>
              <div className="tile-interactive rounded-2xl border border-[#166534]/10 bg-[#F8FAF7] p-5 hover:bg-white">
                <Wind className="h-5 w-5 text-[#166534]" aria-hidden="true" />
                <p className="mt-3 text-2xl font-extrabold text-[#17231B]">
                  {weather.wind_kmh} km/h
                </p>
                <p className="text-xs text-[#17231B]/65">
                  {t('weather.windSpeed', 'Wind Speed')}
                </p>
              </div>
            </Reveal>

            <div className="mt-6 rounded-2xl border border-[#166534]/15 bg-[#DCFCE7]/45 p-5 flex items-start gap-3.5">
              <CloudSunRain className="h-5 w-5 shrink-0 text-[#166534] mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#166534]">
                  {t('weather.advisoryTitle', 'Disease Pressure Advisory')}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#17231B]/85">
                  {weather.advisory}
                </p>
              </div>
            </div>

            {Array.isArray(weather.crop_guidance) && weather.crop_guidance.length > 0 && (
              <div className="mt-5 rounded-2xl border border-[#166534]/10 bg-[#F8FAF7] p-5">
                <h3 className="text-sm font-bold text-[#17231B]">
                  {t('weather.guidanceTitle', 'Field Action Guidance')}
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {weather.crop_guidance.map((tip) => (
                    <li
                      key={tip}
                      className="flex items-start gap-2.5 text-sm text-[#17231B]/80"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#22C55E]"
                        aria-hidden="true"
                      />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {Array.isArray(weather.hourly_forecast) && weather.hourly_forecast.length > 0 && (
            <Reveal
              as="section"
              variant="soft"
              className="rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Clock className="h-4.5 w-4.5 text-[#166534]" aria-hidden="true" />
                  <h3 className="text-base font-bold text-[#17231B]">
                    {t('weather.outlookTitle', 'Next 24-Hour Outlook')}
                  </h3>
                </div>
                <span className="text-xs text-[#17231B]/60">4-hour intervals</span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
                {weather.hourly_forecast.map((slot) => (
                  <div
                    key={slot.time_label}
                    className="tile-interactive rounded-2xl border border-[#166534]/10 bg-[#F8FAF7] p-4 hover:border-[#22C55E]/35 hover:bg-white"
                  >
                    <p className="text-xs font-bold text-[#166534]">{slot.time_label}</p>
                    <p className="mt-1.5 text-xl font-extrabold text-[#17231B]">
                      {formatTemp(slot.temperature_c)}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] font-medium text-[#17231B]/65">
                      {slot.condition}
                    </p>
                    <div className="mt-3 space-y-1.5 text-[11px] text-[#17231B]/70">
                      <div className="flex items-center justify-between">
                        <span>Humidity</span>
                        <span className="font-semibold text-[#17231B]">{slot.humidity_pct}%</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Rain</span>
                        <span className="font-semibold text-sky-700">
                          {slot.rainfall_probability_pct}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#166534]/10">
                        <div
                          className="h-full rounded-full bg-sky-500 transition-all duration-300"
                          style={{ width: `${Math.min(100, Math.max(4, slot.rainfall_probability_pct))}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#166534]/25 bg-white p-10 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#166534]">
            <MapPin className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-lg font-bold text-[#17231B]">
            Choose a Farm Location for Live Weather
          </h2>
          <p className="mt-2 max-w-lg mx-auto text-sm leading-relaxed text-[#17231B]/70">
            {error ||
              'Search any city above, pick a quick city chip, or use your current location to view live meteorological data and fungal disease risk.'}
          </p>
        </div>
      )}
    </div>
  )
}

export default WeatherRiskPage
