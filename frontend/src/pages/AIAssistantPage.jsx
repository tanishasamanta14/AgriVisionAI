import { useCallback, useEffect, useRef, useState } from 'react'
import { Bot, CheckCircle2, Info, Loader2, RotateCcw, Send, Sparkles, User } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import DemoModeBanner from '../components/dashboard/DemoModeBanner'
import SupabaseConnectionBanner from '../components/dashboard/SupabaseConnectionBanner'
import Reveal from '../components/motion/Reveal'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useWeather } from '../context/WeatherContext'
import {
  fetchRecommendations,
  sendAgronomistChat,
  updateRecommendationStatus,
} from '../services/api'

const STARTER_PROMPTS = [
  'Which of my tracked plants needs attention first?',
  'Suggest an organic spray schedule for early & late blight.',
  'How should I adjust watering based on today’s weather?',
  'What are early warning signs of fungal leaf spot?',
]

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Hello! I am your AgriVision AI Agronomist powered by Gemini. I can see your tracked plants, recent scan diagnoses, and local weather risk — ask me anything about treatment plans, organic sprays, irrigation, or crop care.',
}

/**
 * Interactive Gemini AI Agronomist Chat & Actionable Recommendations Hub (/ai-assistant).
 */
function AIAssistantPage({ backendSupabaseStatus }) {
  const { supabaseConfigured, accessToken, isDemoUser, authMode } = useAuth()
  const { weather } = useWeather()
  const { notify } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()

  const [recommendations, setRecommendations] = useState([])
  const [loadingRecs, setLoadingRecs] = useState(false)
  const [error, setError] = useState('')

  // Interactive Gemini Chat state
  const [messages, setMessages] = useState([WELCOME_MESSAGE])
  const [chatInput, setChatInput] = useState('')
  const [sending, setSending] = useState(false)
  const [interactionId, setInteractionId] = useState(null)
  const [modelUsed, setModelUsed] = useState('')
  const chatScrollRef = useRef(null)
  const handledPromptRef = useRef('')

  useEffect(() => {
    if (!accessToken) {
      setRecommendations([])
      return
    }
    const controller = new AbortController()
    setLoadingRecs(true)
    setError('')
    fetchRecommendations(accessToken, controller.signal)
      .then((rows) => setRecommendations(Array.isArray(rows) ? rows : []))
      .catch((err) => {
        if (err.name === 'AbortError') return
        setError(err.detail || err.message || 'Failed to load recommendations.')
      })
      .finally(() => setLoadingRecs(false))

    return () => controller.abort()
  }, [accessToken])

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight
    }
  }, [messages, sending])

  const buildWeatherSummary = useCallback(() => {
    if (!weather) return ''
    return `${weather.location}: ${weather.temperature_c}°C, ${weather.condition}, ${weather.humidity_pct}% humidity, ${weather.rainfall_probability_pct}% 24h rain chance, ${weather.wind_kmh} km/h wind (${weather.risk_level})`
  }, [weather])

  const sendMessage = useCallback(
    async (rawText) => {
      const trimmed = rawText.trim()
      if (!trimmed || !accessToken || sending) return

      const userTurn = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: trimmed,
      }
      const nextHistory = messages
        .filter((m) => m.id !== 'welcome')
        .map(({ role, content }) => ({ role, content }))

      setMessages((prev) => [...prev, userTurn])
      setChatInput('')
      setSending(true)
      setError('')

      try {
        const res = await sendAgronomistChat(accessToken, {
          message: trimmed,
          previous_interaction_id: interactionId,
          history: nextHistory,
          weather_summary: buildWeatherSummary(),
        })
        setInteractionId(res.interaction_id || null)
        setModelUsed(res.model_used || '')
        setMessages((prev) => [
          ...prev,
          {
            id: `ai-${Date.now()}`,
            role: 'assistant',
            content: res.reply,
          },
        ])
      } catch (err) {
        const msg = err.detail || err.message || 'Unable to reach Gemini AI Agronomist.'
        setError(msg)
        notify({ type: 'error', title: 'Chat failed', message: msg })
      } finally {
        setSending(false)
      }
    },
    [accessToken, sending, messages, interactionId, buildWeatherSummary, notify]
  )

  useEffect(() => {
    const incomingPrompt = searchParams.get('prompt')
    if (incomingPrompt && accessToken && handledPromptRef.current !== incomingPrompt) {
      handledPromptRef.current = incomingPrompt
      setSearchParams({}, { replace: true })
      sendMessage(incomingPrompt)
    }
  }, [searchParams, accessToken, setSearchParams, sendMessage])

  const handleChatSubmit = (event) => {
    event.preventDefault()
    sendMessage(chatInput)
  }

  const handleResetChat = () => {
    setMessages([WELCOME_MESSAGE])
    setInteractionId(null)
    setError('')
  }

  const handleToggleComplete = async (item) => {
    if (!accessToken) return
    try {
      const updated = await updateRecommendationStatus(
        accessToken,
        item.id,
        !item.is_completed
      )
      setRecommendations((prev) =>
        prev.map((row) => (row.id === updated.id ? updated : row))
      )
      notify({
        type: 'success',
        title: updated.is_completed ? 'Task completed' : 'Marked pending',
        message: item.title,
      })
    } catch (err) {
      setError(err.detail || err.message || 'Unable to update recommendation.')
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <DemoModeBanner isDemoUser={isDemoUser} authMode={authMode} />

      <SupabaseConnectionBanner
        supabaseConfigured={supabaseConfigured}
        isAuthenticated={Boolean(accessToken)}
        backendSupabaseStatus={backendSupabaseStatus}
        isDemoUser={isDemoUser}
      />

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Interactive Gemini Agronomist Chat */}
        <section className="lg:col-span-7 flex flex-col rounded-2xl border border-[#166534]/12 bg-white shadow-xs overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#166534]/10 bg-[#F8FAF7]/80 px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
                <Bot className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-[#17231B]">
                    AgriVision AI Agronomist
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-bold text-[#166534]">
                    <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                    Gemini Live
                  </span>
                </div>
                <p className="text-xs text-[#17231B]/65">
                  Grounded in your tracked plants, scan history, and live local weather
                  {modelUsed ? ` • ${modelUsed}` : ''}
                </p>
              </div>
            </div>

            {messages.length > 1 && (
              <button
                type="button"
                onClick={handleResetChat}
                disabled={sending}
                className="btn-snappy inline-flex items-center gap-1.5 rounded-xl border border-[#166534]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#166534] hover:bg-[#DCFCE7]/50 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>New Chat</span>
              </button>
            )}
          </div>

          <div
            ref={chatScrollRef}
            className="flex-1 min-h-[340px] max-h-[480px] overflow-y-auto p-5 space-y-4 bg-[#F8FAF7]/40"
          >
            {messages.map((msg) => {
              const isUser = msg.role === 'user'
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                      isUser
                        ? 'bg-[#166534] text-white'
                        : 'bg-[#DCFCE7] text-[#166534]'
                    }`}
                  >
                    {isUser ? (
                      <User className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Bot className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                      isUser
                        ? 'bg-[#166534] text-white rounded-tr-sm'
                        : 'border border-[#166534]/12 bg-white text-[#17231B]/90 rounded-tl-sm shadow-2xs'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              )
            })}

            {sending && (
              <div className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
                  <Bot className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm border border-[#166534]/12 bg-white px-4 py-3 text-xs font-medium text-[#166534] shadow-2xs">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>Analyzing your farm context...</span>
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-[#166534]/10 bg-white p-4 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={sending || !accessToken}
                  onClick={() => sendMessage(prompt)}
                  className="btn-snappy rounded-full border border-[#166534]/15 bg-[#F8FAF7] px-3 py-1 text-[11px] font-medium text-[#17231B]/80 hover:border-[#166534]/35 hover:bg-[#DCFCE7]/50 hover:text-[#166534] disabled:opacity-50 cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <form onSubmit={handleChatSubmit} className="flex items-end gap-2.5">
              <textarea
                rows={2}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    sendMessage(chatInput)
                  }
                }}
                placeholder="Ask about plant diseases, organic sprays, watering, or nutrient care..."
                aria-label="Ask AgriVision AI Agronomist"
                className="flex-1 resize-none rounded-xl border border-[#166534]/20 bg-[#F8FAF7] px-3.5 py-2.5 text-sm text-[#17231B] placeholder:text-[#17231B]/45 focus:border-[#166534] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending || !chatInput.trim() || !accessToken}
                className="btn-snappy inline-flex h-11 items-center gap-1.5 rounded-xl bg-[#166534] px-4 text-sm font-semibold text-white hover:bg-[#14532d] disabled:opacity-50 cursor-pointer"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          </div>
        </section>

        {/* Saved Care Recommendations Checklist */}
        <section className="lg:col-span-5 rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-xs flex flex-col">
          <div className="flex items-center justify-between gap-2 border-b border-[#166534]/10 pb-4">
            <div>
              <h2 className="text-base font-bold text-[#17231B]">
                Actionable Care Plan
              </h2>
              <p className="text-xs text-[#17231B]/65">
                Recommendations saved from your AI plant scans
              </p>
            </div>
            <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-bold text-[#166534]">
              {recommendations.filter((r) => !r.is_completed).length} active
            </span>
          </div>

          {loadingRecs ? (
            <div className="mt-5 space-y-3" aria-label="Loading recommendations">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#166534]/10 bg-[#F8FAF7] p-4 space-y-2"
                >
                  <div className="skeleton-shimmer h-3 w-24 rounded-full" />
                  <div className="skeleton-shimmer h-4 w-2/3 rounded-lg" />
                  <div className="skeleton-shimmer h-3 w-full rounded-lg" />
                </div>
              ))}
            </div>
          ) : recommendations.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-[#166534]/20 bg-[#F8FAF7] p-8 text-center">
              <Info className="mx-auto h-6 w-6 text-[#166534]" aria-hidden="true" />
              <p className="mt-3 text-sm font-bold text-[#17231B]">
                No saved scan recommendations yet
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#17231B]/70">
                Scan a plant leaf with Gemini Vision AI to automatically generate and track care steps here.
              </p>
              <Link
                to="/scan"
                className="btn-snappy mt-5 inline-flex items-center rounded-xl bg-[#166534] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14532d]"
              >
                Go to Scan Plant
              </Link>
            </div>
          ) : (
            <div className="mt-4 flex-1 max-h-[540px] overflow-y-auto pr-1 space-y-3">
              {recommendations.map((item) => (
                <Reveal
                  key={item.id}
                  variant="soft"
                  className="tile-interactive flex items-start justify-between gap-3 rounded-xl border border-[#166534]/12 bg-[#F8FAF7] p-4 hover:border-[#22C55E]/40 hover:bg-white"
                >
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#166534]">
                      {item.category.replace('_', ' ')}
                    </span>
                    <h3
                      className={`mt-0.5 text-sm font-bold ${
                        item.is_completed
                          ? 'line-through text-[#17231B]/50'
                          : 'text-[#17231B]'
                      }`}
                    >
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#17231B]/75">
                      {item.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleComplete(item)}
                    className={`btn-snappy inline-flex shrink-0 items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                      item.is_completed
                        ? 'bg-[#DCFCE7] text-[#166534]'
                        : 'border border-[#166534]/20 bg-white text-[#17231B]'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{item.is_completed ? 'Done' : 'Mark Done'}</span>
                  </button>
                </Reveal>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default AIAssistantPage
