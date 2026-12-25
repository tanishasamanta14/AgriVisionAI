import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Download,
  Droplets,
  ImagePlus,
  Info,
  Leaf,
  Loader2,
  RefreshCw,
  Scissors,
  Sparkles,
  Sun,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import heroLeafImg from '../assets/images/hero-leaf.webp'
import DemoModeBanner from '../components/dashboard/DemoModeBanner'
import SupabaseConnectionBanner from '../components/dashboard/SupabaseConnectionBanner'
import LeafCompareSlider from '../components/ui/LeafCompareSlider'
import { useAuth } from '../context/AuthContext'
import { useFarmData } from '../context/FarmDataContext'
import { usePreferences } from '../context/PreferencesContext'
import { useToast } from '../context/ToastContext'
import { useWeather } from '../context/WeatherContext'
import { supabase } from '../lib/supabaseClient'
import { localizeDomainText } from '../i18n/translations'
import { analyzePlantScan } from '../services/api'
import { downloadIndividualScanPdf, resolveScanActions } from '../utils/scanReportPdf'

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024 // 10 MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp']

const CATEGORY_ICON = {
  treatment: { icon: Scissors, badge: 'bg-rose-100 text-rose-700' },
  irrigation: { icon: Droplets, badge: 'bg-sky-100 text-sky-700' },
  preventive_care: { icon: Sparkles, badge: 'bg-amber-100 text-amber-800' },
  weather_advisory: { icon: Sun, badge: 'bg-amber-100 text-amber-800' },
  monitoring: { icon: Leaf, badge: 'bg-[#DCFCE7] text-[#166534]' },
}

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = String(reader.result || '')
      const commaIdx = result.indexOf(',')
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result)
    }
    reader.onerror = () => reject(new Error('Failed to read image file.'))
    reader.readAsDataURL(file)
  })
}

/**
 * Farmer-First Scan Plant Page (/scan).
 * Features a pictorial 3-step photo guide, giant Live Camera & Choose Photo controls,
 * visual plant-linking chips, clean horizontal Diagnosis Banner (fixed from Stitch feedback),
 * numbered pictorial care steps, and instant "Download Detailed PDF" export.
 */
function ScanPlantPage({ backendSupabaseStatus }) {
  const fileInputRef = useRef(null)
  const nativeCameraInputRef = useRef(null)
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const dragCounterRef = useRef(0)

  const [searchParams] = useSearchParams()
  const { supabaseConfigured, accessToken, profile, user, isDemoUser, authMode } = useAuth()
  const { plants, ensurePlants, recordNewScanInCache } = useFarmData()
  const { language, formatTemp, t } = usePreferences()
  const { weather } = useWeather()
  const { notify } = useToast()

  const [plantOverride, setPlantOverride] = useState(null)
  const [notes, setNotes] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [analysisResult, setAnalysisResult] = useState(null)

  const selectedPlantId = plantOverride ?? searchParams.get('plant') ?? ''
  const visiblePlants = accessToken ? plants : []

  // Live Camera Capture modal state
  const [cameraOpen, setCameraOpen] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [cameraReady, setCameraReady] = useState(false)
  const [facingMode, setFacingMode] = useState('environment')

  useEffect(() => {
    if (!accessToken) return
    ensurePlants()
  }, [accessToken, ensurePlants])

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const stopCameraTracks = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
  }, [])

  const closeCameraModal = useCallback(() => {
    stopCameraTracks()
    setCameraReady(false)
    setCameraOpen(false)
    setCameraError('')
  }, [stopCameraTracks])

  useEffect(() => {
    if (!cameraOpen) return
    let cancelled = false

    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeCameraModal()
    }
    window.addEventListener('keydown', onKeyDown)

    const initStream = async () => {
      stopCameraTracks()
      if (!navigator.mediaDevices?.getUserMedia) {
        if (!cancelled) {
          setCameraReady(false)
          setCameraError(
            'Live camera preview is not supported in this browser. Use device camera capture below.'
          )
        }
        return
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: 1280 },
            height: { ideal: 960 },
          },
          audio: false,
        })
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }
        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play().catch(() => {})
        }
        setCameraError('')
        setCameraReady(true)
      } catch {
        if (!cancelled) {
          setCameraReady(false)
          setCameraError(
            'Unable to access camera. Check browser camera permissions or use the device photo button.'
          )
        }
      }
    }

    initStream()

    return () => {
      cancelled = true
      window.removeEventListener('keydown', onKeyDown)
      stopCameraTracks()
    }
  }, [cameraOpen, facingMode, stopCameraTracks, closeCameraModal])

  const validateAndSetFile = (file) => {
    setError('')
    setAnalysisResult(null)
    if (!file) return

    const lowerName = file.name.toLowerCase()
    const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext))
    const hasValidMime = ALLOWED_TYPES.includes(file.type)

    if (!hasValidMime && !hasValidExt) {
      const msg = 'Unsupported file format. Please upload a JPG, PNG, or WebP leaf photo.'
      setError(msg)
      notify({ type: 'warning', title: 'Invalid image format', message: msg })
      return
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      const msg = `Image exceeds the 10 MB size limit (selected file: ${formatFileSize(file.size)}).`
      setError(msg)
      notify({ type: 'warning', title: 'File too large', message: msg })
      return
    }

    setSelectedFile(file)
    setPreviewUrl(URL.createObjectURL(file))
    notify({
      type: 'success',
      title: 'Leaf photo ready',
      message: `${file.name} (${formatFileSize(file.size)}) ready for Gemini Vision AI.`,
    })
  }

  const handleOpenCamera = () => {
    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      setCameraOpen(true)
    } else {
      nativeCameraInputRef.current?.click()
    }
  }

  const handleCapturePhoto = () => {
    const video = videoRef.current
    if (!video || !video.videoWidth || !video.videoHeight) return

    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    canvas.toBlob(
      (blob) => {
        if (!blob) return
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
        const capturedFile = new File([blob], `leaf-capture-${timestamp}.jpg`, {
          type: 'image/jpeg',
        })
        closeCameraModal()
        validateAndSetFile(capturedFile)
      },
      'image/jpeg',
      0.92
    )
  }

  const handleRemoveImage = () => {
    setSelectedFile(null)
    setPreviewUrl('')
    setError('')
    setAnalysisResult(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
    if (nativeCameraInputRef.current) nativeCameraInputRef.current.value = ''
  }

  const handleAnalyzePlant = async () => {
    if (!selectedFile) {
      setError('Please capture or choose a plant leaf photo first.')
      return
    }
    if (!accessToken) {
      setError('Sign in to analyze your plant photo with Gemini Vision AI.')
      return
    }

    setSubmitting(true)
    setError('')
    setAnalysisResult(null)

    try {
      let storagePath = null
      if (supabase && user?.id && authMode === 'supabase') {
        const safeName = selectedFile.name.replace(/[^a-zA-Z0-9._-]/g, '_')
        const candidatePath = `${user.id}/${Date.now()}_${safeName}`
        const { error: uploadError } = await supabase.storage
          .from('plant-scans')
          .upload(candidatePath, selectedFile, {
            contentType: selectedFile.type || 'image/jpeg',
            upsert: false,
          })
        if (!uploadError) {
          storagePath = candidatePath
        }
      }

      const imageBase64 = await fileToBase64(selectedFile)
      const result = await analyzePlantScan(accessToken, {
        image_base64: imageBase64,
        mime_type: selectedFile.type || 'image/jpeg',
        plant_id: selectedPlantId || null,
        notes: notes.trim(),
        storage_path: storagePath,
        file_size_bytes: selectedFile.size,
        language,
      })

      setAnalysisResult(result)
      recordNewScanInCache(result)
      setNotes('')

      const primaryDisease = result?.scan?.diseases?.[0]
      notify({
        type: result?.scan?.is_healthy ? 'success' : 'warning',
        title: primaryDisease
          ? `${primaryDisease.disease_name} detected`
          : `${result?.scan?.crop_identified || 'Plant'} scan complete`,
        message: 'Saved to Health History with step-by-step care actions.',
      })
    } catch (err) {
      setError(err.detail || err.message || 'Failed to analyze plant image.')
    } finally {
      setSubmitting(false)
    }
  }

  const diagnosisScan = analysisResult?.scan || null
  const primaryDisease = diagnosisScan?.diseases?.[0] || null
  const diagnosisSeverity = diagnosisScan?.overall_severity || 'healthy'
  const diagnosisActions = diagnosisScan
    ? analysisResult?.recommendations?.length
      ? analysisResult.recommendations
      : resolveScanActions(diagnosisScan, language)
    : []

  const severityMeta =
    diagnosisSeverity === 'high'
      ? { pill: 'bg-rose-600 text-white', banner: 'bg-rose-50 border-rose-200', label: t('status.high', 'Urgent Risk') }
      : diagnosisSeverity === 'moderate'
        ? { pill: 'bg-amber-600 text-white', banner: 'bg-amber-50 border-amber-200', label: t('status.moderate', 'Watch Closely') }
        : { pill: 'bg-[#166534] text-white', banner: 'bg-[#ECFDF5] border-[#22C55E]/30', label: t('status.healthy', 'Healthy') }

  const askAiQuery = diagnosisScan
    ? primaryDisease
      ? `My ${diagnosisScan.crop_identified || 'plant'} scan detected ${primaryDisease.disease_name} (${diagnosisSeverity} risk). Give me a simple organic treatment plan.`
      : `My ${diagnosisScan.crop_identified || 'plant'} leaf looks healthy. What preventive care should I follow this week?`
    : ''

  const handleDownloadScanPdf = () => {
    if (!diagnosisScan) return
    const weatherSummary = weather
      ? `${weather.location} • ${formatTemp(weather.temperature_c)} • ${weather.humidity_pct}% ${t('weather.humidity', 'Humidity')}`
      : ''
    downloadIndividualScanPdf({
      scan: {
        ...diagnosisScan,
        summary: analysisResult?.summary || diagnosisScan.summary,
        recommendations: diagnosisActions,
      },
      language,
      accountDisplay: profile?.full_name || user?.email || 'Farmer Account',
      weatherSummary,
      previewImageUrl: previewUrl,
    })
  }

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

        {/* Visual 3-Step Photo Guide Banner */}
        <section className="grid gap-3 rounded-3xl border border-[#22C55E]/25 bg-[#ECFDF5]/85 p-4 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-2xl bg-white/90 px-4 py-3 shadow-2xs">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Sun className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-extrabold text-[#17231B]">
                {t('scan.step1Title', '1. Good Daylight')}
              </p>
              <p className="text-[11px] text-[#17231B]/65">
                {t('scan.step1Sub', 'Avoid dark shadows on the leaf')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl bg-white/90 px-4 py-3 shadow-2xs">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
              <Leaf className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-extrabold text-[#17231B]">
                {t('scan.step2Title', '2. One Leaf Close-Up')}
              </p>
              <p className="text-[11px] text-[#17231B]/65">
                {t('scan.step2Sub', 'Fill the frame with the spotted leaf')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl bg-white/90 px-4 py-3 shadow-2xs">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
              <Camera className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-extrabold text-[#17231B]">
                {t('scan.step3Title', '3. Keep Camera Steady')}
              </p>
              <p className="text-[11px] text-[#17231B]/65">
                {t('scan.step3Sub', 'Hold still for a sharp, clear photo')}
              </p>
            </div>
          </div>
        </section>

        {/* 2-Column Farmer-First Scan Workspace */}
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Left Column: Upload / Live Camera Capture */}
          <section className="rounded-3xl border border-[#166534]/12 bg-white p-6 shadow-xs lg:col-span-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-extrabold text-[#17231B]">
                {t('scan.uploadHeading', 'Upload or Take Leaf Photo')}
              </h2>
              <span className="rounded-full bg-[#F8FAF7] border border-[#166534]/12 px-3 py-1 text-[11px] font-bold text-[#166534]">
                JPG • PNG • WebP
              </span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={(e) => validateAndSetFile(e.target.files?.[0])}
              className="hidden"
            />
            <input
              ref={nativeCameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => validateAndSetFile(e.target.files?.[0])}
              className="hidden"
            />

            {!previewUrl ? (
              <div
                onDragEnter={(e) => {
                  e.preventDefault()
                  dragCounterRef.current += 1
                  setIsDragging(true)
                }}
                onDragOver={(e) => {
                  e.preventDefault()
                  e.dataTransfer.dropEffect = 'copy'
                }}
                onDragLeave={(e) => {
                  e.preventDefault()
                  dragCounterRef.current -= 1
                  if (dragCounterRef.current <= 0) {
                    dragCounterRef.current = 0
                    setIsDragging(false)
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault()
                  dragCounterRef.current = 0
                  setIsDragging(false)
                  validateAndSetFile(e.dataTransfer.files?.[0])
                }}
                className={`flex flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-10 text-center transition-all duration-200 ${
                  isDragging
                    ? 'scale-[1.01] border-[#22C55E] bg-[#DCFCE7]/50'
                    : 'border-[#166534]/25 bg-[#F8FAF7] hover:border-[#166534]/45'
                }`}
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#166534]">
                  <UploadCloud className="h-8 w-8" aria-hidden="true" />
                </span>
                <p className="mt-4 text-base font-extrabold text-[#17231B]">
                  {t('scan.dropPrompt', 'Drop Leaf Photo Here')}
                </p>
                <p className="mt-1 text-xs text-[#17231B]/65">
                  {t('scan.dropSub', 'Use your camera or choose a photo from your device')}
                </p>

                <div className="mt-6 grid w-full max-w-md gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={handleOpenCamera}
                    className="btn-snappy inline-flex items-center justify-center gap-2 rounded-2xl bg-[#166534] px-5 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-[#14532d] cursor-pointer"
                  >
                    <Camera className="h-4.5 w-4.5" aria-hidden="true" />
                    <span>{t('scan.cameraBtn', 'Open Live Camera')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="btn-snappy inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-[#166534]/20 bg-white px-5 py-3.5 text-sm font-bold text-[#166534] hover:bg-[#DCFCE7]/50 cursor-pointer"
                  >
                    <ImagePlus className="h-4.5 w-4.5" aria-hidden="true" />
                    <span>{t('scan.browseBtn', 'Choose Photo')}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="animate-card-pop space-y-3">
                <div className="relative overflow-hidden rounded-2xl border border-[#166534]/15 bg-[#F8FAF7]">
                  <img
                    src={previewUrl}
                    alt="Selected plant leaf preview"
                    className="max-h-72 w-full object-contain mx-auto"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#166534]/12 bg-[#F8FAF7] px-4 py-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[#22C55E]" aria-hidden="true" />
                    <span className="truncate text-xs font-bold text-[#17231B]">
                      {selectedFile?.name} ({selectedFile ? formatFileSize(selectedFile.size) : ''})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="btn-snappy rounded-xl border border-[#166534]/20 bg-white px-3 py-1.5 text-xs font-bold text-[#166534] cursor-pointer"
                    >
                      {t('common.replace', 'Replace')}
                    </button>
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="btn-snappy inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-bold text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t('common.remove', 'Remove')}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Visual Plant Linking Chips */}
            {accessToken && visiblePlants.length > 0 && (
              <div>
                <p className="text-xs font-bold text-[#17231B] mb-2">
                  {t('scan.linkPlant', 'Link to My Plant')}{' '}
                  <span className="font-normal text-[#17231B]/55">
                    ({t('common.optional', 'Optional')})
                  </span>
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setPlantOverride('')}
                    className={`btn-snappy rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
                      selectedPlantId === ''
                        ? 'bg-[#166534] text-white'
                        : 'border border-[#166534]/15 bg-[#F8FAF7] text-[#17231B]/75 hover:bg-[#DCFCE7]/50'
                    }`}
                  >
                    {t('scan.unassigned', 'Unassigned')}
                  </button>
                  {visiblePlants.map((plant) => {
                    const active = selectedPlantId === plant.id
                    return (
                      <button
                        key={plant.id}
                        type="button"
                        onClick={() => setPlantOverride(plant.id)}
                        className={`btn-snappy rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
                          active
                            ? 'bg-[#166534] text-white shadow-xs'
                            : 'border border-[#166534]/15 bg-[#F8FAF7] text-[#17231B]/80 hover:bg-[#DCFCE7]/50'
                        }`}
                      >
                        {plant.name}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            <div>
              <label htmlFor="scan-notes" className="block text-xs font-bold text-[#17231B]">
                {t('scan.quickNote', 'Add a Quick Note')}{' '}
                <span className="font-normal text-[#17231B]/55">
                  ({t('common.optional', 'Optional')})
                </span>
              </label>
              <input
                id="scan-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t(
                  'scan.quickNotePlaceholder',
                  "e.g. Yellow spots noticed after yesterday's rain..."
                )}
                className="mt-1.5 w-full rounded-2xl border border-[#166534]/20 bg-[#F8FAF7] px-4 py-3 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800"
              >
                <AlertCircle className="h-4.5 w-4.5 shrink-0 text-rose-600" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="button"
              disabled={submitting || !selectedFile}
              onClick={handleAnalyzePlant}
              className="btn-snappy inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#166534] py-4 text-sm font-extrabold text-white shadow-md shadow-[#166534]/15 hover:bg-[#14532d] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4.5 w-4.5 animate-spin" aria-hidden="true" />
                  <span>{t('scan.analyzingBtn', 'Checking Leaf with Gemini AI...')}</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4.5 w-4.5 text-[#86EFAC]" aria-hidden="true" />
                  <span>{t('scan.analyzeBtn', 'Check Plant Health with AI')}</span>
                </>
              )}
            </button>
          </section>

          {/* Right Column: Live AI Diagnosis Result Panel */}
          <section className="rounded-3xl border border-[#166534]/12 bg-white p-6 shadow-xs lg:col-span-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-[#17231B]">
                {t('scan.resultTitle', 'Live AI Diagnosis Result')}
              </h2>
              {analysisResult?.model_used && (
                <span className="rounded-full bg-[#DCFCE7] px-3 py-1 text-[11px] font-bold text-[#166534]">
                  Gemini Vision
                </span>
              )}
            </div>

            {submitting ? (
              <div className="rounded-3xl border border-[#22C55E]/25 bg-[#ECFDF5]/60 p-8 text-center space-y-3">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#166534] text-[#86EFAC]">
                  <Loader2 className="h-7 w-7 animate-spin" aria-hidden="true" />
                </span>
                <p className="text-base font-extrabold text-[#17231B]">
                  {t('scan.analyzingBtn', 'Checking Leaf with Gemini AI...')}
                </p>
                <p className="text-xs text-[#17231B]/65">
                  {t(
                    'scan.analyzingSub',
                    'Identifying crop, inspecting spots & preparing simple cure steps in your language.'
                  )}
                </p>
              </div>
            ) : diagnosisScan ? (
              <div className="animate-card-pop space-y-5">
                {/* Clean Wide Horizontal Status Banner (Fixed!) */}
                <div
                  className={`flex flex-col gap-3.5 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${severityMeta.banner}`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {previewUrl && (
                      <img
                        src={previewUrl}
                        alt="Scanned leaf"
                        className="h-16 w-16 shrink-0 rounded-xl object-cover ring-2 ring-white shadow-xs"
                      />
                    )}
                    <div className="min-w-0">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide whitespace-nowrap ${severityMeta.pill}`}
                      >
                        {diagnosisSeverity === 'high' && (
                          <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
                        )}
                        {severityMeta.label}
                      </span>
                      <h3 className="mt-1.5 text-lg font-extrabold text-[#17231B] leading-snug">
                        {primaryDisease
                          ? localizeDomainText(primaryDisease.disease_name, language)
                          : diagnosisScan.is_healthy
                            ? t('status.healthy', 'Healthy')
                            : diagnosisScan.crop_identified}
                      </h3>
                      <p className="text-xs font-medium text-[#17231B]/65">
                        {diagnosisScan.crop_identified || ''} •{' '}
                        {t('scan.savedHistory', 'Saved to Health History')}
                      </p>
                    </div>
                  </div>

                  {diagnosisScan.ai_confidence != null && (
                    <div className="shrink-0 self-start sm:self-center rounded-2xl bg-white px-4 py-2.5 text-center border border-[#166534]/12 shadow-2xs">
                      <p className="text-lg font-extrabold text-[#166534] leading-none tabular-nums">
                        {Math.round(Number(diagnosisScan.ai_confidence) * 100)}%
                      </p>
                      <p className="mt-1 text-[10px] font-bold uppercase text-[#17231B]/60 whitespace-nowrap">
                        {t('report.confidence', 'AI Match')}
                      </p>
                    </div>
                  )}
                </div>

                {/* Current Plant State */}
                <div className="rounded-2xl border border-[#166534]/12 bg-[#F8FAF7] p-4">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#166534]">
                    <Info className="h-4 w-4" aria-hidden="true" />
                    <span>{t('scan.whatIsWrong', 'Current Plant State')}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#17231B]/90">
                    {analysisResult.summary || diagnosisScan.summary}
                  </p>
                </div>

                {/* What To Do Today — Numbered Action Cards */}
                {diagnosisActions.length > 0 && (
                  <div>
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#166534] mb-2.5">
                      {t('scan.whatToDo', 'What To Do Today')}
                    </h4>
                    <div className="space-y-2.5">
                      {diagnosisActions.map((rec, idx) => {
                        const style = CATEGORY_ICON[rec.category] || CATEGORY_ICON.monitoring
                        const Icon = style.icon
                        return (
                          <div
                            key={rec.id || `${rec.title}-${idx}`}
                            className="flex items-start gap-3 rounded-2xl border border-[#166534]/12 bg-[#F8FAF7] p-3.5"
                          >
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${style.badge}`}
                            >
                              <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-[#17231B]">
                                {idx + 1}. {rec.title}
                              </p>
                              <p className="mt-0.5 text-xs leading-relaxed text-[#17231B]/75">
                                {rec.description}
                              </p>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Action Footer: Ask AI Crop Doctor + Download Detailed PDF + Next Leaf */}
                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <Link
                    to={`/ai-assistant?prompt=${encodeURIComponent(askAiQuery)}`}
                    className="btn-snappy inline-flex items-center gap-2 rounded-2xl bg-[#166534] px-5 py-3 text-xs font-extrabold text-white shadow-sm hover:bg-[#14532d]"
                  >
                    <Sparkles className="h-4 w-4 text-[#86EFAC]" aria-hidden="true" />
                    <span>{t('scan.askDoctorBtn', 'Ask AI Crop Doctor')}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>

                  <button
                    type="button"
                    onClick={handleDownloadScanPdf}
                    className="btn-snappy inline-flex items-center gap-2 rounded-2xl border border-[#166534]/25 bg-[#ECFDF5] px-4 py-3 text-xs font-extrabold text-[#166534] hover:bg-[#DCFCE7] cursor-pointer"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>{t('scan.downloadPdfBtn', 'Download Detailed PDF')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="btn-snappy rounded-2xl border border-[#166534]/15 bg-white px-4 py-3 text-xs font-bold text-[#17231B]/80 hover:bg-[#F8FAF7] cursor-pointer"
                  >
                    {t('scan.nextLeafBtn', 'Scan Next Leaf')}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <LeafCompareSlider
                  imageSrc={heroLeafImg}
                  beforeLabel={t('scan.compareBefore', 'Natural Leaf')}
                  afterLabel={t('scan.compareAfter', 'AI Scan Grid')}
                />
                <div className="rounded-2xl border border-dashed border-[#166534]/20 bg-[#F8FAF7] p-6 text-center space-y-2">
                  <h3 className="text-base font-extrabold text-[#17231B]">
                    {t('scan.emptyResultTitle', 'Your Diagnosis Report Appears Here')}
                  </h3>
                  <p className="mx-auto max-w-md text-xs leading-relaxed text-[#17231B]/70">
                    {t(
                      'scan.emptyResultSub',
                      'Capture or upload a leaf photo on the left to see plant health severity, plain-language state summary, step-by-step remedies, and a printable Detailed PDF report in your selected language.'
                    )}
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Live Camera Capture Modal */}
      {cameraOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="camera-capture-title"
            className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#17231B]/70 p-4 backdrop-blur-xs"
            onClick={closeCameraModal}
          >
            <div
              className="modal-panel w-full max-w-xl overflow-hidden rounded-3xl border border-[#166534]/20 bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#166534]/10 px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <Camera className="h-4.5 w-4.5 text-[#166534]" aria-hidden="true" />
                  <h3 id="camera-capture-title" className="text-sm font-extrabold text-[#17231B]">
                    {t('scan.captureModalTitle', 'Capture Leaf Photo')}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={closeCameraModal}
                  aria-label="Close camera capture"
                  className="btn-snappy rounded-lg p-1.5 text-[#17231B]/60 hover:bg-[#DCFCE7]/50 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative bg-[#0B170F] aspect-[4/3] w-full flex items-center justify-center overflow-hidden">
                {cameraError ? (
                  <div className="px-6 text-center text-white space-y-3">
                    <AlertCircle className="mx-auto h-8 w-8 text-amber-300" aria-hidden="true" />
                    <p className="text-xs leading-relaxed text-white/85">{cameraError}</p>
                    <button
                      type="button"
                      onClick={() => {
                        closeCameraModal()
                        nativeCameraInputRef.current?.click()
                      }}
                      className="btn-snappy inline-flex items-center gap-1.5 rounded-xl bg-[#6BFF8F] px-4 py-2 text-xs font-extrabold text-[#072613] cursor-pointer"
                    >
                      <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Open Device Camera Picker</span>
                    </button>
                  </div>
                ) : (
                  <>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="h-full w-full object-cover"
                    />
                    <div aria-hidden="true" className="pointer-events-none absolute inset-8">
                      <span className="absolute top-0 left-0 h-7 w-7 rounded-tl-lg border-t-[3px] border-l-[3px] border-[#4ADE80]" />
                      <span className="absolute top-0 right-0 h-7 w-7 rounded-tr-lg border-t-[3px] border-r-[3px] border-[#4ADE80]" />
                      <span className="absolute bottom-0 left-0 h-7 w-7 rounded-bl-lg border-b-[3px] border-l-[3px] border-[#4ADE80]" />
                      <span className="absolute bottom-0 right-0 h-7 w-7 rounded-br-lg border-b-[3px] border-r-[3px] border-[#4ADE80]" />
                    </div>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-[#F8FAF7]">
                <button
                  type="button"
                  onClick={() =>
                    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'))
                  }
                  className="btn-snappy inline-flex items-center gap-1.5 rounded-xl border border-[#166534]/20 bg-white px-3.5 py-2 text-xs font-bold text-[#166534] hover:bg-[#DCFCE7]/50 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('scan.flipCamera', 'Flip Camera')}</span>
                </button>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={closeCameraModal}
                    className="btn-snappy rounded-xl border border-[#166534]/20 bg-white px-4 py-2 text-xs font-bold text-[#17231B] cursor-pointer"
                  >
                    {t('common.cancel', 'Cancel')}
                  </button>
                  <button
                    type="button"
                    disabled={!cameraReady}
                    onClick={handleCapturePhoto}
                    className="btn-snappy inline-flex items-center gap-1.5 rounded-xl bg-[#166534] px-5 py-2 text-xs font-extrabold text-white hover:bg-[#14532d] disabled:opacity-50 cursor-pointer"
                  >
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('scan.capturePhoto', 'Capture Photo')}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  )
}

export default ScanPlantPage
