import { useEffect, useRef } from 'react'
import heroFieldBg from '../assets/images/hero-field-bg.webp'

const DRIFTING_LEAVES = [
  { left: '12%', delay: '0s', duration: '15s', size: 22 },
  { left: '34%', delay: '-5s', duration: '18s', size: 18 },
  { left: '46%', delay: '-11s', duration: '16s', size: 20 },
  { left: '22%', delay: '-8s', duration: '21s', size: 16 },
]

const FLOATING_PARTICLES = [
  { left: '14%', bottom: '20%', size: 5, duration: '6.5s', delay: '0s' },
  { left: '28%', bottom: '12%', size: 4, duration: '8s', delay: '-2s' },
  { left: '42%', bottom: '18%', size: 6, duration: '7.2s', delay: '-4s' },
  { left: '56%', bottom: '10%', size: 4, duration: '9s', delay: '-1s' },
  { left: '68%', bottom: '16%', size: 5, duration: '6.8s', delay: '-3s' },
  { left: '84%', bottom: '22%', size: 4, duration: '7.8s', delay: '-5s' },
  { left: '91%', bottom: '14%', size: 5, duration: '8.5s', delay: '-2.5s' },
]

/**
 * Lightweight animated canvas rendering a subtle glowing particle wave near
 * the bottom of the hero section, pausing when offscreen or reduced-motion.
 */
function HeroParticleWaveCanvas({ paused = false }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || paused) return

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (motionQuery.matches) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 0
    let height = 0
    let animId = 0
    let isVisible = true
    let phase = 0

    const updateSize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    updateSize()

    const resizeObserver = new ResizeObserver(updateSize)
    resizeObserver.observe(canvas)

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.05 }
    )
    intersectionObserver.observe(canvas)

    const drawWave = () => {
      if (isVisible && width > 0 && height > 0) {
        ctx.clearRect(0, 0, width, height)
        phase += 0.018

        const cols = width < 640 ? 44 : 76
        const rows = 5

        // Soft glowing ribbon curves underneath the dots
        for (let r = 0; r < 2; r += 1) {
          ctx.beginPath()
          for (let i = 0; i <= cols; i += 1) {
            const x = (i / cols) * width
            const y =
              height * 0.56 +
              Math.sin(i * 0.14 + phase + r * 1.1) * (height * 0.16) +
              Math.cos(i * 0.07 - phase * 0.7) * (height * 0.08)
            if (i === 0) ctx.moveTo(x, y)
            else ctx.lineTo(x, y)
          }
          ctx.strokeStyle =
            r === 0 ? 'rgba(34, 197, 94, 0.24)' : 'rgba(220, 252, 231, 0.35)'
          ctx.lineWidth = r === 0 ? 1.5 : 1
          ctx.stroke()
        }

        // Dotted particle mesh wave
        for (let r = 0; r < rows; r += 1) {
          const rowOffset = (r - 2) * 7
          for (let i = 0; i <= cols; i += 1) {
            const t = i / cols
            const x = t * width
            const y =
              height * 0.56 +
              rowOffset +
              Math.sin(i * 0.14 + phase + r * 0.35) * (height * 0.16) +
              Math.cos(i * 0.07 - phase * 0.7) * (height * 0.08)

            const alpha = (0.22 + 0.45 * (1 - r / rows)) * (0.65 + 0.35 * Math.sin(t * Math.PI))
            const radius = r === 0 ? 1.7 : 1.15
            ctx.beginPath()
            ctx.arc(x, y, radius, 0, Math.PI * 2)
            ctx.fillStyle =
              r % 2 === 0
                ? `rgba(134, 239, 172, ${alpha.toFixed(2)})`
                : `rgba(34, 197, 94, ${alpha.toFixed(2)})`
            ctx.fill()
          }
        }
      }

      animId = window.requestAnimationFrame(drawWave)
    }

    animId = window.requestAnimationFrame(drawWave)

    return () => {
      window.cancelAnimationFrame(animId)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
    }
  }, [paused])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-4 h-32 w-full sm:h-40"
    />
  )
}

/**
 * Cinematic animated natural agricultural background + AI particle effects
 * layered behind the AgriVision AI hero content.
 */
function HeroBackground({ paused = false }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {/* Realistic sunlit green agricultural field background */}
      <img
        src={heroFieldBg}
        alt=""
        className="hero-field-animate h-full w-full object-cover object-center opacity-75"
      />

      {/* Text legibility & sunlight blend overlays */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#F8FAF7]/95 via-[#F8FAF7]/78 to-[#F8FAF7]/25 lg:via-[#F8FAF7]/70 lg:to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#F8FAF7]/55 via-transparent to-[#F8FAF7]" />

      {/* Soft green ambient AI glow behind scanner card & horizon */}
      <div className="absolute top-1/4 right-[8%] h-80 w-80 rounded-full bg-[#22C55E]/20 blur-3xl" />
      <div className="absolute -bottom-12 left-1/3 h-56 w-96 rounded-full bg-[#DCFCE7]/50 blur-3xl" />

      {/* Top-left overhanging sunlit foliage gently swaying in wind */}
      <svg
        viewBox="0 0 360 190"
        className="hero-sway-branch hidden sm:block absolute -top-2 -left-4 h-40 w-72 opacity-90 drop-shadow-sm lg:h-48 lg:w-88"
        fill="none"
      >
        <defs>
          <linearGradient id="topLeafGradA" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#166534" />
            <stop offset="65%" stopColor="#22C55E" />
            <stop offset="100%" stopColor="#86EFAC" />
          </linearGradient>
          <linearGradient id="topLeafGradB" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#14532D" />
            <stop offset="100%" stopColor="#4ADE80" />
          </linearGradient>
        </defs>
        <path
          d="M-10 18 Q 110 42 255 18"
          stroke="#166534"
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M25 22 C 35 60, 75 72, 92 38 C 72 18, 45 16, 25 22 Z"
          fill="url(#topLeafGradA)"
        />
        <path
          d="M78 30 C 92 75, 138 82, 150 42 C 128 22, 98 20, 78 30 Z"
          fill="url(#topLeafGradB)"
        />
        <path
          d="M135 28 C 148 64, 192 66, 202 32 C 180 14, 152 16, 135 28 Z"
          fill="url(#topLeafGradA)"
        />
        <path
          d="M192 22 C 204 52, 240 52, 250 24 C 232 10, 208 12, 192 22 Z"
          fill="url(#topLeafGradB)"
        />
        <path
          d="M44 16 C 54 -6, 86 -4, 96 18 C 76 26, 56 26, 44 16 Z"
          fill="url(#topLeafGradB)"
          opacity="0.85"
        />
        <path
          d="M112 20 C 122 -4, 156 -2, 166 20 C 146 28, 126 28, 112 20 Z"
          fill="url(#topLeafGradA)"
          opacity="0.85"
        />
      </svg>

      {/* Slowly drifting falling green leaves */}
      {DRIFTING_LEAVES.map((leaf, idx) => (
        <svg
          key={idx}
          viewBox="0 0 32 32"
          width={leaf.size}
          height={leaf.size}
          className="hero-leaf-drift absolute top-0"
          style={{
            left: leaf.left,
            animationDelay: leaf.delay,
            animationDuration: leaf.duration,
          }}
        >
          <path
            d="M4 24 C6 10, 18 4, 28 6 C26 18, 16 26, 4 24 Z"
            fill={idx % 2 === 0 ? '#22C55E' : '#166534'}
            opacity="0.85"
          />
          <path
            d="M5 23 Q15 15 26 7"
            stroke="#DCFCE7"
            strokeWidth="1.2"
            fill="none"
            opacity="0.7"
          />
        </svg>
      ))}

      {/* Subtle glowing particle wave near bottom */}
      <HeroParticleWaveCanvas paused={paused} />

      {/* Floating ambient particles */}
      {FLOATING_PARTICLES.map((p, idx) => (
        <span
          key={idx}
          className="hero-particle-float absolute rounded-full bg-[#DCFCE7] shadow-[0_0_10px_rgba(34,197,94,0.8)]"
          style={{
            left: p.left,
            bottom: p.bottom,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDuration: p.duration,
            animationDelay: p.delay,
          }}
        />
      ))}

      {/* Layered foreground grass/crop silhouettes swaying gently along bottom */}
      <svg
        viewBox="0 0 420 120"
        className="hero-sway-grass-slow absolute -bottom-2 -left-6 h-24 w-64 opacity-80 blur-[0.4px] sm:h-32 sm:w-96"
        fill="none"
      >
        <path
          d="M10 120 Q35 55 75 18 Q55 72 45 120 Z"
          fill="#166534"
          opacity="0.75"
        />
        <path
          d="M55 120 Q82 40 128 8 Q104 68 92 120 Z"
          fill="#22C55E"
          opacity="0.6"
        />
        <path
          d="M110 120 Q125 60 155 30 Q142 75 138 120 Z"
          fill="#14532D"
          opacity="0.7"
        />
        <path
          d="M155 120 Q188 52 232 24 Q198 76 184 120 Z"
          fill="#22C55E"
          opacity="0.45"
        />
      </svg>

      <svg
        viewBox="0 0 320 120"
        className="hero-sway-grass-fast hidden md:block absolute -bottom-2 -right-4 h-28 w-72 opacity-85 blur-[0.5px]"
        fill="none"
      >
        <path
          d="M290 120 Q275 45 235 12 Q255 68 265 120 Z"
          fill="#166534"
          opacity="0.8"
        />
        <path
          d="M240 120 Q225 56 185 26 Q208 75 215 120 Z"
          fill="#22C55E"
          opacity="0.55"
        />
        <path
          d="M190 120 Q180 72 152 48 Q168 86 172 120 Z"
          fill="#14532D"
          opacity="0.65"
        />
      </svg>
    </div>
  )
}

export default HeroBackground
