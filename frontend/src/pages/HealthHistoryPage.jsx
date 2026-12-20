import { useEffect, useMemo, useState } from 'react'
import { Download, History, Printer, RotateCcw, ScanLine, Search } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import DemoModeBanner from '../components/dashboard/DemoModeBanner'
import ScanResultModal from '../components/dashboard/ScanResultModal'
import SupabaseConnectionBanner from '../components/dashboard/SupabaseConnectionBanner'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { fetchScans } from '../services/api'

const SEVERITIES = ['all', 'pending', 'healthy', 'low', 'moderate', 'high']

const DATE_RANGES = [
  { label: 'All Time', value: 'all' },
  { label: 'Last 7 Days', value: '7' },
  { label: 'Last 30 Days', value: '30' },
  { label: 'Last 90 Days', value: '90' },
]

const SEVERITY_BADGE = {
  healthy: 'bg-[#DCFCE7] text-[#166534]',
  low: 'bg-[#DCFCE7] text-[#166534]',
  moderate: 'bg-amber-100 text-amber-800',
  high: 'bg-rose-100 text-rose-800',
  pending: 'bg-slate-100 text-slate-700',
}

function escapeCsvCell(value) {
  const str = String(value ?? '')
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

function getConditionLabel(scan) {
  return (
    scan.diseases?.[0]?.disease_name ||
    (scan.model_status === 'awaiting_model'
      ? 'Awaiting AI Model'
      : scan.is_healthy
        ? 'Healthy'
        : 'Pending')
  )
}

/**
 * Real-data Plant Health History page (/history) backed by /api/v1/scans.
 * Supports crop/severity/date filtering, CSV export, and print-friendly PDF reports.
 */
function HealthHistoryPage({ backendSupabaseStatus }) {
  const { supabaseConfigured, accessToken, profile, user, isDemoUser, authMode } = useAuth()
  const { notify } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()

  const [scans, setScans] = useState([])
  const [loadedToken, setLoadedToken] = useState('')
  const [error, setError] = useState('')
  const [cropFilter, setCropFilter] = useState('all')
  const [dateRange, setDateRange] = useState('all')
  const [nowMs, setNowMs] = useState(() => Date.now())
  const [reportGeneratedAt, setReportGeneratedAt] = useState(() => new Date().toLocaleString())
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedScan, setSelectedScan] = useState(null)

  const paramSeverity = searchParams.get('severity')
  const severityFilter = SEVERITIES.includes(paramSeverity) ? paramSeverity : 'all'
  const requestedScanId = searchParams.get('scan')
  const loading = Boolean(accessToken && loadedToken !== accessToken)

  const setSeverityFilter = (nextSeverity) => {
    const next = new URLSearchParams(searchParams)
    if (nextSeverity === 'all') next.delete('severity')
    else next.set('severity', nextSeverity)
    setSearchParams(next, { replace: true })
  }

  const handleCloseScanModal = () => {
    setSelectedScan(null)
    if (searchParams.has('scan')) {
      const next = new URLSearchParams(searchParams)
      next.delete('scan')
      setSearchParams(next, { replace: true })
    }
  }

  useEffect(() => {
    if (!accessToken) return
    const controller = new AbortController()
    fetchScans(accessToken, controller.signal)
      .then((rows) => {
        setScans(Array.isArray(rows) ? rows : [])
        setError('')
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        setError(err.detail || err.message || 'Failed to load scan history.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadedToken(accessToken)
      })

    return () => controller.abort()
  }, [accessToken])

  const visibleScans = useMemo(() => (accessToken ? scans : []), [accessToken, scans])
  const activeScan =
    selectedScan ??
    (requestedScanId ? visibleScans.find((scan) => scan.id === requestedScanId) ?? null : null)

  const availableCrops = useMemo(() => {
    const set = new Set()
    visibleScans.forEach((scan) => {
      const label = (scan.crop_identified || scan.plant_name || '').trim()
      if (label) set.add(label)
    })
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [visibleScans])

  const filteredScans = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const cutoffMs =
      dateRange !== 'all'
        ? nowMs - Number(dateRange) * 24 * 60 * 60 * 1000
        : null

    return visibleScans.filter((scan) => {
      if (severityFilter !== 'all' && scan.overall_severity !== severityFilter) {
        return false
      }
      if (cropFilter !== 'all') {
        const cropLabel = (scan.crop_identified || scan.plant_name || '').trim()
        if (cropLabel !== cropFilter) return false
      }
      if (cutoffMs !== null) {
        const scannedTime = new Date(scan.scanned_at).getTime()
        if (!Number.isNaN(scannedTime) && scannedTime < cutoffMs) {
          return false
        }
      }
      if (q) {
        const haystack = [
          scan.plant_name,
          scan.crop_identified,
          getConditionLabel(scan),
          scan.overall_severity,
          scan.notes,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })
  }, [visibleScans, severityFilter, cropFilter, dateRange, nowMs, searchQuery])

  const hasActiveFilters =
    severityFilter !== 'all' ||
    cropFilter !== 'all' ||
    dateRange !== 'all' ||
    searchQuery.trim() !== ''

  const handleResetFilters = () => {
    setSeverityFilter('all')
    setCropFilter('all')
    setDateRange('all')
    setSearchQuery('')
    if (searchParams.has('severity')) {
      const next = new URLSearchParams(searchParams)
      next.delete('severity')
      setSearchParams(next, { replace: true })
    }
  }

  const handleExportCsv = () => {
    if (filteredScans.length === 0) return

    const headers = [
      'Scan ID',
      'Plant',
      'Crop Identified',
      'Condition',
      'Severity',
      'AI Confidence (%)',
      'Model Status',
      'Scanned At',
      'Notes',
    ]

    const rows = filteredScans.map((scan) => [
      scan.id,
      scan.plant_name || 'Unassigned',
      scan.crop_identified || '',
      getConditionLabel(scan),
      scan.overall_severity,
      scan.ai_confidence != null ? Math.round(scan.ai_confidence * 100) : '',
      scan.model_status,
      new Date(scan.scanned_at).toISOString(),
      scan.notes || '',
    ])

    const csvContent = [
      headers.map(escapeCsvCell).join(','),
      ...rows.map((row) => row.map(escapeCsvCell).join(',')),
    ].join('\r\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const dateStamp = new Date().toISOString().slice(0, 10)
    link.href = url
    link.download = `agrivision-health-history-${dateStamp}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    notify({
      type: 'success',
      title: 'CSV report exported',
      message: `Downloaded ${filteredScans.length} scan record${filteredScans.length === 1 ? '' : 's'}.`,
    })
  }

  const handlePrintReport = () => {
    setReportGeneratedAt(new Date().toLocaleString())
    window.setTimeout(() => window.print(), 0)
  }

  const healthyCount = filteredScans.filter((s) => s.is_healthy === true).length
  const diseasedCount = filteredScans.filter((s) => s.is_healthy === false).length
  const accountDisplay = profile?.full_name || user?.email || 'Grower Account'

  return (
    <>
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="print-hide space-y-4">
          <DemoModeBanner isDemoUser={isDemoUser} authMode={authMode} />

          <SupabaseConnectionBanner
            supabaseConfigured={supabaseConfigured}
            isAuthenticated={Boolean(accessToken)}
            backendSupabaseStatus={backendSupabaseStatus}
            isDemoUser={isDemoUser}
          />
        </div>

        {/* Print-Only Formal Report Header */}
        <div className="hidden print-show border-b border-[#166534]/20 pb-4 mb-4">
          <h1 className="text-xl font-extrabold text-[#166534]">
            AgriVision AI — Plant Health History Report
          </h1>
          <p className="mt-1 text-xs text-[#17231B]/75">
            Account: {accountDisplay} • Generated: {reportGeneratedAt} • Records:{' '}
            {filteredScans.length} ({healthyCount} healthy, {diseasedCount} diseased)
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="print-hide rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            {error}
          </div>
        )}

        {/* Filter & Export Controls */}
        <div className="print-hide rounded-2xl border border-[#166534]/12 bg-white p-4 shadow-xs space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-2.5">
              <div className="relative min-w-[200px] flex-1 max-w-xs">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#17231B]/45"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search plant, disease, or notes..."
                  aria-label="Search scan history"
                  className="w-full rounded-xl border border-[#166534]/15 bg-[#F8FAF7] py-2 pr-3 pl-9 text-xs text-[#17231B] placeholder:text-[#17231B]/45 focus:border-[#166534] focus:bg-white focus:outline-none"
                />
              </div>

              <select
                value={cropFilter}
                onChange={(e) => setCropFilter(e.target.value)}
                aria-label="Filter by crop"
                className="rounded-xl border border-[#166534]/15 bg-[#F8FAF7] px-3 py-2 text-xs font-medium text-[#17231B] focus:border-[#166534] focus:bg-white focus:outline-none"
              >
                <option value="all">All Crops</option>
                {availableCrops.map((crop) => (
                  <option key={crop} value={crop}>
                    {crop}
                  </option>
                ))}
              </select>

              <select
                value={dateRange}
                onChange={(e) => {
                  setNowMs(Date.now())
                  setDateRange(e.target.value)
                }}
                aria-label="Filter by date range"
                className="rounded-xl border border-[#166534]/15 bg-[#F8FAF7] px-3 py-2 text-xs font-medium text-[#17231B] focus:border-[#166534] focus:bg-white focus:outline-none"
              >
                {DATE_RANGES.map((range) => (
                  <option key={range.value} value={range.value}>
                    {range.label}
                  </option>
                ))}
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="btn-snappy inline-flex items-center gap-1 rounded-xl border border-[#166534]/15 bg-white px-3 py-2 text-xs font-semibold text-[#17231B]/75 hover:bg-[#F8FAF7] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={filteredScans.length === 0}
                className="btn-snappy inline-flex items-center gap-1.5 rounded-xl border border-[#166534]/20 bg-[#F8FAF7] px-3.5 py-2 text-xs font-semibold text-[#166534] hover:bg-[#DCFCE7]/60 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Export CSV</span>
              </button>
              <button
                type="button"
                onClick={handlePrintReport}
                disabled={filteredScans.length === 0}
                className="btn-snappy inline-flex items-center gap-1.5 rounded-xl border border-[#166534]/20 bg-[#F8FAF7] px-3.5 py-2 text-xs font-semibold text-[#166534] hover:bg-[#DCFCE7]/60 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Print / PDF</span>
              </button>
              <Link
                to="/scan"
                className="btn-snappy inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#166534] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14532d]"
              >
                <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
                <span>New Plant Scan</span>
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#166534]/10 pt-3">
            <div className="flex flex-wrap gap-1.5">
              {SEVERITIES.map((sev) => (
                <button
                  key={sev}
                  type="button"
                  onClick={() => setSeverityFilter(sev)}
                  className={`btn-snappy rounded-xl px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors cursor-pointer ${
                    severityFilter === sev
                      ? 'bg-[#166534] text-white'
                      : 'border border-[#166534]/15 bg-white text-[#17231B]/75 hover:bg-[#DCFCE7]/50'
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>

            <span className="text-xs font-medium text-[#17231B]/60">
              Showing <span className="font-bold text-[#17231B]">{filteredScans.length}</span> of{' '}
              {scans.length} scans
            </span>
          </div>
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
              {scans.length === 0
                ? 'No scan records yet. Start by scanning your first plant.'
                : 'No scans match your active filters.'}
            </h2>
            <p className="mt-1.5 text-sm text-[#17231B]/65">
              {scans.length === 0
                ? 'Every completed scan is saved to PostgreSQL and synced across web and mobile.'
                : 'Try adjusting the crop, date range, severity, or search query.'}
            </p>
            {scans.length === 0 ? (
              <Link
                to="/scan"
                className="btn-snappy mt-5 inline-flex items-center gap-2 rounded-xl bg-[#166534] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#14532d]"
              >
                <ScanLine className="h-4 w-4" aria-hidden="true" />
                <span>Go to Scan Plant</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={handleResetFilters}
                className="btn-snappy mt-5 inline-flex items-center gap-2 rounded-xl border border-[#166534]/20 bg-[#F8FAF7] px-4 py-2.5 text-sm font-semibold text-[#166534] hover:bg-[#DCFCE7]/50 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Clear Filters</span>
              </button>
            )}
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
                  <th className="py-3 text-right print-hide">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#166534]/10">
                {filteredScans.map((scan) => {
                  const conditionText = getConditionLabel(scan)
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
                      <td className="py-3.5 text-right print-hide">
                        <button
                          type="button"
                          onClick={() => setSelectedScan(scan)}
                          className="btn-snappy rounded-lg border border-[#166534]/20 px-3 py-1.5 text-xs font-semibold text-[#166534] hover:bg-[#166534] hover:text-white cursor-pointer"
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

      <ScanResultModal scan={activeScan} onClose={handleCloseScanModal} />
    </>
  )
}

export default HealthHistoryPage
