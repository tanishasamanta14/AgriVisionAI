import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  CloudSun,
  Download,
  Droplets,
  Info,
  Leaf,
  Scissors,
  Sparkles,
  Sprout,
  X,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { usePreferences } from '../../context/PreferencesContext'
import { useWeather } from '../../context/WeatherContext'
import { SUPPORTED_CROPS } from '../../data/supportedCrops'
import { localizeDomainText } from '../../i18n/translations'
import {
  downloadIndividualScanPdf,
  resolveScanActions,
  resolveScanNarrative,
} from '../../utils/scanReportPdf'

const CATEGORY_STYLE = {
  treatment: { badge: 'bg-rose-100 text-rose-700', icon: Scissors },
  irrigation: { badge: 'bg-sky-100 text-sky-700', icon: Droplets },
  preventive_care: { badge: 'bg-amber-100 text-amber-800', icon: Sparkles },
  weather_advisory: { badge: 'bg-amber-100 text-amber-800', icon: CloudSun },
  monitoring: { badge: 'bg-[#DCFCE7] text-[#166534]', icon: Leaf },
}

const CROP_IMAGES = Object.fromEntries(
  SUPPORTED_CROPS.map((crop) => [crop.name.toLowerCase(), crop.image])
)

/**
 * Detailed Individual Scan Report Modal (styled from our Stitch Detailed Scan Report design).
 * Displays current plant state, numbered step-by-step action plan, farmer notes, weather context,
 * "Ask AI Crop Doctor" deep link, and dedicated "Download Detailed PDF" report.
 */
function ScanResultModal({ scan, onClose, previewImageUrl = '' }) {
  const [closing, setClosing] = useState(false)
  const navigate = useNavigate()
  const { profile, user } = useAuth()
  const { language, formatTemp, t } = usePreferences()
  const { weather } = useWeather()

  const handleClose = useCallback(() => {
    if (closing) return
    setClosing(true)
    window.setTimeout(() => {
      setClosing(false)
      onClose()
    }, 200)
  }, [closing, onClose])

  useEffect(() => {
    if (!scan) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') handleClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [scan, handleClose])

  if (!scan) return null

  const primaryDisease = scan.diseases?.[0]
  const severity = scan.overall_severity || scan.severity || 'pending'
  const isHealthy = scan.is_healthy === true || severity === 'healthy'
  const conditionText = primaryDisease
    ? localizeDomainText(primaryDisease.disease_name, language)
    : scan.model_status === 'awaiting_model'
      ? t('status.pending', 'Pending')
      : isHealthy
        ? t('status.healthy', 'Healthy')
        : t('status.pending', 'Pending')

  const severityBadge =
    severity === 'high'
      ? { bg: 'bg-rose-600 text-white', banner: 'bg-rose-50/90 border-rose-200', label: t('status.high', 'Urgent Risk') }
      : severity === 'moderate'
        ? { bg: 'bg-amber-600 text-white', banner: 'bg-amber-50/90 border-amber-200', label: t('status.moderate', 'Watch Closely') }
        : { bg: 'bg-[#166534] text-white', banner: 'bg-[#ECFDF5] border-[#22C55E]/30', label: t('status.healthy', 'Healthy') }

  const confidenceRaw = scan.ai_confidence ?? primaryDisease?.confidence ?? null
  const confidencePct = confidenceRaw != null ? Math.round(Number(confidenceRaw) * 100) : null

  const { aiSummary, growerNote } = resolveScanNarrative(scan, language)
  const actions = resolveScanActions(scan, language)

  const cropKey = (scan.crop_identified || scan.plant_name || '').toLowerCase()
  const fallbackThumb = Object.entries(CROP_IMAGES).find(([name]) => cropKey.includes(name))?.[1] || ''
  const thumbSrc = previewImageUrl || fallbackThumb

  const accountDisplay = profile?.full_name || user?.email || 'Farmer Account'
  const weatherSummary = weather
    ? `${weather.location} • ${formatTemp(weather.temperature_c)} • ${weather.humidity_pct}% ${t('weather.humidity', 'Humidity')}`
    : ''

  const handleDownloadPdf = () => {
    downloadIndividualScanPdf({
      scan,
      language,
      accountDisplay,
      weatherSummary,
      previewImageUrl: thumbSrc,
    })
  }

  const handleAskDoctor = () => {
    const prompt = isHealthy
      ? `My ${scan.plant_name || scan.crop_identified || 'plant'} scan looks healthy. What preventive care should I follow this week?`
      : `My ${scan.plant_name || scan.crop_identified || 'plant'} scan detected ${conditionText} (${severity} risk). Give me a simple step-by-step organic treatment plan.`
    onClose()
    navigate(`/ai-assistant?prompt=${encodeURIComponent(prompt)}`)
  }

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="scan-result-title"
      data-closing={closing ? 'true' : undefined}
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#17231B]/55 p-3 sm:p-5 backdrop-blur-xs overflow-y-auto"
      onClick={handleClose}
    >
      <div
        data-closing={closing ? 'true' : undefined}
        className="modal-panel my-auto flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#166534]/15 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Strip */}
        <div className="flex items-start justify-between gap-4 border-b border-[#166534]/10 px-6 py-4 bg-white">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#166534]">
              <Sprout className="h-5.5 w-5.5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#166534]">
                {t('report.title', 'Detailed Plant Health Report')}
              </p>
              <h3
                id="scan-result-title"
                className="truncate text-lg font-extrabold text-[#17231B]"
              >
                {scan.plant_name || scan.crop_identified || 'Plant Scan'}
              </h3>
              <p className="inline-flex items-center gap-1.5 text-xs text-[#17231B]/60">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{new Date(scan.scanned_at || scan.detected_at).toLocaleString()}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close scan report"
            className="btn-snappy flex h-10 w-10 items-center justify-center rounded-xl text-[#17231B]/60 hover:bg-[#DCFCE7]/50 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Clean Wide Horizontal Diagnosis Banner (zero cramped pills!) */}
          <div
            className={`flex flex-col gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${severityBadge.banner}`}
          >
            <div className="flex items-center gap-4 min-w-0">
              {thumbSrc ? (
                <img
                  src={thumbSrc}
                  alt={scan.plant_name || scan.crop_identified || 'Leaf scan'}
                  className="h-18 w-18 shrink-0 rounded-2xl object-cover ring-2 ring-white shadow-xs"
                />
              ) : (
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white text-[#166534] shadow-xs">
                  {isHealthy ? (
                    <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="h-8 w-8 text-rose-600" aria-hidden="true" />
                  )}
                </span>
              )}
              <div className="min-w-0">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide whitespace-nowrap ${severityBadge.bg}`}
                >
                  {severityBadge.label}
                </span>
                <h4 className="mt-1.5 text-lg font-extrabold text-[#17231B] leading-snug">
                  {conditionText}
                </h4>
                {scan.crop_identified && scan.plant_name && scan.crop_identified !== scan.plant_name && (
                  <p className="text-xs font-medium text-[#17231B]/65">
                    {localizeDomainText(scan.crop_identified, language)}
                  </p>
                )}
              </div>
            </div>

            {confidencePct != null && (
              <div className="shrink-0 self-start sm:self-center rounded-2xl bg-white px-4 py-2.5 text-center shadow-xs border border-[#166534]/10">
                <p className="text-xl font-extrabold text-[#166534] leading-none tabular-nums">
                  {confidencePct}%
                </p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-[#17231B]/60 whitespace-nowrap">
                  {t('report.confidence', 'AI Match')}
                </p>
              </div>
            )}
          </div>

          {/* Current Plant State */}
          <div className="rounded-2xl border border-[#166534]/12 bg-[#F8FAF7] p-4">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#166534]">
              <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t('report.currentState', 'Current Plant State')}</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#17231B]/90">{aiSummary}</p>
          </div>

          {/* Recommended Action Plan — What To Do Next */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#166534] mb-3">
              {t('report.actionPlan', 'Recommended Action Plan — What To Do Next')}
            </h4>
            <div className="space-y-2.5">
              {actions.map((step, idx) => {
                const style = CATEGORY_STYLE[step.category] || CATEGORY_STYLE.monitoring
                const StepIcon = style.icon
                return (
                  <div
                    key={step.id || `${step.title}-${idx}`}
                    className="flex items-start gap-3.5 rounded-2xl border border-[#166534]/12 bg-white p-3.5 shadow-2xs"
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${style.badge}`}
                    >
                      <StepIcon className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#166534] text-[11px] font-extrabold text-white">
                          {idx + 1}
                        </span>
                        <p className="text-sm font-bold text-[#17231B]">{step.title}</p>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#17231B]/75">
                        {step.description}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Farmer Notes & Local Weather Context */}
          {(growerNote || weatherSummary) && (
            <div className="grid gap-3 sm:grid-cols-2">
              {growerNote && (
                <div className="rounded-2xl border border-[#166534]/10 bg-[#F8FAF7] p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#17231B]/60">
                    {t('report.farmerNotes', 'Farmer Notes')}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#17231B]/85">{growerNote}</p>
                </div>
              )}
              {weatherSummary && (
                <div className="rounded-2xl border border-[#166534]/10 bg-[#F8FAF7] p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#17231B]/60">
                    {t('report.weatherSnapshot', 'Local Weather Context')}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#17231B]/85">{weatherSummary}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sticky Footer Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#166534]/10 bg-[#F8FAF7] px-6 py-4">
          <button
            type="button"
            onClick={handleAskDoctor}
            className="btn-snappy inline-flex items-center gap-2 rounded-xl border border-[#166534]/20 bg-[#DCFCE7]/70 px-4 py-2.5 text-xs font-bold text-[#166534] hover:bg-[#DCFCE7] cursor-pointer"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>{t('report.askDoctor', 'Ask AI Crop Doctor')}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="btn-snappy inline-flex items-center gap-2 rounded-xl bg-[#166534] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#14532d] cursor-pointer"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{t('report.downloadPdf', 'Download Detailed PDF')}</span>
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="btn-snappy rounded-xl border border-[#166534]/20 bg-white px-4 py-2.5 text-xs font-bold text-[#17231B] hover:bg-[#F8FAF7] cursor-pointer"
            >
              {t('report.close', 'Close')}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}

export default ScanResultModal
