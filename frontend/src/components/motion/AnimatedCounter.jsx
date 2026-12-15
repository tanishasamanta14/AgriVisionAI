import { useEffect, useRef, useState } from 'react'

/**
 * Smooth ease-out count-up animation for dashboard KPI numbers.
 * Renders final value immediately when prefers-reduced-motion is enabled.
 */
function AnimatedCounter({ value = 0, duration = 650 }) {
  const target = Number.isFinite(Number(value)) ? Number(value) : 0
  const [display, setDisplay] = useState(target)
  const prevTargetRef = useRef(target)

  useEffect(() => {
    const startVal = prevTargetRef.current
    prevTargetRef.current = target

    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      startVal === target
    ) {
      setDisplay(target)
      return
    }

    let frameId = 0
    const startTime = performance.now()

    const tick = (now) => {
      const elapsed = now - startTime
      const progress = Math.min(1, elapsed / duration)
      const eased = 1 - (1 - progress) ** 3
      const next = Math.round(startVal + (target - startVal) * eased)
      setDisplay(next)
      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick)
      }
    }

    frameId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frameId)
  }, [target, duration])

  return <>{display}</>
}

export default AnimatedCounter
