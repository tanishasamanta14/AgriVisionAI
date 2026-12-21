import {
  Camera,
  CloudSunRain,
  FileText,
  MessageSquareHeart,
  Sprout,
} from 'lucide-react'
import Reveal from './motion/Reveal'

/**
 * Farmer-First 4-card visual Features Bento Grid with clear mini-previews and zero jargon.
 */
function FeaturesSection() {
  return (
    <section id="features" className="bg-white/80 py-16 sm:py-20 border-y border-[#166534]/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full bg-[#DCFCE7] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#166534]">
            Built for Every Farmer
          </span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#17231B] sm:text-4xl">
            Everything Your Farm Needs in One Place
          </h2>
          <p className="mt-3 text-base text-[#17231B]/75">
            Clear colors, real photos, and simple guidance — designed so anyone can use it easily.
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
                  <h3 className="text-lg font-extrabold text-[#17231B]">Instant Leaf Doctor</h3>
                  <p className="text-xs font-medium text-[#17231B]/65">
                    Traffic-light severity colors you recognize instantly
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#17231B]/80">
                Upload or capture a leaf photo to detect blights, spots, and mildew in seconds
                with plain-language descriptions and numbered remedies.
              </p>

              <div className="mt-5 grid grid-cols-3 gap-2 rounded-2xl bg-white p-3 border border-[#166534]/10">
                <div className="rounded-xl bg-[#DCFCE7] px-3 py-2 text-center">
                  <span className="block text-xs font-extrabold text-[#166534]">Healthy</span>
                  <span className="text-[10px] font-medium text-[#166534]/80">Safe</span>
                </div>
                <div className="rounded-xl bg-amber-100 px-3 py-2 text-center">
                  <span className="block text-xs font-extrabold text-amber-800">Moderate</span>
                  <span className="text-[10px] font-medium text-amber-800/80">Watch</span>
                </div>
                <div className="rounded-xl bg-rose-100 px-3 py-2 text-center">
                  <span className="block text-xs font-extrabold text-rose-700">Urgent</span>
                  <span className="text-[10px] font-medium text-rose-700/80">Act Now</span>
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
                  <h3 className="text-lg font-extrabold text-[#17231B]">
                    Live Farm Weather &amp; Spray Advice
                  </h3>
                  <p className="text-xs font-medium text-[#17231B]/65">
                    Know before rain or humidity spreads leaf fungus
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#17231B]/80">
                Automatic GPS or village weather tracking calculates daily fungal pressure, safe
                spray wind windows, and 24-hour rainfall outlooks.
              </p>

              <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-[#0B3B1E] px-4 py-3 text-white">
                <div>
                  <p className="text-xs text-[#86EFAC] font-semibold">Live Fungal Meter</p>
                  <p className="text-base font-extrabold">26.4°C • 78% Humidity</p>
                </div>
                <span className="rounded-full bg-amber-300 px-3 py-1 text-xs font-extrabold text-[#17231B]">
                  Moderate Risk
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
                  <h3 className="text-lg font-extrabold text-[#17231B]">
                    AI Crop Doctor in Your Language
                  </h3>
                  <p className="text-xs font-medium text-[#17231B]/65">
                    English • हिन्दी • বাংলা with 1-tap question buttons
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#17231B]/80">
                Ask about organic neem sprays, blight cures, or watering schedules — Gemini reads
                your farm plots and weather to answer in your chosen language.
              </p>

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
                  <h3 className="text-lg font-extrabold text-[#17231B]">
                    My Farm Plots &amp; Detailed PDF Reports
                  </h3>
                  <p className="text-xs font-medium text-[#17231B]/65">
                    1-tap care logs + shareable diagnosis PDFs
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#17231B]/80">
                Organize plots with 1-tap Watered/Sprayed logging, export brief farm history logs,
                or download detailed individual PDF treatment reports for any crop scan.
              </p>

              <div className="mt-5 flex items-center justify-between gap-2 rounded-2xl bg-white px-4 py-3 border border-[#166534]/10">
                <span className="inline-flex items-center gap-2 text-xs font-bold text-[#17231B]">
                  <FileText className="h-4 w-4 text-[#166534]" aria-hidden="true" />
                  Detailed Plant Health PDF
                </span>
                <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-bold text-[#166534]">
                  State + Cure Steps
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
