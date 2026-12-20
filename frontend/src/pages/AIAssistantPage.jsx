import { useCallback, useEffect, useRef, useState } from 'react'
import { Bot, CheckCircle2, Info, RotateCcw, Send, Sparkles, User } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import DemoModeBanner from '../components/dashboard/DemoModeBanner'
import SupabaseConnectionBanner from '../components/dashboard/SupabaseConnectionBanner'
import { useAuth } from '../context/AuthContext'
import { usePreferences } from '../context/PreferencesContext'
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
 * Safely render inline **bold** segments without dangerouslySetInnerHTML.
 */
function renderInlineBold(text, keyPrefix) {
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={`${keyPrefix}-b-${idx}`} className="font-bold text-[#17231B]">
          {part.slice(2, -2)}
        </strong>
      )
    }
    return <span key={`${keyPrefix}-t-${idx}`}>{part}</span>
  })
}

/**
 * Safely format assistant replies with clean paragraphs and bullet lists.
 */
function FormattedMessage({ content, isUser }) {
  if (isUser) {
    return <span className="whitespace-pre-line">{content}</span>
  }

  const lines = String(content || '').split('\n')
  const blocks = []
  let bulletBuffer = []

  const flushBullets = (suffix) => {
    if (bulletBuffer.length === 0) return
    blocks.push(
      <ul key={`ul-${suffix}`} className="my-2 space-y-1.5 pl-4 list-disc marker:text-[#166534]">
        {bulletBuffer.map((item, idx) => (
          <li key={`li-${suffix}-${idx}`} className="leading-relaxed">
            {renderInlineBold(item, `li-${suffix}-${idx}`)}
          </li>
        ))}
      </ul>
    )
    bulletBuffer = []
  }

  lines.forEach((rawLine, idx) => {
    const trimmed = rawLine.trim()
    if (!trimmed) {
      flushBullets(idx)
      return
    }
    const bulletMatch = trimmed.match(/^[-*•]\s+(.*)$/)
    if (bulletMatch) {
      bulletBuffer.push(bulletMatch[1])
    } else {
      flushBullets(idx)
      blocks.push(
        <p key={`p-${idx}`} className={blocks.length > 0 ? 'mt-2 leading-relaxed' : 'leading-relaxed'}>
          {renderInlineBold(trimmed, `p-${idx}`)}
        </p>
      )
    }
  })
  flushBullets('end')

  return <div>{blocks}</div>
}

/**
 * Interactive Gemini AI Agronomist Chat & Actionable Recommendations Hub (/ai-assistant).
 */
function AIAssistantPage({ backendSupabaseStatus }) {
  const { supabaseConfigured, accessToken, isDemoUser, authMode } = useAuth()
  const { language, t } = usePreferences()
  const { weather } = useWeather()
  const { notify } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()

  const starterPrompts = [
    t('ai.starter1', STARTER_PROMPTS[0]),
    t('ai.starter2', STARTER_PROMPTS[1]),
    t('ai.starter3', STARTER_PROMPTS[2]),
    t('ai.starter4', STARTER_PROMPTS[3]),
  ]

  const [recommendations, setRecommendations] = useState([])
  const [loadedRecsToken, setLoadedRecsToken] = useState('')
  const [error, setError] = useState('')

  const loadingRecs = Boolean(accessToken && loadedRecsToken !== accessToken)

  // Interactive Gemini Chat state
  const [messages, setMessages] = useState([WELCOME_MESSAGE])
  const [chatInput, setChatInput] = useState('')
  const [sending, setSending] = useState(false)
  const [interactionId, setInteractionId] = useState(null)
  const [modelUsed, setModelUsed] = useState('')
  const chatScrollRef = useRef(null)
  const handledPromptRef = useRef('')

  useEffect(() => {
    if (!accessToken) return
    const controller = new AbortController()
    fetchRecommendations(accessToken, controller.signal)
      .then((rows) => {
        setRecommendations(Array.isArray(rows) ? rows : [])
        setError('')
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        setError(err.detail || err.message || 'Failed to load recommendations.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadedRecsToken(accessToken)
      })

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
          language,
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
    [accessToken, sending, messages, interactionId, buildWeatherSummary, language, notify]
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

      <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* Interactive Gemini Agronomist Chat */}
        <section className="lg:col-span-7 flex flex-col lg:h-[calc(100vh-11.5rem)] lg:min-h-[580px] rounded-2xl border border-[#166534]/12 bg-white shadow-xs overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#166534]/10 bg-[#F8FAF7]/80 px-5 py-4 shrink-0">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
                <Bot className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-[#17231B]">
                    {t('ai.title', 'AgriVision AI Agronomist')}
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
                <span>{t('ai.newChat', 'New Chat')}</span>
              </button>
            )}
          </div>

          <div
            ref={chatScrollRef}
            className="flex-1 min-h-[300px] overflow-y-auto p-5 space-y-4 bg-[#F8FAF7]/40"
          >
            {messages.map((msg) => {
              const isUser = msg.role === 'user'
              return (
                <div
                  key={msg.id}
                  className={`animate-card-pop flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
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
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                      isUser
                        ? 'bg-[#166534] text-white rounded-tr-sm'
                        : 'border border-[#166534]/12 bg-white text-[#17231B]/90 rounded-tl-sm shadow-2xs'
                    }`}
                  >
                    <FormattedMessage
                      content={msg.id === 'welcome' ? t('ai.welcome', msg.content) : msg.content}
                      isUser={isUser}
                    />
                  </div>
                </div>
              )
            })}

            {sending && (
              <div
                role="status"
                aria-live="polite"
                className="animate-card-pop flex items-start gap-3"
              >
                <span className="thinking-pill-glow flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
                  <Sparkles className="h-4 w-4 animate-pulse" aria-hidden="true" />
                </span>
                <div className="rounded-2xl rounded-tl-sm border border-[#22C55E]/30 bg-white px-4 py-3 shadow-xs space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-bold text-[#166534]">
                      <span>{t('ai.thinking', 'Thinking')}</span>
                      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
                        <span className="thinking-dot thinking-dot-1 h-1.5 w-1.5 rounded-full bg-[#166534]" />
                        <span className="thinking-dot thinking-dot-2 h-1.5 w-1.5 rounded-full bg-[#166534]" />
                        <span className="thinking-dot thinking-dot-3 h-1.5 w-1.5 rounded-full bg-[#166534]" />
                      </span>
                    </span>
                    <span className="text-[11px] font-medium text-[#17231B]/60">
                      {t('ai.thinkingSub', 'Checking your plants, scans & live weather...')}
                    </span>
                  </div>
                  <div className="flex gap-1.5">
                    <div className="skeleton-shimmer h-2 w-28 rounded-full" />
                    <div className="skeleton-shimmer h-2 w-16 rounded-full" />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-[#166534]/10 bg-white p-4 space-y-3 shrink-0">
            <div className="flex flex-wrap gap-1.5">
              {starterPrompts.map((prompt) => (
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
                placeholder={t(
                  'ai.placeholder',
                  'Ask about plant diseases, organic sprays, watering, or nutrient care...'
                )}
                aria-label="Ask AgriVision AI Agronomist"
                className="flex-1 resize-none rounded-xl border border-[#166534]/20 bg-[#F8FAF7] px-3.5 py-2.5 text-sm text-[#17231B] placeholder:text-[#17231B]/45 focus:border-[#166534] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending || !chatInput.trim() || !accessToken}
                className="btn-snappy inline-flex h-11 items-center gap-1.5 rounded-xl bg-[#166534] px-4 text-sm font-semibold text-white hover:bg-[#14532d] disabled:opacity-50 cursor-pointer"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">{t('ai.send', 'Send')}</span>
              </button>
            </form>
          </div>
        </section>

        {/* Saved Care Recommendations Checklist */}
        <section className="lg:col-span-5 flex flex-col lg:h-[calc(100vh-11.5rem)] lg:min-h-[580px] rounded-2xl border border-[#166534]/12 bg-white shadow-xs overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-[#166534]/10 bg-[#F8FAF7]/60 px-6 py-4 shrink-0">
            <div>
              <h2 className="text-base font-bold text-[#17231B]">
                {t('ai.carePlanTitle', 'Actionable Care Plan')}
              </h2>
              <p className="text-xs text-[#17231B]/65">
                Recommendations saved from your AI plant scans
              </p>
            </div>
            <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-bold text-[#166534]">
              {recommendations.filter((r) => !r.is_completed).length} active
            </span>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto p-5">
            {loadingRecs ? (
              <div className="space-y-3" aria-label="Loading recommendations">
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
              <div className="rounded-2xl border border-dashed border-[#166534]/20 bg-[#F8FAF7] p-8 text-center">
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
              <div className="space-y-3">
                {recommendations.map((item) => (
                  <div
                    key={item.id}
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
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

export default AIAssistantPage
