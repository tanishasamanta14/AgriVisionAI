import { useCallback, useEffect, useRef, useState } from 'react'
import { MoveHorizontal } from 'lucide-react'

function clampPct(n) {
  return Math.min(100, Math.max(0, n))
}

/**
 * Interactive draggable & keyboard-accessible before/after leaf comparison slider
 * adapted from 21st.dev Image Comparison Slider (id 31523) to AgriVision AI's theme.
 */
function LeafCompareSlider({
  imageSrc,
  imageAlt = 'Leaf health scan example',
  beforeLabel = 'Natural Leaf Photo',
  afterLabel = 'AI Symptom Scan',
  defaultPosition = 52,
  className = '',
}) {
  const frameRef = useRef(null)
  const draggingRef = useRef(false)
  const [position, setPosition] = useState(defaultPosition)
  const [interacted, setInteracted] = useState(false)

  // Subtle one-shot gentle sweep on mount so farmers immediately notice it's draggable
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const t1 = window.setTimeout(() => {
      if (!interacted) setPosition(66)
    }, 550)
    const t2 = window.setTimeout(() => {
      if (!interacted) setPosition(defaultPosition)
    }, 1150)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [defaultPosition, interacted])

  const updateFromClientX = useCallback((clientX) => {
    const el = frameRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    if (!rect.width) return
    const next = clampPct(((clientX - rect.left) / rect.width) * 100)
    setPosition(Math.round(next))
  }, [])

  const handlePointerDown = (e) => {
    draggingRef.current = true
    setInteracted(true)
    e.currentTarget.setPointerCapture?.(e.pointerId)
    updateFromClientX(e.clientX)
  }

  const handlePointerMove = (e) => {
    if (!draggingRef.current) return
    updateFromClientX(e.clientX)
  }

  const handlePointerUp = () => {
    draggingRef.current = false
  }

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault()
      setInteracted(true)
      setPosition((p) => clampPct(p - 4))
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault()
      setInteracted(true)
      setPosition((p) => clampPct(p + 4))
    } else if (e.key === 'Home') {
      e.preventDefault()
      setInteracted(true)
      setPosition(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      setInteracted(true)
      setPosition(100)
    }
  }

  return (
    <div
      ref={frameRef}
      role="slider"
      tabIndex={0}
      aria-label="Compare natural leaf photo and AI scan grid"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={position}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
      className={`relative aspect-[16/9] w-full select-none overflow-hidden rounded-2xl border border-[#166534]/15 bg-[#0B3B1E] shadow-xs touch-none cursor-ew-resize ${className}`}
    >
      {/* Base Layer: Natural Daylight Photo */}
      <img
        src={imageSrc}
        alt={imageAlt}
        draggable={false}
        className="h-full w-full object-cover"
      />

      {/* Clipped AI Scan Overlay Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          clipPath: `inset(0 ${100 - position}% 0 0)`,
          transition: interacted ? 'none' : 'clip-path 480ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <img
          src={imageSrc}
          alt=""
          draggable={false}
          className="h-full w-full object-cover contrast-125 saturate-125 brightness-95"
        />
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(74,222,128,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(74,222,128,0.45) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-[#0B3B1E]/45 via-transparent to-[#22C55E]/20" />
      </div>

      {/* Corner Labels */}
      <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-[#0B3B1E]/85 px-2.5 py-1 text-[11px] font-bold text-[#86EFAC] backdrop-blur-xs">
        {afterLabel}
      </span>
      <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-white/92 px-2.5 py-1 text-[11px] font-bold text-[#17231B] shadow-2xs backdrop-blur-xs">
        {beforeLabel}
      </span>

      {/* Divider Line + Draggable Handle */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.4)]"
        style={{
          left: `${position}%`,
          transition: interacted ? 'none' : 'left 480ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <span className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#166534] bg-white text-[#166534] shadow-md">
          <MoveHorizontal className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
    </div>
  )
}

export default LeafCompareSlider
