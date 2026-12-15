import {
  Activity,
  CloudSunRain,
  Gauge,
  ScanSearch,
  ShieldAlert,
  Sprout,
} from 'lucide-react'
import Reveal from './motion/Reveal'

const FEATURES = [
  {
    icon: ScanSearch,
    title: 'AI Plant Identification',
    description:
      'Recognize vegetables, fruits, and staple field crops from a clear leaf or plant photograph in seconds.',
  },
  {
    icon: ShieldAlert,
    title: 'Disease Detection',
    description:
      'Spot early visual indicators of fungal, bacterial, and viral leaf stress before outbreaks spread across plots.',
  },
  {
    icon: Gauge,
    title: 'Disease Severity Analysis',
    description:
      'Measure affected leaf area and classify severity levels to help prioritize urgent crop interventions.',
  },
  {
    icon: Sprout,
    title: 'AI Agricultural Advisor',
    description:
      'Receive clear, practical care steps, preventive hygiene measures, and balanced treatment recommendations.',
  },
  {
    icon: CloudSunRain,
    title: 'Weather-Based Risk Alerts',
    description:
      'Combine local humidity, temperature, and rainfall forecasts to anticipate disease-favorable conditions.',
  },
  {
    icon: Activity,
    title: 'Plant Health Monitoring',
    description:
      'Maintain organized crop scan timelines across web and mobile to monitor recovery after treatment.',
  },
]

/**
 * Six core platform feature cards.
 */
function FeaturesSection() {
  return (
    <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <Reveal className="mx-auto max-w-2xl text-center">
        <span className="inline-block rounded-full bg-[#DCFCE7] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#166534]">
          Core Capabilities
        </span>
        <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#17231B] sm:text-4xl">
          Intelligent Tools for Every Stage of Plant Care
        </h2>
        <p className="mt-3 text-base text-[#17231B]/75">
          Built to support home growers, agronomists, and commercial farms with unified
          computer vision and environmental intelligence.
        </p>
      </Reveal>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature, idx) => {
          const Icon = feature.icon
          return (
            <Reveal
              as="article"
              key={feature.title}
              variant="up"
              delay={idx * 65}
              className="group card-lift rounded-2xl border border-[#166534]/12 bg-white p-7 shadow-sm hover:border-[#22C55E]/50 hover:shadow-lg hover:shadow-[#166534]/8"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534] transition-all duration-200 group-hover:scale-105 group-hover:bg-[#166534] group-hover:text-white">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-[#17231B]">{feature.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#17231B]/75">
                {feature.description}
              </p>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}

export default FeaturesSection
