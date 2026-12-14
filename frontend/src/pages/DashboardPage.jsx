import { useState } from 'react'
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bug,
  Calendar,
  ChevronRight,
  Clock,
  CloudRain,
  CloudSun,
  Droplets,
  Eye,
  FlaskConical,
  Leaf,
  MapPin,
  ScanLine,
  Sparkles,
  Sprout,
  Wind,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import heroLeafImg from '../assets/images/hero-leaf.jpg'
import DetectionAnalyticsCard from '../components/dashboard/DetectionAnalyticsCard'
import PreviewBadge from '../components/dashboard/PreviewBadge'
import ScanResultModal from '../components/dashboard/ScanResultModal'
import {
  DEMO_AI_INSIGHTS,
  DEMO_DISEASE_ALERTS,
  DEMO_HEALTH_DISTRIBUTION,
  DEMO_RECENT_SCANS,
  DEMO_USER,
  DEMO_WEATHER_PREVIEW,
  DEMO_WEEKLY_SCAN_ACTIVITY,
} from '../data/dashboardPreviewData'
import DashboardLayout from '../layouts/DashboardLayout'

const SEVERITY_PILL = {
  High: 'bg-rose-100 text-rose-700',
  Moderate: 'bg-amber-100 text-amber-800',
  Low: 'bg-[#DCFCE7] text-[#166534]',
}

const INSIGHT_STYLE = {
  green: {
    icon: Sprout,
    iconBox: 'bg-[#DCFCE7] text-[#166534]',
  },
  blue: {
    icon: Droplets,
    iconBox: 'bg-sky-100 text-sky-700',
  },
  purple: {
    icon: FlaskConical,
    iconBox: 'bg-purple-100 text-purple-700',
  },
}

function getTimeGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good Morning'
  if (hour < 17) return 'Good Afternoon'
  return 'Good Evening'
}

/**
 * Main AgriVision AI Dashboard (/dashboard) matching the reference design
 * with clearly labeled preview data.
 */
function DashboardPage({ apiStatus }) {
  const [selectedScan, setSelectedScan] = useState(null)
  const navigate = useNavigate()

  const todayFormatted = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date())

  const totalScans = DEMO_WEEKLY_SCAN_ACTIVITY.reduce((sum, d) => sum + d.scans, 0)
  const healthyScans = DEMO_WEEKLY_SCAN_ACTIVITY.reduce((sum, d) => sum + d.healthy, 0)
  const diseasesDetected = DEMO_WEEKLY_SCAN_ACTIVITY.reduce(
    (sum, d) => sum + d.diseased,
    0
  )
  const highRiskAlerts =
    DEMO_HEALTH_DISTRIBUTION.find((d) => d.name === 'High Risk')?.count ?? 0

  const kpiCards = [
    {
      label: 'Total Scans',
      value: totalScans,
      trend: '+12%',
      up: true,
      icon: ScanLine,
      cardBg: 'from-[#ECFDF5] to-[#DCFCE7]/85 border-[#22C55E]/20',
      iconBg: 'bg-[#22C55E]/15 text-[#166534]',
      trendColor: 'text-[#166534]',
    },
    {
      label: 'Healthy Scans',
      value: healthyScans,
      trend: '+18%',
      up: true,
      icon: Leaf,
      cardBg: 'from-[#ECFDF5] to-[#DCFCE7]/85 border-[#22C55E]/20',
      iconBg: 'bg-[#22C55E]/15 text-[#166534]',
      trendColor: 'text-[#166534]',
    },
    {
      label: 'Diseases Detected',
      value: diseasesDetected,
      trend: '-8%',
      up: false,
      icon: Bug,
      cardBg: 'from-[#FFFBEB] to-[#FEF3C7]/75 border-amber-200/80',
      iconBg: 'bg-amber-200/60 text-amber-800',
      trendColor: 'text-rose-700',
    },
    {
      label: 'High Risk Alerts',
      value: highRiskAlerts,
      trend: '-50%',
      up: false,
      icon: AlertTriangle,
      cardBg: 'from-[#FFF1F2] to-[#FFE4E6]/75 border-rose-200/80',
      iconBg: 'bg-rose-200/60 text-rose-700',
      trendColor: 'text-rose-700',
    },
  ]

  return (
    <DashboardLayout
      title="Dashboard"
      subtitle="Your plant intelligence overview"
      apiStatus={apiStatus}
    >
      <div className="mx-auto max-w-7xl space-y-5">
        {/* Welcome Banner with Sunlit Leaf Accent */}
        <section className="relative overflow-hidden rounded-2xl border border-[#166534]/12 bg-white shadow-xs">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-full sm:w-2/3 lg:w-1/2"
          >
            <img
              src={heroLeafImg}
              alt=""
              className="h-full w-full object-cover object-right opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-white via-white/90 to-transparent" />
          </div>

          <div className="relative z-10 flex flex-col justify-between gap-5 p-5 sm:flex-row sm:items-center sm:px-7 sm:py-6">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-2xl font-extrabold tracking-tight text-[#17231B] sm:text-[1.75rem]">
                  {getTimeGreeting()}, {DEMO_USER.firstName}!
                </h2>
                <span
                  aria-hidden="true"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#DCFCE7] text-[#166534]"
                >
                  <Sprout className="h-4 w-4" />
                </span>
              </div>

              <p className="mt-1 text-sm text-[#17231B]/75">
                Here&apos;s your plant health overview for today.
              </p>

              <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-xl border border-[#166534]/12 bg-[#F8FAF7]/95 px-3 py-1.5 text-xs font-medium text-[#17231B]">
                  <Calendar className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
                  <span>{todayFormatted}</span>
                </span>
                <PreviewBadge />
              </div>
            </div>

            <Link
              to="/scan"
              className="inline-flex items-center justify-center gap-2.5 self-start sm:self-auto rounded-full bg-[#166534] px-6 py-3 text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:bg-[#14532d] hover:shadow-lg shrink-0"
            >
              <ScanLine className="h-4 w-4" aria-hidden="true" />
              <span>Scan a Plant Now</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* 4 KPI Stat Cards */}
        <section
          aria-label="Key performance indicators (Preview)"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {kpiCards.map((card) => {
            const Icon = card.icon
            const TrendIcon = card.up ? ArrowUpRight : ArrowDownRight
            return (
              <div
                key={card.label}
                className={`min-w-0 rounded-2xl border bg-gradient-to-br ${card.cardBg} p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.iconBg}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>

                  <span
                    className={`inline-flex shrink-0 items-center gap-0.5 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold shadow-2xs ${card.trendColor}`}
                  >
                    <TrendIcon className="h-3 w-3" aria-hidden="true" />
                    <span>{card.trend}</span>
                  </span>
                </div>

                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <div>
                    <p className="text-2xl font-extrabold text-[#17231B] leading-none">
                      {card.value}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[#17231B]/75">
                      {card.label}
                    </p>
                  </div>
                  <span className="text-[10px] font-medium uppercase tracking-wider text-[#17231B]/50">
                    Preview
                  </span>
                </div>
              </div>
            )
          })}
        </section>

        {/* Middle Row: AI Detection Analytics + Disease Risk Alerts + Weather Intelligence */}
        <section className="grid gap-5 lg:grid-cols-12">
          <DetectionAnalyticsCard />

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
                  to="/notifications"
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#166534] hover:underline"
                >
                  <span>View All</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>

              <div className="space-y-3">
                {DEMO_DISEASE_ALERTS.map((alert) => (
                  <button
                    key={alert.id}
                    type="button"
                    onClick={() => setSelectedScan(alert)}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#166534]/10 bg-[#F8FAF7] p-3 text-left transition-all hover:border-[#22C55E]/40 hover:bg-white hover:shadow-xs cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={alert.image}
                        alt={alert.plantName}
                        className="h-12 w-12 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="text-sm font-bold text-[#17231B]">
                            {alert.title}
                          </h3>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              SEVERITY_PILL[alert.severity] || 'bg-[#DCFCE7] text-[#166534]'
                            }`}
                          >
                            {alert.severity}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#17231B]/70 leading-snug">
                          {alert.summary}
                        </p>
                      </div>
                    </div>

                    <ChevronRight
                      className="h-4 w-4 shrink-0 text-[#17231B]/45"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>

            <p className="mt-3 text-[11px] text-[#17231B]/50">
              Sample preview alerts — click any alert to inspect guidance.
            </p>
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
                    Weather Intelligence
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#17231B]/65">
                  <MapPin className="h-3 w-3 text-[#166534]" aria-hidden="true" />
                  {DEMO_WEATHER_PREVIEW.location}
                </span>
              </div>

              <div className="mt-4 flex items-center gap-3 rounded-xl bg-[#F8FAF7] p-3 border border-[#166534]/10">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
                  <CloudSun className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-2xl font-extrabold text-[#17231B] leading-none">
                    {DEMO_WEATHER_PREVIEW.temperature}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#17231B]/65">
                    {DEMO_WEATHER_PREVIEW.condition}
                  </p>
                </div>
              </div>

              <dl className="mt-3 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <dt className="inline-flex items-center gap-1.5 text-[#17231B]/65">
                    <Droplets className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                    Humidity
                  </dt>
                  <dd className="font-bold text-[#17231B]">
                    {DEMO_WEATHER_PREVIEW.humidity}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="inline-flex items-center gap-1.5 text-[#17231B]/65">
                    <CloudRain className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                    Rainfall
                  </dt>
                  <dd className="font-bold text-[#17231B]">
                    {DEMO_WEATHER_PREVIEW.rainfallProbability}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="inline-flex items-center gap-1.5 text-[#17231B]/65">
                    <Wind className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
                    Wind
                  </dt>
                  <dd className="font-bold text-[#17231B]">
                    {DEMO_WEATHER_PREVIEW.wind}
                  </dd>
                </div>
              </dl>
            </div>

            <Link
              to="/weather-risk"
              className="mt-4 flex items-center gap-2 rounded-xl border border-[#22C55E]/20 bg-[#DCFCE7]/55 px-3 py-2.5 text-xs font-medium text-[#166534] transition-colors hover:bg-[#DCFCE7]"
            >
              <Leaf className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{DEMO_WEATHER_PREVIEW.diseaseRiskNote}</span>
            </Link>
          </div>
        </section>

        {/* Bottom Row: AI Recommendations + Recent Activity */}
        <section className="grid gap-5 lg:grid-cols-12">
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

            <div className="space-y-3">
              {DEMO_AI_INSIGHTS.map((item) => {
                const style = INSIGHT_STYLE[item.tone] || INSIGHT_STYLE.green
                const Icon = style.icon
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate('/ai-assistant')}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#166534]/10 bg-[#F8FAF7] p-3.5 text-left transition-all hover:border-[#22C55E]/40 hover:bg-white hover:shadow-xs cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${style.iconBox}`}
                      >
                        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-[#17231B]">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#17231B]/70 leading-snug">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <ChevronRight
                      className="h-4 w-4 shrink-0 text-[#17231B]/45"
                      aria-hidden="true"
                    />
                  </button>
                )
              })}
            </div>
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

            {/* Mobile Card List (< sm) */}
            <div className="space-y-2.5 sm:hidden">
              {DEMO_RECENT_SCANS.map((scan) => (
                <div
                  key={scan.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#166534]/10 bg-[#F8FAF7] p-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={scan.image}
                      alt={scan.plantName}
                      className="h-10 w-10 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#17231B]">
                          {scan.plantName}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            SEVERITY_PILL[scan.severity] || 'bg-[#DCFCE7] text-[#166534]'
                          }`}
                        >
                          {scan.severity}
                        </span>
                      </div>
                      <p className="truncate text-xs text-[#17231B]/75">
                        {scan.diseaseName}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#17231B]/55">
                        {scan.scanDate}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedScan(scan)}
                    aria-label={`View result for ${scan.plantName}`}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#166534] border border-[#166534]/15 cursor-pointer"
                  >
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>

            {/* Desktop/Tablet Table (>= sm) */}
            <div className="hidden sm:block overflow-x-auto">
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
                  {DEMO_RECENT_SCANS.map((scan) => (
                    <tr key={scan.id} className="hover:bg-[#F8FAF7]/90">
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={scan.image}
                            alt={scan.plantName}
                            className="h-8 w-8 rounded-lg object-cover shrink-0"
                          />
                          <span className="font-semibold text-[#17231B]">
                            {scan.plantName}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 pr-3 text-xs font-medium text-[#17231B]/80">
                        {scan.diseaseName}
                      </td>
                      <td className="py-3 pr-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            SEVERITY_PILL[scan.severity] || 'bg-[#DCFCE7] text-[#166534]'
                          }`}
                        >
                          {scan.severity}
                        </span>
                      </td>
                      <td className="py-3 pr-3 text-xs text-[#17231B]/70 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar
                            className="h-3.5 w-3.5 text-[#166534] shrink-0"
                            aria-hidden="true"
                          />
                          {scan.scanDate}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedScan(scan)}
                          aria-label={`View result for ${scan.plantName}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#166534] transition-colors hover:bg-[#DCFCE7] cursor-pointer"
                        >
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>

      <ScanResultModal scan={selectedScan} onClose={() => setSelectedScan(null)} />
    </DashboardLayout>
  )
}

export default DashboardPage
