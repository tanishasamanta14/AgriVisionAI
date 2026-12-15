import { useEffect, useRef, useState } from 'react'

const VARIANT_CLASS = {
  up: 'reveal-up',
  soft: 'reveal-soft',
  scale: 'reveal-scale',
  left: 'reveal-left',
  right: 'reveal-right',
}

/**
 * Scroll-triggered entrance reveal using IntersectionObserver.
 * Keeps content immediately visible when prefers-reduced-motion is enabled.
 */
function Reveal({
  as: Tag = 'div',
  variant = 'up',
  delay = 0,
  threshold = 0.12,
  className = '',
  style,
  children,
  ...rest
}) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return true
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    if (visible) return
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold, rootMargin: '0px 0px -32px 0px' }
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [visible, threshold])

  const variantClass = VARIANT_CLASS[variant] || VARIANT_CLASS.up

  return (
    <Tag
      ref={ref}
      className={`reveal ${variantClass} ${visible ? 'is-visible' : ''} ${className}`.trim()}
      style={{ '--reveal-delay': `${delay}ms`, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  )
}

export default Reveal
