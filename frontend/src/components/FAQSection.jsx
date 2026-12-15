import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import Reveal from './motion/Reveal'

const FAQS = [
  {
    question: 'How does plant disease detection work?',
    answer:
      'You upload a clear photograph of a plant or leaf. AgriVision AI runs computer vision models to identify the crop species, detect potential disease symptoms, estimate severity, and pair those findings with practical care recommendations.',
  },
  {
    question: 'Which vegetables are supported?',
    answer:
      'Our core launch scope covers Tomato, Potato, Chilli, Brinjal (Eggplant), Cucumber, Cabbage, and Cauliflower, alongside staple cereal crops including Rice, Wheat, and Corn.',
  },
  {
    question: 'How accurate is the AI?',
    answer:
      'AgriVision AI combines object detection (YOLO) and deep image classification models (EfficientNet / MobileNet) trained on curated agricultural datasets. Model accuracy depends on image clarity, lighting, and visible leaf symptoms, and published benchmarks will accompany model release.',
  },
  {
    question: 'Can I monitor multiple plants?',
    answer:
      'Yes. You will be able to organize scan history across multiple crops and plots, review past detections, and track plant health progress over time from both the web app and upcoming mobile app.',
  },
  {
    question: 'Is the platform free?',
    answer:
      'Core plant identification and disease screening features are being designed for accessible everyday use by farmers and growers, with optional advanced analytics planned as the platform expands.',
  },
]

/**
 * Accessible FAQ accordion section.
 */
function FAQSection() {
  const [openIndex, setOpenIndex] = useState(0)

  const toggleIndex = (idx) => {
    setOpenIndex((prev) => (prev === idx ? -1 : idx))
  }

  return (
    <section id="faq" className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <Reveal className="text-center">
        <span className="inline-block rounded-full bg-[#DCFCE7] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#166534]">
          FAQ
        </span>
        <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#17231B] sm:text-4xl">
          Frequently Asked Questions
        </h2>
        <p className="mt-3 text-base text-[#17231B]/75">
          Answers to common questions about AgriVision AI’s capabilities and crop coverage.
        </p>
      </Reveal>

      <div className="mt-10 space-y-3">
        {FAQS.map((item, idx) => {
          const isOpen = openIndex === idx
          return (
            <Reveal
              key={item.question}
              variant="up"
              delay={idx * 55}
              className="overflow-hidden rounded-2xl border border-[#166534]/12 bg-white shadow-xs transition-all duration-200 hover:border-[#22C55E]/40"
            >
              <button
                type="button"
                onClick={() => toggleIndex(idx)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-[#DCFCE7]/25 cursor-pointer"
              >
                <span className="text-base font-semibold text-[#17231B]">
                  {item.question}
                </span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-[#166534] transition-transform duration-300 ease-out ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              <div
                className="accordion-panel"
                data-open={isOpen ? 'true' : 'false'}
                aria-hidden={!isOpen}
                inert={!isOpen || undefined}
              >
                <div className="border-t border-[#166534]/10 px-6 py-4 text-sm leading-relaxed text-[#17231B]/75">
                  {item.answer}
                </div>
              </div>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}

export default FAQSection
