import { createElement } from 'react'
import { Link } from 'react-router-dom'

/**
 * Animated 3-icon stacked empty-state card adapted from 21st.dev Empty State (id 1435)
 * to AgriVision AI's botanical green palette (#166534 / #F8FAF7 / #DCFCE7).
 */
function EmptyStateCard({
  title,
  description,
  icons = [],
  action,
  compact = false,
  className = '',
}) {
  const iconList = Array.isArray(icons) ? icons.filter(Boolean) : []

  return (
    <div
      className={`group rounded-3xl border-2 border-dashed border-[#166534]/20 bg-[#F8FAF7] text-center transition-colors duration-300 hover:border-[#166534]/35 hover:bg-[#ECFDF5]/55 ${
        compact ? 'px-5 py-8' : 'px-6 py-11'
      } ${className}`}
    >
      {iconList.length > 0 && (
        <div className="flex justify-center isolate">
          {iconList.length === 3 ? (
            <>
              <div className="relative left-2.5 top-1.5 grid h-11 w-11 place-items-center rounded-2xl border border-[#166534]/15 bg-white text-[#166534]/80 shadow-md -rotate-6 transition-transform duration-300 group-hover:-translate-x-4 group-hover:-rotate-12 group-hover:-translate-y-0.5">
                {createElement(iconList[0], { className: 'h-5 w-5', 'aria-hidden': 'true' })}
              </div>
              <div className="relative z-10 grid h-12 w-12 place-items-center rounded-2xl border border-[#22C55E]/30 bg-[#DCFCE7] text-[#166534] shadow-md transition-transform duration-300 group-hover:-translate-y-1">
                {createElement(iconList[1], { className: 'h-5.5 w-5.5', 'aria-hidden': 'true' })}
              </div>
              <div className="relative right-2.5 top-1.5 grid h-11 w-11 place-items-center rounded-2xl border border-[#166534]/15 bg-white text-[#166534]/80 shadow-md rotate-6 transition-transform duration-300 group-hover:translate-x-4 group-hover:rotate-12 group-hover:-translate-y-0.5">
                {createElement(iconList[2], { className: 'h-5 w-5', 'aria-hidden': 'true' })}
              </div>
            </>
          ) : (
            <div className="grid h-12 w-12 place-items-center rounded-2xl border border-[#22C55E]/30 bg-[#DCFCE7] text-[#166534] shadow-md transition-transform duration-300 group-hover:-translate-y-0.5">
              {createElement(iconList[0], { className: 'h-5.5 w-5.5', 'aria-hidden': 'true' })}
            </div>
          )}
        </div>
      )}

      <h3
        className={`font-extrabold text-[#17231B] ${
          compact ? 'mt-4 text-sm' : 'mt-5 text-base sm:text-lg'
        }`}
      >
        {title}
      </h3>
      {description && (
        <p
          className={`mx-auto mt-1.5 max-w-md leading-relaxed text-[#17231B]/70 ${
            compact ? 'text-xs' : 'text-xs sm:text-sm'
          }`}
        >
          {description}
        </p>
      )}

      {action && (
        <div className="mt-5 flex justify-center">
          {action.to ? (
            <Link
              to={action.to}
              className="btn-snappy inline-flex items-center gap-2 rounded-2xl bg-[#166534] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-[#14532d]"
            >
              <span>{action.label}</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={action.onClick}
              className="btn-snappy inline-flex items-center gap-2 rounded-2xl border border-[#166534]/20 bg-white px-5 py-2.5 text-xs font-extrabold text-[#166534] shadow-2xs hover:bg-[#DCFCE7]/60 cursor-pointer"
            >
              <span>{action.label}</span>
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default EmptyStateCard
