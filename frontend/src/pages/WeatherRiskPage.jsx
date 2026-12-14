import { useCallback, useEffect, useState } from 'react'
import { CloudRain, CloudSunRain, Droplets, KeyRound, Search, Thermometer, Wind } from 'lucide-react'
import DemoModeBanner from '../components/dashboard/DemoModeBanner'
import SupabaseConnectionBanner from '../components/dashboard/SupabaseConnectionBanner'
import { useAuth } from '../context/AuthContext'
import DashboardLayout from '../layouts/DashboardLayout'
import { fetchWeatherRisk } from '../services/api'

/**
 * Live Weather & Disease Risk page (/weather-risk) backed by /api/v1/weather/risk.
 * Shows an explicit connection-required state when WEATHER_API_KEY is not configured.
 */
function WeatherRiskPage({ apiStatus, backendSupabaseStatus }) {
  const { supabaseConfigured, accessToken, profile, isDemoUser, authMode } = useAuth()
  const [locationInput, setLocationInput] = useState(profile?.location || '')
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const loadWeather = useCallback(
    async (loc, signal) => {
      if (!accessToken) {
        setWeather(null)
        return
      }
      setLoading(true)
      setError('')
      try {
        const data = await fetchWeatherRisk(accessToken, loc, signal)
        setWeather(data)
      } catch (err) {
        if (err.name === 'AbortError') return
        setWeather(null)
        setError(err.detail || err.message || 'Unable to load weather data.')
      } finally {
        setLoading(false)
      }
    },
    [accessToken]
  )

  useEffect(() => {
    if (!accessToken) return
    const controller = new AbortController()
    loadWeather(profile?.location || '', controller.signal)
    return () => controller.abort()
  }, [accessToken, profile?.location, loadWeather])

  const handleSubmit = (event) => {
    event.preventDefault()
    loadWeather(locationInput)
  }

  return (
    <DashboardLayout
      title="Weather & Risk"
      subtitle="Live weather-based plant disease risk analysis"
      apiStatus={apiStatus}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <DemoModeBanner isDemoUser={isDemoUser} authMode={authMode} />

        <SupabaseConnectionBanner
          supabaseConfigured={supabaseConfigured}
          isAuthenticated={Boolean(accessToken)}
          backendSupabaseStatus={backendSupabaseStatus}
          isDemoUser={isDemoUser}
        />

        {accessToken && (
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-3 rounded-2xl border border-[#166534]/12 bg-white p-5 shadow-xs sm:flex-row"
          >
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
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-[#166534] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#14532d] disabled:opacity-60 cursor-pointer"
            >
              {loading ? 'Checking...' : 'Check Live Weather'}
            </button>
          </form>
        )}

        {weather ? (
          <div className="rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#17231B]">{weather.location}</h2>
                <p className="text-xs text-[#17231B]/65">
                  {weather.condition} • Source: {weather.source}
                </p>
              </div>
              <span className="rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-semibold text-[#166534]">
                {weather.risk_level}
              </span>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-4">
              <div className="rounded-2xl border border-[#166534]/10 bg-[#F8FAF7] p-5">
                <Thermometer className="h-5 w-5 text-[#166534]" aria-hidden="true" />
                <p className="mt-3 text-2xl font-extrabold text-[#17231B]">
                  {weather.temperature_c}°C
                </p>
                <p className="text-xs text-[#17231B]/65">Temperature</p>
              </div>
              <div className="rounded-2xl border border-[#166534]/10 bg-[#F8FAF7] p-5">
                <Droplets className="h-5 w-5 text-[#166534]" aria-hidden="true" />
                <p className="mt-3 text-2xl font-extrabold text-[#17231B]">
                  {weather.humidity_pct}%
                </p>
                <p className="text-xs text-[#17231B]/65">Relative Humidity</p>
              </div>
              <div className="rounded-2xl border border-[#166534]/10 bg-[#F8FAF7] p-5">
                <CloudRain className="h-5 w-5 text-[#166534]" aria-hidden="true" />
                <p className="mt-3 text-2xl font-extrabold text-[#17231B]">
                  {weather.rainfall_probability_pct}%
                </p>
                <p className="text-xs text-[#17231B]/65">24h Rain Probability</p>
              </div>
              <div className="rounded-2xl border border-[#166534]/10 bg-[#F8FAF7] p-5">
                <Wind className="h-5 w-5 text-[#166534]" aria-hidden="true" />
                <p className="mt-3 text-2xl font-extrabold text-[#17231B]">
                  {weather.wind_kmh} km/h
                </p>
                <p className="text-xs text-[#17231B]/65">Wind Speed</p>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-[#166534]/15 bg-[#DCFCE7]/45 p-5 flex items-start gap-3.5">
              <CloudSunRain className="h-5 w-5 shrink-0 text-[#166534] mt-0.5" aria-hidden="true" />
              <p className="text-sm leading-relaxed text-[#17231B]/80">
                {weather.advisory}
              </p>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#166534]/25 bg-white p-10 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
              <KeyRound className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-bold text-[#17231B]">
              Weather API Connection Required
            </h2>
            <p className="mt-2 max-w-lg mx-auto text-sm leading-relaxed text-[#17231B]/70">
              {error ||
                'Real-time weather telemetry requires WEATHER_API_KEY and WEATHER_API_BASE_URL configured in backend/.env, along with a signed-in user and location.'}
            </p>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

export default WeatherRiskPage
