import { Activity, Cpu, Layers, Sprout } from 'lucide-react'
import Reveal from './motion/Reveal'

const PLATFORM_CARDS = [
  {
    icon: Layers,
    label: 'Supported Plant Categories',
    value: '10 Crop Profiles',
    detail: 'Vegetables and staple cereal crops modeled for field and garden scans',
  },
  {
    icon: Cpu,
    label: 'AI Detection Capabilities',
    value: 'Multi-Model Vision',
    detail: 'Object detection paired with deep leaf classification (design target)',
  },
  {
    icon: Activity,
    label: 'Plant Health Monitoring',
    value: 'Continuous Tracking',
    detail: 'Time-series scan logs to observe recovery and early symptom trends',
  },
  {
    icon: Sprout,
    label: 'Smart Recommendations',
    value: 'Actionable Care',
    detail: 'Severity-aware treatment guidance combined with local weather context',
  },
]

/**
 * Platform capability overview cards (without unverified numerical claims).
 */
function StatsSection() {
  return (
    <section
      aria-label="Platform capabilities"
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {PLATFORM_CARDS.map((card, idx) => {
          const Icon = card.icon
          return (
            <Reveal
              key={card.label}
              variant="scale"
              delay={idx * 70}
              className="group card-lift rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-sm hover:border-[#22C55E]/40 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534] transition-transform duration-200 group-hover:scale-110">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="rounded-full bg-[#F8FAF7] px-2.5 py-1 text-[11px] font-medium text-[#166534]/80 border border-[#166534]/10">
                  Platform Scope
                </span>
              </div>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-[#166534]">
                {card.label}
              </p>
              <p className="mt-1 text-xl font-bold text-[#17231B]">{card.value}</p>
              <p className="mt-2 text-sm leading-relaxed text-[#17231B]/70">
                {card.detail}
              </p>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}

export default StatsSection
