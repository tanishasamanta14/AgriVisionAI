import { useState } from 'react'
import { AlertTriangle, Bell, Check, Info } from 'lucide-react'
import { Link } from 'react-router-dom'
import PreviewBadge from '../components/dashboard/PreviewBadge'
import { DEMO_NOTIFICATIONS } from '../data/dashboardPreviewData'
import DashboardLayout from '../layouts/DashboardLayout'

/**
 * Notifications page (/notifications).
 */
function NotificationsPage({ apiStatus }) {
  const [items, setItems] = useState(DEMO_NOTIFICATIONS)

  return (
    <DashboardLayout
      title="Notifications"
      subtitle="Crop alerts, scan updates, and weather advisories"
      apiStatus={apiStatus}
    >
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#166534]/12 bg-white p-5 shadow-xs">
          <PreviewBadge label="Sample Notification Feed" />
          {items.length > 0 && (
            <button
              type="button"
              onClick={() => setItems([])}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#166534]/20 px-3.5 py-2 text-xs font-semibold text-[#166534] hover:bg-[#DCFCE7]/50 cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Sample Alerts</span>
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#166534]/25 bg-white p-12 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#166534]">
              <Bell className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-bold text-[#17231B]">All caught up</h2>
            <p className="mt-1.5 max-w-md mx-auto text-sm text-[#17231B]/65">
              You have no pending alerts. Automated disease and weather notifications will
              appear here once real-time alerts are enabled.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setItems(DEMO_NOTIFICATIONS)}
                className="rounded-xl border border-[#166534]/20 px-4 py-2 text-sm font-semibold text-[#166534] hover:bg-[#DCFCE7]/50 cursor-pointer"
              >
                Restore Sample Alerts
              </button>
              <Link
                to="/dashboard"
                className="rounded-xl bg-[#166534] px-4 py-2 text-sm font-semibold text-white hover:bg-[#14532d]"
              >
                Back to Dashboard
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-4 rounded-2xl border border-[#166534]/12 bg-white p-5 shadow-xs"
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    item.type === 'warning'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-[#DCFCE7] text-[#166534]'
                  }`}
                >
                  {item.type === 'warning' ? (
                    <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Info className="h-5 w-5" aria-hidden="true" />
                  )}
                </span>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#17231B]">{item.title}</h3>
                    <span className="text-[11px] font-medium text-[#17231B]/55">
                      {item.time}
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-[#17231B]/75">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

export default NotificationsPage
