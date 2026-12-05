import { ArrowRight, CheckCircle2, ScanLine, ShieldCheck, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import heroLeafImg from '../assets/images/hero-leaf.jpg'

/**
 * Hero section featuring headline, primary CTAs, and realistic leaf scan concept.
 */
function HeroSection() {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-b from-[#DCFCE7]/45 via-[#F8FAF7] to-[#F8FAF7] pt-12 pb-16 sm:pt-16 sm:pb-24"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#166534]/15 bg-[#DCFCE7]/80 px-3.5 py-1.5 text-xs font-semibold text-[#166534]">
            <Sparkles className="h-3.5 w-3.5 text-[#22C55E]" aria-hidden="true" />
            <span>Grow Smarter. Live Greener.</span>
          </div>

          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-[#17231B] sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
            Healthier Plants.{' '}
            <span className="text-[#166534]">Brighter Harvests.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#17231B]/75 sm:text-lg">
            Detect plant diseases, monitor crop health and receive AI-powered
            agricultural recommendations — all in one intelligent platform.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-[#166534] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#14532d] hover:shadow-md"
            >
              <span>Get Started</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href="#features"
              className="inline-flex items-center gap-2 rounded-xl border border-[#166534]/20 bg-white px-6 py-3.5 text-sm font-semibold text-[#166534] shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#166534]/35 hover:bg-[#DCFCE7]/40"
            >
              <span>Explore Features</span>
            </a>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#17231B]/70 sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#22C55E]" aria-hidden="true" />
              Plant &amp; Vegetable Identification
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#22C55E]" aria-hidden="true" />
              Weather-Aware Risk Insights
            </span>
          </div>
        </div>

        {/* Hero Visual: Realistic leaf photograph with AI scanning brackets & illustrative result cards */}
        <div className="lg:col-span-6">
          <div className="relative mx-auto max-w-xl">
            <div className="relative overflow-hidden rounded-3xl border border-[#166534]/15 bg-white p-3 shadow-xl shadow-[#166534]/10">
              <div className="relative overflow-hidden rounded-2xl">
                <img
                  src={heroLeafImg}
                  alt="Healthy green plant leaf framed inside AgriVision AI scanner"
                  className="aspect-[4/3] w-full object-cover"
                />

                {/* Subtle dark vignette for legibility of precision scan overlay */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#17231B]/40 via-transparent to-[#17231B]/10"
                />

                {/* AI Detection Brackets */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-6 sm:inset-8"
                >
                  <span className="absolute top-0 left-0 h-8 w-8 rounded-tl-lg border-t-[3px] border-l-[3px] border-[#22C55E]" />
                  <span className="absolute top-0 right-0 h-8 w-8 rounded-tr-lg border-t-[3px] border-r-[3px] border-[#22C55E]" />
                  <span className="absolute bottom-0 left-0 h-8 w-8 rounded-bl-lg border-b-[3px] border-l-[3px] border-[#22C55E]" />
                  <span className="absolute bottom-0 right-0 h-8 w-8 rounded-br-lg border-b-[3px] border-r-[3px] border-[#22C55E]" />
                </div>

                {/* Top-left Healthy Plant Visual Badge */}
                <div className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#17231B] shadow-md backdrop-blur-sm">
                  <span className="h-2 w-2 rounded-full bg-[#22C55E]" />
                  <span>Leaf Vitality: Healthy</span>
                </div>

                {/* Top-right Scan Concept Label */}
                <div className="absolute top-4 right-4 hidden items-center gap-1.5 rounded-full bg-[#166534]/90 px-3 py-1.5 text-[11px] font-medium text-white shadow-md backdrop-blur-sm sm:inline-flex">
                  <ScanLine className="h-3.5 w-3.5 text-[#DCFCE7]" aria-hidden="true" />
                  <span>AI Scan Concept</span>
                </div>

                {/* Bottom Disease Detection Preview Card */}
                <div className="mt-3 rounded-2xl border border-[#166534]/15 bg-white/95 p-4 shadow-lg backdrop-blur-md sm:absolute sm:right-4 sm:bottom-4 sm:left-4 sm:mt-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
                        <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#166534]">
                          Illustrative Detection Preview
                        </p>
                        <p className="text-sm font-bold text-[#17231B]">
                          Foliage Screening: No Active Blight
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-[#DCFCE7] px-2.5 py-1 text-xs font-semibold text-[#166534]">
                      Healthy Status
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[#17231B]/70">
                    Suggested Care: Maintain morning root irrigation and monitor humidity
                    ahead of rainfall.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroSection
