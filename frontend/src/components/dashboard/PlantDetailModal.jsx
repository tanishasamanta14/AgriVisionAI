import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Calendar, Leaf, X } from 'lucide-react'
import { Link } from 'react-router-dom'

/**
 * Modal displaying real plant record details from PostgreSQL with smooth pop-in/out.
 */
function PlantDetailModal({ plant, onClose }) {
  const [closing, setClosing] = useState(false)

  const handleClose = useCallback(() => {
    if (closing) return
    setClosing(true)
    window.setTimeout(() => {
      setClosing(false)
      onClose()
    }, 200)
  }, [closing, onClose])

  useEffect(() => {
    if (!plant) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') handleClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [plant, handleClose])

  if (!plant) return null

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="plant-detail-title"
      data-closing={closing ? 'true' : undefined}
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#17231B]/50 p-4 backdrop-blur-xs"
      onClick={handleClose}
    >
      <div
        data-closing={closing ? 'true' : undefined}
        className="modal-panel w-full max-w-lg overflow-hidden rounded-2xl border border-[#166534]/15 bg-white shadow-2xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 id="plant-detail-title" className="text-xl font-bold text-[#17231B]">
              {plant.name}
            </h3>
            {plant.botanical_name && (
              <p className="text-xs italic text-[#17231B]/65">{plant.botanical_name}</p>
            )}
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close plant details"
            className="btn-snappy rounded-xl p-1.5 text-[#17231B]/60 hover:bg-[#DCFCE7]/50 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-[#17231B]/70">
          <span className="inline-flex items-center gap-1.5">
            <Leaf className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
            Crop: {plant.crop_type}
          </span>
          {plant.plot_location && <span>Location: {plant.plot_location}</span>}
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
            Last Scanned:{' '}
            {plant.last_scanned_at
              ? new Date(plant.last_scanned_at).toLocaleDateString()
              : 'Not scanned yet'}
          </span>
        </div>

        <div className="mt-4 rounded-xl border border-[#166534]/12 bg-[#F8FAF7] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#166534]">
            Notes
          </p>
          <p className="mt-1 text-sm leading-relaxed text-[#17231B]/80">
            {plant.notes || 'No notes recorded for this plant yet.'}
          </p>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={handleClose}
            className="btn-snappy rounded-xl border border-[#166534]/20 px-4 py-2 text-sm font-semibold text-[#17231B] hover:bg-[#F8FAF7] cursor-pointer"
          >
            Close
          </button>
          <Link
            to="/scan"
            onClick={handleClose}
            className="btn-snappy rounded-xl bg-[#166534] px-4 py-2 text-sm font-semibold text-white hover:bg-[#14532d]"
          >
            Go to Scan Plant
          </Link>
        </div>
      </div>
    </div>,
    document.body
  )
}

export default PlantDetailModal
