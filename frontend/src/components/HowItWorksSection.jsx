import { ClipboardCheck, Leaf, Microscope, Upload } from 'lucide-react'
import Reveal from './motion/Reveal'

const STEPS = [
  {
    step: '01',
    icon: Upload,
    title: 'Upload Plant Image',
    description:
      'Capture or upload a well-lit photo of the affected leaf or plant directly from desktop or mobile.',
  },
  {
    step: '02',
    icon: Leaf,
    title: 'AI Identifies Plant',
    description:
      'Our vision pipeline classifies the plant species and crop category automatically.',
  },
  {
    step: '03',
    icon: Microscope,
    title: 'Detect Plant Disease',
    description:
      'AI inspects leaf lesions, discoloration, and texture anomalies to evaluate disease presence and severity.',
  },
  {
    step: '04',
    icon: ClipboardCheck,
    title: 'Receive Recommendations',
    description:
      'Get actionable care instructions, preventive actions, and weather-aware risk guidance.',
  },
]

/**
 * Four-step workflow section: horizontal on desktop, vertical on mobile.
 */
function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-y border-[#166534]/10 bg-white/80 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full bg-[#DCFCE7] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#166534]">
            Workflow
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#17231B] sm:text-4xl">
            How AgriVision AI Works
          </h2>
          <p className="mt-3 text-base text-[#17231B]/75">
            From a single leaf photo to structured crop health recommendations in four clear
            steps.
          </p>
        </Reveal>

        <div className="relative mt-12">
          {/* Desktop horizontal connector line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-11 right-16 left-16 hidden h-0.5 bg-[#DCFCE7] lg:block"
          />

          <ol className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((item, idx) => {
              const Icon = item.icon
              return (
                <Reveal
                  as="li"
                  key={item.step}
                  variant="up"
                  delay={idx * 85}
                  className="group card-lift relative rounded-2xl border border-[#166534]/12 bg-[#F8FAF7] p-6 shadow-xs hover:border-[#22C55E]/40 hover:bg-white hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <span className="relative z-10 flex h-12 w-12 items-center justify-center rounded-xl bg-[#166534] text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-extrabold tracking-widest text-[#166534]/45 transition-colors group-hover:text-[#166534]/80">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-[#17231B]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#17231B]/75">
                    {item.description}
                  </p>
                </Reveal>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}

export default HowItWorksSection
