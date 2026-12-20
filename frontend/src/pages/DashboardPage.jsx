import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  Bug,
  Calendar,
  ChevronRight,
  Clock,
  CloudRain,
  CloudSun,
  Droplets,
  Eye,
  Leaf,
  MapPin,
  ScanLine,
  Sparkles,
  Sprout,
  Wind,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import heroLeafImg from '../assets/images/hero-leaf.webp'
import DemoModeBanner from '../components/dashboard/DemoModeBanner'
import DetectionAnalyticsCard from '../components/dashboard/DetectionAnalyticsCard'
import ScanResultModal from '../components/dashboard/ScanResultModal'
import SupabaseConnectionBanner from '../components/dashboard/SupabaseConnectionBanner'
import AnimatedCounter from '../components/motion/AnimatedCounter'
import Reveal from '../components/motion/Reveal'
import { useAuth } from '../context/AuthContext'
import { usePreferences } from '../context/PreferencesContext'
import { useWeather } from '../context/WeatherContext'
import { SUPPORTED_CROPS } from '../data/supportedCrops'
import {
  fetchDashboardAnalytics,
  fetchDashboardSummary,
  fetchDiseaseAnalytics,
  fetchRecommendations,
  fetchScans,
} from '../services/api'

const SEVERITY_PILL = {
  high: 'bg-rose-100 text-rose-700',
  moderate: 'bg-amber-100 text-amber-800',
  low: 'bg-[#DCFCE7] text-[#166534]',
  healthy: 'bg-[#DCFCE7] text-[#166534]',
  pending: 'bg-slate-100 text-slate-700',
}

const EMPTY_SUMMARY = {
  total_scans: 0,
  healthy_scans: 0,
  diseases_detected: 0,
  high_risk_alerts: 0,
  total_plants: 0,
  unread_notifications: 0,
}

function getTimeGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good Morning'
  if (hour < 17) return 'Good Afternoon'
  return 'Good Evening'
}

/**
 * Real-data AgriVision AI Dashboard (/dashboard).
 * Computes all statistics, charts, alerts, recommendations, and scan rows from backend APIs.
 */
function DashboardPage({ backendSupabaseStatus }) {
  const navigate = useNavigate()
  const { supabaseConfigured, accessToken, profile, user, isDemoUser, authMode } = useAuth()
  const { formatTemp, t } = usePreferences()
  const { weather, loading: weatherLoading, error: weatherError } = useWeather()

  const [days, setDays] = useState(30)
  const [summary, setSummary] = useState(EMPTY_SUMMARY)
  const [analytics, setAnalytics] = useState(null)
  const [diseaseAnalytics, setDiseaseAnalytics] = useState(null)
  const [recommendations, setRecommendations] = useState([])
  const [recentScans, setRecentScans] = useState([])
  const [loadedKey, setLoadedKey] = useState('')
  const [dataError, setDataError] = useState('')
  const [selectedScan, setSelectedScan] = useState(null)

  const isAuthenticated = Boolean(accessToken)
  const requestKey = accessToken ? `${accessToken}:${days}` : ''
  const loading = Boolean(requestKey && loadedKey !== requestKey)

  useEffect(() => {
    if (!accessToken) return

    const controller = new AbortController()
    const key = `${accessToken}:${days}`

    Promise.all([
      fetchDashboardSummary(accessToken, controller.signal),
      fetchDashboardAnalytics(accessToken, days, controller.signal),
      fetchDiseaseAnalytics(accessToken, controller.signal),
      fetchRecommendations(accessToken, controller.signal),
      fetchScans(accessToken, controller.signal),
    ])
      .then(([sumData, analyticsData, diseaseData, recData, scansData]) => {
        setSummary(sumData)
        setAnalytics(analyticsData)
        setDiseaseAnalytics(diseaseData)
        setRecommendations(Array.isArray(recData) ? recData : [])
        setRecentScans(Array.isArray(scansData) ? scansData.slice(0, 5) : [])
        setDataError('')
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        setDataError(err.detail || err.message || 'Failed to load dashboard records.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadedKey(key)
      })

    return () => controller.abort()
  }, [accessToken, days])

  const [todayFormatted] = useState(() =>
    new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date())
  )

  const greetingName =
    profile?.full_name?.split(' ')[0] ||
    user?.user_metadata?.full_name?.split(' ')[0] ||
    'Grower'

  const kpiCards = [
    {
      id: 'total-scans',
      label: t('dashboard.totalScans', 'Total Scans'),
      value: isAuthenticated ? summary.total_scans : 0,
      to: '/history',
      icon: ScanLine,
      cardBg: 'from-[#ECFDF5] to-[#DCFCE7]/85 border-[#22C55E]/20',
      iconBg: 'bg-[#22C55E]/15 text-[#166534]',
    },
    {
      id: 'healthy-scans',
      label: t('dashboard.healthyScans', 'Healthy Scans'),
      value: isAuthenticated ? summary.healthy_scans : 0,
      to: '/history',
      icon: Leaf,
      cardBg: 'from-[#ECFDF5] to-[#DCFCE7]/85 border-[#22C55E]/20',
      iconBg: 'bg-[#22C55E]/15 text-[#166534]',
    },
    {
      id: 'diseases-detected',
      label: t('dashboard.diseasesDetected', 'Diseases Detected'),
      value: isAuthenticated ? summary.diseases_detected : 0,
      to: '/history',
      icon: Bug,
      cardBg: 'from-[#FFFBEB] to-[#FEF3C7]/75 border-amber-200/80',
      iconBg: 'bg-amber-200/60 text-amber-800',
    },
    {
      id: 'high-risk-alerts',
      label: t('dashboard.highRiskAlerts', 'High Risk Alerts'),
      value: isAuthenticated ? summary.high_risk_alerts : 0,
      to: '/history?severity=high',
      icon: AlertTriangle,
      cardBg: 'from-[#FFF1F2] to-[#FFE4E6]/75 border-rose-200/80',
      iconBg: 'bg-rose-200/60 text-rose-700',
    },
  ]

  const recentAlerts = diseaseAnalytics?.recent_alerts ?? []

  const cropImages = Object.fromEntries(
    SUPPORTED_CROPS.map((crop) => [crop.name.toLowerCase(), crop.image])
  )

  return (
    <>
      <div className="mx-auto max-w-7xl space-y-5">
        <DemoModeBanner isDemoUser={isDemoUser} authMode={authMode} />

        <SupabaseConnectionBanner
          supabaseConfigured={supabaseConfigured}
          isAuthenticated={isAuthenticated}
          backendSupabaseStatus={backendSupabaseStatus}
          isDemoUser={isDemoUser}
        />

        {dataError && (
          <div
            role="alert"
            className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            {dataError}
          </div>
        )}

        {/* Welcome Banner */}
        <section className="relative overflow-hidden rounded-2xl border border-[#166534]/12 bg-white shadow-xs">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-full sm:w-2/3 lg:w-1/2"
          >
            <img
              src={heroLeafImg}
              alt=""
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-cover object-right opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-white via-white/90 to-transparent" />
          </div>

          <div className="relative z-10 flex flex-col justify-between gap-5 p-5 sm:flex-row sm:items-center sm:px-7 sm:py-6">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-2xl font-extrabold tracking-tight text-[#17231B] sm:text-[1.75rem]">
                  {getTimeGreeting()}, {greetingName}!
                </h2>
                <span
                  aria-hidden="true"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#DCFCE7] text-[#166534]"
                >
                  <Sprout className="h-4 w-4" />
                </span>
              </div>

              <p className="mt-1 text-sm text-[#17231B]/75">
                {t('dashboard.overviewSub', "Here's your live plant health overview for today.")}
              </p>

              <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-xl border border-[#166534]/12 bg-[#F8FAF7]/95 px-3 py-1.5 text-xs font-medium text-[#17231B]">
                  <Calendar className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
                  <span>{todayFormatted}</span>
                </span>
              </div>
            </div>

            <Link
              to="/scan"
              className="btn-snappy group inline-flex items-center justify-center gap-2.5 self-start sm:self-auto rounded-full bg-[#166534] px-6 py-3 text-sm font-semibold text-white shadow-md hover:-translate-y-0.5 hover:bg-[#14532d] hover:shadow-lg shrink-0"
            >
              <ScanLine className="h-4 w-4" aria-hidden="true" />
              <span>{t('dashboard.scanNow', 'Scan a Plant Now')}</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </section>

        {/* 4 Real KPI Stat Cards */}
        <section
          aria-label="Key performance indicators"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {kpiCards.map((card) => {
            const Icon = card.icon
            return (
              <Link
                key={card.id}
                to={card.to}
                className={`group tile-interactive block min-w-0 rounded-2xl border bg-gradient-to-br ${card.cardBg} p-4 shadow-xs`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${card.iconBg}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="text-[11px] font-medium text-[#17231B]/60">
                    {loading ? 'Syncing...' : isAuthenticated ? 'Live DB' : 'Disconnected'}
                  </span>
                </div>

                <div className="mt-3">
                  <p className="text-2xl font-extrabold text-[#17231B] leading-none tabular-nums">
                    <AnimatedCounter value={card.value} />
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#17231B]/75">
                    {card.label}
                  </p>
                </div>
              </Link>
            )
          })}
        </section>

        {/* Middle Row: AI Detection Analytics + Disease Risk Alerts + Weather Intelligence */}
        <Reveal as="section" variant="soft" className="grid gap-5 lg:grid-cols-12">
          <DetectionAnalyticsCard
            analytics={analytics}
            days={days}
            onDaysChange={setDays}
            loading={loading}
          />

          {/* Disease Risk Alerts */}
          <div className="min-w-0 rounded-2xl border border-[#166534]/10 bg-white p-5 shadow-xs lg:col-span-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2 min-w-0">
                  <AlertTriangle
                    className="h-4.5 w-4.5 shrink-0 text-[#166534]"
                    aria-hidden="true"
                  />
                  <h2 className="text-base font-bold text-[#17231B]">
                    Disease Risk Alerts
                  </h2>
                </div>
                <Link
                  to="/history?severity=high"
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#166534] hover:underline"
                >
                  <span>View All</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>

              {recentAlerts.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#166534]/20 bg-[#F8FAF7] p-6 text-center">
                  <p className="text-xs font-semibold text-[#17231B]">
                    No disease risk alerts detected yet.
                  </p>
                  <p className="mt-1 text-[11px] text-[#17231B]/65">
                    Alerts appear automatically when disease detections are recorded.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentAlerts.slice(0, 3).map((alert) => (
                    <button
                      key={alert.id}
                      type="button"
                      onClick={() => setSelectedScan(alert)}
                      className="tile-interactive flex w-full items-center justify-between gap-3 rounded-xl border border-[#166534]/10 bg-[#F8FAF7] p-3 text-left hover:border-[#22C55E]/40 hover:bg-white cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="text-sm font-bold text-[#17231B]">
                            {alert.disease_name}
                          </h3>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ${
                              SEVERITY_PILL[alert.severity] || 'bg-[#DCFCE7] text-[#166534]'
                            }`}
                          >
                            {alert.severity}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#17231B]/70">
                          Detected {new Date(alert.detected_at).toLocaleDateString()}
                        </p>
                      </div>

                      <ChevronRight
                        className="h-4 w-4 shrink-0 text-[#17231B]/45"
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Weather Intelligence */}
          <div className="min-w-0 rounded-2xl border border-[#166534]/10 bg-white p-5 shadow-xs lg:col-span-3 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <CloudSun
                    className="h-4.5 w-4.5 shrink-0 text-[#166534]"
                    aria-hidden="true"
                  />
                  <h2 className="text-base font-bold text-[#17231B]">
                    {t('dashboard.weatherTitle', 'Weather Intelligence')}
                  </h2>
                </div>
                {weather?.location && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#17231B]/65">
                    <MapPin className="h-3 w-3 text-[#166534]" aria-hidden="true" />
                    {weather.location}
                  </span>
                )}
              </div>

              {weatherLoading && !weather ? (
                <div className="mt-4 space-y-3" aria-label="Loading live weather">
                  <div className="flex items-center gap-3 rounded-xl bg-[#F8FAF7] p-3 border border-[#166534]/10">
                    <div className="skeleton-shimmer h-11 w-11 shrink-0 rounded-xl" />
                    <div className="flex-1 space-y-2">
                      <div className="skeleton-shimmer h-5 w-16 rounded-lg" />
                      <div className="skeleton-shimmer h-3 w-24 rounded-lg" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="skeleton-shimmer h-3 w-full rounded-lg" />
                    <div className="skeleton-shimmer h-3 w-4/5 rounded-lg" />
                  </div>
                </div>
              ) : weather ? (
                <>
                  <div className="mt-4 rounded-xl bg-[#F8FAF7] p-3 border border-[#166534]/10 space-y-2.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
                        <CloudSun className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-2xl font-extrabold text-[#17231B] leading-none">
                          {formatTemp(weather.temperature_c)}
                        </p>
                        <p className="mt-1 truncate text-xs font-medium text-[#17231B]/65">
                          {weather.condition}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#166534]/8">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          weather.risk_level?.toLowerCase().includes('high')
                            ? 'bg-rose-100 text-rose-800'
                            : weather.risk_level?.toLowerCase().includes('moderate')
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-[#DCFCE7] text-[#166534]'
                        }`}
                      >
                        {weather.risk_level}
                      </span>
                      <span className="text-[10px] font-medium text-[#17231B]/55">
                        {weather.source === 'open-meteo' ? 'Open-Meteo' : weather.source}
                      </span>
                    </div>
                  </div>

                  <dl className="mt-3 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <dt className="inline-flex items-center gap-1.5 text-[#17231B]/65">
                        <Droplets className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                        {t('dashboard.humidity', 'Humidity')}
                      </dt>
                      <dd className="font-bold text-[#17231B]">
                        {weather.humidity_pct}%
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="inline-flex items-center gap-1.5 text-[#17231B]/65">
                        <CloudRain className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                        {t('dashboard.rainChance', '24h Rain Chance')}
                      </dt>
                      <dd className="font-bold text-[#17231B]">
                        {weather.rainfall_probability_pct}%
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="inline-flex items-center gap-1.5 text-[#17231B]/65">
                        <Wind className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
                        {t('dashboard.wind', 'Wind')}
                      </dt>
                      <dd className="font-bold text-[#17231B]">{weather.wind_kmh} km/h</dd>
                    </div>
                  </dl>
                </>
              ) : (
                <div className="mt-4 rounded-xl border border-dashed border-[#166534]/20 bg-[#F8FAF7] p-4 text-xs text-[#17231B]/75">
                  <p className="font-semibold text-[#17231B]">
                    Set Your Farm Location
                  </p>
                  <p className="mt-1 leading-relaxed">
                    {weatherError ||
                      'Add your city in Profile or search on Weather & Risk to view live Open-Meteo telemetry.'}
                  </p>
                </div>
              )}
            </div>

            <Link
              to="/weather-risk"
              className="btn-snappy mt-4 flex items-center gap-2 rounded-xl border border-[#22C55E]/20 bg-[#DCFCE7]/55 px-3 py-2.5 text-xs font-medium text-[#166534] hover:bg-[#DCFCE7]"
            >
              <Leaf className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{weather ? weather.advisory : 'Open live Weather & Risk forecast'}</span>
            </Link>
          </div>
        </Reveal>

        {/* Bottom Row: AI Recommendations + Recent Activity */}
        <Reveal as="section" variant="soft" className="grid gap-5 lg:grid-cols-12">
          {/* AI Recommendations */}
          <div className="min-w-0 rounded-2xl border border-[#166534]/10 bg-white p-5 shadow-xs lg:col-span-5">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4.5 w-4.5 text-[#166534]" aria-hidden="true" />
                <h2 className="text-base font-bold text-[#17231B]">
                  AI Recommendations
                </h2>
              </div>
              <Link
                to="/ai-assistant"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#166534] hover:underline"
              >
                <span>View All</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>

            {recommendations.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#166534]/20 bg-[#F8FAF7] p-6 text-center">
                <p className="text-sm font-semibold text-[#17231B]">
                  No AI recommendations saved yet.
                </p>
                <p className="mt-1 text-xs text-[#17231B]/65">
                  Scan a plant leaf with Gemini Vision AI or chat with the AI Agronomist for tailored care steps.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recommendations.slice(0, 3).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate('/ai-assistant')}
                    className="tile-interactive flex w-full items-center justify-between gap-3 rounded-xl border border-[#166534]/10 bg-[#F8FAF7] p-3.5 text-left hover:border-[#22C55E]/40 hover:bg-white cursor-pointer"
                  >
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[#17231B]">{item.title}</h3>
                      <p className="mt-0.5 text-xs text-[#17231B]/70 leading-snug">
                        {item.description}
                      </p>
                    </div>
                    <ChevronRight
                      className="h-4 w-4 shrink-0 text-[#17231B]/45"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Recent Activity */}
          <div className="min-w-0 rounded-2xl border border-[#166534]/10 bg-white p-5 shadow-xs lg:col-span-7">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <Clock className="h-4.5 w-4.5 text-[#166534]" aria-hidden="true" />
                <h2 className="text-base font-bold text-[#17231B]">Recent Activity</h2>
              </div>
              <Link
                to="/history"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#166534] hover:underline"
              >
                <span>View All</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>

            {recentScans.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#166534]/20 bg-[#F8FAF7] p-8 text-center">
                <p className="text-sm font-semibold text-[#17231B]">
                  No scan records yet. Start by scanning your first plant.
                </p>
                <Link
                  to="/scan"
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#166534] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14532d]"
                >
                  <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Scan Your First Plant</span>
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#166534]/10 text-xs font-semibold text-[#17231B]/60">
                      <th className="py-2.5 pr-3">Plant</th>
                      <th className="py-2.5 pr-3">Detection Result</th>
                      <th className="py-2.5 pr-3">Severity</th>
                      <th className="py-2.5 pr-3">Scanned On</th>
                      <th className="py-2.5 text-right">View</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#166534]/10">
                    {recentScans.map((scan) => {
                      const diseaseName =
                        scan.diseases?.[0]?.disease_name ||
                        (scan.model_status === 'awaiting_model'
                          ? 'Awaiting AI Model'
                          : scan.is_healthy
                            ? 'Healthy'
                            : 'Pending')
                      const cropThumb =
                        cropImages[String(scan.crop_identified || '').toLowerCase()]
                      return (
                        <tr key={scan.id} className="hover:bg-[#F8FAF7]/90">
                          <td className="py-3 pr-3 font-semibold text-[#17231B]">
                            <div className="flex items-center gap-2.5">
                              {cropThumb && (
                                <img
                                  src={cropThumb}
                                  alt={scan.crop_identified}
                                  className="h-8 w-8 rounded-lg object-cover shrink-0"
                                />
                              )}
                              <span>
                                {scan.plant_name || scan.crop_identified || 'Unassigned Scan'}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 pr-3 text-xs font-medium text-[#17231B]/80">
                            {diseaseName}
                          </td>
                          <td className="py-3 pr-3">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                                SEVERITY_PILL[scan.overall_severity] ||
                                'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {scan.overall_severity}
                            </span>
                          </td>
                          <td className="py-3 pr-3 text-xs text-[#17231B]/70 whitespace-nowrap">
                            {new Date(scan.scanned_at).toLocaleDateString()}
                          </td>
                          <td className="py-3 text-right">
                            <button
                              type="button"
                              onClick={() => setSelectedScan(scan)}
                              aria-label="View scan result"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#166534] transition-colors hover:bg-[#DCFCE7] cursor-pointer"
                            >
                              <Eye className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </Reveal>
      </div>

      <ScanResultModal scan={selectedScan} onClose={() => setSelectedScan(null)} />
    </>
  )
}

export default DashboardPage
