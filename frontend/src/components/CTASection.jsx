import { ArrowRight, ScanLine } from 'lucide-react'

/**
 * Call-to-action banner.
 */
function CTASection({ onOpenModal }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl bg-[#166534] px-6 py-14 text-center text-white shadow-xl shadow-[#166534]/15 sm:px-12 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[#22C55E]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-[#DCFCE7]/15 blur-3xl"
        />

        <div className="relative mx-auto max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-[#DCFCE7] ring-1 ring-white/15">
            <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Smart Plant Health Monitoring</span>
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Give Your Plants the Care They Deserve.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#DCFCE7]/90">
            Protect your vegetables and staple crops with proactive visual diagnostics and
            clear agricultural guidance.
          </p>
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={() => onOpenModal('scan')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#22C55E] px-7 py-3.5 text-sm font-bold text-[#17231B] shadow-md transition-all hover:-translate-y-0.5 hover:bg-[#DCFCE7] cursor-pointer"
            >
              <span>Start Your Plant Scan</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default CTASection
