import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  Bug,
  Calendar,
  Camera,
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
import { Link } from 'react-router-dom'
import heroLeafImg from '../assets/images/hero-leaf.webp'
import DemoModeBanner from '../components/dashboard/DemoModeBanner'
import DetectionAnalyticsCard from '../components/dashboard/DetectionAnalyticsCard'
import ScanResultModal from '../components/dashboard/ScanResultModal'
import SupabaseConnectionBanner from '../components/dashboard/SupabaseConnectionBanner'
import AnimatedCounter from '../components/motion/AnimatedCounter'
import Reveal from '../components/motion/Reveal'
import WeatherIcon from '../components/weather/WeatherIcon'
import { useAuth } from '../context/AuthContext'
import { useFarmData } from '../context/FarmDataContext'
import { usePreferences } from '../context/PreferencesContext'
import { useWeather } from '../context/WeatherContext'
import { SUPPORTED_CROPS } from '../data/supportedCrops'
import { localizeDomainText } from '../i18n/translations'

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

const CROP_IMAGES = Object.fromEntries(
  SUPPORTED_CROPS.map((crop) => [crop.name.toLowerCase(), crop.image])
)

function findCropImage(text = '') {
  const lower = String(text).toLowerCase()
  const match = Object.entries(CROP_IMAGES).find(([name]) => lower.includes(name))
  return match ? match[1] : heroLeafImg
}

function getGreetingKeyForHour(hour) {
  if (hour < 12) return 'greeting.morning'
  if (hour < 17) return 'greeting.afternoon'
  return 'greeting.evening'
}

/**
 * Farmer-First Botanical Dashboard (/dashboard).
 * Features 3 giant 1-tap action tiles, traffic-light KPIs, analytics,
 * actionable plant alerts, deep-green live weather card, and recent leaf checks.
 */
function DashboardPage({ backendSupabaseStatus }) {
  const { supabaseConfigured, accessToken, profile, user, isDemoUser, authMode } = useAuth()
  const {
    summary,
    summaryLoaded,
    analyticsByDays,
    diseaseAnalytics,
    scans: allScans,
    loadingMap,
    errors,
    ensureSummary,
    ensureAnalytics,
    ensureDiseaseAnalytics,
    ensureScans,
  } = useFarmData()
  const { language, formatTemp, t } = usePreferences()
  const { weather, loading: weatherLoading, error: weatherError } = useWeather()

  const [days, setDays] = useState(30)
  const [selectedScan, setSelectedScan] = useState(null)

  const [mountedNow] = useState(() => new Date())
  const dateLocale = language === 'hi' ? 'hi-IN' : language === 'bn' ? 'bn-IN' : 'en-US'
  const greetingText = t(getGreetingKeyForHour(mountedNow.getHours()), 'Good Morning')
  const dateLabel = new Intl.DateTimeFormat(dateLocale, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(mountedNow)

  const isAuthenticated = Boolean(accessToken)
  const analytics = analyticsByDays[days] ?? null
  const loading = Boolean(
    isAuthenticated &&
      ((!summaryLoaded && loadingMap.summary) ||
        (!analytics && loadingMap[`analytics:${days}`]))
  )
  const dataError = errors.summary || errors[`analytics:${days}`] || errors.diseaseAnalytics || ''

  useEffect(() => {
    if (!accessToken) return
    ensureSummary()
    ensureAnalytics(days)
    ensureDiseaseAnalytics()
    ensureScans()
  }, [accessToken, days, ensureSummary, ensureAnalytics, ensureDiseaseAnalytics, ensureScans])

  const greetingName =
    profile?.full_name?.split(' ')[0] ||
    user?.user_metadata?.full_name?.split(' ')[0] ||
    'Farmer'

  const visibleSummary = isAuthenticated ? summary : EMPTY_SUMMARY
  const visibleScans = isAuthenticated ? allScans : []
  const recentScans = visibleScans.slice(0, 4)
  const recentAlerts = isAuthenticated ? diseaseAnalytics?.recent_alerts ?? [] : []

  const openAlertDetail = (alert) => {
    const matchedFullScan = visibleScans.find((s) => s.id === alert.scan_id)
    if (matchedFullScan) {
      setSelectedScan(matchedFullScan)
      return
    }
    setSelectedScan({
      id: alert.scan_id || alert.id,
      crop_identified: alert.disease_name,
      overall_severity: alert.severity,
      is_healthy: false,
      ai_confidence: alert.confidence,
      scanned_at: alert.detected_at,
      diseases: [alert],
    })
  }

  const kpiCards = [
    {
      id: 'total-scans',
      label: t('dashboard.totalScans', 'Total Scans'),
      value: visibleSummary.total_scans,
      to: '/history',
      icon: ScanLine,
      cardBg: 'border-[#166534]/12 bg-white',
      iconBg: 'bg-[#DCFCE7] text-[#166534]',
      numColor: 'text-[#17231B]',
    },
    {
      id: 'healthy-scans',
      label: t('dashboard.healthyScans', 'Healthy Crops'),
      value: visibleSummary.healthy_scans,
      to: '/history?severity=healthy',
      icon: Leaf,
      cardBg: 'border-[#22C55E]/25 bg-[#ECFDF5]/60',
      iconBg: 'bg-[#DCFCE7] text-[#166534]',
      numColor: 'text-[#166534]',
    },
    {
      id: 'diseases-detected',
      label: t('dashboard.diseasesDetected', 'Needs Care'),
      value: visibleSummary.diseases_detected,
      to: '/history?severity=moderate',
      icon: Bug,
      cardBg: 'border-amber-200/80 bg-[#FFFBEB]/75',
      iconBg: 'bg-amber-100 text-amber-800',
      numColor: 'text-amber-900',
    },
    {
      id: 'high-risk-alerts',
      label: t('dashboard.highRiskAlerts', 'Urgent Alerts'),
      value: visibleSummary.high_risk_alerts,
      to: '/history?severity=high',
      icon: AlertTriangle,
      cardBg: 'border-rose-200/80 bg-[#FFF1F2]/75',
      iconBg: 'bg-rose-100 text-rose-700',
      numColor: 'text-rose-700',
    },
  ]

  const weatherTier =
    weather?.risk_tier ||
    (weather?.risk_level?.toLowerCase().includes('high')
      ? 'high'
      : weather?.risk_level?.toLowerCase().includes('moderate')
        ? 'moderate'
        : 'low')

  return (
    <>
      <div className="mx-auto max-w-7xl space-y-6">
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
            className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
          >
            {dataError}
          </div>
        )}

        {/* Farmer-First Welcome Hero + 3 Giant 1-Tap Quick-Action Tiles */}
        <section className="relative overflow-hidden rounded-3xl border border-[#166534]/12 bg-white shadow-xs">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-full sm:w-1/2 opacity-80"
          >
            <img
              src={heroLeafImg}
              alt=""
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-cover object-right"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-white via-white/92 to-white/15" />
          </div>

          <div className="relative z-10 p-5 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#166534]/12 bg-[#F8FAF7] px-3 py-1 text-xs font-semibold text-[#166534]">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{dateLabel}</span>
                </span>

                <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                  <h2 className="text-2xl font-extrabold tracking-tight text-[#17231B] sm:text-3xl">
                    {greetingText}, {greetingName}!
                  </h2>
                  <span
                    aria-hidden="true"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#DCFCE7] text-[#166534]"
                  >
                    <Sprout className="h-4.5 w-4.5" />
                  </span>
                </div>

                <p className="mt-1 text-sm text-[#17231B]/75">
                  {visibleSummary.high_risk_alerts > 0 ? (
                    <>
                      {t('dashboard.overviewSub', "Here's your live plant health overview for today.")}{' '}
                      <span className="font-bold text-rose-700">
                        {visibleSummary.high_risk_alerts}{' '}
                        {t('dashboard.attentionLine', 'plants need attention today.')}
                      </span>
                    </>
                  ) : (
                    t('dashboard.allHealthyLine', 'All tracked plants look healthy today.')
                  )}
                </p>
              </div>
            </div>

            {/* 3 Unmistakable Farmer Quick-Action Tiles */}
            <div className="grid gap-3 sm:grid-cols-3">
              <Link
                to="/scan"
                className="btn-snappy group flex items-center gap-3.5 rounded-2xl bg-[#166534] p-4 text-white shadow-md shadow-[#166534]/15 hover:-translate-y-0.5 hover:bg-[#14532d]"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 text-[#86EFAC] transition-transform duration-200 group-hover:scale-105">
                  <Camera className="h-6 w-6" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-extrabold leading-tight">
                    {t('dashboard.scanNow', 'Take Leaf Photo')}
                  </p>
                  <p className="mt-0.5 text-xs text-white/80">
                    {t('dashboard.scanNowSub', 'Instant AI Check')}
                  </p>
                </div>
              </Link>

              <Link
                to="/ai-assistant"
                className="btn-snappy group flex items-center gap-3.5 rounded-2xl border border-[#22C55E]/30 bg-[#DCFCE7]/85 p-4 text-[#17231B] shadow-xs hover:-translate-y-0.5 hover:bg-[#DCFCE7]"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#166534] text-white transition-transform duration-200 group-hover:scale-105">
                  <Sparkles className="h-6 w-6" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-extrabold leading-tight text-[#17231B]">
                    {t('dashboard.askDoctor', 'Ask AI Crop Doctor')}
                  </p>
                  <p className="mt-0.5 text-xs text-[#166534] font-medium">
                    {t('dashboard.askDoctorSub', 'Get Cure Advice')}
                  </p>
                </div>
              </Link>

              <Link
                to="/weather-risk"
                className="btn-snappy group flex items-center gap-3.5 rounded-2xl border border-[#166534]/15 bg-[#F8FAF7]/95 p-4 text-[#17231B] shadow-xs backdrop-blur-xs hover:-translate-y-0.5 hover:border-[#166534]/30 hover:bg-white"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700 transition-transform duration-200 group-hover:scale-105">
                  <CloudSun className="h-6 w-6" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-extrabold leading-tight text-[#17231B]">
                    {t('dashboard.sprayAdvice', "Today's Spray Advice")}
                  </p>
                  <p className="mt-0.5 text-xs text-[#17231B]/65 font-medium">
                    {t('dashboard.sprayAdviceSub', 'Check Rain & Risk')}
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* 4 Large High-Contrast Traffic-Light KPI Cards */}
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
                className={`group tile-interactive flex items-center justify-between gap-4 rounded-2xl border p-5 shadow-xs ${card.cardBg}`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#17231B]/70">{card.label}</p>
                  <p
                    className={`mt-1.5 text-3xl font-extrabold leading-none tabular-nums ${card.numColor}`}
                  >
                    <AnimatedCounter value={card.value} />
                  </p>
                  <p className="mt-1.5 text-[11px] font-medium text-[#17231B]/55">
                    {loading
                      ? t('common.syncing', 'Syncing...')
                      : isAuthenticated
                        ? t('common.liveDb', 'Live DB')
                        : t('common.disconnected', 'Disconnected')}
                  </p>
                </div>

                <span
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105 ${card.iconBg}`}
                >
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
              </Link>
            )
          })}
        </section>

        {/* Middle 3-Column Bento: Analytics + Plants Needing Attention + Deep-Green Live Weather */}
        <Reveal as="section" variant="soft" className="grid gap-5 lg:grid-cols-12">
          <DetectionAnalyticsCard
            analytics={analytics}
            days={days}
            onDaysChange={setDays}
            loading={loading}
          />

          {/* Plants Needing Attention Now */}
          <div className="min-w-0 rounded-3xl border border-[#166534]/12 bg-white p-5 shadow-xs lg:col-span-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2 min-w-0">
                  <AlertTriangle
                    className="h-4.5 w-4.5 shrink-0 text-rose-600"
                    aria-hidden="true"
                  />
                  <h2 className="text-base font-extrabold text-[#17231B] truncate">
                    {t('dashboard.urgentSection', 'Plants Needing Attention Now')}
                  </h2>
                </div>
                {recentAlerts.length > 0 && (
                  <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-rose-100 px-2 text-xs font-extrabold text-rose-700">
                    {recentAlerts.length}
                  </span>
                )}
              </div>

              {recentAlerts.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#166534]/20 bg-[#F8FAF7] p-6 text-center">
                  <p className="text-xs font-bold text-[#17231B]">
                    {t('dashboard.noUrgent', 'No urgent disease alerts right now.')}
                  </p>
                  <p className="mt-1 text-xs text-[#17231B]/65">
                    {t(
                      'dashboard.noUrgentSub',
                      'Alerts appear automatically when leaf scans detect crop stress.'
                    )}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentAlerts.slice(0, 3).map((alert) => {
                    const matchedScan = visibleScans.find((s) => s.id === alert.scan_id)
                    const label = matchedScan?.plant_name || matchedScan?.crop_identified || ''
                    const thumb = findCropImage(`${label} ${alert.disease_name}`)
                    return (
                      <button
                        key={alert.id}
                        type="button"
                        onClick={() => openAlertDetail(alert)}
                        className="tile-interactive flex w-full items-center gap-3 rounded-2xl border border-[#166534]/12 bg-[#F8FAF7] p-3 text-left hover:border-[#166534]/30 hover:bg-white cursor-pointer"
                      >
                        <img
                          src={thumb}
                          alt=""
                          loading="lazy"
                          className="h-12 w-12 shrink-0 rounded-xl object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <span
                            className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                              SEVERITY_PILL[alert.severity] || 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {alert.severity === 'high'
                              ? t('status.high', 'Urgent')
                              : t('status.moderate', 'Watch')}
                          </span>
                          <h3 className="mt-1 truncate text-sm font-bold text-[#17231B]">
                            {label
                              ? `${label} — ${localizeDomainText(alert.disease_name, language)}`
                              : localizeDomainText(alert.disease_name, language)}
                          </h3>
                          <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-bold text-[#166534]">
                            <span>{t('dashboard.seeCure', 'See Cure')}</span>
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                          </span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            <Link
              to="/history?severity=high"
              className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#166534]/15 bg-[#F8FAF7] px-4 py-2 text-xs font-bold text-[#166534] hover:bg-[#DCFCE7]/50"
            >
              <span>{t('common.viewAllHistory', 'View All History')}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {/* Signature Deep-Green Live Farm Weather Card */}
          <div
            className={`min-w-0 rounded-3xl p-5 text-white shadow-md lg:col-span-3 flex flex-col justify-between ${
              weather && weather.is_day === false
                ? 'bg-gradient-to-br from-[#071F17] via-[#0E2F2C] to-[#081926]'
                : 'bg-gradient-to-br from-[#0B3B1E] via-[#12532B] to-[#082611]'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#86EFAC] truncate">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {weather?.location || t('dashboard.weatherTitle', 'Live Farm Weather')}
                  </span>
                </span>
                <WeatherIcon
                  weatherCode={weather?.weather_code}
                  isDay={weather?.is_day}
                  condition={weather?.condition}
                  surface="dark"
                  className="h-11 w-11 -my-1.5"
                />
              </div>

              {weatherLoading && !weather ? (
                <div className="mt-5 space-y-3" aria-label="Loading live weather">
                  <div className="h-10 w-28 rounded-xl bg-white/15 animate-pulse" />
                  <div className="h-6 w-36 rounded-full bg-white/10 animate-pulse" />
                  <div className="space-y-2 pt-3">
                    <div className="h-3 w-full rounded bg-white/10 animate-pulse" />
                    <div className="h-3 w-4/5 rounded bg-white/10 animate-pulse" />
                  </div>
                </div>
              ) : weather ? (
                <>
                  <p className="mt-4 text-4xl font-extrabold tracking-tight leading-none tabular-nums">
                    {formatTemp(weather.temperature_c)}
                  </p>
                  <p className="mt-1.5 text-xs text-white/80">
                    {weather.condition}
                    {weather.feels_like_c != null
                      ? ` • ${t('dashboard.feels', 'Feels')} ${formatTemp(weather.feels_like_c)}`
                      : ''}
                  </p>

                  <span
                    className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold ${
                      weatherTier === 'high'
                        ? 'bg-rose-200 text-rose-900'
                        : weatherTier === 'moderate'
                          ? 'bg-amber-200 text-amber-950'
                          : 'bg-[#6BFF8F] text-[#072613]'
                    }`}
                  >
                    <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                    {weather.risk_level}
                  </span>

                  <dl className="mt-4 space-y-2 border-t border-white/15 pt-3.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <dt className="inline-flex items-center gap-1.5 text-white/75">
                        <Droplets className="h-3.5 w-3.5 text-[#86EFAC]" aria-hidden="true" />
                        {t('dashboard.humidity', 'Humidity')}
                      </dt>
                      <dd className="font-bold">{weather.humidity_pct}%</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="inline-flex items-center gap-1.5 text-white/75">
                        <CloudRain className="h-3.5 w-3.5 text-[#86EFAC]" aria-hidden="true" />
                        {t('dashboard.rainChance', 'Rain Chance')}
                      </dt>
                      <dd className="font-bold">{weather.rainfall_probability_pct}%</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="inline-flex items-center gap-1.5 text-white/75">
                        <Wind className="h-3.5 w-3.5 text-[#86EFAC]" aria-hidden="true" />
                        {t('dashboard.wind', 'Wind')}
                      </dt>
                      <dd className="font-bold">{weather.wind_kmh} km/h</dd>
                    </div>
                  </dl>

                  {(weather.crop_guidance?.[0] || weather.advisory) && (
                    <div className="mt-4 rounded-2xl border border-white/12 bg-white/10 p-3 backdrop-blur-xs">
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#86EFAC]">
                        {t('dashboard.sprayAdvice', "Today's Spray Advice")}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-white/90">
                        {weather.crop_guidance?.[0] || weather.advisory}
                      </p>
                    </div>
                  )}
                </>
              ) : (
                <div className="mt-5 rounded-2xl border border-white/15 bg-white/10 p-4 text-xs text-white/85">
                  <p className="font-bold">
                    {t('dashboard.setLocation', 'Set Your Farm Location')}
                  </p>
                  <p className="mt-1 leading-relaxed text-white/75">
                    {weatherError ||
                      t(
                        'dashboard.setLocationSub',
                        'Add your city in Profile or open Weather & Risk to check live spray conditions.'
                      )}
                  </p>
                </div>
              )}
            </div>

            <Link
              to="/weather-risk"
              className="btn-snappy mt-5 inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-xs font-extrabold text-[#166534] shadow-sm hover:bg-[#DCFCE7]"
            >
              <span>{t('dashboard.openWeather', 'Open Full Weather')}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        {/* Bottom Compact Row: Recent Leaf Checks */}
        <Reveal as="section" variant="soft" className="rounded-3xl border border-[#166534]/12 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="text-base font-extrabold text-[#17231B]">
              {t('dashboard.recentChecks', 'Recent Leaf Checks')}
            </h2>
            <Link
              to="/history"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#166534] hover:underline"
            >
              <span>{t('common.viewAllHistory', 'View All History')}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {recentScans.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#166534]/20 bg-[#F8FAF7] p-6 text-center text-xs text-[#17231B]/70">
              {t(
                'dashboard.noScansYet',
                'No leaf scans recorded yet. Tap Take Leaf Photo above to run your first AI check.'
              )}
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {recentScans.map((scan) => {
                const primaryDisease = scan.diseases?.[0]
                const condition = primaryDisease
                  ? localizeDomainText(primaryDisease.disease_name, language)
                  : scan.is_healthy
                    ? t('status.healthy', 'Healthy')
                    : t('status.pending', 'Pending')
                const thumb = findCropImage(scan.crop_identified || scan.plant_name)
                return (
                  <div
                    key={scan.id}
                    className="tile-interactive flex items-center justify-between gap-3 rounded-2xl border border-[#166534]/12 bg-[#F8FAF7] p-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={thumb}
                        alt=""
                        loading="lazy"
                        className="h-11 w-11 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-extrabold text-[#17231B]">
                          {scan.plant_name || scan.crop_identified || 'Plant Scan'}
                        </p>
                        <span
                          className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold truncate max-w-[120px] ${
                            SEVERITY_PILL[scan.overall_severity] || SEVERITY_PILL.pending
                          }`}
                        >
                          {condition}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedScan(scan)}
                      className="btn-snappy inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#166534]/20 bg-white px-3 py-1.5 text-xs font-bold text-[#166534] hover:bg-[#166534] hover:text-white cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t('common.view', 'View')}</span>
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </Reveal>
      </div>

      <ScanResultModal scan={selectedScan} onClose={() => setSelectedScan(null)} />
    </>
  )
}

export default DashboardPage
