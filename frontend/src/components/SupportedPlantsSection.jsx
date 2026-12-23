import { useState } from 'react'
import { usePreferences } from '../context/PreferencesContext'
import { SUPPORTED_CROPS } from '../data/supportedCrops'
import { getLandingCopy } from '../i18n/landingTranslations'
import Reveal from './motion/Reveal'

const CATEGORIES = ['All', 'Vegetable', 'Cereal Crop']

function getLocalizedCropName(plant, language) {
  if (language === 'hi' && plant.name_hi) return plant.name_hi
  if (language === 'bn' && plant.name_bn) return plant.name_bn
  return plant.name
}

/**
 * Grid of 10 supported agricultural plants and crops with category filter.
 */
function SupportedPlantsSection() {
  const [activeCategory, setActiveCategory] = useState('All')
  const { language } = usePreferences()
  const copy = getLandingCopy(language).plants

  const filteredPlants =
    activeCategory === 'All'
      ? SUPPORTED_CROPS
      : SUPPORTED_CROPS.filter((plant) => plant.category === activeCategory)

  return (
    <section
      id="supported-plants"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
    >
      <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <span className="inline-block rounded-full bg-[#DCFCE7] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#166534]">
            {copy.badge}
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#17231B] sm:text-4xl">
            {copy.title}
          </h2>
          <p className="mt-3 text-base text-[#17231B]/75">{copy.subtitle}</p>
        </div>

        <div
          role="group"
          aria-label="Filter supported plants by category"
          className="inline-flex rounded-xl border border-[#166534]/15 bg-white p-1 shadow-xs self-start"
        >
          {CATEGORIES.map((category) => {
            const selected = activeCategory === category
            const label =
              category === 'All'
                ? copy.all
                : category === 'Vegetable'
                  ? copy.vegetables
                  : copy.cereals
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`btn-snappy rounded-lg px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                  selected
                    ? 'bg-[#166534] text-white shadow-xs'
                    : 'text-[#17231B]/70 hover:text-[#166534]'
                }`}
              >
                {label}
              </button>
            )
          })}
        </div>
      </Reveal>

      <div className="mt-10 grid gap-5 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
        {filteredPlants.map((plant, idx) => {
          const displayName = getLocalizedCropName(plant, language)
          return (
            <article
              key={`${activeCategory}-${plant.name}`}
              style={{ '--stagger-delay': `${Math.min(idx * 45, 320)}ms` }}
              className="animate-card-pop group card-lift overflow-hidden rounded-2xl border border-[#166534]/12 bg-white shadow-sm hover:border-[#22C55E]/50 hover:shadow-lg"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#DCFCE7]/30">
                <img
                  src={plant.image}
                  alt={`${displayName} (${plant.botanical})`}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <span className="absolute top-2.5 left-2.5 rounded-full bg-white/92 px-2.5 py-0.5 text-[11px] font-semibold text-[#166534] shadow-xs backdrop-blur-xs">
                  {plant.category === 'Vegetable' ? copy.catVegetable : copy.catCereal}
                </span>
              </div>
              <div className="p-4">
                <h3 className="text-base font-bold text-[#17231B]">{displayName}</h3>
                <p className="mt-0.5 truncate text-xs italic text-[#17231B]/60">
                  {plant.botanical}
                </p>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default SupportedPlantsSection
