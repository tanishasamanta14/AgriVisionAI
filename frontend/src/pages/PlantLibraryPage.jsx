import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowRight, BookOpen, Leaf, ScanLine, Search, X } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import Reveal from '../components/motion/Reveal'
import { SUPPORTED_CROPS } from '../data/supportedCrops'

const CATEGORIES = ['All', 'Vegetable', 'Cereal Crop']

/**
 * Supported Plant Library reference catalog (/plant-library) with smooth scroll
 * reveals and interactive clickable crop pop-up details.
 */
function PlantLibraryPage() {
  const [searchParams] = useSearchParams()
  const [category, setCategory] = useState('All')
  const [search, setSearch] = useState(() => searchParams.get('q') || '')
  const [selectedCrop, setSelectedCrop] = useState(null)
  const [closingModal, setClosingModal] = useState(false)

  useEffect(() => {
    const q = searchParams.get('q')
    if (q !== null) setSearch(q)
  }, [searchParams])

  const closeCropModal = () => {
    if (!selectedCrop || closingModal) return
    setClosingModal(true)
    window.setTimeout(() => {
      setSelectedCrop(null)
      setClosingModal(false)
    }, 200)
  }

  useEffect(() => {
    if (!selectedCrop) return
    const onKeyDown = (event) => {
      if (event.key === 'Escape') closeCropModal()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  const crops = SUPPORTED_CROPS.filter((crop) => {
    const matchesCat = category === 'All' || crop.category === category
    const matchesSearch =
      crop.name.toLowerCase().includes(search.toLowerCase()) ||
      crop.botanical.toLowerCase().includes(search.toLowerCase())
    return matchesCat && matchesSearch
  })

  return (
    <>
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
                className={`btn-snappy rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                  category === cat
                    ? 'bg-[#166534] text-white shadow-xs'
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
              <Reveal key={crop.name} variant="soft">
                <button
                  type="button"
                  onClick={() => {
                    setClosingModal(false)
                    setSelectedCrop(crop)
                  }}
                  className="group tile-interactive flex h-full w-full flex-col overflow-hidden rounded-2xl border border-[#166534]/12 bg-white text-left shadow-xs hover:border-[#22C55E]/45 cursor-pointer"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#DCFCE7]/30">
                    <img
                      src={crop.image}
                      alt={crop.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#166534]">
                      {crop.category}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h3 className="text-base font-bold text-[#17231B]">{crop.name}</h3>
                      <p className="text-xs italic text-[#17231B]/60">{crop.botanical}</p>
                      <p className="mt-3 text-xs leading-relaxed text-[#17231B]/75">
                        <span className="font-semibold text-[#166534]">Monitoring Focus: </span>
                        {crop.focus}
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#166534]">
                      <span>Inspect crop profile</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
        )}
      </div>

      {/* Interactive Crop Tile Pop-Up Modal */}
      {selectedCrop &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="crop-library-modal-title"
            data-closing={closingModal ? 'true' : undefined}
            className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#17231B]/50 p-4 backdrop-blur-xs"
            onClick={closeCropModal}
          >
            <div
              data-closing={closingModal ? 'true' : undefined}
              className="modal-panel w-full max-w-lg overflow-hidden rounded-2xl border border-[#166534]/15 bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative h-52 overflow-hidden bg-[#DCFCE7]/30">
                <img
                  src={selectedCrop.image}
                  alt={selectedCrop.name}
                  className="h-full w-full object-cover"
                />
                <span className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#166534] shadow-xs">
                  {selectedCrop.category}
                </span>
                <button
                  type="button"
                  onClick={closeCropModal}
                  aria-label="Close crop profile"
                  className="btn-snappy absolute top-3 right-3 rounded-xl bg-white/90 p-2 text-[#17231B] shadow-md hover:bg-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-6">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
                    <Leaf className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 id="crop-library-modal-title" className="text-xl font-bold text-[#17231B]">
                      {selectedCrop.name}
                    </h3>
                    <p className="text-xs italic text-[#17231B]/65">{selectedCrop.botanical}</p>
                  </div>
                </div>

                <div className="mt-4 rounded-xl border border-[#166534]/12 bg-[#F8FAF7] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#166534]">
                    Disease Monitoring Focus
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#17231B]/80">
                    {selectedCrop.focus}
                  </p>
                </div>

                <div className="mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={closeCropModal}
                    className="btn-snappy rounded-xl border border-[#166534]/20 px-4 py-2 text-sm font-semibold text-[#17231B] hover:bg-[#F8FAF7] cursor-pointer"
                  >
                    Close
                  </button>
                  <Link
                    to="/scan"
                    onClick={closeCropModal}
                    className="btn-snappy inline-flex items-center gap-2 rounded-xl bg-[#166534] px-4 py-2 text-sm font-semibold text-white hover:bg-[#14532d]"
                  >
                    <ScanLine className="h-4 w-4" aria-hidden="true" />
                    <span>Scan {selectedCrop.name}</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  )
}

export default PlantLibraryPage
