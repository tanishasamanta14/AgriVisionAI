import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Calendar, ShieldAlert, X } from 'lucide-react'

/**
 * Modal displaying real scan record or disease detection details with smooth pop-in/out.
 */
function ScanResultModal({ scan, onClose }) {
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
    if (!scan) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') handleClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [scan, handleClose])

  if (!scan) return null

  const primaryDisease = scan.diseases?.[0]
  const conditionText = primaryDisease
    ? primaryDisease.disease_name
    : scan.model_status === 'awaiting_model'
      ? 'Awaiting AI Model Analysis'
      : scan.is_healthy
        ? 'Healthy'
        : 'Pending Review'

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="scan-result-title"
      data-closing={closing ? 'true' : undefined}
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#17231B]/50 p-4 backdrop-blur-xs"
      onClick={handleClose}
    >
      <div
        data-closing={closing ? 'true' : undefined}
        className="modal-panel w-full max-w-md rounded-2xl border border-[#166534]/15 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#166534]">
                Scan Record Details
              </p>
              <h3 id="scan-result-title" className="text-lg font-bold text-[#17231B]">
                {scan.plant_name || scan.crop_identified || 'Plant Scan'}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close scan result"
            className="btn-snappy rounded-lg p-1.5 text-[#17231B]/60 hover:bg-[#DCFCE7]/50 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <dl className="mt-5 space-y-3 rounded-xl border border-[#166534]/12 bg-[#F8FAF7] p-4 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-[#17231B]/65">Result</dt>
            <dd className="font-semibold text-[#17231B] text-right">{conditionText}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[#17231B]/65">Severity</dt>
            <dd className="font-semibold capitalize text-[#166534]">
              {scan.overall_severity || scan.severity || 'pending'}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[#17231B]/65 inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              Scanned On
            </dt>
            <dd className="font-medium text-[#17231B]">
              {new Date(scan.scanned_at || scan.detected_at).toLocaleString()}
            </dd>
          </div>
        </dl>

        {scan.notes && (
          <div className="mt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#17231B]/65">
              Notes
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[#17231B]/80">{scan.notes}</p>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={handleClose}
            className="btn-snappy rounded-xl bg-[#166534] px-5 py-2 text-sm font-semibold text-white hover:bg-[#14532d] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}

export default ScanResultModal
