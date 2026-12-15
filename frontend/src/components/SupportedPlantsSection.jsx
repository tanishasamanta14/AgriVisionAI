import { useState } from 'react'
import brinjalImg from '../assets/images/brinjal.jpg'
import cabbageImg from '../assets/images/cabbage.jpg'
import cauliflowerImg from '../assets/images/cauliflower.jpg'
import chilliImg from '../assets/images/chilli.jpg'
import cornImg from '../assets/images/corn.jpg'
import cucumberImg from '../assets/images/cucumber.jpg'
import potatoImg from '../assets/images/potato.jpg'
import riceImg from '../assets/images/rice.jpg'
import tomatoImg from '../assets/images/tomato.jpg'
import wheatImg from '../assets/images/wheat.jpg'
import Reveal from './motion/Reveal'

const SUPPORTED_PLANTS = [
  {
    name: 'Tomato',
    botanical: 'Solanum lycopersicum',
    category: 'Vegetable',
    image: tomatoImg,
  },
  {
    name: 'Potato',
    botanical: 'Solanum tuberosum',
    category: 'Vegetable',
    image: potatoImg,
  },
  {
    name: 'Chilli',
    botanical: 'Capsicum annuum',
    category: 'Vegetable',
    image: chilliImg,
  },
  {
    name: 'Brinjal',
    botanical: 'Solanum melongena',
    category: 'Vegetable',
    image: brinjalImg,
  },
  {
    name: 'Cucumber',
    botanical: 'Cucumis sativus',
    category: 'Vegetable',
    image: cucumberImg,
  },
  {
    name: 'Cabbage',
    botanical: 'Brassica oleracea',
    category: 'Vegetable',
    image: cabbageImg,
  },
  {
    name: 'Cauliflower',
    botanical: 'Brassica oleracea var. botrytis',
    category: 'Vegetable',
    image: cauliflowerImg,
  },
  {
    name: 'Rice',
    botanical: 'Oryza sativa',
    category: 'Cereal Crop',
    image: riceImg,
  },
  {
    name: 'Wheat',
    botanical: 'Triticum aestivum',
    category: 'Cereal Crop',
    image: wheatImg,
  },
  {
    name: 'Corn',
    botanical: 'Zea mays',
    category: 'Cereal Crop',
    image: cornImg,
  },
]

const CATEGORIES = ['All', 'Vegetable', 'Cereal Crop']

/**
 * Grid of 10 supported agricultural plants and crops with category filter.
 */
function SupportedPlantsSection() {
  const [activeCategory, setActiveCategory] = useState('All')

  const filteredPlants =
    activeCategory === 'All'
      ? SUPPORTED_PLANTS
      : SUPPORTED_PLANTS.filter((plant) => plant.category === activeCategory)

  return (
    <section
      id="supported-plants"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
    >
      <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <span className="inline-block rounded-full bg-[#DCFCE7] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#166534]">
            Crop Coverage
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#17231B] sm:text-4xl">
            Supported Plants &amp; Crops
          </h2>
          <p className="mt-3 text-base text-[#17231B]/75">
            Dedicated disease recognition and agronomic care profiles for key vegetables
            and staple grain crops.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter supported plants by category"
          className="inline-flex rounded-xl border border-[#166534]/15 bg-white p-1 shadow-xs self-start"
        >
          {CATEGORIES.map((category) => {
            const selected = activeCategory === category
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
                {category === 'All' ? 'All (10)' : `${category}s`}
              </button>
            )
          })}
        </div>
      </Reveal>

      <div className="mt-10 grid gap-5 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
        {filteredPlants.map((plant, idx) => (
          <article
            key={`${activeCategory}-${plant.name}`}
            style={{ '--stagger-delay': `${Math.min(idx * 45, 320)}ms` }}
            className="animate-card-pop group card-lift overflow-hidden rounded-2xl border border-[#166534]/12 bg-white shadow-sm hover:border-[#22C55E]/50 hover:shadow-lg"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-[#DCFCE7]/30">
              <img
                src={plant.image}
                alt={`${plant.name} (${plant.botanical})`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
              <span className="absolute top-2.5 left-2.5 rounded-full bg-white/92 px-2.5 py-0.5 text-[11px] font-semibold text-[#166534] shadow-xs backdrop-blur-xs">
                {plant.category}
              </span>
            </div>
            <div className="p-4">
              <h3 className="text-base font-bold text-[#17231B]">{plant.name}</h3>
              <p className="mt-0.5 truncate text-xs italic text-[#17231B]/60">
                {plant.botanical}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export default SupportedPlantsSection
