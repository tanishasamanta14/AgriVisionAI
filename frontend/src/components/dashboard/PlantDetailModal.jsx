import { useEffect } from 'react'
import { Calendar, Leaf, X } from 'lucide-react'
import { Link } from 'react-router-dom'

/**
 * Modal displaying preview plant details without pretending to be live DB data.
 */
function PlantDetailModal({ plant, onClose }) {
  useEffect(() => {
    if (!plant) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [plant, onClose])

  if (!plant) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="plant-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#17231B]/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#166534]/15 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-52 bg-[#DCFCE7]/30">
          <img
            src={plant.image}
            alt={plant.name}
            className="h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close plant details"
            className="absolute top-3 right-3 rounded-xl bg-white/90 p-2 text-[#17231B] shadow-md hover:bg-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 id="plant-detail-title" className="text-xl font-bold text-[#17231B]">
                {plant.name}
              </h3>
              <p className="text-xs italic text-[#17231B]/65">{plant.botanical}</p>
            </div>
            <span className="rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-semibold text-[#166534]">
              {plant.healthStatus}
            </span>
          </div>

          <div className="mt-4 flex items-center gap-4 text-xs text-[#17231B]/70">
            <span className="inline-flex items-center gap-1.5">
              <Leaf className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
              Crop: {plant.crop}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
              Last Scanned: {plant.lastScanned}
            </span>
          </div>

          <div className="mt-4 rounded-xl border border-[#166534]/12 bg-[#F8FAF7] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#166534]">
              Illustrative Preview Record
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[#17231B]/80">{plant.notes}</p>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#166534]/20 px-4 py-2 text-sm font-semibold text-[#17231B] hover:bg-[#F8FAF7] cursor-pointer"
            >
              Close
            </button>
            <Link
              to="/scan"
              onClick={onClose}
              className="rounded-xl bg-[#166534] px-4 py-2 text-sm font-semibold text-white hover:bg-[#14532d]"
            >
              Go to Scan Plant
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PlantDetailModal
