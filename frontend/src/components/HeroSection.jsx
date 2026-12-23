import { useState } from 'react'
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  CloudSun,
  Globe,
  Pause,
  Play,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import heroLeafImg from '../assets/images/hero-leaf.webp'
import { useAuth } from '../context/AuthContext'
import { usePreferences } from '../context/PreferencesContext'
import { getLandingCopy } from '../i18n/landingTranslations'
import HeroBackground from './HeroBackground'

/**
 * Farmer-First Botanical Hero section featuring staggered entrance choreography,
 * large tactile CTAs, animated AI leaf scanner, and traffic-light health preview badges.
 */
function HeroSection() {
  const [motionPaused, setMotionPaused] = useState(false)
  const { accessToken } = useAuth()
  const { language } = usePreferences()
  const copy = getLandingCopy(language).hero
  const primaryTarget = accessToken ? '/scan' : '/login?mode=signup'
  const demoTarget = accessToken ? '/dashboard' : '/login'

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
          <div className="hero-enter-1 inline-flex items-center gap-2 rounded-full border border-[#166534]/15 bg-[#DCFCE7]/95 px-4 py-1.5 text-xs font-bold text-[#166534] shadow-xs backdrop-blur-xs">
            <Globe className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
            <span>{copy.badge}</span>
          </div>

          <h1 className="hero-enter-2 mt-5 text-4xl font-extrabold tracking-tight text-[#17231B] sm:text-5xl lg:text-[3.4rem] lg:leading-[1.12]">
            {copy.titleStart}{' '}
            <span className="text-[#166534]">{copy.titleAccent}</span>
          </h1>

          <p className="hero-enter-3 mt-5 max-w-xl text-base leading-relaxed text-[#17231B]/80 sm:text-lg">
            {copy.subtitle}
          </p>

          <div className="hero-enter-4 mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              to={primaryTarget}
              className="btn-snappy group inline-flex items-center gap-2.5 rounded-2xl bg-[#166534] px-7 py-4 text-sm font-bold text-white shadow-md shadow-[#166534]/20 hover:-translate-y-0.5 hover:bg-[#14532d] hover:shadow-lg"
            >
              <Camera className="h-4.5 w-4.5" aria-hidden="true" />
              <span>{accessToken ? copy.ctaScanLoggedIn : copy.ctaScanLoggedOut}</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
            <Link
              to={demoTarget}
              className="btn-snappy inline-flex items-center gap-2 rounded-2xl border-2 border-[#166534]/20 bg-white/95 px-6 py-3.5 text-sm font-bold text-[#166534] shadow-xs backdrop-blur-xs hover:-translate-y-0.5 hover:border-[#166534]/40 hover:bg-[#DCFCE7]/50"
            >
              <Sparkles className="h-4 w-4 text-[#22C55E]" aria-hidden="true" />
              <span>{accessToken ? copy.ctaDashboard : copy.ctaDemo}</span>
            </Link>
          </div>

          <div className="hero-enter-5 mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-semibold text-[#17231B]/80 sm:text-sm">
            <span className="inline-flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#DCFCE7] text-[#166534]">
                <CloudSun className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              {copy.trust1}
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#DCFCE7] text-[#166534]">
                <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              {copy.trust2}
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#DCFCE7] text-[#166534]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              {copy.trust3}
            </span>
          </div>
        </div>

        {/* Hero Visual: Leaf scanner showcase with floating traffic-light diagnosis & weather chips */}
        <div className="hero-enter-visual lg:col-span-6">
          <div className="relative mx-auto max-w-xl">
            <div className="card-lift relative overflow-hidden rounded-3xl border border-[#166534]/15 bg-white/95 p-3.5 shadow-2xl shadow-[#166534]/15 backdrop-blur-xs">
              <div className="relative">
                <div className="relative overflow-hidden rounded-2xl">
                  <img
                    src={heroLeafImg}
                    alt="Healthy green plant leaf framed inside AgriVision AI scanner"
                    fetchPriority="high"
                    decoding="async"
                    className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                  />

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#17231B]/45 via-transparent to-[#17231B]/10"
                  />

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-6 sm:inset-8 opacity-25"
                    style={{
                      backgroundImage:
                        'linear-gradient(to right, rgba(34,197,94,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,197,94,0.35) 1px, transparent 1px)',
                      backgroundSize: '28px 28px',
                    }}
                  />

                  <div
                    aria-hidden="true"
                    className="hero-scan-beam pointer-events-none absolute inset-x-6 top-6 bottom-6 sm:inset-x-8 sm:top-8 sm:bottom-8"
                  >
                    <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-[#86EFAC] to-transparent shadow-[0_0_14px_rgba(34,197,94,0.95)]" />
                    <div className="h-8 w-full bg-gradient-to-b from-[#22C55E]/25 to-transparent" />
                  </div>

                  <div
                    aria-hidden="true"
                    className="hero-bracket-pulse pointer-events-none absolute inset-6 sm:inset-8"
                  >
                    <span className="absolute top-0 left-0 h-8 w-8 rounded-tl-lg border-t-[3px] border-l-[3px] border-[#4ADE80] drop-shadow-[0_0_8px_rgba(34,197,94,0.7)]" />
                    <span className="absolute top-0 right-0 h-8 w-8 rounded-tr-lg border-t-[3px] border-r-[3px] border-[#4ADE80] drop-shadow-[0_0_8px_rgba(34,197,94,0.7)]" />
                    <span className="absolute bottom-0 left-0 h-8 w-8 rounded-bl-lg border-b-[3px] border-l-[3px] border-[#4ADE80] drop-shadow-[0_0_8px_rgba(34,197,94,0.7)]" />
                    <span className="absolute bottom-0 right-0 h-8 w-8 rounded-br-lg border-b-[3px] border-r-[3px] border-[#4ADE80] drop-shadow-[0_0_8px_rgba(34,197,94,0.7)]" />
                  </div>

                  {/* Floating Weather Risk Pill */}
                  <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-[#17231B] shadow-md backdrop-blur-xs">
                    <CloudSun className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                    <span>{copy.weatherChip}</span>
                  </div>

                  {/* Motion Pause Toggle */}
                  <button
                    type="button"
                    onClick={() => setMotionPaused((prev) => !prev)}
                    aria-label={motionPaused ? 'Resume background animation' : 'Pause background animation'}
                    className="btn-snappy absolute top-3.5 right-3.5 inline-flex items-center gap-1 rounded-full bg-[#0B3B1E]/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs hover:bg-[#0B3B1E] cursor-pointer"
                  >
                    {motionPaused ? (
                      <>
                        <Play className="h-3 w-3" aria-hidden="true" />
                        <span>{copy.play}</span>
                      </>
                    ) : (
                      <>
                        <Pause className="h-3 w-3" aria-hidden="true" />
                        <span>{copy.pause}</span>
                      </>
                    )}
                  </button>

                  {/* Floating Traffic-Light Result Banner */}
                  <div className="absolute inset-x-3.5 bottom-3.5 flex items-center justify-between gap-3 rounded-2xl bg-white/95 px-4 py-3 shadow-lg backdrop-blur-xs">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
                        <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-[#166534]">
                          {copy.previewTitle}
                        </p>
                        <p className="truncate text-[11px] text-[#17231B]/65">
                          {copy.previewSub}
                        </p>
                      </div>
                    </div>
                    <span className="hidden shrink-0 rounded-full bg-[#DCFCE7] px-2.5 py-1 text-[11px] font-bold text-[#166534] sm:inline-flex">
                      {copy.safe}
                    </span>
                  </div>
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
