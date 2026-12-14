import { useEffect, useState } from 'react'
import { BookOpen, Search } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { SUPPORTED_CROPS } from '../data/supportedCrops'
import DashboardLayout from '../layouts/DashboardLayout'

const CATEGORIES = ['All', 'Vegetable', 'Cereal Crop']

/**
 * Supported Plant Library reference catalog (/plant-library).
 */
function PlantLibraryPage({ apiStatus }) {
  const [searchParams] = useSearchParams()
  const [category, setCategory] = useState('All')
  const [search, setSearch] = useState(() => searchParams.get('q') || '')

  useEffect(() => {
    const q = searchParams.get('q')
    if (q !== null) setSearch(q)
  }, [searchParams])

  const crops = SUPPORTED_CROPS.filter((crop) => {
    const matchesCat = category === 'All' || crop.category === category
    const matchesSearch =
      crop.name.toLowerCase().includes(search.toLowerCase()) ||
      crop.botanical.toLowerCase().includes(search.toLowerCase())
    return matchesCat && matchesSearch
  })

  return (
    <DashboardLayout
      title="Plant Library"
      subtitle="Supported crop species and disease monitoring focus"
      apiStatus={apiStatus}
    >
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="relative max-w-xs w-full">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#17231B]/45"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search plant library..."
              aria-label="Search plant library"
              className="w-full rounded-xl border border-[#166534]/15 bg-white py-2.5 pr-4 pl-10 text-sm text-[#17231B] placeholder:text-[#17231B]/45 focus:border-[#166534] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  category === cat
                    ? 'bg-[#166534] text-white'
                    : 'border border-[#166534]/15 bg-white text-[#17231B]/75 hover:bg-[#DCFCE7]/50'
                }`}
              >
                {cat === 'All' ? `All (${SUPPORTED_CROPS.length})` : `${cat}s`}
              </button>
            ))}
          </div>
        </div>

        {crops.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#166534]/25 bg-white p-12 text-center">
            <BookOpen className="mx-auto h-8 w-8 text-[#166534]" aria-hidden="true" />
            <h2 className="mt-3 text-lg font-bold text-[#17231B]">No matching crops</h2>
            <p className="mt-1 text-sm text-[#17231B]/65">
              Try a different crop name or reset filters.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {crops.map((crop) => (
              <article
                key={crop.name}
                className="overflow-hidden rounded-2xl border border-[#166534]/12 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#DCFCE7]/30">
                  <img
                    src={crop.image}
                    alt={crop.name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#166534]">
                    {crop.category}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="text-base font-bold text-[#17231B]">{crop.name}</h3>
                  <p className="text-xs italic text-[#17231B]/60">{crop.botanical}</p>
                  <p className="mt-3 text-xs leading-relaxed text-[#17231B]/75">
                    <span className="font-semibold text-[#166534]">Monitoring Focus: </span>
                    {crop.focus}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

export default PlantLibraryPage
