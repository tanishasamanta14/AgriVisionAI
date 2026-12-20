import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  ImagePlus,
  RefreshCw,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import DemoModeBanner from '../components/dashboard/DemoModeBanner'
import SupabaseConnectionBanner from '../components/dashboard/SupabaseConnectionBanner'
import { useAuth } from '../context/AuthContext'
import { usePreferences } from '../context/PreferencesContext'
import { useToast } from '../context/ToastContext'
import { supabase } from '../lib/supabaseClient'
import { analyzePlantScan, fetchPlants } from '../services/api'

const ALLOWED_TYPES = ['image/jpeg', 'image/png']
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png']
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024 // 10 MB

const SEVERITY_STYLE = {
  healthy: 'bg-[#DCFCE7] text-[#166534] border border-[#22C55E]/25',
  low: 'bg-[#DCFCE7] text-[#166534] border border-[#22C55E]/25',
  moderate: 'bg-amber-100 text-amber-800 border border-amber-200',
  high: 'bg-rose-100 text-rose-800 border border-rose-200',
}

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

/**
 * Resize large camera/phone leaf photos to <= 1280px JPEG base64 for fast Gemini Vision inference.
 */
function prepareImageForAnalysis(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      try {
        const maxDim = 1280
        let { width, height } = img
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height)
          width = Math.max(1, Math.round(width * ratio))
          height = Math.max(1, Math.round(height * ratio))
        }
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) throw new Error('Canvas unavailable')
        ctx.drawImage(img, 0, 0, width, height)
        const dataUrl = canvas.toDataURL('image/jpeg', 0.86)
        URL.revokeObjectURL(objectUrl)
        resolve({
          image_base64: dataUrl.split(',')[1] || '',
          mime_type: 'image/jpeg',
        })
      } catch {
        URL.revokeObjectURL(objectUrl)
        const reader = new FileReader()
        reader.onload = () => {
          const result = String(reader.result || '')
          resolve({
            image_base64: result.includes(',') ? result.split(',')[1] : result,
            mime_type: file.type || 'image/jpeg',
          })
        }
        reader.onerror = () => reject(new Error('Unable to read image file.'))
        reader.readAsDataURL(file)
      }
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Unable to decode selected image.'))
    }
    img.src = objectUrl
  })
}

/**
 * Scan Plant upload & Gemini Vision AI diagnosis page (/scan).
 * Supports drag-and-drop, file browsing, and direct live camera capture.
 */
function ScanPlantPage({ backendSupabaseStatus }) {
  const fileInputRef = useRef(null)
  const nativeCameraInputRef = useRef(null)
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const dragCounterRef = useRef(0)

  const [searchParams] = useSearchParams()
  const { supabaseConfigured, accessToken, user, isDemoUser, authMode } = useAuth()
  const { language, t } = usePreferences()
  const { notify } = useToast()

  const [plants, setPlants] = useState([])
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
    const controller = new AbortController()
    fetchPlants(accessToken, controller.signal)
      .then((rows) => setPlants(Array.isArray(rows) ? rows : []))
      .catch(() => setPlants([]))
    return () => controller.abort()
  }, [accessToken])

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
            'Unable to access camera. Check browser camera permissions or use the native device camera button.'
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
      const msg = 'Unsupported file format. Please upload a JPG, JPEG, or PNG image.'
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

    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setSelectedFile(file)
    setPreviewUrl(URL.createObjectURL(file))
    notify({
      type: 'success',
      title: 'Leaf image ready',
      message: `${file.name} (${formatFileSize(file.size)}) ready for AI diagnosis.`,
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
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setSelectedFile(null)
    setPreviewUrl('')
    setError('')
    setAnalysisResult(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
    if (nativeCameraInputRef.current) nativeCameraInputRef.current.value = ''
  }

  const handleDragEnter = (e) => {
    e.preventDefault()
    dragCounterRef.current += 1
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    dragCounterRef.current -= 1
    if (dragCounterRef.current <= 0) {
      dragCounterRef.current = 0
      setIsDragging(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    dragCounterRef.current = 0
    setIsDragging(false)
    validateAndSetFile(e.dataTransfer.files?.[0])
  }

  const handleScanClick = async () => {
    if (!selectedFile || !accessToken) return
    setError('')
    setAnalysisResult(null)
    setSubmitting(true)

    try {
      let storagePath = null
      if (supabaseConfigured && supabase && user?.id) {
        try {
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
        } catch {
          // Storage upload is best-effort; continue with live Gemini Vision diagnosis
        }
      }

      const encoded = await prepareImageForAnalysis(selectedFile)
      const result = await analyzePlantScan(accessToken, {
        image_base64: encoded.image_base64,
        mime_type: encoded.mime_type,
        plant_id: selectedPlantId || null,
        notes,
        storage_path: storagePath,
        file_size_bytes: selectedFile.size,
        language,
      })

      setAnalysisResult(result)
      notify({
        type: result.scan.is_healthy ? 'success' : 'warning',
        title: result.is_plant_leaf ? 'AI Diagnosis Complete' : 'Non-Plant Image Detected',
        message: result.is_plant_leaf
          ? `${result.scan.crop_identified}: ${
              result.scan.is_healthy
                ? 'Healthy foliage'
                : result.scan.diseases?.[0]?.disease_name || 'Potential stress detected'
            }.`
          : 'Please upload a clear photo of a plant leaf for accurate screening.',
      })
    } catch (err) {
      const msg = err.detail || err.message || 'Unable to analyze plant image.'
      setError(msg)
      notify({ type: 'error', title: 'Analysis failed', message: msg })
    } finally {
      setSubmitting(false)
    }
  }

  const askPrompt = analysisResult
    ? encodeURIComponent(
        `I just scanned ${analysisResult.scan.plant_name || analysisResult.scan.crop_identified}. ` +
          `Gemini AI reported: ${analysisResult.summary} ` +
          `What step-by-step care plan should I follow over the next 7 days?`
      )
    : ''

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

        <div className="rounded-2xl border border-[#166534]/15 bg-[#DCFCE7]/55 p-4 flex items-start gap-3">
          <Sparkles className="h-5 w-5 shrink-0 text-[#166534] mt-0.5" aria-hidden="true" />
          <div className="text-sm text-[#17231B]/85">
            <span className="font-bold text-[#166534]">Gemini Vision AI Active:</span>{' '}
            Upload or capture a leaf photo for real-time crop identification, disease screening,
            and personalized treatment recommendations saved directly to your history.
          </div>
        </div>

        <section className="rounded-3xl border border-[#166534]/12 bg-white p-6 shadow-xs sm:p-8">
          <h2 className="text-lg font-bold text-[#17231B]">
            {t('scan.uploadHeading', 'Upload or Capture Leaf Image')}
          </h2>
          <p className="mt-1 text-xs text-[#17231B]/65">
            Drag &amp; drop, browse files, or capture directly with your camera • JPG, JPEG, PNG • Max 10 MB
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,image/jpeg,image/png"
            onChange={(e) => validateAndSetFile(e.target.files?.[0])}
            className="hidden"
            aria-label="Browse plant image file"
          />
          <input
            ref={nativeCameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => validateAndSetFile(e.target.files?.[0])}
            className="hidden"
            aria-label="Capture plant photo with device camera"
          />

          {!previewUrl ? (
            <div
              onDragEnter={handleDragEnter}
              onDragOver={(e) => e.preventDefault()}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`group mt-5 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-14 text-center transition-all duration-200 ${
                isDragging
                  ? 'scale-[1.01] border-[#22C55E] bg-[#DCFCE7]/45 shadow-md shadow-[#22C55E]/10'
                  : 'border-[#166534]/25 bg-[#F8FAF7] hover:border-[#166534]/45'
              }`}
            >
              <span
                className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#166534] transition-transform duration-200 ${
                  isDragging ? 'scale-110 -translate-y-1' : 'group-hover:-translate-y-0.5'
                }`}
              >
                <UploadCloud className="h-7 w-7" aria-hidden="true" />
              </span>
              <p className="mt-4 text-base font-bold text-[#17231B]">
                {isDragging ? 'Drop your leaf photo to preview' : 'Drag and drop your plant image here'}
              </p>
              <p className="mt-1 text-xs text-[#17231B]/65">
                Clear daylight photos of leaves work best for Gemini Vision AI diagnostics
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-snappy inline-flex items-center gap-2 rounded-xl bg-[#166534] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:-translate-y-0.5 hover:bg-[#14532d] hover:shadow-md cursor-pointer"
                >
                  <ImagePlus className="h-4 w-4" aria-hidden="true" />
                  <span>{t('scan.browseBtn', 'Browse Image')}</span>
                </button>
                <button
                  type="button"
                  onClick={handleOpenCamera}
                  className="btn-snappy inline-flex items-center gap-2 rounded-xl border border-[#166534]/25 bg-white px-5 py-2.5 text-sm font-semibold text-[#166534] shadow-xs hover:-translate-y-0.5 hover:bg-[#DCFCE7]/50 cursor-pointer"
                >
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  <span>{t('scan.cameraBtn', 'Use Camera')}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="animate-card-pop mt-5 space-y-5">
              <div className="relative overflow-hidden rounded-2xl border border-[#166534]/15 bg-[#F8FAF7]">
                <img
                  src={previewUrl}
                  alt="Selected plant leaf preview"
                  className="max-h-96 w-full object-contain mx-auto"
                />
                {submitting && (
                  <div
                    aria-hidden="true"
                    className="hero-scan-beam pointer-events-none absolute inset-x-4 top-4 bottom-4"
                  >
                    <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-[#22C55E] to-transparent shadow-[0_0_14px_rgba(34,197,94,0.95)]" />
                    <div className="h-8 w-full bg-gradient-to-b from-[#22C55E]/25 to-transparent" />
                  </div>
                )}
              </div>

              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#166534]/12 bg-[#F8FAF7] p-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3 min-w-0">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#22C55E]" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#17231B]">
                      {selectedFile?.name}
                    </p>
                    <p className="text-xs text-[#17231B]/65">
                      {selectedFile ? formatFileSize(selectedFile.size) : ''} • Ready for Gemini Vision
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleOpenCamera}
                    className="btn-snappy inline-flex items-center gap-1.5 rounded-xl border border-[#166534]/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#166534] hover:bg-[#DCFCE7]/50 cursor-pointer"
                  >
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Retake Photo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="btn-snappy rounded-xl border border-[#166534]/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#166534] hover:bg-[#DCFCE7]/50 cursor-pointer"
                  >
                    Replace Image
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="btn-snappy inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>

              {accessToken && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#17231B]">
                      Link to Plant (optional)
                    </label>
                    <select
                      value={selectedPlantId}
                      onChange={(e) => setPlantOverride(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#166534]/20 bg-[#F8FAF7] px-3.5 py-2 text-sm"
                    >
                      <option value="">Unassigned scan</option>
                      {visiblePlants.map((plant) => (
                        <option key={plant.id} value={plant.id}>
                          {plant.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#17231B]">
                      Field Notes (optional)
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g. Lower leaf yellowing observed"
                      className="mt-1 w-full rounded-xl border border-[#166534]/20 bg-[#F8FAF7] px-3.5 py-2 text-sm"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
            >
              <AlertCircle className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-end gap-4 border-t border-[#166534]/10 pt-5">
            <button
              type="button"
              onClick={handleScanClick}
              disabled={!selectedFile || submitting}
              className={`btn-snappy inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold transition-all ${
                selectedFile && !submitting
                  ? 'bg-[#166534] text-white shadow-sm hover:bg-[#14532d] cursor-pointer'
                  : 'bg-[#166534]/25 text-[#17231B]/45 cursor-not-allowed'
              }`}
            >
              <ScanLine className="h-4 w-4" aria-hidden="true" />
              <span>
                {submitting
                  ? t('scan.analyzingBtn', 'Analyzing with Gemini AI...')
                  : t('scan.analyzeBtn', 'Analyze Plant with AI')}
              </span>
            </button>
          </div>

          {/* Live Gemini Vision Diagnosis Report */}
          {analysisResult && (
            <div
              role="status"
              className="animate-card-pop mt-6 rounded-2xl border border-[#166534]/15 bg-[#F8FAF7] p-6 space-y-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#166534]/10 pb-4">
                <div className="flex items-start gap-3">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                      analysisResult.scan.is_healthy
                        ? 'bg-[#DCFCE7] text-[#166534]'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {analysisResult.scan.is_healthy ? (
                      <ShieldCheck className="h-6 w-6" aria-hidden="true" />
                    ) : (
                      <AlertTriangle className="h-6 w-6" aria-hidden="true" />
                    )}
                  </span>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#166534]">
                      Gemini Vision Diagnosis • {analysisResult.model_used}
                    </p>
                    <h3 className="mt-0.5 text-lg font-extrabold text-[#17231B]">
                      {analysisResult.scan.crop_identified}
                      {analysisResult.scan.plant_name
                        ? ` (${analysisResult.scan.plant_name})`
                        : ''}
                    </h3>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                      SEVERITY_STYLE[analysisResult.scan.overall_severity] ||
                      SEVERITY_STYLE.healthy
                    }`}
                  >
                    {analysisResult.scan.is_healthy
                      ? 'Healthy Foliage'
                      : `${analysisResult.scan.overall_severity} severity`}
                  </span>
                  {analysisResult.scan.ai_confidence != null && (
                    <span className="rounded-full border border-[#166534]/15 bg-white px-3 py-1 text-xs font-semibold text-[#17231B]">
                      {Math.round(analysisResult.scan.ai_confidence * 100)}% confidence
                    </span>
                  )}
                </div>
              </div>

              <p className="text-sm leading-relaxed text-[#17231B]/85">
                {analysisResult.summary}
              </p>

              {analysisResult.scan.diseases?.length > 0 && (
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#17231B]/65">
                    Detected Conditions
                  </h4>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {analysisResult.scan.diseases.map((d) => (
                      <div
                        key={d.id}
                        className="rounded-xl border border-[#166534]/12 bg-white p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-[#17231B]">
                            {d.disease_name}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                              SEVERITY_STYLE[d.severity] || SEVERITY_STYLE.moderate
                            }`}
                          >
                            {d.severity}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs text-[#17231B]/65">
                          Confidence: {Math.round((d.confidence || 0) * 100)}% • Affected area:{' '}
                          {d.affected_area_pct ?? 0}%
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {analysisResult.recommendations?.length > 0 && (
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#17231B]/65">
                    Recommended Actions (Saved to AI Assistant)
                  </h4>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {analysisResult.recommendations.map((rec) => (
                      <div
                        key={rec.id}
                        className="rounded-xl border border-[#166534]/12 bg-white p-4"
                      >
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#166534]">
                          {rec.category}
                        </span>
                        <p className="mt-0.5 text-sm font-bold text-[#17231B]">{rec.title}</p>
                        <p className="mt-1 text-xs leading-relaxed text-[#17231B]/75">
                          {rec.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[#166534]/10">
                <Link
                  to={`/history?scan=${encodeURIComponent(analysisResult.scan.id)}`}
                  className="btn-snappy inline-flex items-center gap-1.5 rounded-xl border border-[#166534]/20 bg-white px-4 py-2 text-xs font-semibold text-[#166534] hover:bg-[#DCFCE7]/50"
                >
                  <span>View in Health History</span>
                </Link>
                <Link
                  to={`/ai-assistant?prompt=${askPrompt}`}
                  className="btn-snappy inline-flex items-center gap-1.5 rounded-xl bg-[#166534] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14532d]"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ask AI Agronomist</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          )}
        </section>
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
              className="modal-panel w-full max-w-xl overflow-hidden rounded-2xl border border-[#166534]/20 bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#166534]/10 px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <Camera className="h-4.5 w-4.5 text-[#166534]" aria-hidden="true" />
                  <h3 id="camera-capture-title" className="text-sm font-bold text-[#17231B]">
                    Capture Leaf Photo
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
                      className="btn-snappy inline-flex items-center gap-1.5 rounded-xl bg-[#22C55E] px-4 py-2 text-xs font-bold text-[#082611] cursor-pointer"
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
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-8"
                    >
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
                  className="btn-snappy inline-flex items-center gap-1.5 rounded-xl border border-[#166534]/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#166534] hover:bg-[#DCFCE7]/50 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Flip Camera</span>
                </button>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={closeCameraModal}
                    className="btn-snappy rounded-xl border border-[#166534]/20 bg-white px-4 py-2 text-xs font-semibold text-[#17231B] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={!cameraReady}
                    onClick={handleCapturePhoto}
                    className="btn-snappy inline-flex items-center gap-1.5 rounded-xl bg-[#166534] px-5 py-2 text-xs font-semibold text-white hover:bg-[#14532d] disabled:opacity-50 cursor-pointer"
                  >
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Capture Photo</span>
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
