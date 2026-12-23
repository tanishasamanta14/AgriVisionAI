import {
  Camera,
  CloudSunRain,
  FileText,
  MessageSquareHeart,
  Sprout,
} from 'lucide-react'
import { usePreferences } from '../context/PreferencesContext'
import { getLandingCopy } from '../i18n/landingTranslations'
import Reveal from './motion/Reveal'

/**
 * Farmer-First 4-card visual Features Bento Grid with clear mini-previews and zero jargon.
 */
function FeaturesSection() {
  const { language } = usePreferences()
  const copy = getLandingCopy(language).features

  return (
    <section id="features" className="bg-white/80 py-16 sm:py-20 border-y border-[#166534]/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full bg-[#DCFCE7] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#166534]">
            {copy.badge}
          </span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#17231B] sm:text-4xl">
            {copy.title}
          </h2>
          <p className="mt-3 text-base text-[#17231B]/75">
            {copy.subtitle}
          </p>
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {/* Card 1: Instant Leaf Doctor */}
          <Reveal delay={0}>
            <div className="card-lift h-full rounded-3xl border border-[#166534]/12 bg-[#F8FAF7] p-6 shadow-xs">
              <div className="flex items-center gap-3.5">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#166534] text-white">
                  <Camera className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-lg font-extrabold text-[#17231B]">{copy.card1Title}</h3>
                  <p className="text-xs font-medium text-[#17231B]/65">{copy.card1Sub}</p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#17231B]/80">{copy.card1Body}</p>

              <div className="mt-5 grid grid-cols-3 gap-2 rounded-2xl bg-white p-3 border border-[#166534]/10">
                <div className="rounded-xl bg-[#DCFCE7] px-3 py-2 text-center">
                  <span className="block text-xs font-extrabold text-[#166534]">{copy.healthy}</span>
                  <span className="text-[10px] font-medium text-[#166534]/80">{copy.safe}</span>
                </div>
                <div className="rounded-xl bg-amber-100 px-3 py-2 text-center">
                  <span className="block text-xs font-extrabold text-amber-800">{copy.moderate}</span>
                  <span className="text-[10px] font-medium text-amber-800/80">{copy.watch}</span>
                </div>
                <div className="rounded-xl bg-rose-100 px-3 py-2 text-center">
                  <span className="block text-xs font-extrabold text-rose-700">{copy.urgent}</span>
                  <span className="text-[10px] font-medium text-rose-700/80">{copy.actNow}</span>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Card 2: Live Farm Weather & Fungal Alerts */}
          <Reveal delay={70}>
            <div className="card-lift h-full rounded-3xl border border-[#166534]/12 bg-[#F8FAF7] p-6 shadow-xs">
              <div className="flex items-center gap-3.5">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-600 text-white">
                  <CloudSunRain className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-lg font-extrabold text-[#17231B]">{copy.card2Title}</h3>
                  <p className="text-xs font-medium text-[#17231B]/65">{copy.card2Sub}</p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#17231B]/80">{copy.card2Body}</p>

              <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-[#0B3B1E] px-4 py-3 text-white">
                <div>
                  <p className="text-xs text-[#86EFAC] font-semibold">{copy.liveMeter}</p>
                  <p className="text-base font-extrabold">{copy.meterSample}</p>
                </div>
                <span className="rounded-full bg-amber-300 px-3 py-1 text-xs font-extrabold text-[#17231B]">
                  {copy.moderateRisk}
                </span>
              </div>
            </div>
          </Reveal>

          {/* Card 3: Multilingual AI Crop Doctor */}
          <Reveal delay={140}>
            <div className="card-lift h-full rounded-3xl border border-[#166534]/12 bg-[#F8FAF7] p-6 shadow-xs">
              <div className="flex items-center gap-3.5">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#22C55E] text-[#072613]">
                  <MessageSquareHeart className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-lg font-extrabold text-[#17231B]">{copy.card3Title}</h3>
                  <p className="text-xs font-medium text-[#17231B]/65">{copy.card3Sub}</p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#17231B]/80">{copy.card3Body}</p>

              <div className="mt-5 flex flex-wrap gap-2 rounded-2xl bg-white p-3 border border-[#166534]/10">
                <span className="rounded-full bg-[#ECFDF5] border border-[#166534]/15 px-3 py-1 text-xs font-semibold text-[#166534]">
                  English
                </span>
                <span className="rounded-full bg-[#ECFDF5] border border-[#166534]/15 px-3 py-1 text-xs font-semibold text-[#166534]">
                  हिन्दी में सलाह
                </span>
                <span className="rounded-full bg-[#ECFDF5] border border-[#166534]/15 px-3 py-1 text-xs font-semibold text-[#166534]">
                  বাংলায় পরামর্শ
                </span>
              </div>
            </div>
          </Reveal>

          {/* Card 4: Farm Plots & Printable Detailed PDF Reports */}
          <Reveal delay={210}>
            <div className="card-lift h-full rounded-3xl border border-[#166534]/12 bg-[#F8FAF7] p-6 shadow-xs">
              <div className="flex items-center gap-3.5">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500 text-white">
                  <Sprout className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-lg font-extrabold text-[#17231B]">{copy.card4Title}</h3>
                  <p className="text-xs font-medium text-[#17231B]/65">{copy.card4Sub}</p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#17231B]/80">{copy.card4Body}</p>

              <div className="mt-5 flex items-center justify-between gap-2 rounded-2xl bg-white px-4 py-3 border border-[#166534]/10">
                <span className="inline-flex items-center gap-2 text-xs font-bold text-[#17231B]">
                  <FileText className="h-4 w-4 text-[#166534]" aria-hidden="true" />
                  {copy.pdfLabel}
                </span>
                <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-bold text-[#166534]">
                  {copy.pdfTag}
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

export default FeaturesSection
