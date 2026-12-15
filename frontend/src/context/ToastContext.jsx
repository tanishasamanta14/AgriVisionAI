import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react'

const ToastContext = createContext(null)

const TOAST_STYLES = {
  success: {
    icon: CheckCircle2,
    ring: 'border-[#22C55E]/35 bg-white',
    badge: 'bg-[#DCFCE7] text-[#166534]',
    bar: 'bg-[#22C55E]',
  },
  info: {
    icon: Info,
    ring: 'border-[#166534]/20 bg-white',
    badge: 'bg-[#DCFCE7] text-[#166534]',
    bar: 'bg-[#166534]',
  },
  warning: {
    icon: AlertTriangle,
    ring: 'border-amber-300/70 bg-white',
    badge: 'bg-amber-100 text-amber-800',
    bar: 'bg-amber-500',
  },
  error: {
    icon: XCircle,
    ring: 'border-rose-300/70 bg-white',
    badge: 'bg-rose-100 text-rose-700',
    bar: 'bg-rose-500',
  },
}

function ToastCard({ toast, onRequestClose }) {
  const pausedRef = useRef(false)
  const remainingRef = useRef(toast.duration)
  const startedAtRef = useRef(0)
  const timerRef = useRef(null)

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const scheduleDismiss = useCallback(() => {
    clearTimer()
    if (!toast.duration || toast.closing) return
    startedAtRef.current = Date.now()
    timerRef.current = window.setTimeout(() => {
      if (!pausedRef.current) {
        onRequestClose(toast.id)
      }
    }, Math.max(250, remainingRef.current))
  }, [clearTimer, onRequestClose, toast.closing, toast.duration, toast.id])

  useEffect(() => {
    scheduleDismiss()
    return clearTimer
  }, [scheduleDismiss, clearTimer])

  const handlePause = () => {
    if (pausedRef.current) return
    pausedRef.current = true
    const elapsed = Date.now() - startedAtRef.current
    remainingRef.current = Math.max(250, remainingRef.current - elapsed)
    clearTimer()
  }

  const handleResume = () => {
    if (!pausedRef.current) return
    pausedRef.current = false
    scheduleDismiss()
  }

  const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info
  const Icon = style.icon

  return (
    <div
      data-closing={toast.closing ? 'true' : undefined}
      onMouseEnter={handlePause}
      onMouseLeave={handleResume}
      onFocus={handlePause}
      onBlur={handleResume}
      style={{ '--toast-duration': `${toast.duration}ms` }}
      className={`toast-item pointer-events-auto relative overflow-hidden rounded-2xl border ${style.ring} p-3.5 shadow-xl shadow-[#17231B]/12`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${style.badge}`}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1 pr-1">
          {toast.title && (
            <p className="text-xs font-bold text-[#17231B] leading-snug">{toast.title}</p>
          )}
          <p className="mt-0.5 text-xs leading-relaxed text-[#17231B]/75">
            {toast.message}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onRequestClose(toast.id)}
          aria-label="Close notification"
          className="btn-snappy rounded-lg p-1 text-[#17231B]/50 hover:bg-[#F8FAF7] hover:text-[#17231B] cursor-pointer"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {toast.duration > 0 && !toast.closing && (
        <div
          aria-hidden="true"
          className="mt-2.5 h-0.5 w-full overflow-hidden rounded-full bg-[#166534]/8"
        >
          <div className={`toast-progress-bar h-full w-full ${style.bar}`} />
        </div>
      )}
    </div>
  )
}

/**
 * Accessible stackable toast notification provider.
 * Uses document.ariaNotify when available, with a pre-mounted aria-live fallback region.
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const [liveAnnouncement, setLiveAnnouncement] = useState('')
  const idCounterRef = useRef(0)

  const dismissToast = useCallback((id) => {
    setToasts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, closing: true } : item))
    )
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id))
    }, 230)
  }, [])

  const notify = useCallback(
    ({ title = '', message, type = 'info', duration = 4200 }) => {
      if (!message) return
      idCounterRef.current += 1
      const id = `toast-${idCounterRef.current}`
      const spokenText = title ? `${title}. ${message}` : message

      if (typeof document !== 'undefined' && typeof document.ariaNotify === 'function') {
        document.ariaNotify(spokenText)
      } else {
        setLiveAnnouncement('')
        window.requestAnimationFrame(() => setLiveAnnouncement(spokenText))
      }

      setToasts((prev) => [
        ...prev.slice(-3),
        { id, title, message, type, duration, closing: false },
      ])
    },
    []
  )

  return (
    <ToastContext.Provider value={{ notify, dismissToast }}>
      {children}

      {/* Pre-mounted fallback screen-reader live region when ariaNotify() is unavailable */}
      <p className="sr-only">Notification announcements</p>
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {liveAnnouncement}
      </div>

      {/* Consistent toast stack region */}
      <div
        role="region"
        aria-label="Notifications"
        className="pointer-events-none fixed right-4 bottom-4 z-[60] flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2.5"
      >
        {toasts.map((toast) => (
          <ToastCard key={toast.id} toast={toast} onRequestClose={dismissToast} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    return {
      notify: () => {},
      dismissToast: () => {},
    }
  }
  return ctx
}
