import { useState } from 'react'
import { Plus, Search, Sprout } from 'lucide-react'
import { Link } from 'react-router-dom'
import PlantDetailModal from '../components/dashboard/PlantDetailModal'
import PreviewBadge from '../components/dashboard/PreviewBadge'
import { DEMO_PLANTS } from '../data/dashboardPreviewData'
import DashboardLayout from '../layouts/DashboardLayout'

const FILTER_OPTIONS = ['All', 'Healthy', 'Moderate Risk', 'High Risk']

const STATUS_BADGE = {
  Healthy: 'bg-[#DCFCE7] text-[#166534]',
  'Moderate Risk': 'bg-amber-100 text-amber-800',
  'High Risk': 'bg-rose-100 text-rose-800',
}

/**
 * My Plants page (/my-plants).
 */
function MyPlantsPage({ apiStatus }) {
  const [filter, setFilter] = useState('All')
  const [query, setQuery] = useState('')
  const [selectedPlant, setSelectedPlant] = useState(null)

  const filteredPlants = DEMO_PLANTS.filter((plant) => {
    const matchesStatus = filter === 'All' || plant.healthStatus === filter
    const matchesQuery =
      plant.name.toLowerCase().includes(query.toLowerCase()) ||
      plant.crop.toLowerCase().includes(query.toLowerCase())
    return matchesStatus && matchesQuery
  })

  return (
    <DashboardLayout
      title="My Plants"
      subtitle="Track crop plots and plant health statuses"
      apiStatus={apiStatus}
    >
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#166534]/12 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <PreviewBadge />
            <span className="text-xs text-[#17231B]/65">
              Connects to Supabase PostgreSQL in Phase 4+
            </span>
          </div>

          <Link
            to="/scan"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#166534] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#14532d]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Scan New Plant</span>
          </Link>
        </div>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="relative max-w-xs w-full">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#17231B]/45"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search crop or plot..."
              aria-label="Search my plants"
              className="w-full rounded-xl border border-[#166534]/15 bg-white py-2.5 pr-4 pl-10 text-sm text-[#17231B] placeholder:text-[#17231B]/45 focus:border-[#166534] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {FILTER_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setFilter(option)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  filter === option
                    ? 'bg-[#166534] text-white'
                    : 'border border-[#166534]/15 bg-white text-[#17231B]/75 hover:bg-[#DCFCE7]/50'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        {filteredPlants.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#166534]/25 bg-white p-12 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#166534]">
              <Sprout className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-bold text-[#17231B]">
              No matching plants found
            </h2>
            <p className="mt-1.5 text-sm text-[#17231B]/65">
              Try clearing your filter or scan a new plant image to begin monitoring.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setFilter('All')
                  setQuery('')
                }}
                className="rounded-xl border border-[#166534]/20 px-4 py-2 text-sm font-semibold text-[#166534] hover:bg-[#DCFCE7]/40 cursor-pointer"
              >
                Reset Filters
              </button>
              <Link
                to="/scan"
                className="rounded-xl bg-[#166534] px-4 py-2 text-sm font-semibold text-white hover:bg-[#14532d]"
              >
                Scan Plant
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPlants.map((plant) => (
              <article
                key={plant.id}
                className="group overflow-hidden rounded-2xl border border-[#166534]/12 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#DCFCE7]/30">
                  <img
                    src={plant.image}
                    alt={plant.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span
                    className={`absolute top-3 left-3 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      STATUS_BADGE[plant.healthStatus] || 'bg-[#DCFCE7] text-[#166534]'
                    }`}
                  >
                    {plant.healthStatus}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="text-base font-bold text-[#17231B]">{plant.name}</h3>
                  <p className="mt-0.5 text-xs italic text-[#17231B]/60">
                    {plant.botanical}
                  </p>
                  <p className="mt-2 text-xs text-[#17231B]/70">
                    Last scanned: {plant.lastScanned}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedPlant(plant)}
                    className="mt-4 w-full rounded-xl border border-[#166534]/20 bg-[#F8FAF7] px-4 py-2 text-xs font-semibold text-[#166534] transition-colors hover:bg-[#166534] hover:text-white cursor-pointer"
                  >
                    View Details
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <PlantDetailModal plant={selectedPlant} onClose={() => setSelectedPlant(null)} />
    </DashboardLayout>
  )
}

export default MyPlantsPage
