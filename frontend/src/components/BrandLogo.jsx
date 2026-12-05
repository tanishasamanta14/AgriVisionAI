import { Leaf } from 'lucide-react'
import { Link } from 'react-router-dom'

/**
 * Brand mark and wordmark for AgriVision AI.
 */
function BrandLogo({ light = false, to = '/' }) {
  const content = (
    <>
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-xl shadow-sm ${
          light
            ? 'bg-white/15 text-[#DCFCE7] ring-1 ring-white/20'
            : 'bg-[#166534] text-white'
        }`}
      >
        <Leaf className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`text-lg font-bold tracking-tight ${
            light ? 'text-white' : 'text-[#17231B]'
          }`}
        >
          AgriVision <span className={light ? 'text-[#22C55E]' : 'text-[#166534]'}>AI</span>
        </span>
        <span
          className={`text-[10px] font-medium tracking-wide uppercase mt-0.5 ${
            light ? 'text-[#DCFCE7]/80' : 'text-[#166534]/75'
          }`}
        >
          Grow Smarter. Live Greener.
        </span>
      </span>
    </>
  )

  if (to.startsWith('#')) {
    return (
      <a
        href={to}
        className="inline-flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E] rounded-lg"
      >
        {content}
      </a>
    )
  }

  return (
    <Link
      to={to}
      className="inline-flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E] rounded-lg"
    >
      {content}
    </Link>
  )
}

export default BrandLogo
