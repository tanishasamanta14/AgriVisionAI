import { useCallback, useEffect, useRef, useState } from 'react'
import { AlertTriangle, ArrowRight, Bell, Check, Info } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useToast } from '../../context/ToastContext'
import { markNotificationRead } from '../../services/api'

/**
 * Interactive Notification Bell Pop-Up panel in the Dashboard header.
 * Animates open/close cleanly with @starting-style and data-closing exit transitions.
 */
function NotificationPopover({
  notifications,
  unreadCount,
  accessToken,
  onNotificationUpdated,
}) {
  const [open, setOpen] = useState(false)
  const [closing, setClosing] = useState(false)
  const [swingKey, setSwingKey] = useState(0)
  const containerRef = useRef(null)
  const closeTimerRef = useRef(null)
  const { notify } = useToast()

  const closePopover = useCallback(() => {
    if (!open || closing) return
    setClosing(true)
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false)
      setClosing(false)
    }, 190)
  }, [open, closing])

  const togglePopover = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
    if (open && !closing) {
      closePopover()
    } else {
      setClosing(false)
      setOpen(true)
      setSwingKey((k) => k + 1)
    }
  }

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        closePopover()
      }
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closePopover()
    }
    document.addEventListener('mousedown', handleOutsideClick)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, closePopover])

  const handleMarkRead = async (item) => {
    if (!accessToken || item.is_read) return
    try {
      const updated = await markNotificationRead(accessToken, item.id)
      onNotificationUpdated(updated)
      notify({
        type: 'success',
        title: 'Marked as read',
        message: item.title,
      })
    } catch {
      notify({
        type: 'error',
        title: 'Update failed',
        message: 'Could not mark notification as read.',
      })
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={togglePopover}
        aria-expanded={open && !closing}
        aria-haspopup="dialog"
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
        className={`btn-snappy relative flex h-9 w-9 items-center justify-center rounded-full border transition-colors cursor-pointer ${
          open && !closing
            ? 'border-[#166534]/35 bg-[#DCFCE7] text-[#166534]'
            : 'border-[#166534]/12 bg-[#F8FAF7] text-[#17231B]/80 hover:bg-[#DCFCE7]/60 hover:text-[#166534]'
        }`}
      >
        <Bell
          key={swingKey}
          className={`h-4 w-4 ${swingKey > 0 ? 'animate-bell-swing' : ''}`}
          aria-hidden="true"
        />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-2 flex h-2 w-2">
            <span className="animate-status-ping absolute inline-flex h-full w-full rounded-full bg-rose-500" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Recent notifications"
          data-closing={closing ? 'true' : undefined}
          className="popover-pop absolute right-0 mt-2.5 w-[min(21rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[#166534]/15 bg-white shadow-2xl shadow-[#17231B]/12 z-50"
        >
          <div className="flex items-center justify-between border-b border-[#166534]/10 bg-[#F8FAF7]/80 px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#17231B]">Notifications</span>
              {unreadCount > 0 && (
                <span className="rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-bold text-[#166534]">
                  {unreadCount} new
                </span>
              )}
            </div>
            <Link
              to="/notifications"
              onClick={closePopover}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534] hover:underline"
            >
              <span>View all</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>

          <div className="max-h-72 overflow-y-auto p-2.5 space-y-2">
            {notifications.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#166534]/15 bg-[#F8FAF7] px-4 py-6 text-center">
                <Bell className="mx-auto h-5 w-5 text-[#166534]/65" aria-hidden="true" />
                <p className="mt-2 text-xs font-semibold text-[#17231B]">
                  You&apos;re all caught up
                </p>
                <p className="mt-0.5 text-[11px] text-[#17231B]/65">
                  {accessToken
                    ? 'Crop alerts and scan notices will pop up here.'
                    : 'Sign in to receive live account alerts.'}
                </p>
              </div>
            ) : (
              notifications.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className={`tile-interactive flex items-start gap-2.5 rounded-xl border p-2.5 ${
                    item.is_read
                      ? 'border-[#166534]/10 bg-[#F8FAF7]/60 opacity-75'
                      : 'border-[#22C55E]/30 bg-white'
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                      item.severity === 'high' || item.severity === 'warning'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-[#DCFCE7] text-[#166534]'
                    }`}
                  >
                    {item.severity === 'high' || item.severity === 'warning' ? (
                      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Info className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-[#17231B]">{item.title}</p>
                    <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[#17231B]/70">
                      {item.message}
                    </p>
                  </div>
                  {!item.is_read && accessToken && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(item)}
                      aria-label={`Mark "${item.title}" as read`}
                      title="Mark read"
                      className="btn-snappy shrink-0 rounded-lg border border-[#166534]/15 bg-[#F8FAF7] p-1.5 text-[#166534] hover:bg-[#DCFCE7] cursor-pointer"
                    >
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default NotificationPopover
