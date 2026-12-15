import { useEffect } from 'react'
import { Info, X } from 'lucide-react'

const MODAL_CONTENT = {
  login: {
    title: 'Account Authentication Coming in Phase 3',
    body: 'Role-based Supabase Authentication for growers and administrators will be enabled in Phase 3. Until then, explore our platform capabilities and supported crops below.',
    ctaLabel: 'Explore Supported Crops',
    ctaHref: '#supported-plants',
  },
  scan: {
    title: 'AI Plant Scanning Launches in Phases 5–6',
    body: 'Live image upload, plant identification, and disease detection powered by FastAPI and our vision models are scheduled for the upcoming implementation phases.',
    ctaLabel: 'See How It Works',
    ctaHref: '#how-it-works',
  },
  contact: {
    title: 'Contact AgriVision AI',
    body: 'For agricultural partnerships, dataset collaboration, or technical inquiries, reach out via your project workspace administrator or refer to docs/API_DOCUMENTATION.md for developer integration details.',
    ctaLabel: 'Back to Overview',
    ctaHref: '#home',
  },
  privacy: {
    title: 'Privacy Policy Overview',
    body: 'AgriVision AI is designed with Supabase Row Level Security (RLS) so plant scan images, location weather checks, and health logs remain private to each authenticated account.',
    ctaLabel: 'Done',
    ctaHref: null,
  },
  terms: {
    title: 'Terms & Conditions Overview',
    body: 'AgriVision AI provides AI-assisted plant health insights and agricultural recommendations for informational support and should complement certified agronomic guidance.',
    ctaLabel: 'Done',
    ctaHref: null,
  },
}

/**
 * Lightweight accessible dialog for upcoming flows and footer links.
 */
function InfoModal({ modalKey, onClose }) {
  useEffect(() => {
    if (!modalKey) return
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [modalKey, onClose])

  if (!modalKey || !MODAL_CONTENT[modalKey]) return null
  const content = MODAL_CONTENT[modalKey]

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#17231B]/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="modal-panel w-full max-w-md rounded-2xl border border-[#166534]/15 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
              <Info className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 id="info-modal-title" className="text-lg font-bold text-[#17231B]">
              {content.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#17231B]/60 transition-colors hover:bg-[#DCFCE7]/50 hover:text-[#17231B] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#17231B]/75">{content.body}</p>

        <div className="mt-6 flex justify-end gap-3">
          {content.ctaHref ? (
            <a
              href={content.ctaHref}
              onClick={onClose}
              className="rounded-xl bg-[#166534] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#14532d]"
            >
              {content.ctaLabel}
            </a>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-[#166534] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#14532d] cursor-pointer"
            >
              {content.ctaLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default InfoModal
