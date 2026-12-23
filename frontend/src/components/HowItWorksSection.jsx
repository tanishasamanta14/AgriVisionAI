import { ArrowRight, Camera, HeartPulse, Sparkles } from 'lucide-react'
import { usePreferences } from '../context/PreferencesContext'
import { getLandingCopy } from '../i18n/landingTranslations'
import Reveal from './motion/Reveal'

const STEP_STYLES = [
  { icon: Camera, accent: 'bg-[#DCFCE7] text-[#166534]' },
  { icon: Sparkles, accent: 'bg-amber-100 text-amber-800' },
  { icon: HeartPulse, accent: 'bg-[#ECFDF5] text-[#166534]' },
]

/**
 * Pictorial 3-step How It Works strip built for instant visual understanding by any farmer.
 */
function HowItWorksSection() {
  const { language } = usePreferences()
  const copy = getLandingCopy(language).howItWorks

  return (
    <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <Reveal className="mx-auto max-w-2xl text-center">
        <span className="inline-block rounded-full bg-[#DCFCE7] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#166534]">
          {copy.badge}
        </span>
        <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#17231B] sm:text-4xl">
          {copy.title}
        </h2>
        <p className="mt-3 text-base text-[#17231B]/75">{copy.subtitle}</p>
      </Reveal>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {copy.steps.map((item, index) => {
          const style = STEP_STYLES[index % STEP_STYLES.length]
          const Icon = style.icon
          return (
            <Reveal key={item.step} delay={index * 80} className="relative">
              <div className="card-lift relative flex h-full flex-col rounded-3xl border border-[#166534]/12 bg-white p-6 shadow-xs">
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl ${style.accent}`}
                  >
                    <Icon className="h-7 w-7" aria-hidden="true" />
                  </span>
                  <span className="rounded-full bg-[#F8FAF7] border border-[#166534]/12 px-3 py-1 text-xs font-bold text-[#166534]">
                    {copy.stepPrefix} {item.step} • {item.tag}
                  </span>
                </div>

                <h3 className="mt-5 text-xl font-extrabold text-[#17231B]">
                  {item.step}. {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#17231B]/75">
                  {item.description}
                </p>

                {index < copy.steps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="hidden md:flex absolute -right-4 top-1/2 z-10 h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#166534]/15 bg-[#DCFCE7] text-[#166534] shadow-xs"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </span>
                )}
              </div>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}

export default HowItWorksSection
