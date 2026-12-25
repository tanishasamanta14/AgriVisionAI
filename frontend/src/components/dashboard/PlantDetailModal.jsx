import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Calendar, Droplets, Leaf, MapPin, Pencil, Plus, Scissors, ShieldCheck, Sparkles, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { usePreferences } from '../../context/PreferencesContext'

const QUICK_CARE_ACTIONS = [
  { label: 'Watered', icon: Droplets },
  { label: 'Fertilized', icon: Sparkles },
  { label: 'Neem / Fungicide', icon: ShieldCheck },
  { label: 'Pruned', icon: Scissors },
]

/**
 * Modal displaying real plant record details from PostgreSQL with quick care-log
 * entries, edit trigger, and direct pre-selected link to Scan Plant.
 */
function PlantDetailModal({ plant, onClose, onEdit, onQuickCareLog, loggingCare = false }) {
  const { t } = usePreferences()
  const [closing, setClosing] = useState(false)
  const [customNote, setCustomNote] = useState('')

  const handleClose = useCallback(() => {
    if (closing) return
    setClosing(true)
    window.setTimeout(() => {
      setClosing(false)
      setCustomNote('')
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

  const handleCustomSubmit = (event) => {
    event.preventDefault()
    const trimmed = customNote.trim()
    if (!trimmed || !onQuickCareLog) return
    onQuickCareLog(plant, trimmed)
    setCustomNote('')
  }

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
        className="modal-panel w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-[#166534]/15 bg-white shadow-2xl p-6"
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
            className="btn-snappy flex h-10 w-10 items-center justify-center rounded-xl text-[#17231B]/60 hover:bg-[#DCFCE7]/50 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-[#17231B]/70">
          <span className="inline-flex items-center gap-1.5">
            <Leaf className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
            Crop: {plant.crop_type}
          </span>
          {plant.plot_location && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
              {plant.plot_location}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
            {t('plants.scanned', 'Scanned')}{' '}
            {plant.last_scanned_at
              ? new Date(plant.last_scanned_at).toLocaleDateString()
              : t('plants.notScannedYet', 'Not scanned yet')}
          </span>
        </div>

        <div className="mt-4 rounded-xl border border-[#166534]/12 bg-[#F8FAF7] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#166534]">
            Care Log &amp; Field Notes
          </p>
          <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-[#17231B]/80">
            {plant.notes || 'No care notes recorded for this plant yet.'}
          </p>
        </div>

        {onQuickCareLog && (
          <div className="mt-4 rounded-xl border border-[#166534]/12 bg-white p-4 space-y-3">
            <p className="text-xs font-bold text-[#17231B]">Log Quick Care Activity</p>
            <div className="flex flex-wrap gap-2">
              {QUICK_CARE_ACTIONS.map(({ label, icon: ActionIcon }) => (
                <button
                  key={label}
                  type="button"
                  disabled={loggingCare}
                  onClick={() => onQuickCareLog(plant, label)}
                  className="btn-snappy inline-flex items-center gap-1.5 rounded-full border border-[#166534]/20 bg-[#F8FAF7] px-3 py-1.5 text-xs font-semibold text-[#166534] hover:bg-[#DCFCE7]/70 disabled:opacity-50 cursor-pointer"
                >
                  <ActionIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>+ {label}</span>
                </button>
              ))}
            </div>
            <form onSubmit={handleCustomSubmit} className="flex gap-2">
              <input
                type="text"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="Add custom treatment or observation..."
                aria-label="Add custom care log entry"
                className="flex-1 rounded-xl border border-[#166534]/20 bg-[#F8FAF7] px-3 py-1.5 text-xs text-[#17231B] focus:border-[#166534] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={loggingCare || !customNote.trim()}
                className="btn-snappy inline-flex items-center gap-1 rounded-xl bg-[#166534] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#14532d] disabled:opacity-50 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Log</span>
              </button>
            </form>
          </div>
        )}

        <div className="mt-6 flex flex-wrap justify-end gap-2.5">
          {onEdit && (
            <button
              type="button"
              onClick={() => {
                onClose()
                onEdit(plant)
              }}
              className="btn-snappy inline-flex items-center gap-1.5 rounded-xl border border-[#166534]/20 px-4 py-2 text-sm font-semibold text-[#166534] hover:bg-[#DCFCE7]/50 cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Edit Plant</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleClose}
            className="btn-snappy rounded-xl border border-[#166534]/20 px-4 py-2 text-sm font-semibold text-[#17231B] hover:bg-[#F8FAF7] cursor-pointer"
          >
            {t('common.close', 'Close')}
          </button>
          <Link
            to={`/scan?plant=${encodeURIComponent(plant.id)}`}
            onClick={handleClose}
            className="btn-snappy rounded-xl bg-[#166534] px-4 py-2 text-sm font-semibold text-white hover:bg-[#14532d]"
          >
            {t('plants.scanLeaf', 'Scan Leaf')}
          </Link>
        </div>
      </div>
    </div>,
    document.body
  )
}

export default PlantDetailModal
