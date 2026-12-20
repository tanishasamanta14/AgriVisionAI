import { useState } from 'react'
import { ArrowRight, CheckCircle2, Pause, Play, ScanLine, ShieldCheck, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import heroLeafImg from '../assets/images/hero-leaf.webp'
import { useAuth } from '../context/AuthContext'
import HeroBackground from './HeroBackground'

/**
 * Hero section featuring staggered entrance choreography, primary CTAs,
 * cinematic animated farm environment with pause control, and leaf scan concept.
 */
function HeroSection() {
  const [motionPaused, setMotionPaused] = useState(false)
  const { accessToken } = useAuth()
  const getStartedTarget = accessToken ? '/dashboard' : '/login?mode=signup'

  return (
    <section
      id="home"
      className={`relative overflow-hidden bg-[#F8FAF7] pt-12 pb-16 sm:pt-16 sm:pb-24 ${
        motionPaused ? 'hero-motion-paused' : ''
      }`}
    >
      <HeroBackground paused={motionPaused} />

      <div className="relative z-20 mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        <div className="lg:col-span-6">
          <div className="hero-enter-1 inline-flex items-center gap-2 rounded-full border border-[#166534]/15 bg-[#DCFCE7]/90 px-3.5 py-1.5 text-xs font-semibold text-[#166534] shadow-xs backdrop-blur-xs">
            <Sparkles className="h-3.5 w-3.5 text-[#22C55E]" aria-hidden="true" />
            <span>Grow Smarter. Live Greener.</span>
          </div>

          <h1 className="hero-enter-2 mt-5 text-4xl font-extrabold tracking-tight text-[#17231B] sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
            Healthier Plants.{' '}
            <span className="text-[#166534]">Brighter Harvests.</span>
          </h1>

          <p className="hero-enter-3 mt-5 max-w-xl text-base leading-relaxed text-[#17231B]/80 sm:text-lg">
            Detect plant diseases, monitor crop health and receive AI-powered
            agricultural recommendations — all in one intelligent platform.
          </p>

          <div className="hero-enter-4 mt-8 flex flex-wrap items-center gap-4">
            <Link
              to={getStartedTarget}
              className="btn-snappy group inline-flex items-center gap-2 rounded-xl bg-[#166534] px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:-translate-y-0.5 hover:bg-[#14532d] hover:shadow-md"
            >
              <span>{accessToken ? 'Open Dashboard' : 'Get Started'}</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
            <a
              href="#features"
              className="btn-snappy inline-flex items-center gap-2 rounded-xl border border-[#166534]/20 bg-white/95 px-6 py-3.5 text-sm font-semibold text-[#166534] shadow-xs backdrop-blur-xs hover:-translate-y-0.5 hover:border-[#166534]/35 hover:bg-[#DCFCE7]/50"
            >
              <span>Explore Features</span>
            </a>
          </div>

          <div className="hero-enter-5 mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#17231B]/75 sm:text-sm">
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

        {/* Hero Visual: Realistic leaf photograph with animated AI scanning beam & brackets */}
        <div className="hero-enter-visual lg:col-span-6">
          <div className="relative mx-auto max-w-xl">
            <div className="card-lift relative overflow-hidden rounded-3xl border border-[#166534]/15 bg-white/95 p-3 shadow-2xl shadow-[#166534]/15 backdrop-blur-xs">
              <div className="relative">
                <div className="relative overflow-hidden rounded-2xl">
                  <img
                    src={heroLeafImg}
                    alt="Healthy green plant leaf framed inside AgriVision AI scanner"
                    fetchPriority="high"
                    decoding="async"
                    className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                  />

                  {/* Subtle dark vignette for legibility of precision scan overlay */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#17231B]/40 via-transparent to-[#17231B]/10"
                  />

                  {/* Subtle AI precision micro-grid inside scan area */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-6 sm:inset-8 opacity-25"
                    style={{
                      backgroundImage:
                        'linear-gradient(to right, rgba(34,197,94,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,197,94,0.35) 1px, transparent 1px)',
                      backgroundSize: '28px 28px',
                    }}
                  />

                  {/* Vertical Animated AI Scanning Line */}
                  <div
                    aria-hidden="true"
                    className="hero-scan-beam pointer-events-none absolute inset-x-6 top-6 bottom-6 sm:inset-x-8 sm:top-8 sm:bottom-8"
                  >
                    <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-[#86EFAC] to-transparent shadow-[0_0_14px_rgba(34,197,94,0.95)]" />
                    <div className="h-8 w-full bg-gradient-to-b from-[#22C55E]/25 to-transparent" />
                  </div>

                  {/* Animated AI Detection Brackets */}
                  <div
                    aria-hidden="true"
                    className="hero-bracket-pulse pointer-events-none absolute inset-6 sm:inset-8"
                  >
                    <span className="absolute top-0 left-0 h-8 w-8 rounded-tl-lg border-t-[3px] border-l-[3px] border-[#4ADE80] drop-shadow-[0_0_8px_rgba(34,197,94,0.7)]" />
                    <span className="absolute top-0 right-0 h-8 w-8 rounded-tr-lg border-t-[3px] border-r-[3px] border-[#4ADE80] drop-shadow-[0_0_8px_rgba(34,197,94,0.7)]" />
                    <span className="absolute bottom-0 left-0 h-8 w-8 rounded-bl-lg border-b-[3px] border-l-[3px] border-[#4ADE80] drop-shadow-[0_0_8px_rgba(34,197,94,0.7)]" />
                    <span className="absolute bottom-0 right-0 h-8 w-8 rounded-br-lg border-b-[3px] border-r-[3px] border-[#4ADE80] drop-shadow-[0_0_8px_rgba(34,197,94,0.7)]" />
                  </div>

                  {/* Top-left Healthy Plant Visual Badge */}
                  <div className="absolute top-4 left-4 z-10 inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#17231B] shadow-md backdrop-blur-sm">
                    <span className="relative flex h-2 w-2">
                      {!motionPaused && (
                        <span className="animate-status-ping absolute inline-flex h-full w-full rounded-full bg-[#22C55E]" />
                      )}
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-[#22C55E]" />
                    </span>
                    <span>Leaf Vitality: Healthy</span>
                  </div>

                  {/* Top-right Scan Concept Label */}
                  <div className="absolute top-4 right-4 z-10 hidden items-center gap-1.5 rounded-full bg-[#166534]/90 px-3 py-1.5 text-[11px] font-medium text-white shadow-md backdrop-blur-sm sm:inline-flex">
                    <ScanLine className="h-3.5 w-3.5 text-[#DCFCE7]" aria-hidden="true" />
                    <span>AI Scan Concept</span>
                  </div>
                </div>

                {/* Bottom Disease Detection Preview Card */}
                <div className="relative z-10 mt-3 rounded-2xl border border-[#166534]/15 bg-white/95 p-4 shadow-lg backdrop-blur-md sm:absolute sm:right-4 sm:bottom-4 sm:left-4 sm:mt-0">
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

      {/* Subtle WCAG 2.2.2 pause/play control for persistent ambient hero motion */}
      <div className="relative z-20 mx-auto mt-6 flex max-w-7xl justify-end px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => setMotionPaused((prev) => !prev)}
          className="btn-snappy inline-flex items-center gap-1.5 rounded-full border border-[#166534]/15 bg-white/85 px-3 py-1 text-[11px] font-semibold text-[#166534] shadow-xs backdrop-blur-xs hover:bg-white cursor-pointer"
        >
          {motionPaused ? (
            <>
              <Play className="h-3 w-3" aria-hidden="true" />
              <span>Play ambient motion</span>
            </>
          ) : (
            <>
              <Pause className="h-3 w-3" aria-hidden="true" />
              <span>Pause ambient motion</span>
            </>
          )}
        </button>
      </div>
    </section>
  )
}

export default HeroSection
