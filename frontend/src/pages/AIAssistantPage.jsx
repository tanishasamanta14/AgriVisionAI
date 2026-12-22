import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Bot,
  CheckCircle2,
  Droplets,
  Leaf,
  RotateCcw,
  Send,
  Sparkles,
  Sprout,
  User,
} from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import DemoModeBanner from '../components/dashboard/DemoModeBanner'
import SupabaseConnectionBanner from '../components/dashboard/SupabaseConnectionBanner'
import { useAuth } from '../context/AuthContext'
import { useFarmData } from '../context/FarmDataContext'
import { usePreferences } from '../context/PreferencesContext'
import { useToast } from '../context/ToastContext'
import { useWeather } from '../context/WeatherContext'
import { localizeDomainText } from '../i18n/translations'
import { sendAgronomistChat, updateRecommendationStatus } from '../services/api'

const CATEGORY_BADGE = {
  treatment: 'bg-rose-100 text-rose-700',
  weather_advisory: 'bg-amber-100 text-amber-800',
  preventive_care: 'bg-[#DCFCE7] text-[#166534]',
  irrigation: 'bg-sky-100 text-sky-700',
  monitoring: 'bg-[#ECFDF5] text-[#166534]',
}

/**
 * Farmer-First AI Crop Doctor Page (/ai-assistant).
 * Equal-height 2-column split: left interactive multilingual Gemini chat with animated
 * Thinking indicator & quick-tap starter pills; right tightly stacked Actionable Care Plan
 * (zero empty vertical voids!) with Today's Care Progress bar.
 */
function AIAssistantPage({ backendSupabaseStatus }) {
  const { supabaseConfigured, accessToken, isDemoUser, authMode } = useAuth()
  const {
    recommendations,
    recommendationsLoaded,
    chatMessages: messages,
    chatInteractionId: interactionId,
    chatModelUsed: modelUsed,
    loadingMap,
    errors,
    ensureRecommendations,
    setRecommendationsCache,
    setChatState,
    resetChatState,
  } = useFarmData()
  const { language, t } = usePreferences()
  const { weather } = useWeather()
  const { notify } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()

  const localizedStarters = [
    { icon: Sprout, text: t('ai.starter1', 'Which plant needs care first?') },
    { icon: Sparkles, text: t('ai.starter2', 'Best organic spray for blight?') },
    { icon: Droplets, text: t('ai.starter3', 'Should I water today?') },
    { icon: Leaf, text: t('ai.starter4', 'Signs of fungal leaf spots?') },
  ]

  const [chatError, setChatError] = useState('')
  const loadingRecs = Boolean(
    accessToken && !recommendationsLoaded && loadingMap.recommendations
  )
  const error = chatError || errors.recommendations || ''

  const [chatInput, setChatInput] = useState('')
  const [sending, setSending] = useState(false)
  const chatScrollRef = useRef(null)
  const handledPromptRef = useRef('')

  useEffect(() => {
    if (!accessToken) return
    ensureRecommendations()
  }, [accessToken, ensureRecommendations])

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight
    }
  }, [messages, sending])

  const buildWeatherSummary = useCallback(() => {
    if (!weather) return ''
    return `${weather.location}: ${weather.temperature_c}°C, ${weather.condition}, ${weather.humidity_pct}% humidity, ${weather.rainfall_probability_pct}% rain chance, ${weather.wind_kmh} km/h wind (${weather.risk_level})`
  }, [weather])

  const sendMessage = useCallback(
    async (rawText) => {
      const trimmed = rawText.trim()
      if (!trimmed || !accessToken || sending) return

      const userMsg = { id: `u-${Date.now()}`, role: 'user', content: trimmed }
      const historyPayload = messages
        .filter((m) => !m.isWelcome && m.content)
        .slice(-10)
        .map((m) => ({ role: m.role, content: m.content }))

      setChatState((prev) => ({ chatMessages: [...prev.chatMessages, userMsg] }))
      setChatInput('')
      setSending(true)
      setChatError('')

      try {
        const res = await sendAgronomistChat(accessToken, {
          message: trimmed,
          previous_interaction_id: interactionId,
          history: historyPayload,
          weather_summary: buildWeatherSummary(),
          language,
        })
        setChatState((prev) => ({
          chatInteractionId: res.interaction_id || null,
          chatModelUsed: res.model_used || prev.chatModelUsed,
          chatMessages: [
            ...prev.chatMessages,
            { id: `a-${Date.now()}`, role: 'assistant', content: res.reply },
          ],
        }))
      } catch (err) {
        const msg = err.detail || err.message || 'Could not reach AI Crop Doctor.'
        setChatError(msg)
        notify({ type: 'error', title: 'AI Crop Doctor error', message: msg })
      } finally {
        setSending(false)
      }
    },
    [accessToken, sending, messages, interactionId, buildWeatherSummary, language, notify, setChatState]
  )

  useEffect(() => {
    const promptParam = searchParams.get('prompt')
    if (promptParam && accessToken && handledPromptRef.current !== promptParam) {
      handledPromptRef.current = promptParam
      const next = new URLSearchParams(searchParams)
      next.delete('prompt')
      setSearchParams(next, { replace: true })
      sendMessage(promptParam)
    }
  }, [searchParams, accessToken, setSearchParams, sendMessage])

  const handleToggleRecommendation = async (item) => {
    if (!accessToken) return
    try {
      const updated = await updateRecommendationStatus(accessToken, item.id, !item.is_completed)
      setRecommendationsCache((prev) => prev.map((r) => (r.id === updated.id ? updated : r)))
      notify({
        type: 'success',
        title: updated.is_completed ? 'Task marked done' : 'Task reopened',
        message: updated.title,
      })
    } catch (err) {
      notify({
        type: 'error',
        title: 'Update failed',
        message: err.detail || err.message || 'Could not update care task.',
      })
    }
  }

  const handleNewChat = () => {
    resetChatState()
    setChatError('')
  }

  const visibleRecs = accessToken ? recommendations : []
  const completedCount = visibleRecs.filter((r) => r.is_completed).length
  const pendingCount = visibleRecs.length - completedCount
  const progressPct = visibleRecs.length > 0 ? Math.round((completedCount / visibleRecs.length) * 100) : 0

  return (
    <div className="mx-auto max-w-7xl space-y-5">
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
          className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800"
        >
          {error}
        </div>
      )}

      {/* Balanced Full-Height 2-Column Workspace */}
      <div className="grid gap-5 lg:grid-cols-12 items-stretch">
        {/* Left Column (7 cols): Interactive Gemini AI Crop Doctor Chat */}
        <section className="flex h-[620px] flex-col overflow-hidden rounded-3xl border border-[#166534]/12 bg-white shadow-xs lg:col-span-7 lg:h-[calc(100vh-11.5rem)] lg:min-h-[580px]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#166534]/10 px-5 py-4">
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#166534] text-[#86EFAC] shadow-xs">
                <Bot className="h-6 w-6" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-extrabold text-[#17231B]">
                    {t('ai.title', 'AgriVision AI Crop Doctor')}
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-bold text-[#166534]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E] animate-pulse" />
                    {modelUsed ? `Gemini • ${modelUsed}` : t('ai.geminiLive', 'Gemini Live')}
                  </span>
                </div>
                <p className="truncate text-xs text-[#17231B]/65">
                  {t('ai.subtitle', 'Sees your tracked plants, scan history & live farm weather')}
                </p>
              </div>
            </div>

            {messages.length > 1 && (
              <button
                type="button"
                onClick={handleNewChat}
                className="btn-snappy inline-flex items-center gap-1.5 rounded-xl border border-[#166534]/15 bg-[#F8FAF7] px-3 py-1.5 text-xs font-bold text-[#166534] hover:bg-[#DCFCE7]/60 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('ai.newChat', 'New Chat')}</span>
              </button>
            )}
          </div>

          {/* Messages Stream */}
          <div
            ref={chatScrollRef}
            className="flex-1 min-h-0 overflow-y-auto px-5 py-4 space-y-4 bg-[#F8FAF7]/55"
          >
            {messages.map((msg) => {
              const isUser = msg.role === 'user'
              const text = msg.isWelcome ? t('ai.welcome', '') : msg.content
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
                      <Bot className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap shadow-2xs ${
                      isUser
                        ? 'rounded-tr-sm bg-[#166534] text-white font-medium'
                        : 'rounded-tl-sm border border-[#166534]/12 bg-white text-[#17231B]'
                    }`}
                  >
                    {text}
                  </div>
                  {isUser && (
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#166534] text-white">
                      <User className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}
                </div>
              )
            })}

            {sending && (
              <div className="flex items-start gap-2.5 animate-card-pop" role="status" aria-live="polite">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
                  <Sparkles className="h-4 w-4 animate-pulse" aria-hidden="true" />
                </span>
                <div className="rounded-2xl rounded-tl-sm border border-[#22C55E]/35 bg-[#ECFDF5] px-4 py-3 shadow-2xs">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#166534] px-2.5 py-0.5 text-[11px] font-bold text-white">
                      <span>{t('ai.thinking', 'Thinking')}</span>
                      <span className="inline-flex items-center gap-0.5 ml-0.5">
                        <span className="thinking-dot h-1 w-1 rounded-full bg-[#86EFAC]" />
                        <span className="thinking-dot h-1 w-1 rounded-full bg-[#86EFAC]" />
                        <span className="thinking-dot h-1 w-1 rounded-full bg-[#86EFAC]" />
                      </span>
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#166534]/85">
                    {t('ai.thinkingSub', 'Checking your farm plots, scans & live weather...')}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Quick-Tap Starter Question Chips + Input Bar */}
          <div className="border-t border-[#166534]/10 bg-white px-5 py-4 space-y-3">
            <div className="flex flex-wrap gap-2">
              {localizedStarters.map((starter) => {
                const Icon = starter.icon
                return (
                  <button
                    key={starter.text}
                    type="button"
                    disabled={sending || !accessToken}
                    onClick={() => sendMessage(starter.text)}
                    className="btn-snappy inline-flex items-center gap-1.5 rounded-full border border-[#166534]/15 bg-[#F8FAF7] px-3 py-1.5 text-xs font-semibold text-[#17231B]/85 hover:border-[#166534]/35 hover:bg-[#DCFCE7]/50 cursor-pointer disabled:opacity-50"
                  >
                    <Icon className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
                    <span>{starter.text}</span>
                  </button>
                )
              })}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                sendMessage(chatInput)
              }}
              className="flex items-center gap-2.5"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                disabled={sending || !accessToken}
                placeholder={t(
                  'ai.placeholder',
                  'Ask about plant diseases, organic sprays, watering, or care...'
                )}
                className="flex-1 rounded-2xl border border-[#166534]/20 bg-[#F8FAF7] px-4 py-3 text-sm focus:border-[#166534] focus:bg-white focus:outline-none disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={sending || !chatInput.trim() || !accessToken}
                className="btn-snappy inline-flex items-center gap-2 rounded-2xl bg-[#166534] px-5 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-[#14532d] disabled:opacity-50 cursor-pointer"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{t('ai.send', 'Send')}</span>
              </button>
            </form>
          </div>
        </section>

        {/* Right Column (5 cols): Tightly Stacked Actionable Care Plan (Zero Empty Gaps!) */}
        <section className="flex h-[620px] flex-col overflow-hidden rounded-3xl border border-[#166534]/12 bg-white shadow-xs lg:col-span-5 lg:h-[calc(100vh-11.5rem)] lg:min-h-[580px]">
          <div className="border-b border-[#166534]/10 px-5 py-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-[#17231B]">
                {t('ai.carePlanTitle', 'Actionable Care Plan')}
              </h2>
              <span className="rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-extrabold text-[#166534]">
                {pendingCount} {t('ai.tasksLeft', 'Tasks Left')}
              </span>
            </div>

            {/* Compact Progress Bar */}
            {visibleRecs.length > 0 && (
              <div className="rounded-2xl bg-[#ECFDF5] px-3.5 py-2.5 border border-[#22C55E]/25">
                <div className="flex items-center justify-between text-xs font-bold text-[#166534] mb-1.5">
                  <span>{t('ai.progressLabel', "Today's Care Progress")}</span>
                  <span className="tabular-nums">
                    {completedCount} / {visibleRecs.length} {t('ai.completedToday', 'Completed')}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white">
                  <div
                    className="h-full rounded-full bg-[#166534] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Tightly Stacked Task Cards (space-y-3, natural top alignment) */}
          <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3">
            {loadingRecs ? (
              [1, 2, 3].map((n) => (
                <div key={n} className="h-24 rounded-2xl bg-[#F8FAF7] animate-pulse" />
              ))
            ) : visibleRecs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#166534]/20 bg-[#F8FAF7] p-8 text-center space-y-3">
                <p className="text-sm font-extrabold text-[#17231B]">
                  {t('ai.noTasksTitle', 'No care tasks yet')}
                </p>
                <p className="text-xs text-[#17231B]/65">
                  {t(
                    'ai.noTasksSub',
                    'Scan a plant leaf to automatically create your step-by-step care checklist here.'
                  )}
                </p>
                <Link
                  to="/scan"
                  className="btn-snappy inline-flex items-center gap-1.5 rounded-xl bg-[#166534] px-4 py-2 text-xs font-extrabold text-white"
                >
                  <span>{t('analytics.goToScan', 'Go to Scan Plant')}</span>
                </Link>
              </div>
            ) : (
              visibleRecs.map((item) => {
                const catClass = CATEGORY_BADGE[item.category] || CATEGORY_BADGE.monitoring
                const localizedTitle = localizeDomainText(item.title, language)
                const localizedDesc = localizeDomainText(item.description, language)
                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl border p-4 transition-all ${
                      item.is_completed
                        ? 'border-[#166534]/10 bg-[#F8FAF7]/70 opacity-75'
                        : 'border-[#166534]/12 bg-white shadow-2xs hover:border-[#166534]/25'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${catClass}`}
                        >
                          {t(
                            `cat.${item.category}`,
                            (item.category || 'care').replace(/_/g, ' ')
                          )}
                        </span>
                        <h3
                          className={`mt-1.5 text-sm font-extrabold text-[#17231B] ${
                            item.is_completed ? 'line-through text-[#17231B]/55' : ''
                          }`}
                        >
                          {localizedTitle}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#17231B]/75">
                          {localizedDesc}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleRecommendation(item)}
                        className={`btn-snappy inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold cursor-pointer ${
                          item.is_completed
                            ? 'bg-[#DCFCE7] text-[#166534]'
                            : 'border border-[#166534]/20 bg-[#F8FAF7] text-[#166534] hover:bg-[#166534] hover:text-white'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {item.is_completed
                            ? t('ai.done', 'Done')
                            : t('ai.markDone', 'Mark Done')}
                        </span>
                      </button>
                    </div>
                  </div>
                )
              })
            )}
          </div>

          <div className="border-t border-[#166534]/10 bg-[#F8FAF7] px-5 py-3 flex items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[#166534]">
              {completedCount} {t('ai.completedToday', 'Completed')}
            </span>
            <Link to="/history" className="font-bold text-[#166534] hover:underline">
              {t('ai.viewScanReports', 'View Scan Reports')} →
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}

export default AIAssistantPage
