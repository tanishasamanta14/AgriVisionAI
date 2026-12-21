import { ArrowRight, Sparkles, Sprout } from 'lucide-react'
import { Link } from 'react-router-dom'
import heroLeafImg from '../assets/images/hero-leaf.webp'
import { useAuth } from '../context/AuthContext'
import Reveal from './motion/Reveal'

/**
 * Deep forest green botanical bottom CTA banner with lush leaf photography accent.
 */
function CTASection() {
  const { accessToken } = useAuth()

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <Reveal variant="scale">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B3B1E] via-[#12532B] to-[#082611] px-6 py-12 text-white shadow-xl sm:px-12 sm:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-full sm:w-1/2 opacity-35"
          >
            <img
              src={heroLeafImg}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-right"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B3B1E] via-[#0B3B1E]/75 to-transparent" />
          </div>

          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold text-[#86EFAC] backdrop-blur-xs">
              <Sprout className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Free for Farmers • Instant AI Diagnosis</span>
            </span>

            <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Ready to Protect Your Harvest?
            </h2>
            <p className="mt-3 text-base text-white/80 leading-relaxed">
              Start scanning leaves, tracking crop plots, and getting weather-smart disease
              advice in English, हिन्दी, or বাংলা.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to={accessToken ? '/dashboard' : '/login?mode=signup'}
                className="btn-snappy group inline-flex items-center gap-2 rounded-2xl bg-[#6BFF8F] px-6 py-3.5 text-sm font-extrabold text-[#072613] shadow-md hover:-translate-y-0.5 hover:bg-[#86EFAC]"
              >
                <span>{accessToken ? 'Open My Farm Dashboard' : 'Create Free Farm Account'}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>

              {!accessToken && (
                <Link
                  to="/login"
                  className="btn-snappy inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-xs hover:bg-white/20"
                >
                  <Sparkles className="h-4 w-4 text-[#86EFAC]" aria-hidden="true" />
                  <span>Open Demo Account</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

export default CTASection
