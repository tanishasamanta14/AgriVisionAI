import { useEffect } from 'react'
import { Calendar, ShieldAlert, X } from 'lucide-react'

/**
 * Modal displaying sample scan record details.
 */
function ScanResultModal({ scan, onClose }) {
  useEffect(() => {
    if (!scan) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [scan, onClose])

  if (!scan) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="scan-result-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#17231B]/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[#166534]/15 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#166534]">
                Sample Scan Preview
              </p>
              <h3 id="scan-result-title" className="text-lg font-bold text-[#17231B]">
                {scan.plantName}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close scan result"
            className="rounded-lg p-1.5 text-[#17231B]/60 hover:bg-[#DCFCE7]/50 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <dl className="mt-5 space-y-3 rounded-xl border border-[#166534]/12 bg-[#F8FAF7] p-4 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-[#17231B]/65">Condition</dt>
            <dd className="font-semibold text-[#17231B] text-right">{scan.diseaseName}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[#17231B]/65">Severity</dt>
            <dd className="font-semibold text-[#166534]">{scan.severity}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[#17231B]/65 inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              Scan Date
            </dt>
            <dd className="font-medium text-[#17231B]">{scan.scanDate}</dd>
          </div>
        </dl>

        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#17231B]/65">
            Illustrative Care Guidance
          </p>
          <p className="mt-1 text-sm leading-relaxed text-[#17231B]/80">
            {scan.recommendation}
          </p>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#166534] px-5 py-2 text-sm font-semibold text-white hover:bg-[#14532d] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

export default ScanResultModal
