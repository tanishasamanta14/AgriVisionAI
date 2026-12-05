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
import DashboardLayout from '../layouts/DashboardLayout'

const ALLOWED_TYPES = ['image/jpeg', 'image/png']
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png']
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024 // 10 MB

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

/**
 * Scan Plant image upload interface (/scan).
 * Validates format and size without simulating fake AI predictions.
 */
function ScanPlantPage({ apiStatus }) {
  const fileInputRef = useRef(null)
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState('')
  const [scanAttempted, setScanAttempted] = useState(false)

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const validateAndSetFile = (file) => {
    setError('')
    setScanAttempted(false)

    if (!file) return

    const lowerName = file.name.toLowerCase()
    const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext))
    const hasValidMime = ALLOWED_TYPES.includes(file.type)

    if (!hasValidMime && !hasValidExt) {
      setError('Unsupported file format. Please upload a JPG, JPEG, or PNG image.')
      return
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError(
        `Image exceeds the 10 MB size limit (selected file: ${formatFileSize(file.size)}).`
      )
      return
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }

    const objectUrl = URL.createObjectURL(file)
    setSelectedFile(file)
    setPreviewUrl(objectUrl)
  }

  const handleFileChange = (event) => {
    const file = event.target.files?.[0]
    validateAndSetFile(file)
  }

  const handleDrop = (event) => {
    event.preventDefault()
    setIsDragging(false)
    const file = event.dataTransfer.files?.[0]
    validateAndSetFile(file)
  }

  const handleRemoveImage = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }
    setSelectedFile(null)
    setPreviewUrl('')
    setError('')
    setScanAttempted(false)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleScanClick = () => {
    if (!selectedFile) return
    setScanAttempted(true)
  }

  return (
    <DashboardLayout
      title="Scan Plant"
      subtitle="Upload a plant or leaf image for upcoming AI disease analysis"
      apiStatus={apiStatus}
    >
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-2xl border border-[#166534]/15 bg-[#DCFCE7]/55 p-4 flex items-start gap-3">
          <Info className="h-5 w-5 shrink-0 text-[#166534] mt-0.5" aria-hidden="true" />
          <div className="text-sm text-[#17231B]/85">
            <span className="font-semibold text-[#166534]">
              AI Model Integration Pending (Phases 5–6):
            </span>{' '}
            You can upload and validate leaf images here right now. Real AI plant
            identification and disease detection will activate once the FastAPI vision
            models are connected.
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
            onChange={handleFileChange}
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
              onDrop={handleDrop}
              className={`mt-5 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-14 text-center transition-colors ${
                isDragging
                  ? 'border-[#22C55E] bg-[#DCFCE7]/45'
                  : 'border-[#166534]/25 bg-[#F8FAF7] hover:border-[#166534]/45'
              }`}
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#166534]">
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
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#166534] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#14532d] cursor-pointer"
              >
                <ImagePlus className="h-4 w-4" aria-hidden="true" />
                <span>Browse Image</span>
              </button>
            </div>
          ) : (
            <div className="mt-5 space-y-5">
              <div className="relative overflow-hidden rounded-2xl border border-[#166534]/15 bg-[#F8FAF7]">
                <img
                  src={previewUrl}
                  alt="Selected plant leaf preview"
                  className="max-h-96 w-full object-contain mx-auto"
                />
              </div>

              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#166534]/12 bg-[#F8FAF7] p-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3 min-w-0">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#22C55E]" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#17231B]">
                      {selectedFile?.name}
                    </p>
                    <p className="text-xs text-[#17231B]/65">
                      {selectedFile ? formatFileSize(selectedFile.size) : ''} • Ready for
                      validation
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

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#166534]/10 pt-5">
            <p className="text-xs text-[#17231B]/65">
              Images stay in your browser preview until backend upload endpoints launch.
            </p>
            <button
              type="button"
              onClick={handleScanClick}
              disabled={!selectedFile}
              className={`inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold transition-all ${
                selectedFile
                  ? 'bg-[#166534] text-white shadow-sm hover:bg-[#14532d] cursor-pointer'
                  : 'bg-[#166534]/25 text-[#17231B]/45 cursor-not-allowed'
              }`}
            >
              <ScanLine className="h-4 w-4" aria-hidden="true" />
              <span>Scan Plant</span>
            </button>
          </div>

          {scanAttempted && (
            <div
              role="status"
              className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-5"
            >
              <h3 className="text-sm font-bold text-amber-900">
                AI Scanning Will Be Available After Model Integration
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-amber-800">
                Your image passed format and size validation, and no fake diagnosis was
                generated. Real plant identification and disease detection will run via the
                FastAPI inference endpoint once PyTorch, YOLO, and classification models are
                integrated in Phases 5–6.
              </p>
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  )
}

export default ScanPlantPage
