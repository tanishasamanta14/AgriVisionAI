import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowRight, BookOpen, Camera, Leaf, Search, Sparkles, X } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import Reveal from '../components/motion/Reveal'
import EmptyStateCard from '../components/ui/EmptyStateCard'
import { usePreferences } from '../context/PreferencesContext'
import { SUPPORTED_CROPS } from '../data/supportedCrops'

const CATEGORIES = ['All', 'Vegetable', 'Cereal Crop']

function extractWatchTags(focus = '') {
  return focus
    .replace(/[.।]$/, '')
    .split(/,| and | और | এবং /i)
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 2)
}

function getLocalizedCropName(crop, language) {
  if (language === 'hi' && crop.name_hi) return crop.name_hi
  if (language === 'bn' && crop.name_bn) return crop.name_bn
  return crop.name
}

function getLocalizedCropFocus(crop, language) {
  if (language === 'hi' && crop.focus_hi) return crop.focus_hi
  if (language === 'bn' && crop.focus_bn) return crop.focus_bn
  return crop.focus
}

/**
 * Farmer-First Visual Plant Library (/plant-library).
 * Photo-led crop encyclopedia with big category pills, color-coded "Watch For" disease chips,
 * and clickable Care Guide pop-up modal.
 */
function PlantLibraryPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { language, t } = usePreferences()
  const [category, setCategory] = useState('All')
  const search = searchParams.get('q') || ''
  const [selectedCrop, setSelectedCrop] = useState(null)
  const [closingModal, setClosingModal] = useState(false)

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

  const vegCount = SUPPORTED_CROPS.filter((c) => c.category === 'Vegetable').length
  const cerealCount = SUPPORTED_CROPS.filter((c) => c.category === 'Cereal Crop').length

  const crops = SUPPORTED_CROPS.filter((crop) => {
    const matchesCat = category === 'All' || crop.category === category
    const q = search.trim().toLowerCase()
    const matchesSearch =
      !q ||
      crop.name.toLowerCase().includes(q) ||
      (crop.name_hi || '').toLowerCase().includes(q) ||
      (crop.name_bn || '').toLowerCase().includes(q) ||
      crop.botanical.toLowerCase().includes(q) ||
      crop.focus.toLowerCase().includes(q) ||
      (crop.focus_hi || '').toLowerCase().includes(q) ||
      (crop.focus_bn || '').toLowerCase().includes(q)
    return matchesCat && matchesSearch
  })

  return (
    <>
      <div className="mx-auto max-w-7xl space-y-6">
        {/* AI Coverage Info Banner */}
        <div className="flex items-center gap-3 rounded-2xl border border-[#22C55E]/25 bg-[#ECFDF5] px-4 py-3 text-xs font-semibold text-[#166534]">
          <Sparkles className="h-4.5 w-4.5 shrink-0 text-[#166534]" aria-hidden="true" />
          <span>
            {t(
              'library.banner',
              'All 10 crops are ready for instant Gemini Vision AI leaf scanning — tap any crop to see disease signs and quick care tips.'
            )}
          </span>
        </div>

        {/* Search & Visual Category Filter Strip */}
        <div className="flex flex-col gap-4 rounded-2xl border border-[#166534]/12 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
          <div className="relative max-w-sm w-full">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#17231B]/45"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                const next = e.target.value
                setSearchParams(next ? { q: next } : {}, { replace: true })
              }}
              placeholder={t('library.searchPlaceholder', 'Search tomato, rice, blight...')}
              aria-label="Search plant library"
              className="w-full rounded-full border border-[#166534]/15 bg-[#F8FAF7] py-2.5 pr-4 pl-10 text-sm text-[#17231B] placeholder:text-[#17231B]/45 focus:border-[#166534] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const label =
                cat === 'All'
                  ? `${t('library.allCrops', 'All Crops')} (${SUPPORTED_CROPS.length})`
                  : cat === 'Vegetable'
                    ? `${t('library.vegetables', 'Vegetables')} (${vegCount})`
                    : `${t('library.cereals', 'Cereal Crops')} (${cerealCount})`
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`btn-snappy rounded-full px-4 py-2 text-xs font-bold cursor-pointer ${
                    category === cat
                      ? 'bg-[#166534] text-white shadow-xs'
                      : 'border border-[#166534]/15 bg-[#F8FAF7] text-[#17231B]/80 hover:bg-[#DCFCE7]/50'
                  }`}
                >
                  {label}
                </button>
              )
            })}
          </div>
        </div>

        {crops.length === 0 ? (
          <EmptyStateCard
            icons={[Search, BookOpen, Leaf]}
            title={t('library.emptyTitle', 'No matching crops found')}
            description={t('library.emptySub', 'Try a different crop name or clear your search filter.')}
            action={
              search || category !== 'All'
                ? {
                    label: t('common.reset', 'Reset'),
                    onClick: () => {
                      setCategory('All')
                      setSearchParams({}, { replace: true })
                    },
                  }
                : undefined
            }
            className="bg-white"
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {crops.map((crop, idx) => {
              const displayName = getLocalizedCropName(crop, language)
              const displayFocus = getLocalizedCropFocus(crop, language)
              const tags = extractWatchTags(displayFocus)
              return (
                <Reveal key={crop.name} delay={Math.min(idx * 45, 220)}>
                  <article
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedCrop(crop)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') setSelectedCrop(crop)
                    }}
                    className="card-lift group flex h-full flex-col overflow-hidden rounded-3xl border border-[#166534]/12 bg-white shadow-xs hover:border-[#22C55E]/50 cursor-pointer"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#DCFCE7]/30">
                      <img
                        src={crop.image}
                        alt={displayName}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute top-3 left-3 rounded-full bg-white/92 px-3 py-1 text-[11px] font-bold text-[#166534] shadow-xs backdrop-blur-xs">
                        {crop.category === 'Vegetable'
                          ? t('library.catVegetable', 'Vegetable')
                          : t('library.catCereal', 'Cereal Crop')}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <h3 className="text-base font-extrabold text-[#17231B]">{displayName}</h3>
                        <p className="text-xs italic text-[#17231B]/60">{crop.botanical}</p>

                        <div className="mt-3">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#17231B]/50">
                            {t('library.watchFor', 'Watch For')}
                          </p>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {tags.map((tag, i) => (
                              <span
                                key={tag}
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                                  i === 0
                                    ? 'bg-amber-100 text-amber-900'
                                    : 'bg-[#DCFCE7] text-[#166534]'
                                }`}
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#166534] group-hover:underline">
                        <span>{t('library.viewGuide', 'View Care Guide')}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </article>
                </Reveal>
              )
            })}
          </div>
        )}
      </div>

      {/* Crop Care Guide Detail Modal */}
      {selectedCrop &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="crop-guide-title"
            data-closing={closingModal ? 'true' : undefined}
            className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#17231B]/55 p-4 backdrop-blur-xs"
            onClick={closeCropModal}
          >
            <div
              data-closing={closingModal ? 'true' : undefined}
              className="modal-panel w-full max-w-lg overflow-hidden rounded-3xl border border-[#166534]/15 bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative aspect-[16/9] bg-[#DCFCE7]/40">
                <img
                  src={selectedCrop.image}
                  alt={selectedCrop.name}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={closeCropModal}
                  aria-label="Close crop guide"
                  className="btn-snappy absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#17231B] shadow-md cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
                <span className="absolute bottom-3 left-4 rounded-full bg-[#166534] px-3 py-1 text-xs font-bold text-white shadow-sm">
                  {selectedCrop.category === 'Vegetable'
                    ? t('library.catVegetable', 'Vegetable')
                    : t('library.catCereal', 'Cereal Crop')}
                </span>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <h3 id="crop-guide-title" className="text-xl font-extrabold text-[#17231B]">
                    {getLocalizedCropName(selectedCrop, language)}
                  </h3>
                  <p className="text-xs italic text-[#17231B]/65">{selectedCrop.botanical}</p>
                </div>

                <div className="rounded-2xl border border-[#166534]/12 bg-[#F8FAF7] p-4">
                  <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#166534]">
                    <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('library.monitoringFocus', 'Disease Monitoring Focus')}</span>
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#17231B]/85">
                    {getLocalizedCropFocus(selectedCrop, language)}
                  </p>
                </div>

                <div className="flex flex-wrap justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={closeCropModal}
                    className="btn-snappy rounded-2xl border border-[#166534]/20 bg-white px-4 py-2.5 text-xs font-bold text-[#17231B] cursor-pointer"
                  >
                    {t('common.close', 'Close')}
                  </button>
                  <Link
                    to="/scan"
                    onClick={closeCropModal}
                    className="btn-snappy inline-flex items-center gap-2 rounded-2xl bg-[#166534] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#14532d]"
                  >
                    <Camera className="h-4 w-4 text-[#86EFAC]" aria-hidden="true" />
                    <span>{t('library.scanThisCrop', 'Scan Leaf')}</span>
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
