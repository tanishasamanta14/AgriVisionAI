import { useCallback, useEffect, useRef, useState } from 'react'
import {
  AlertTriangle,
  ArrowUpRight,
  Bell,
  Check,
  CheckCheck,
  Info,
  Trash2,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { usePreferences } from '../../context/PreferencesContext'
import { useToast } from '../../context/ToastContext'
import { localizeDomainText } from '../../i18n/translations'
import {
  clearAllNotifications,
  deleteNotification,
  markAllNotificationsRead,
  markNotificationRead,
} from '../../services/api'

/**
 * Determine the target route & short action label for a notification item.
 */
function resolveNotificationTarget(item, t) {
  if (item?.scan_id) {
    return {
      to: `/history?scan=${encodeURIComponent(item.scan_id)}`,
      label: t('notif.viewScan', 'View scan'),
    }
  }
  const text = `${item?.title || ''} ${item?.message || ''}`.toLowerCase()
  if (/weather|humid|rain|fungal|wind|forecast/.test(text)) {
    return { to: '/weather-risk', label: t('nav.weatherRisk', 'Weather & Risk') }
  }
  if (/recommend|advisor|treatment|spray|assistant/.test(text)) {
    return { to: '/ai-assistant', label: t('nav.aiAssistant', 'AI Crop Doctor') }
  }
  if (/plant|plot|crop|tomato|potato|chilli|brinjal|cucumber/.test(text)) {
    return { to: '/my-plants', label: t('nav.myPlants', 'My Plants') }
  }
  if (/profile|setting|location/.test(text)) {
    return { to: '/profile', label: t('nav.profile', 'Profile & Settings') }
  }
  return { to: '/dashboard', label: t('nav.dashboard', 'Dashboard') }
}

function formatTimestamp(isoString, language = 'en') {
  if (!isoString) return ''
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return ''
  const locale = language === 'hi' ? 'hi-IN' : language === 'bn' ? 'bn-IN' : undefined
  return date.toLocaleString(locale, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

/**
 * Unified top-bar Notification Center Pop-Up.
 * Shows an unread count badge on the bell, routes clicked notifications to their
 * destination, and supports Mark All Read, Clear All, and single-item delete.
 */
function NotificationPopover({
  notifications,
  unreadCount,
  accessToken,
  onNotificationUpdated,
  onAllMarkedRead,
  onNotificationDeleted,
  onAllCleared,
}) {
  const [open, setOpen] = useState(false)
  const [closing, setClosing] = useState(false)
  const [swingKey, setSwingKey] = useState(0)
  const [busyId, setBusyId] = useState('')
  const [bulkBusy, setBulkBusy] = useState(false)
  const containerRef = useRef(null)
  const closeTimerRef = useRef(null)
  const navigate = useNavigate()
  const { notify } = useToast()
  const { language, t } = usePreferences()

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

  const handleMarkRead = async (event, item) => {
    event.stopPropagation()
    if (!accessToken || item.is_read || busyId === item.id) return
    setBusyId(item.id)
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
    } finally {
      setBusyId('')
    }
  }

  const handleDeleteOne = async (event, item) => {
    event.stopPropagation()
    if (!accessToken || busyId === item.id) return
    setBusyId(item.id)
    try {
      await deleteNotification(accessToken, item.id)
      onNotificationDeleted(item.id)
      notify({
        type: 'info',
        title: 'Notification deleted',
        message: item.title,
      })
    } catch {
      notify({
        type: 'error',
        title: 'Delete failed',
        message: 'Could not delete notification.',
      })
    } finally {
      setBusyId('')
    }
  }

  const handleMarkAllRead = async () => {
    if (!accessToken || unreadCount === 0 || bulkBusy) return
    setBulkBusy(true)
    try {
      const updatedList = await markAllNotificationsRead(accessToken)
      onAllMarkedRead(Array.isArray(updatedList) ? updatedList : null)
      notify({
        type: 'success',
        title: 'All caught up',
        message: 'All notifications marked as read.',
      })
    } catch {
      notify({
        type: 'error',
        title: 'Update failed',
        message: 'Could not mark all notifications as read.',
      })
    } finally {
      setBulkBusy(false)
    }
  }

  const handleClearAll = async () => {
    if (!accessToken || notifications.length === 0 || bulkBusy) return
    setBulkBusy(true)
    try {
      await clearAllNotifications(accessToken)
      onAllCleared()
      notify({
        type: 'info',
        title: 'Notifications cleared',
        message: 'All notifications have been removed.',
      })
    } catch {
      notify({
        type: 'error',
        title: 'Clear failed',
        message: 'Could not clear notifications.',
      })
    } finally {
      setBulkBusy(false)
    }
  }

  const handleItemClick = (item) => {
    const target = resolveNotificationTarget(item, t)
    if (!item.is_read && accessToken) {
      markNotificationRead(accessToken, item.id)
        .then((updated) => onNotificationUpdated(updated))
        .catch(() => {})
    }
    closePopover()
    navigate(target.to)
  }

  const badgeText = unreadCount > 99 ? '99+' : String(unreadCount)

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={togglePopover}
        aria-expanded={open && !closing}
        aria-haspopup="dialog"
        aria-label={`${t('notif.title', 'Notifications')}${unreadCount > 0 ? ` (${unreadCount} ${t('notif.unread', 'unread')})` : ''}`}
        className={`btn-snappy relative flex h-10 w-10 items-center justify-center rounded-full border transition-colors cursor-pointer ${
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
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white shadow-xs"
          >
            {badgeText}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Notifications"
          data-closing={closing ? 'true' : undefined}
          className="popover-pop absolute right-0 mt-2.5 w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[#166534]/15 bg-white shadow-2xl shadow-[#17231B]/12 z-50"
        >
          <div className="border-b border-[#166534]/10 bg-[#F8FAF7]/85 px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#17231B]">
                  {t('notif.title', 'Notifications')}
                </span>
                {unreadCount > 0 ? (
                  <span className="rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-bold text-[#166534]">
                    {unreadCount} {t('notif.unread', 'unread')}
                  </span>
                ) : (
                  <span className="rounded-full bg-[#166534]/8 px-2 py-0.5 text-[10px] font-semibold text-[#17231B]/60">
                    {t('notif.allRead', 'All read')}
                  </span>
                )}
              </div>

              {notifications.length > 0 && accessToken && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    disabled={unreadCount === 0 || bulkBusy}
                    title={t('notif.markAllRead', 'Mark all read')}
                    className="btn-snappy inline-flex items-center gap-1 rounded-lg border border-[#166534]/15 bg-white px-2 py-1 text-[11px] font-semibold text-[#166534] hover:bg-[#DCFCE7]/60 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <CheckCheck className="h-3 w-3" aria-hidden="true" />
                    <span>{t('notif.markAllRead', 'Mark all read')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleClearAll}
                    disabled={bulkBusy}
                    title={t('notif.clearAll', 'Clear all')}
                    className="btn-snappy inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    <span>{t('notif.clearAll', 'Clear all')}</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto p-2.5 space-y-2">
            {notifications.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#166534]/15 bg-[#F8FAF7] px-4 py-8 text-center">
                <Bell className="mx-auto h-5 w-5 text-[#166534]/65" aria-hidden="true" />
                <p className="mt-2 text-xs font-semibold text-[#17231B]">
                  {t('notif.emptyTitle', 'No notifications yet')}
                </p>
                <p className="mt-0.5 text-[11px] text-[#17231B]/65">
                  {accessToken
                    ? t('notif.emptySub', 'Disease risk alerts and scan updates will appear here.')
                    : t('notif.signInSub', 'Sign in to receive live account alerts.')}
                </p>
              </div>
            ) : (
              notifications.map((item) => {
                const target = resolveNotificationTarget(item, t)
                const isHigh = item.severity === 'high' || item.severity === 'warning'
                const isBusy = busyId === item.id || bulkBusy
                const localizedTitle = localizeDomainText(item.title, language)
                const localizedMessage = localizeDomainText(item.message, language)

                return (
                  <div
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleItemClick(item)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        handleItemClick(item)
                      }
                    }}
                    className={`group tile-interactive flex items-start gap-2.5 rounded-xl border p-3 text-left cursor-pointer ${
                      item.is_read
                        ? 'border-[#166534]/10 bg-[#F8FAF7]/65 opacity-80 hover:opacity-100 hover:bg-white'
                        : 'border-[#22C55E]/35 bg-white hover:border-[#166534]/35'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                        isHigh
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-[#DCFCE7] text-[#166534]'
                      }`}
                    >
                      {isHigh ? (
                        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Info className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        {!item.is_read && (
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#22C55E]"
                          />
                        )}
                        <p className="truncate text-xs font-bold text-[#17231B] group-hover:text-[#166534]">
                          {localizedTitle}
                        </p>
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[#17231B]/70">
                        {localizedMessage}
                      </p>
                      <div className="mt-1.5 flex items-center justify-between gap-2 text-[10px]">
                        <span className="text-[#17231B]/50">
                          {formatTimestamp(item.created_at, language)}
                        </span>
                        <span className="inline-flex items-center gap-0.5 font-semibold text-[#166534]">
                          <span>{target.label}</span>
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </span>
                      </div>
                    </div>

                    {accessToken && (
                      <div className="flex shrink-0 flex-col gap-1.5">
                        {!item.is_read && (
                          <button
                            type="button"
                            onClick={(e) => handleMarkRead(e, item)}
                            disabled={isBusy}
                            aria-label={`Mark "${localizedTitle}" as read`}
                            title={t('notif.markAllRead', 'Mark as read')}
                            className="btn-snappy flex h-9 w-9 items-center justify-center rounded-lg border border-[#166534]/15 bg-[#F8FAF7] text-[#166534] hover:bg-[#DCFCE7] disabled:opacity-45 cursor-pointer"
                          >
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={(e) => handleDeleteOne(e, item)}
                          disabled={isBusy}
                          aria-label={`Delete "${localizedTitle}"`}
                          title="Delete notification"
                          className="btn-snappy flex h-9 w-9 items-center justify-center rounded-lg border border-transparent bg-[#F8FAF7] text-[#17231B]/50 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-45 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default NotificationPopover
