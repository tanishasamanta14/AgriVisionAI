import { useState } from 'react'
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BellRing,
  Calendar,
  CheckCircle2,
  Clock,
  CloudRain,
  CloudSunRain,
  Droplets,
  Lightbulb,
  ScanLine,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Thermometer,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import PreviewBadge from '../components/dashboard/PreviewBadge'
import ScanDistributionChart from '../components/dashboard/ScanDistributionChart'
import ScanResultModal from '../components/dashboard/ScanResultModal'
import WeeklyScanChart from '../components/dashboard/WeeklyScanChart'
import {
  DEMO_ACTIVITY_TIMELINE,
  DEMO_AI_INSIGHTS,
  DEMO_DISEASE_ALERTS,
  DEMO_TOP_DISEASES,
  DEMO_USER,
  DEMO_WEATHER_PREVIEW,
  DEMO_WEEKLY_SCAN_ACTIVITY,
} from '../data/dashboardPreviewData'
import DashboardLayout from '../layouts/DashboardLayout'

const SEVERITY_BADGE = {
  High: 'bg-rose-100 text-rose-800',
  Moderate: 'bg-amber-100 text-amber-800',
  Low: 'bg-[#DCFCE7] text-[#166534]',
  Healthy: 'bg-[#DCFCE7] text-[#166534]',
  'Weather Alert': 'bg-amber-100 text-amber-800',
}

/**
 * AI Intelligence & Plant Monitoring Overview (/dashboard).
 */
function DashboardPage({ apiStatus }) {
  const [selectedAlert, setSelectedAlert] = useState(null)

  const todayFormatted = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date())

  const healthyScansTotal = DEMO_WEEKLY_SCAN_ACTIVITY.reduce(
    (sum, item) => sum + item.healthy,
    0
  )
  const diseaseScansTotal = DEMO_WEEKLY_SCAN_ACTIVITY.reduce(
    (sum, item) => sum + item.diseased,
    0
  )
  const totalScans = healthyScansTotal + diseaseScansTotal
  const pendingReviews = DEMO_DISEASE_ALERTS.filter(
    (alert) => alert.severity === 'High' || alert.severity === 'Moderate'
  ).length

  const kpiCards = [
    {
      label: 'Total Scans',
      value: totalScans,
      note: '7-day sample scan volume',
      icon: Activity,
      tone: 'bg-[#DCFCE7] text-[#166534]',
    },
    {
      label: 'Healthy Scans',
      value: healthyScansTotal,
      note: 'Clear foliage screenings',
      icon: ShieldCheck,
      tone: 'bg-[#DCFCE7] text-[#166534]',
    },
    {
      label: 'Disease Detected',
      value: diseaseScansTotal,
      note: 'Sample anomaly detections',
      icon: ShieldAlert,
      tone: 'bg-amber-100 text-amber-800',
    },
    {
      label: 'Pending Reviews',
      value: pendingReviews,
      note: 'Alerts awaiting follow-up',
      icon: Clock,
      tone: 'bg-rose-100 text-rose-800',
    },
  ]

  const maxDiseaseCount = Math.max(
    1,
    ...DEMO_TOP_DISEASES.map((disease) => disease.count)
  )

  return (
    <DashboardLayout
      title="AI Monitoring Overview"
      subtitle="Plant disease analytics, risk intelligence & scan activity"
      apiStatus={apiStatus}
    >
      <div className="mx-auto max-w-7xl space-y-6">
        {/* 1. Welcome Header */}
        <section className="rounded-3xl border border-[#166534]/12 bg-gradient-to-r from-[#166534] to-[#14532d] p-6 text-white shadow-lg shadow-[#166534]/10 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-[#DCFCE7]">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{todayFormatted}</span>
                </span>
                <span className="inline-flex items-center rounded-full bg-[#22C55E]/20 px-3 py-1 text-xs font-semibold text-[#DCFCE7] ring-1 ring-[#22C55E]/40">
                  {DEMO_USER.memberMode}
                </span>
              </div>

              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Good evening, {DEMO_USER.name}
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-[#DCFCE7]/90">
                Review AI plant health trends, disease risk alerts, and weather-driven
                recommendations in one intelligence hub. Metrics below are illustrative
                preview data until live AI models and Supabase storage are connected.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/scan"
                className="inline-flex items-center gap-2 rounded-xl bg-[#22C55E] px-5 py-3 text-sm font-bold text-[#17231B] shadow-md transition-all hover:-translate-y-0.5 hover:bg-[#DCFCE7]"
              >
                <ScanLine className="h-4 w-4" aria-hidden="true" />
                <span>Quick Scan Plant</span>
              </Link>
            </div>
          </div>
        </section>

        {/* 2. KPI Statistics */}
        <section aria-label="AI scan KPI statistics">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#17231B]">KPI Statistics</h2>
            <PreviewBadge />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {kpiCards.map((card) => {
              const Icon = card.icon
              return (
                <div
                  key={card.label}
                  className="rounded-2xl border border-[#166534]/12 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.tone}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-full bg-[#F8FAF7] px-2.5 py-0.5 text-[11px] font-medium text-[#17231B]/60 border border-[#166534]/10">
                      Preview
                    </span>
                  </div>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-[#17231B]/60">
                    {card.label}
                  </p>
                  <p className="mt-1 text-3xl font-extrabold text-[#17231B]">{card.value}</p>
                  <p className="mt-1 text-xs text-[#17231B]/65">{card.note}</p>
                </div>
              )
            })}
          </div>
        </section>

        {/* 3. AI Detection Analytics */}
        <section aria-label="AI detection analytics" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#17231B]">AI Detection Analytics</h2>
            <span className="text-xs text-[#17231B]/65">
              Illustrative 7-day diagnostic telemetry
            </span>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Weekly Scan Activity Chart */}
            <div className="rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-xs lg:col-span-5">
              <h3 className="text-base font-bold text-[#17231B]">Weekly Scan Activity</h3>
              <p className="mt-0.5 text-xs text-[#17231B]/65 mb-4">
                Daily healthy vs disease-flagged screenings (Mon–Sun)
              </p>
              <WeeklyScanChart data={DEMO_WEEKLY_SCAN_ACTIVITY} />
            </div>

            {/* Healthy vs Infected Distribution */}
            <div className="rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-xs lg:col-span-4 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-[#17231B]">
                  Healthy vs Infected Split
                </h3>
                <p className="mt-0.5 text-xs text-[#17231B]/65 mb-5">
                  Proportional distribution across sample scans
                </p>
              </div>
              <ScanDistributionChart
                healthyCount={healthyScansTotal}
                infectedCount={diseaseScansTotal}
              />
            </div>

            {/* Most Frequently Detected Diseases */}
            <div className="rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-xs lg:col-span-3">
              <h3 className="text-base font-bold text-[#17231B]">
                Top Detected Diseases
              </h3>
              <p className="mt-0.5 text-xs text-[#17231B]/65 mb-5">
                Most frequent sample conditions
              </p>
              <div className="space-y-4">
                {DEMO_TOP_DISEASES.map((disease) => {
                  const pct = Math.round((disease.count / maxDiseaseCount) * 100)
                  return (
                    <div key={disease.name}>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#17231B] truncate">
                          {disease.name}
                        </span>
                        <span className="font-bold text-[#166534] shrink-0">
                          {disease.count}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#17231B]/60">{disease.crop}</p>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F8FAF7] border border-[#166534]/10">
                        <div
                          className="h-full rounded-full bg-[#166534]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 4. Disease Risk Alerts + 5. Weather Intelligence */}
        <section className="grid gap-6 lg:grid-cols-12">
          {/* Disease Risk Alerts */}
          <div className="rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-xs lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-lg font-bold text-[#17231B]">Disease Risk Alerts</h2>
                <p className="text-xs text-[#17231B]/65">
                  High-risk alerts and recently detected sample conditions
                </p>
              </div>
              <Link
                to="/notifications"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#166534] hover:underline"
              >
                <span>All Alerts</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="space-y-3">
              {DEMO_DISEASE_ALERTS.map((alert) => (
                <div
                  key={alert.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#166534]/12 bg-[#F8FAF7] p-4 transition-colors hover:bg-white sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        alert.severity === 'High'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      <AlertTriangle className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-[#17231B]">
                          {alert.diseaseName}
                        </h3>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            SEVERITY_BADGE[alert.severity] || 'bg-[#DCFCE7] text-[#166534]'
                          }`}
                        >
                          {alert.severity} Severity
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs font-medium text-[#166534]">
                        {alert.plantName} • {alert.scanDate}
                      </p>
                      <p className="mt-1 text-xs text-[#17231B]/70">{alert.summary}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedAlert(alert)}
                    className="shrink-0 rounded-xl border border-[#166534]/20 bg-white px-4 py-2 text-xs font-semibold text-[#166534] transition-colors hover:bg-[#166534] hover:text-white cursor-pointer"
                  >
                    View Details
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 5. Weather Intelligence */}
          <div className="rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-xs lg:col-span-5 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-[#17231B]">Weather Intelligence</h2>
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
                  {DEMO_WEATHER_PREVIEW.riskLevel}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#17231B]/65">
                Preview environmental telemetry (Weather API connects in Phase 9)
              </p>

              <div className="mt-5 grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-[#166534]/10 bg-[#F8FAF7] p-3.5">
                  <Thermometer className="h-4 w-4 text-[#166534]" aria-hidden="true" />
                  <p className="mt-2 text-lg font-extrabold text-[#17231B]">
                    {DEMO_WEATHER_PREVIEW.temperature}
                  </p>
                  <p className="text-[11px] text-[#17231B]/65">Temperature</p>
                </div>

                <div className="rounded-xl border border-[#166534]/10 bg-[#F8FAF7] p-3.5">
                  <Droplets className="h-4 w-4 text-[#166534]" aria-hidden="true" />
                  <p className="mt-2 text-lg font-extrabold text-[#17231B]">
                    {DEMO_WEATHER_PREVIEW.humidity}
                  </p>
                  <p className="text-[11px] text-[#17231B]/65">Humidity</p>
                </div>

                <div className="rounded-xl border border-[#166534]/10 bg-[#F8FAF7] p-3.5">
                  <CloudRain className="h-4 w-4 text-[#166534]" aria-hidden="true" />
                  <p className="mt-2 text-lg font-extrabold text-[#17231B]">
                    {DEMO_WEATHER_PREVIEW.rainfallProbability}
                  </p>
                  <p className="text-[11px] text-[#17231B]/65">Rain Prob.</p>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-[#166534]/12 bg-[#DCFCE7]/45 p-4 flex items-start gap-3">
                <CloudSunRain
                  className="h-5 w-5 shrink-0 text-[#166534] mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-bold text-[#166534]">
                    Weather-Linked Disease Risk
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#17231B]/80">
                    {DEMO_WEATHER_PREVIEW.diseaseRiskNote}
                  </p>
                </div>
              </div>
            </div>

            <Link
              to="/weather-risk"
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl border border-[#166534]/20 bg-[#F8FAF7] px-4 py-2.5 text-xs font-semibold text-[#166534] transition-colors hover:bg-[#166534] hover:text-white"
            >
              <span>Explore Weather &amp; Risk Forecast</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* 6. AI Insights & Recommendations + 7. Recent Activity Timeline */}
        <section className="grid gap-6 lg:grid-cols-12">
          {/* AI Insights & Recommendations */}
          <div className="rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-xs lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <div>
                <h2 className="text-lg font-bold text-[#17231B]">
                  AI Insights &amp; Recommendations
                </h2>
                <p className="text-xs text-[#17231B]/65">
                  Preventive care, plant health tips, and weather-aware actions (preview)
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-1 text-[11px] font-semibold text-[#166534]">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Guidance Preview
              </span>
            </div>

            <div className="space-y-3.5">
              {DEMO_AI_INSIGHTS.map((insight) => (
                <div
                  key={insight.id}
                  className="rounded-2xl border border-[#166534]/12 bg-[#F8FAF7] p-4"
                >
                  <div className="flex items-center gap-2">
                    <Lightbulb className="h-4 w-4 text-[#166534]" aria-hidden="true" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#166534]">
                      {insight.category}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-[#17231B]">
                    {insight.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#17231B]/75">
                    {insight.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 7. Recent Activity Timeline */}
          <div className="rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-xs lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <div>
                <h2 className="text-lg font-bold text-[#17231B]">
                  Recent Activity Timeline
                </h2>
                <p className="text-xs text-[#17231B]/65">
                  Chronological scans, detections, and environmental alerts (preview)
                </p>
              </div>
              <Link
                to="/history"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#166534] hover:underline"
              >
                <span>View History</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <ol className="relative space-y-5 border-l-2 border-[#DCFCE7] pl-5 ml-2">
              {DEMO_ACTIVITY_TIMELINE.map((item) => (
                <li key={item.id} className="relative">
                  <span
                    className={`absolute -left-[29px] top-0.5 flex h-6 w-6 items-center justify-center rounded-full ring-4 ring-white ${
                      item.type === 'scan'
                        ? 'bg-[#DCFCE7] text-[#166534]'
                        : item.type === 'alert'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {item.type === 'scan' ? (
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </span>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#17231B]">{item.title}</h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        SEVERITY_BADGE[item.badge] || 'bg-[#DCFCE7] text-[#166534]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#17231B]/75">{item.detail}</p>
                  <p className="mt-1 text-[11px] font-medium text-[#17231B]/50">
                    {item.timestamp}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>

      <ScanResultModal scan={selectedAlert} onClose={() => setSelectedAlert(null)} />
    </DashboardLayout>
  )
}

export default DashboardPage
