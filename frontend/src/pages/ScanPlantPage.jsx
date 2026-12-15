import { useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Info,
  ScanLine,
  Trash2,
  UploadCloud,
} from 'lucide-react'
import DemoModeBanner from '../components/dashboard/DemoModeBanner'
import SupabaseConnectionBanner from '../components/dashboard/SupabaseConnectionBanner'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { supabase } from '../lib/supabaseClient'
import { createScanRecord, fetchPlants } from '../services/api'

const ALLOWED_TYPES = ['image/jpeg', 'image/png']
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png']
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024 // 10 MB

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

/**
 * Scan Plant upload page (/scan).
 * Persists uploaded image & scan metadata to Supabase Storage + PostgreSQL when
 * authenticated, without fabricating AI predictions before model integration.
 */
function ScanPlantPage({ backendSupabaseStatus }) {
  const fileInputRef = useRef(null)
  const { supabaseConfigured, accessToken, user, isDemoUser, authMode } = useAuth()
  const { notify } = useToast()

  const [plants, setPlants] = useState([])
  const [selectedPlantId, setSelectedPlantId] = useState('')
  const [notes, setNotes] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [scanResultMessage, setScanResultMessage] = useState('')

  useEffect(() => {
    if (!accessToken) {
      setPlants([])
      return
    }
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

  const validateAndSetFile = (file) => {
    setError('')
    setScanResultMessage('')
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
      message: `${file.name} (${formatFileSize(file.size)}) passed validation.`,
    })
  }

  const handleRemoveImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setSelectedFile(null)
    setPreviewUrl('')
    setError('')
    setScanResultMessage('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleScanClick = async () => {
    if (!selectedFile) return
    setError('')
    setScanResultMessage('')

    if (!supabaseConfigured || !accessToken || !supabase || !user) {
      setScanResultMessage(
        'AI analysis will become available after model integration. Sign in with configured Supabase credentials to save scan uploads.'
      )
      return
    }

    setSubmitting(true)
    try {
      const safeName = selectedFile.name.replace(/[^a-zA-Z0-9._-]/g, '_')
      const storagePath = `${user.id}/${Date.now()}-${safeName}`

      const { error: uploadError } = await supabase.storage
        .from('plant-scans')
        .upload(storagePath, selectedFile, {
          contentType: selectedFile.type || 'image/jpeg',
          upsert: false,
        })

      if (uploadError) {
        throw new Error(uploadError.message)
      }

      await createScanRecord(accessToken, {
        plant_id: selectedPlantId || null,
        notes,
        storage_path: storagePath,
        mime_type: selectedFile.type || 'image/jpeg',
        file_size_bytes: selectedFile.size,
      })

      setScanResultMessage(
        'Image uploaded and scan record saved to PostgreSQL (status: awaiting_model). AI analysis will become available after model integration.'
      )
    } catch (err) {
      setError(err.detail || err.message || 'Unable to submit scan upload.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
        <DemoModeBanner isDemoUser={isDemoUser} authMode={authMode} />

        <SupabaseConnectionBanner
          supabaseConfigured={supabaseConfigured}
          isAuthenticated={Boolean(accessToken)}
          backendSupabaseStatus={backendSupabaseStatus}
          isDemoUser={isDemoUser}
        />

        <div className="rounded-2xl border border-[#166534]/15 bg-[#DCFCE7]/55 p-4 flex items-start gap-3">
          <Info className="h-5 w-5 shrink-0 text-[#166534] mt-0.5" aria-hidden="true" />
          <div className="text-sm text-[#17231B]/85">
            AI analysis will become available after model integration. No simulated
            disease predictions or confidence scores are generated.
          </div>
        </div>

        <section className="rounded-3xl border border-[#166534]/12 bg-white p-6 shadow-xs sm:p-8">
          <h2 className="text-lg font-bold text-[#17231B]">Upload Leaf Image</h2>
          <p className="mt-1 text-xs text-[#17231B]/65">
            Supported formats: JPG, JPEG, PNG • Maximum file size: 10 MB
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,image/jpeg,image/png"
            onChange={(e) => validateAndSetFile(e.target.files?.[0])}
            className="hidden"
            aria-label="Browse plant image file"
          />

          {!previewUrl ? (
            <div
              onDragOver={(e) => {
                e.preventDefault()
                setIsDragging(true)
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault()
                setIsDragging(false)
                validateAndSetFile(e.dataTransfer.files?.[0])
              }}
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
                Drag and drop your plant image here
              </p>
              <p className="mt-1 text-xs text-[#17231B]/65">
                Clear daylight photos of leaves work best for AI screening
              </p>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn-snappy mt-6 inline-flex items-center gap-2 rounded-xl bg-[#166534] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:-translate-y-0.5 hover:bg-[#14532d] hover:shadow-md cursor-pointer"
              >
                <ImagePlus className="h-4 w-4" aria-hidden="true" />
                <span>Browse Image</span>
              </button>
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
                      {selectedFile ? formatFileSize(selectedFile.size) : ''} • Validated
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-xl border border-[#166534]/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#166534] hover:bg-[#DCFCE7]/50 cursor-pointer"
                  >
                    Replace Image
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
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
                      onChange={(e) => setSelectedPlantId(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#166534]/20 bg-[#F8FAF7] px-3.5 py-2 text-sm"
                    >
                      <option value="">Unassigned scan</option>
                      {plants.map((plant) => (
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
              className={`inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold transition-all ${
                selectedFile && !submitting
                  ? 'bg-[#166534] text-white shadow-sm hover:bg-[#14532d] cursor-pointer'
                  : 'bg-[#166534]/25 text-[#17231B]/45 cursor-not-allowed'
              }`}
            >
              <ScanLine className="h-4 w-4" aria-hidden="true" />
              <span>{submitting ? 'Uploading...' : 'Scan Plant'}</span>
            </button>
          </div>

          {scanResultMessage && (
            <div
              role="status"
              className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-relaxed text-amber-900"
            >
              {scanResultMessage}
            </div>
          )}
        </section>
      </div>
  )
}

export default ScanPlantPage
