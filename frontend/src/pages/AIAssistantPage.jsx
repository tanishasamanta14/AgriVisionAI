import { useState } from 'react'
import { Bot, Info, Send, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import PreviewBadge from '../components/dashboard/PreviewBadge'
import DashboardLayout from '../layouts/DashboardLayout'

const SAMPLE_PROMPTS = [
  'How do I prevent early blight on tomatoes?',
  'What watering schedule helps during high humidity?',
  'When should I apply neem-based preventive care?',
]

/**
 * AI Agricultural Assistant page (/ai-assistant).
 */
function AIAssistantPage({ apiStatus }) {
  const [question, setQuestion] = useState('')
  const [submittedNotice, setSubmittedNotice] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!question.trim()) return
    setSubmittedNotice(question.trim())
    setQuestion('')
  }

  return (
    <DashboardLayout
      title="AI Assistant"
      subtitle="Agricultural recommendation & preventive care workspace"
      apiStatus={apiStatus}
    >
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#166534]/10 pb-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
                <Bot className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-bold text-[#17231B]">
                  AgriVision AI Advisor
                </h2>
                <p className="text-xs text-[#17231B]/65">
                  Phase 8 AI Agricultural Recommendation integration
                </p>
              </div>
            </div>
            <PreviewBadge label="Model Integration Pending (Phase 8)" />
          </div>

          <div className="mt-5 rounded-2xl border border-[#166534]/12 bg-[#F8FAF7] p-5 flex items-start gap-3">
            <Info className="h-5 w-5 shrink-0 text-[#166534] mt-0.5" aria-hidden="true" />
            <p className="text-sm leading-relaxed text-[#17231B]/80">
              Live conversational agronomic guidance is scheduled for Phase 8. Once the
              FastAPI recommendation engine and disease models are connected, you will be
              able to ask crop-specific questions grounded in your latest scan history and
              local weather conditions.
            </p>
          </div>

          <div className="mt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#17231B]/60">
              Example Questions
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {SAMPLE_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => setQuestion(prompt)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#166534]/15 bg-white px-3.5 py-1.5 text-xs font-medium text-[#166534] hover:bg-[#DCFCE7]/50 cursor-pointer"
                >
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  <span>{prompt}</span>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 flex gap-3">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about leaf spots, irrigation, or crop care..."
              aria-label="Ask AI Assistant"
              className="flex-1 rounded-xl border border-[#166534]/20 bg-[#F8FAF7] px-4 py-3 text-sm text-[#17231B] focus:border-[#166534] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#166534] px-5 py-3 text-sm font-semibold text-white hover:bg-[#14532d] cursor-pointer"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Ask</span>
            </button>
          </form>

          {submittedNotice && (
            <div
              role="status"
              className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900"
            >
              <span className="font-bold">Queued Prompt:</span> “{submittedNotice}” — AI
              recommendation responses will activate after Phase 8 backend integration (no
              fake AI answers are generated).
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <Link
              to="/scan"
              className="text-xs font-semibold text-[#166534] hover:underline"
            >
              Go to Scan Plant →
            </Link>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default AIAssistantPage
