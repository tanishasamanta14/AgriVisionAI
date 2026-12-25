import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  Clock,
  Download,
  History,
  Printer,
  RotateCcw,
  ScanLine,
  Search,
} from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import heroLeafImg from '../assets/images/hero-leaf.webp'
import DemoModeBanner from '../components/dashboard/DemoModeBanner'
import ScanResultModal from '../components/dashboard/ScanResultModal'
import SupabaseConnectionBanner from '../components/dashboard/SupabaseConnectionBanner'
import EmptyStateCard from '../components/ui/EmptyStateCard'
import { useAuth } from '../context/AuthContext'
import { useFarmData } from '../context/FarmDataContext'
import { usePreferences } from '../context/PreferencesContext'
import { useToast } from '../context/ToastContext'
import { SUPPORTED_CROPS } from '../data/supportedCrops'
import { localizeDomainText } from '../i18n/translations'
import { getShortNextStep } from '../utils/scanReportPdf'

const SEVERITIES = ['all', 'healthy', 'low', 'moderate', 'high']
const DATE_RANGES = [
  { value: 'all', key: 'common.allTime', fallback: 'All Time' },
  { value: '7', key: 'common.last7Days', fallback: 'Last 7 Days' },
  { value: '30', key: 'common.last30Days', fallback: 'Last 30 Days' },
  { value: '90', key: 'common.last90Days', fallback: 'Last 90 Days' },
]

const SEVERITY_STYLE = {
  high: 'bg-rose-100 text-rose-700',
  moderate: 'bg-amber-100 text-amber-800',
  low: 'bg-[#DCFCE7] text-[#166534]',
  healthy: 'bg-[#DCFCE7] text-[#166534]',
  pending: 'bg-slate-100 text-slate-700',
}

const CROP_IMAGES = Object.fromEntries(
  SUPPORTED_CROPS.map((crop) => [crop.name.toLowerCase(), crop.image])
)

function findCropImage(text = '') {
  const lower = String(text).toLowerCase()
  const match = Object.entries(CROP_IMAGES).find(([name]) => lower.includes(name))
  return match ? match[1] : heroLeafImg
}

function escapeCsvCell(value) {
  const str = String(value ?? '')
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

/**
 * Farmer-First Visual Health History Logbook (/history).
 * Shows spacious thumbnail scan rows with 1-line "Next Step:" previews,
 * concise all-logs Brief CSV / Brief Table Print exports, and Detailed Individual
 * Scan Report & PDF via ScanResultModal.
 */
function HealthHistoryPage({ backendSupabaseStatus }) {
  const { supabaseConfigured, accessToken, profile, user, isDemoUser, authMode } = useAuth()
  const { scans, scansLoaded, loadingMap, errors, ensureScans } = useFarmData()
  const { language, t } = usePreferences()
  const { notify } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()

  const [cropFilter, setCropFilter] = useState('all')
  const [dateRange, setDateRange] = useState('all')
  const [nowMs, setNowMs] = useState(() => Date.now())
  const [reportGeneratedAt, setReportGeneratedAt] = useState(() => new Date().toLocaleString())
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedScan, setSelectedScan] = useState(null)

  const paramSeverity = searchParams.get('severity')
  const severityFilter = SEVERITIES.includes(paramSeverity) ? paramSeverity : 'all'
  const requestedScanId = searchParams.get('scan')
  const loading = Boolean(accessToken && !scansLoaded && loadingMap.scans)
  const error = errors.scans || ''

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
    ensureScans()
  }, [accessToken, ensureScans])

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

  const getSeverityLabel = (sev) => {
    if (sev === 'all') return t('status.all', 'All')
    if (sev === 'high') return t('status.high', 'Urgent')
    if (sev === 'moderate') return t('status.moderate', 'Watch')
    if (sev === 'low') return t('status.low', 'Low')
    if (sev === 'healthy') return t('status.healthy', 'Healthy')
    return t('status.pending', 'Pending')
  }

  const getConditionLabel = (scan) =>
    scan.diseases?.[0]?.disease_name
      ? localizeDomainText(scan.diseases[0].disease_name, language)
      : scan.model_status === 'awaiting_model'
        ? t('status.pending', 'Pending')
        : scan.is_healthy
          ? t('status.healthy', 'Healthy')
          : t('status.pending', 'Pending')

  const filteredScans = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const cutoffMs =
      dateRange !== 'all' ? nowMs - Number(dateRange) * 24 * 60 * 60 * 1000 : null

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
        const cond = scan.diseases?.[0]?.disease_name || (scan.is_healthy ? 'healthy' : '')
        const haystack = [
          scan.plant_name,
          scan.crop_identified,
          cond,
          scan.overall_severity,
          scan.summary,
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
    setCropFilter('all')
    setDateRange('all')
    setSearchQuery('')
    if (searchParams.has('severity')) {
      const next = new URLSearchParams(searchParams)
      next.delete('severity')
      setSearchParams(next, { replace: true })
    }
  }

  // Concise Brief Log CSV for all filtered logs (Date, Plant/Crop, Status, Severity, Next Step Plan)
  const handleExportBriefCsv = () => {
    if (filteredScans.length === 0) return

    const headers = [
      t('history.colDate', 'Date'),
      t('history.colCrop', 'Plant / Crop'),
      t('history.colStatus', 'Status'),
      t('history.colSeverity', 'Severity'),
      t('history.colNextStep', 'Next Step Plan'),
    ]
    const rows = filteredScans.map((scan) => [
      new Date(scan.scanned_at).toLocaleDateString(),
      scan.plant_name || scan.crop_identified || 'Plant Scan',
      getConditionLabel(scan),
      getSeverityLabel(scan.overall_severity),
      getShortNextStep(scan, language),
    ])

    const csvContent =
      '\uFEFF' +
      [
        headers.map(escapeCsvCell).join(','),
        ...rows.map((row) => row.map(escapeCsvCell).join(',')),
      ].join('\r\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const dateStamp = new Date().toISOString().slice(0, 10)
    link.href = url
    link.download = `agrivision-brief-log-${dateStamp}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    notify({
      type: 'success',
      title: 'Brief log CSV exported',
      message: `Downloaded summary table for ${filteredScans.length} scan${filteredScans.length === 1 ? '' : 's'}.`,
    })
  }

  const handlePrintBriefTable = () => {
    setReportGeneratedAt(new Date().toLocaleString())
    window.setTimeout(() => window.print(), 0)
  }

  const totalHealthy = visibleScans.filter((s) => s.is_healthy === true).length
  const totalDiseased = visibleScans.filter((s) => s.is_healthy === false).length
  const accountDisplay = profile?.full_name || user?.email || 'Farmer Account'

  return (
    <>
      <div className="mx-auto max-w-7xl space-y-5">
        <div className="print-hide space-y-4">
          <DemoModeBanner isDemoUser={isDemoUser} authMode={authMode} />

          <SupabaseConnectionBanner
            supabaseConfigured={supabaseConfigured}
            isAuthenticated={Boolean(accessToken)}
            backendSupabaseStatus={backendSupabaseStatus}
            isDemoUser={isDemoUser}
          />
        </div>

        {/* Print-Only Brief Summary Table (Concise All-Logs Export) */}
        <div className="hidden print-show space-y-4">
          <div className="border-b-2 border-[#166534] pb-3">
            <h1 className="text-xl font-extrabold text-[#166534]">
              {t('history.printTitle', 'AgriVision AI — Brief Plant Health Logbook')}
            </h1>
            <p className="mt-1 text-xs text-[#17231B]/75">
              {t('history.printAccount', 'Account')}: {accountDisplay} •{' '}
              {t('history.printGenerated', 'Generated')}: {reportGeneratedAt} •{' '}
              {t('history.printTotal', 'Total')}: {filteredScans.length}
            </p>
          </div>
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#166534]/30 text-[#166534]">
                <th className="py-2 pr-3 font-bold">{t('history.colDate', 'Date')}</th>
                <th className="py-2 pr-3 font-bold">{t('history.colCrop', 'Plant / Crop')}</th>
                <th className="py-2 pr-3 font-bold">{t('history.colStatus', 'Status')}</th>
                <th className="py-2 pr-3 font-bold">{t('history.colSeverity', 'Severity')}</th>
                <th className="py-2 font-bold">{t('history.colNextStep', 'Next Step Plan')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#166534]/15">
              {filteredScans.map((scan) => (
                <tr key={scan.id}>
                  <td className="py-2 pr-3 whitespace-nowrap">
                    {new Date(scan.scanned_at).toLocaleDateString()}
                  </td>
                  <td className="py-2 pr-3 font-semibold">
                    {scan.plant_name || scan.crop_identified || 'Plant Scan'}
                  </td>
                  <td className="py-2 pr-3">{getConditionLabel(scan)}</td>
                  <td className="py-2 pr-3">{getSeverityLabel(scan.overall_severity)}</td>
                  <td className="py-2">{getShortNextStep(scan, language)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Quick Summary Strip */}
        <div className="print-hide flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#166534]/15 bg-white px-4 py-2 text-xs font-extrabold text-[#17231B] shadow-2xs">
            <span className="h-2 w-2 rounded-full bg-[#166534]" aria-hidden="true" />
            {visibleScans.length} {t('history.totalChecks', 'Total Checks')}
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#22C55E]/30 bg-[#ECFDF5] px-4 py-2 text-xs font-extrabold text-[#166534]">
            <span className="h-2 w-2 rounded-full bg-[#22C55E]" aria-hidden="true" />
            {totalHealthy} {t('history.healthyLeaves', 'Healthy Leaves')}
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-extrabold text-rose-700">
            <span className="h-2 w-2 rounded-full bg-rose-500" aria-hidden="true" />
            {totalDiseased} {t('history.diseaseFindings', 'Disease Findings')}
          </span>
        </div>

        {error && (
          <div
            role="alert"
            className="print-hide rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
          >
            {error}
          </div>
        )}

        {/* Filter & Brief Export Toolbar */}
        <div className="print-hide rounded-2xl border border-[#166534]/12 bg-white p-4 shadow-xs space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-2.5">
              <div className="relative min-w-[200px] flex-1 max-w-xs">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#17231B]/45"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('history.searchPlaceholder', 'Search crop or disease...')}
                  aria-label="Search scan history"
                  className="w-full rounded-xl border border-[#166534]/15 bg-[#F8FAF7] py-2 pr-3 pl-9 text-xs text-[#17231B] placeholder:text-[#17231B]/45 focus:border-[#166534] focus:bg-white focus:outline-none"
                />
              </div>

              <select
                value={cropFilter}
                onChange={(e) => setCropFilter(e.target.value)}
                aria-label="Filter by crop"
                className="rounded-xl border border-[#166534]/15 bg-[#F8FAF7] px-3 py-2 text-xs font-semibold text-[#17231B] focus:border-[#166534] focus:bg-white focus:outline-none"
              >
                <option value="all">{t('history.allCrops', 'All Crops')}</option>
                {availableCrops.map((crop) => (
                  <option key={crop} value={crop}>
                    {localizeDomainText(crop, language)}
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
                className="rounded-xl border border-[#166534]/15 bg-[#F8FAF7] px-3 py-2 text-xs font-semibold text-[#17231B] focus:border-[#166534] focus:bg-white focus:outline-none"
              >
                {DATE_RANGES.map((range) => (
                  <option key={range.value} value={range.value}>
                    {t(range.key, range.fallback)}
                  </option>
                ))}
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="btn-snappy inline-flex items-center gap-1 rounded-xl border border-[#166534]/15 bg-white px-3 py-2 text-xs font-bold text-[#17231B]/75 hover:bg-[#F8FAF7] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('common.reset', 'Reset')}</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportBriefCsv}
                disabled={filteredScans.length === 0}
                className="btn-snappy inline-flex items-center gap-1.5 rounded-xl border border-[#166534]/20 bg-[#F8FAF7] px-3.5 py-2 text-xs font-bold text-[#166534] hover:bg-[#DCFCE7]/60 disabled:opacity-45 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('history.briefCsv', 'Brief Log CSV')}</span>
              </button>
              <button
                type="button"
                onClick={handlePrintBriefTable}
                disabled={filteredScans.length === 0}
                className="btn-snappy inline-flex items-center gap-1.5 rounded-xl border border-[#166534]/20 bg-[#F8FAF7] px-3.5 py-2 text-xs font-bold text-[#166534] hover:bg-[#DCFCE7]/60 disabled:opacity-45 cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('history.printBrief', 'Print Brief Table')}</span>
              </button>
              <Link
                to="/scan"
                className="btn-snappy inline-flex items-center gap-1.5 rounded-xl bg-[#166534] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#14532d]"
              >
                <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
                <span>+ {t('history.newScan', 'New Scan')}</span>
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
                  className={`btn-snappy rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
                    severityFilter === sev
                      ? 'bg-[#166534] text-white shadow-xs'
                      : 'border border-[#166534]/15 bg-[#F8FAF7] text-[#17231B]/75 hover:bg-[#DCFCE7]/50'
                  }`}
                >
                  {getSeverityLabel(sev)}
                </button>
              ))}
            </div>

            <span className="text-xs font-semibold text-[#17231B]/60">
              {t('history.showing', 'Showing')}{' '}
              <span className="font-extrabold text-[#17231B]">{filteredScans.length}</span>{' '}
              {t('history.of', 'of')} {visibleScans.length} {t('history.scans', 'scans')}
            </span>
          </div>
        </div>

        {/* Visual Scan Logbook Rows */}
        <div className="print-hide">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-24 rounded-2xl border border-[#166534]/10 bg-white p-4 animate-pulse"
                />
              ))}
            </div>
          ) : filteredScans.length === 0 ? (
            <EmptyStateCard
              icons={[Search, History, ScanLine]}
              title={t('history.noRecords', 'No matching scan records')}
              description={t(
                'history.noRecordsSub',
                'Try clearing filters or scan a new leaf photo to build your crop health logbook.'
              )}
              action={
                hasActiveFilters
                  ? { label: t('common.reset', 'Reset'), onClick: handleResetFilters }
                  : { label: `+ ${t('history.newScan', 'New Scan')}`, to: '/scan' }
              }
              className="bg-white"
            />
          ) : (
            <div className="rounded-3xl border border-[#166534]/12 bg-white shadow-xs divide-y divide-[#166534]/10 overflow-hidden">
              {filteredScans.map((scan) => {
                const thumb = findCropImage(scan.crop_identified || scan.plant_name)
                const condition = getConditionLabel(scan)
                const confidencePct =
                  scan.ai_confidence != null ? Math.round(Number(scan.ai_confidence) * 100) : null
                const nextStep = getShortNextStep(scan, language)
                const sevClass = SEVERITY_STYLE[scan.overall_severity] || SEVERITY_STYLE.pending

                return (
                  <div
                    key={scan.id}
                    className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between hover:bg-[#F8FAF7]/75 transition-colors"
                  >
                    <div className="flex items-start gap-4 min-w-0 flex-1">
                      <img
                        src={thumb}
                        alt=""
                        loading="lazy"
                        className="h-14 w-14 shrink-0 rounded-2xl object-cover ring-1 ring-[#166534]/12"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-extrabold text-[#17231B]">
                            {scan.plant_name || scan.crop_identified || 'Plant Scan'}
                          </h3>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${sevClass}`}
                          >
                            {getSeverityLabel(scan.overall_severity)}
                          </span>
                        </div>

                        <p className="mt-1 text-xs font-bold text-[#17231B]/85">{condition}</p>

                        {nextStep && (
                          <p className="mt-1 truncate text-xs text-[#17231B]/65">
                            <span className="font-bold text-[#166534]">
                              {t('history.nextStep', 'Next Step')}:
                            </span>{' '}
                            {nextStep}
                          </p>
                        )}

                        <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] text-[#17231B]/55">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          <span>{new Date(scan.scanned_at).toLocaleString()}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 lg:justify-end shrink-0">
                      {confidencePct != null && (
                        <div className="w-28">
                          <div className="flex items-center justify-between text-[11px] font-bold text-[#17231B]/70 mb-1">
                            <span>{t('history.aiMatch', 'AI Match')}</span>
                            <span className="text-[#166534] tabular-nums">{confidencePct}%</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-[#DCFCE7]">
                            <div
                              className="h-full rounded-full bg-[#166534]"
                              style={{ width: `${Math.min(100, Math.max(8, confidencePct))}%` }}
                            />
                          </div>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => setSelectedScan(scan)}
                        className="btn-snappy inline-flex items-center gap-1.5 rounded-xl border border-[#166534]/20 bg-[#ECFDF5] px-4 py-2.5 text-xs font-extrabold text-[#166534] hover:bg-[#166534] hover:text-white cursor-pointer"
                      >
                        <span>{t('history.fullReportBtn', 'Full Report & PDF')}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <ScanResultModal scan={activeScan} onClose={handleCloseScanModal} />
    </>
  )
}

export default HealthHistoryPage
