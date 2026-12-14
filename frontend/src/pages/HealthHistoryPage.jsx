import { useState } from 'react'
import { History, ScanLine } from 'lucide-react'
import { Link } from 'react-router-dom'
import PreviewBadge from '../components/dashboard/PreviewBadge'
import ScanResultModal from '../components/dashboard/ScanResultModal'
import { DEMO_RECENT_SCANS } from '../data/dashboardPreviewData'
import DashboardLayout from '../layouts/DashboardLayout'

const SEVERITIES = ['All', 'Low', 'Moderate', 'High']

const SEVERITY_BADGE = {
  Low: 'bg-[#DCFCE7] text-[#166534]',
  Healthy: 'bg-[#DCFCE7] text-[#166534]',
  Moderate: 'bg-amber-100 text-amber-800',
  High: 'bg-rose-100 text-rose-800',
}

/**
 * Plant Health History page (/history).
 */
function HealthHistoryPage({ apiStatus }) {
  const [severityFilter, setSeverityFilter] = useState('All')
  const [selectedScan, setSelectedScan] = useState(null)

  const filteredScans =
    severityFilter === 'All'
      ? DEMO_RECENT_SCANS
      : DEMO_RECENT_SCANS.filter((scan) => scan.severity === severityFilter)

  return (
    <DashboardLayout
      title="Health History"
      subtitle="Synchronized plant scan timeline across Web & Mobile"
      apiStatus={apiStatus}
    >
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#166534]/12 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <PreviewBadge />
              <span className="text-xs font-medium text-[#17231B]/65">
                Persistent history activates with Supabase storage in Phase 10
              </span>
            </div>
          </div>
          <Link
            to="/scan"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#166534] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#14532d]"
          >
            <ScanLine className="h-4 w-4" aria-hidden="true" />
            <span>New Plant Scan</span>
          </Link>
        </div>

        <div className="flex flex-wrap gap-2">
          {SEVERITIES.map((sev) => (
            <button
              key={sev}
              type="button"
              onClick={() => setSeverityFilter(sev)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                severityFilter === sev
                  ? 'bg-[#166534] text-white'
                  : 'border border-[#166534]/15 bg-white text-[#17231B]/75 hover:bg-[#DCFCE7]/50'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>

        {filteredScans.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#166534]/25 bg-white p-12 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#166534]">
              <History className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-bold text-[#17231B]">
              No scan history in this filter
            </h2>
            <p className="mt-1.5 text-sm text-[#17231B]/65">
              Reset the severity filter or upload a leaf image on the Scan Plant page.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-xs overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#166534]/10 text-xs font-semibold uppercase tracking-wider text-[#17231B]/60">
                  <th className="py-3 pr-4">Plant</th>
                  <th className="py-3 pr-4">Condition</th>
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 pr-4">Severity</th>
                  <th className="py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#166534]/10">
                {filteredScans.map((scan) => (
                  <tr key={scan.id} className="hover:bg-[#F8FAF7]">
                    <td className="py-3.5 pr-4 font-semibold text-[#17231B]">
                      {scan.plantName}
                    </td>
                    <td className="py-3.5 pr-4 text-[#17231B]/80">{scan.diseaseName}</td>
                    <td className="py-3.5 pr-4 text-[#17231B]/70">{scan.scanDate}</td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          SEVERITY_BADGE[scan.severity] || 'bg-[#DCFCE7] text-[#166534]'
                        }`}
                      >
                        {scan.severity}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedScan(scan)}
                        className="rounded-lg border border-[#166534]/20 px-3 py-1.5 text-xs font-semibold text-[#166534] hover:bg-[#166534] hover:text-white cursor-pointer"
                      >
                        View Result
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ScanResultModal scan={selectedScan} onClose={() => setSelectedScan(null)} />
    </DashboardLayout>
  )
}

export default HealthHistoryPage
