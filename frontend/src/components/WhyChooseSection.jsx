import { BookOpenCheck, CloudRainWind, Cpu, History } from 'lucide-react'
import { usePreferences } from '../context/PreferencesContext'
import { getLandingCopy } from '../i18n/landingTranslations'
import Reveal from './motion/Reveal'

const PILLAR_ICONS = [Cpu, BookOpenCheck, History, CloudRainWind]

/**
 * Why Choose AgriVision AI highlight section.
 */
function WhyChooseSection() {
  const { language } = usePreferences()
  const copy = getLandingCopy(language).whyChoose

  return (
    <section
      id="why-choose-us"
      className="border-y border-[#166534]/10 bg-white/80 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <Reveal variant="left" className="lg:col-span-5">
            <span className="inline-block rounded-full bg-[#DCFCE7] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#166534]">
              {copy.badge}
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#17231B] sm:text-4xl">
              {copy.title}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#17231B]/75">{copy.subtitle}</p>
          </Reveal>

          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
            {copy.pillars.map((pillar, idx) => {
              const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length]
              return (
                <Reveal
                  key={pillar.title}
                  variant="up"
                  delay={idx * 75}
                  className="group card-lift rounded-2xl border border-[#166534]/12 bg-[#F8FAF7] p-6 hover:border-[#22C55E]/40 hover:bg-white hover:shadow-md"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534] transition-transform duration-200 group-hover:scale-105">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-base font-bold text-[#17231B]">{pillar.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#17231B]/75">
                    {pillar.description}
                  </p>
                </Reveal>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

export default WhyChooseSection
