import { useEffect, useState } from 'react'
import { Bot, CheckCircle2, Info } from 'lucide-react'
import { Link } from 'react-router-dom'
import DemoModeBanner from '../components/dashboard/DemoModeBanner'
import SupabaseConnectionBanner from '../components/dashboard/SupabaseConnectionBanner'
import Reveal from '../components/motion/Reveal'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { fetchRecommendations, updateRecommendationStatus } from '../services/api'

/**
 * AI Agricultural Assistant & Recommendations page (/ai-assistant).
 * Connected strictly to persisted /api/v1/recommendations records.
 */
function AIAssistantPage({ backendSupabaseStatus }) {
  const { supabaseConfigured, accessToken, isDemoUser, authMode } = useAuth()
  const { notify } = useToast()
  const [recommendations, setRecommendations] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!accessToken) {
      setRecommendations([])
      return
    }
    const controller = new AbortController()
    setLoading(true)
    setError('')
    fetchRecommendations(accessToken, controller.signal)
      .then((rows) => setRecommendations(Array.isArray(rows) ? rows : []))
      .catch((err) => {
        if (err.name === 'AbortError') return
        setError(err.detail || err.message || 'Failed to load recommendations.')
      })
      .finally(() => setLoading(false))

    return () => controller.abort()
  }, [accessToken])

  const handleToggleComplete = async (item) => {
    if (!accessToken) return
    try {
      const updated = await updateRecommendationStatus(
        accessToken,
        item.id,
        !item.is_completed
      )
      setRecommendations((prev) =>
        prev.map((rec) => (rec.id === item.id ? updated : rec))
      )
      notify({
        type: 'success',
        title: updated.is_completed ? 'Action completed' : 'Marked pending',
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

        <div className="rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-3 border-b border-[#166534]/10 pb-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
              <Bot className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[#17231B]">
                AgriVision AI Advisor
              </h2>
              <p className="text-xs text-[#17231B]/65">
                Recommendations are persisted only when backed by confirmed scan detections.
              </p>
            </div>
          </div>

          {loading ? (
            <div className="mt-5 space-y-3" aria-label="Loading recommendations">
              {[0, 1].map((idx) => (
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
              <p className="mt-3 text-base font-bold text-[#17231B]">
                AI analysis will become available after model integration.
              </p>
              <p className="mt-1.5 max-w-md mx-auto text-xs leading-relaxed text-[#17231B]/70">
                No disease-specific recommendations are generated without a confirmed AI
                detection result from your scans.
              </p>
              <Link
                to="/scan"
                className="mt-5 inline-flex items-center rounded-xl bg-[#166534] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14532d]"
              >
                Go to Scan Plant
              </Link>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {recommendations.map((item) => (
                <Reveal
                  key={item.id}
                  variant="soft"
                  className="tile-interactive flex items-start justify-between gap-4 rounded-xl border border-[#166534]/12 bg-[#F8FAF7] p-4 hover:border-[#22C55E]/40 hover:bg-white"
                >
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#166534]">
                      {item.category.replace('_', ' ')}
                    </span>
                    <h3 className="mt-0.5 text-sm font-bold text-[#17231B]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#17231B]/75">
                      {item.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleComplete(item)}
                    className={`inline-flex shrink-0 items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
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
        </div>
      </div>
  )
}

export default AIAssistantPage
