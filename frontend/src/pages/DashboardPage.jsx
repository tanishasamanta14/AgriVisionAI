import { useState } from 'react'
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Calendar,
  CloudRain,
  Droplets,
  History,
  ScanLine,
  ShieldCheck,
  Sprout,
  Thermometer,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import PlantDetailModal from '../components/dashboard/PlantDetailModal'
import PlantHealthChart from '../components/dashboard/PlantHealthChart'
import PreviewBadge from '../components/dashboard/PreviewBadge'
import ScanResultModal from '../components/dashboard/ScanResultModal'
import {
  DEMO_PLANTS,
  DEMO_RECENT_SCANS,
  DEMO_USER,
  DEMO_WEATHER_PREVIEW,
} from '../data/dashboardPreviewData'
import DashboardLayout from '../layouts/DashboardLayout'

const STATUS_BADGE = {
  Healthy: 'bg-[#DCFCE7] text-[#166534]',
  'Moderate Risk': 'bg-amber-100 text-amber-800',
  'High Risk': 'bg-rose-100 text-rose-800',
  Moderate: 'bg-amber-100 text-amber-800',
  High: 'bg-rose-100 text-rose-800',
}

/**
 * Main AgriVision AI User Dashboard overview (/dashboard).
 */
function DashboardPage({ apiStatus }) {
  const [selectedPlant, setSelectedPlant] = useState(null)
  const [selectedScan, setSelectedScan] = useState(null)

  const todayFormatted = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date())

  const totalPlants = DEMO_PLANTS.length
  const totalScans = DEMO_RECENT_SCANS.length
  const healthyPlants = DEMO_PLANTS.filter((p) => p.riskTier === 'healthy').length
  const attentionPlants = DEMO_PLANTS.filter((p) => p.riskTier !== 'healthy').length

  const statCards = [
    {
      label: 'My Plants',
      value: totalPlants,
      note: 'Monitored sample plots',
      icon: Sprout,
      tone: 'bg-[#DCFCE7] text-[#166534]',
    },
    {
      label: 'Total Scans',
      value: totalScans,
      note: 'Sample scan logs',
      icon: Activity,
      tone: 'bg-[#DCFCE7] text-[#166534]',
    },
    {
      label: 'Healthy Plants',
      value: healthyPlants,
      note: 'No active risk flagged',
      icon: ShieldCheck,
      tone: 'bg-[#DCFCE7] text-[#166534]',
    },
    {
      label: 'Plants Needing Attention',
      value: attentionPlants,
      note: 'Moderate or high risk',
      icon: AlertTriangle,
      tone: 'bg-amber-100 text-amber-800',
    },
  ]

  return (
    <DashboardLayout
      title="User Dashboard"
      subtitle="Plant health overview & monitoring workspace"
      apiStatus={apiStatus}
    >
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Welcome Section */}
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
                Welcome back, {DEMO_USER.name}
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-[#DCFCE7]/90">
                Monitor your crops, inspect recent leaf screening records, and track
                weather-linked disease risks from one unified workspace. Sample preview
                entries are shown until Supabase Auth &amp; AI models are connected.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <div className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 ring-1 ring-white/15">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#22C55E] text-sm font-bold text-[#17231B]">
                  {DEMO_USER.initials}
                </span>
                <div className="text-left">
                  <p className="text-sm font-semibold text-white">{DEMO_USER.name}</p>
                  <p className="text-xs text-[#DCFCE7]/80">{DEMO_USER.role}</p>
                </div>
              </div>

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

        {/* Statistics Cards */}
        <section aria-label="Dashboard statistics">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#17231B]">Overview Summary</h2>
            <PreviewBadge />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statCards.map((card) => {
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

        {/* Plant Health Overview Chart + Weather Alert + Quick Actions */}
        <section className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-xs lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <div>
                <h2 className="text-lg font-bold text-[#17231B]">Plant Health Overview</h2>
                <p className="text-xs text-[#17231B]/65">
                  Healthy, moderate-risk, and high-risk distribution (sample preview)
                </p>
              </div>
              <Link
                to="/my-plants"
                className="text-xs font-semibold text-[#166534] hover:underline"
              >
                Explore all plants
              </Link>
            </div>
            <PlantHealthChart plants={DEMO_PLANTS} />
          </div>

          <div className="flex flex-col gap-6 lg:col-span-5">
            {/* Weather Alert Card */}
            <div className="rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-[#17231B]">Weather Alert</h2>
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
                  {DEMO_WEATHER_PREVIEW.riskLevel}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-[#F8FAF7] p-3 border border-[#166534]/10">
                  <Thermometer className="h-4 w-4 text-[#166534]" aria-hidden="true" />
                  <p className="mt-2 text-base font-bold text-[#17231B]">
                    {DEMO_WEATHER_PREVIEW.temperature}
                  </p>
                  <p className="text-[11px] text-[#17231B]/65">Temperature</p>
                </div>
                <div className="rounded-xl bg-[#F8FAF7] p-3 border border-[#166534]/10">
                  <Droplets className="h-4 w-4 text-[#166534]" aria-hidden="true" />
                  <p className="mt-2 text-base font-bold text-[#17231B]">
                    {DEMO_WEATHER_PREVIEW.humidity}
                  </p>
                  <p className="text-[11px] text-[#17231B]/65">Humidity</p>
                </div>
                <div className="rounded-xl bg-[#F8FAF7] p-3 border border-[#166534]/10">
                  <CloudRain className="h-4 w-4 text-[#166534]" aria-hidden="true" />
                  <p className="mt-2 text-sm font-bold text-[#17231B]">
                    {DEMO_WEATHER_PREVIEW.rainfall.split(' ')[0]} mm
                  </p>
                  <p className="text-[11px] text-[#17231B]/65">Rainfall (24h)</p>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#17231B]/70">
                {DEMO_WEATHER_PREVIEW.summary}
              </p>
              <Link
                to="/weather-risk"
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#166534] hover:underline"
              >
                <span>Open Weather &amp; Risk</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {/* Quick Actions */}
            <div className="rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-xs">
              <h2 className="text-lg font-bold text-[#17231B]">Quick Actions</h2>
              <div className="mt-4 grid gap-2.5">
                <Link
                  to="/scan"
                  className="flex items-center justify-between rounded-xl bg-[#166534] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#14532d]"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <ScanLine className="h-4 w-4" aria-hidden="true" />
                    Scan New Plant
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/my-plants"
                  className="flex items-center justify-between rounded-xl border border-[#166534]/15 bg-[#F8FAF7] px-4 py-3 text-sm font-semibold text-[#17231B] transition-colors hover:bg-[#DCFCE7]/50 hover:text-[#166534]"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Sprout className="h-4 w-4 text-[#166534]" aria-hidden="true" />
                    View My Plants
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/history"
                  className="flex items-center justify-between rounded-xl border border-[#166534]/15 bg-[#F8FAF7] px-4 py-3 text-sm font-semibold text-[#17231B] transition-colors hover:bg-[#DCFCE7]/50 hover:text-[#166534]"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <History className="h-4 w-4 text-[#166534]" aria-hidden="true" />
                    View Health History
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* My Plants Section */}
        <section className="rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-lg font-bold text-[#17231B]">My Plants</h2>
              <p className="text-xs text-[#17231B]/65">
                Sample tracked crops and latest screening statuses
              </p>
            </div>
            <Link
              to="/my-plants"
              className="inline-flex items-center gap-1 rounded-xl border border-[#166534]/20 px-3.5 py-2 text-xs font-semibold text-[#166534] hover:bg-[#DCFCE7]/50"
            >
              <span>Manage All Plants</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {DEMO_PLANTS.slice(0, 3).map((plant) => (
              <article
                key={plant.id}
                className="group overflow-hidden rounded-2xl border border-[#166534]/12 bg-[#F8FAF7] transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#DCFCE7]/30">
                  <img
                    src={plant.image}
                    alt={plant.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span
                    className={`absolute top-3 left-3 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-xs ${
                      STATUS_BADGE[plant.healthStatus] || 'bg-[#DCFCE7] text-[#166534]'
                    }`}
                  >
                    {plant.healthStatus}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="text-base font-bold text-[#17231B]">{plant.name}</h3>
                  <p className="mt-1 text-xs text-[#17231B]/65">
                    Last scanned: {plant.lastScanned}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedPlant(plant)}
                    className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#166534]/20 bg-white px-4 py-2 text-xs font-semibold text-[#166534] transition-colors hover:bg-[#166534] hover:text-white cursor-pointer"
                  >
                    <span>View Details</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Recent Scan Activity */}
        <section className="rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-lg font-bold text-[#17231B]">Recent Scan Activity</h2>
              <p className="text-xs text-[#17231B]/65">
                Illustrative scan records demonstrating history sync structure
              </p>
            </div>
            <Link
              to="/history"
              className="inline-flex items-center gap-1 rounded-xl border border-[#166534]/20 px-3.5 py-2 text-xs font-semibold text-[#166534] hover:bg-[#DCFCE7]/50"
            >
              <span>Full Health History</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#166534]/10 text-xs font-semibold uppercase tracking-wider text-[#17231B]/60">
                  <th className="py-3 pr-4">Plant Name</th>
                  <th className="py-3 pr-4">Condition / Disease</th>
                  <th className="py-3 pr-4">Scan Date</th>
                  <th className="py-3 pr-4">Severity</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#166534]/10">
                {DEMO_RECENT_SCANS.map((scan) => (
                  <tr key={scan.id} className="hover:bg-[#F8FAF7]/80">
                    <td className="py-3.5 pr-4 font-semibold text-[#17231B]">
                      {scan.plantName}
                    </td>
                    <td className="py-3.5 pr-4 text-[#17231B]/80">{scan.diseaseName}</td>
                    <td className="py-3.5 pr-4 text-[#17231B]/70">{scan.scanDate}</td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          STATUS_BADGE[scan.severity] || 'bg-[#DCFCE7] text-[#166534]'
                        }`}
                      >
                        {scan.severity}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedScan(scan)}
                        className="rounded-lg border border-[#166534]/20 px-3 py-1.5 text-xs font-semibold text-[#166534] transition-colors hover:bg-[#166534] hover:text-white cursor-pointer"
                      >
                        View Result
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <PlantDetailModal plant={selectedPlant} onClose={() => setSelectedPlant(null)} />
      <ScanResultModal scan={selectedScan} onClose={() => setSelectedScan(null)} />
    </DashboardLayout>
  )
}

export default DashboardPage
