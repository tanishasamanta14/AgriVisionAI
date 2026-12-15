import { useEffect, useState } from 'react'
import { AlertTriangle, Bell, Check, Info } from 'lucide-react'
import DemoModeBanner from '../components/dashboard/DemoModeBanner'
import SupabaseConnectionBanner from '../components/dashboard/SupabaseConnectionBanner'
import Reveal from '../components/motion/Reveal'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { fetchNotifications, markNotificationRead } from '../services/api'

/**
 * Real-data Notifications page (/notifications) backed by /api/v1/notifications.
 */
function NotificationsPage({ backendSupabaseStatus }) {
  const { supabaseConfigured, accessToken, isDemoUser, authMode } = useAuth()
  const { notify } = useToast()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!accessToken) {
      setItems([])
      return
    }
    const controller = new AbortController()
    setLoading(true)
    setError('')
    fetchNotifications(accessToken, controller.signal)
      .then((rows) => setItems(Array.isArray(rows) ? rows : []))
      .catch((err) => {
        if (err.name === 'AbortError') return
        setError(err.detail || err.message || 'Failed to load notifications.')
      })
      .finally(() => setLoading(false))

    return () => controller.abort()
  }, [accessToken])

  const handleMarkRead = async (id) => {
    if (!accessToken) return
    const target = items.find((item) => item.id === id)
    try {
      const updated = await markNotificationRead(accessToken, id)
      setItems((prev) => prev.map((item) => (item.id === id ? updated : item)))
      notify({
        type: 'success',
        title: 'Notification marked read',
        message: target?.title || 'Status updated.',
      })
    } catch (err) {
      setError(err.detail || err.message || 'Unable to update notification.')
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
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

        {loading ? (
          <div className="space-y-3" aria-label="Loading notifications">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="flex items-start gap-4 rounded-2xl border border-[#166534]/10 bg-white p-5 shadow-xs"
              >
                <div className="skeleton-shimmer h-10 w-10 shrink-0 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton-shimmer h-4 w-48 rounded-lg" />
                  <div className="skeleton-shimmer h-3 w-full rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#166534]/25 bg-white p-12 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#166534]">
              <Bell className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-bold text-[#17231B]">No notifications yet</h2>
            <p className="mt-1.5 max-w-md mx-auto text-sm text-[#17231B]/65">
              Disease alerts and scan notifications will appear here when triggered by real
              plant scans or weather thresholds.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <Reveal
                key={item.id}
                variant="soft"
                className={`tile-interactive flex items-start justify-between gap-4 rounded-2xl border bg-white p-5 shadow-xs ${
                  item.is_read ? 'border-[#166534]/10 opacity-75' : 'border-[#22C55E]/40'
                }`}
              >
                <div className="flex items-start gap-4">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      item.severity === 'high' || item.severity === 'warning'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-[#DCFCE7] text-[#166534]'
                    }`}
                  >
                    {item.severity === 'high' || item.severity === 'warning' ? (
                      <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Info className="h-5 w-5" aria-hidden="true" />
                    )}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#17231B]">{item.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#17231B]/75">
                      {item.message}
                    </p>
                    <p className="mt-1 text-[11px] text-[#17231B]/55">
                      {new Date(item.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>

                {!item.is_read && (
                  <button
                    type="button"
                    onClick={() => handleMarkRead(item.id)}
                    className="btn-snappy inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#166534]/20 px-3 py-1.5 text-xs font-semibold text-[#166534] hover:bg-[#DCFCE7]/50 cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Mark Read</span>
                  </button>
                )}
              </Reveal>
            ))}
          </div>
        )}
      </div>
  )
}

export default NotificationsPage
