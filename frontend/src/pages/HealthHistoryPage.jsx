import { useEffect, useState } from 'react'
import { History, ScanLine } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import DemoModeBanner from '../components/dashboard/DemoModeBanner'
import ScanResultModal from '../components/dashboard/ScanResultModal'
import SupabaseConnectionBanner from '../components/dashboard/SupabaseConnectionBanner'
import { useAuth } from '../context/AuthContext'
import { fetchScans } from '../services/api'

const SEVERITIES = ['all', 'pending', 'healthy', 'low', 'moderate', 'high']

const SEVERITY_BADGE = {
  healthy: 'bg-[#DCFCE7] text-[#166534]',
  low: 'bg-[#DCFCE7] text-[#166534]',
  moderate: 'bg-amber-100 text-amber-800',
  high: 'bg-rose-100 text-rose-800',
  pending: 'bg-slate-100 text-slate-700',
}

/**
 * Real-data Plant Health History page (/history) backed by /api/v1/scans.
 */
function HealthHistoryPage({ backendSupabaseStatus }) {
  const { supabaseConfigured, accessToken, isDemoUser, authMode } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const initialSeverity = searchParams.get('severity')
  const [scans, setScans] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [severityFilter, setSeverityFilter] = useState(() =>
    SEVERITIES.includes(initialSeverity) ? initialSeverity : 'all'
  )
  const [selectedScan, setSelectedScan] = useState(null)

  const requestedScanId = searchParams.get('scan')

  useEffect(() => {
    const paramSeverity = searchParams.get('severity')
    if (paramSeverity && SEVERITIES.includes(paramSeverity)) {
      setSeverityFilter(paramSeverity)
    }
  }, [searchParams])

  useEffect(() => {
    if (!requestedScanId || scans.length === 0) return
    const match = scans.find((scan) => scan.id === requestedScanId)
    if (match) {
      setSelectedScan(match)
    }
  }, [requestedScanId, scans])

  const handleCloseScanModal = () => {
    setSelectedScan(null)
    if (searchParams.has('scan')) {
      const next = new URLSearchParams(searchParams)
      next.delete('scan')
      setSearchParams(next, { replace: true })
    }
  }

  useEffect(() => {
    if (!accessToken) {
      setScans([])
      return
    }
    const controller = new AbortController()
    setLoading(true)
    setError('')
    fetchScans(accessToken, controller.signal)
      .then((rows) => setScans(Array.isArray(rows) ? rows : []))
      .catch((err) => {
        if (err.name === 'AbortError') return
        setError(err.detail || err.message || 'Failed to load scan history.')
      })
      .finally(() => setLoading(false))

    return () => controller.abort()
  }, [accessToken])

  const filteredScans =
    severityFilter === 'all'
      ? scans
      : scans.filter((scan) => scan.overall_severity === severityFilter)

  return (
    <>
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

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {SEVERITIES.map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setSeverityFilter(sev)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold capitalize transition-colors cursor-pointer ${
                  severityFilter === sev
                    ? 'bg-[#166534] text-white'
                    : 'border border-[#166534]/15 bg-white text-[#17231B]/75 hover:bg-[#DCFCE7]/50'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>

          <Link
            to="/scan"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#166534] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#14532d]"
          >
            <ScanLine className="h-4 w-4" aria-hidden="true" />
            <span>New Plant Scan</span>
          </Link>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-xs space-y-3" aria-label="Loading scan history">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="skeleton-shimmer h-10 w-full rounded-xl" />
            ))}
          </div>
        ) : filteredScans.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#166534]/25 bg-white p-12 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#166534]">
              <History className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-bold text-[#17231B]">
              No scan records yet. Start by scanning your first plant.
            </h2>
            <p className="mt-1.5 text-sm text-[#17231B]/65">
              Every completed scan is saved to PostgreSQL and synced across web and mobile.
            </p>
            <Link
              to="/scan"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#166534] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#14532d]"
            >
              <ScanLine className="h-4 w-4" aria-hidden="true" />
              <span>Go to Scan Plant</span>
            </Link>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-xs overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#166534]/10 text-xs font-semibold uppercase tracking-wider text-[#17231B]/60">
                  <th className="py-3 pr-4">Plant</th>
                  <th className="py-3 pr-4">Result</th>
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 pr-4">Severity</th>
                  <th className="py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#166534]/10">
                {filteredScans.map((scan) => {
                  const conditionText =
                    scan.diseases?.[0]?.disease_name ||
                    (scan.model_status === 'awaiting_model'
                      ? 'Awaiting AI Model'
                      : scan.is_healthy
                        ? 'Healthy'
                        : 'Pending')
                  return (
                    <tr key={scan.id} className="hover:bg-[#F8FAF7]">
                      <td className="py-3.5 pr-4 font-semibold text-[#17231B]">
                        {scan.plant_name || scan.crop_identified || 'Unassigned Scan'}
                      </td>
                      <td className="py-3.5 pr-4 text-[#17231B]/80">{conditionText}</td>
                      <td className="py-3.5 pr-4 text-[#17231B]/70">
                        {new Date(scan.scanned_at).toLocaleString()}
                      </td>
                      <td className="py-3.5 pr-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                            SEVERITY_BADGE[scan.overall_severity] ||
                            'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {scan.overall_severity}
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
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ScanResultModal scan={selectedScan} onClose={handleCloseScanModal} />
    </>
  )
}

export default HealthHistoryPage
