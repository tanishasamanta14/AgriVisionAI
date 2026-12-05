/**
 * SVG donut chart & breakdown bars displaying plant health distribution
 * across Healthy, Moderate-Risk, and High-Risk categories.
 */
function PlantHealthChart({ plants }) {
  const total = plants.length || 1
  const healthyCount = plants.filter((p) => p.riskTier === 'healthy').length
  const moderateCount = plants.filter((p) => p.riskTier === 'moderate').length
  const highCount = plants.filter((p) => p.riskTier === 'high').length

  const healthyPct = Math.round((healthyCount / total) * 100)
  const moderatePct = Math.round((moderateCount / total) * 100)
  const highPct = Math.max(0, 100 - healthyPct - moderatePct)

  const radius = 52
  const circumference = 2 * Math.PI * radius

  const segments = [
    {
      label: 'Healthy',
      count: healthyCount,
      pct: healthyPct,
      color: '#22C55E',
      badgeBg: 'bg-[#DCFCE7] text-[#166534]',
    },
    {
      label: 'Moderate-Risk',
      count: moderateCount,
      pct: moderatePct,
      color: '#F59E0B',
      badgeBg: 'bg-amber-100 text-amber-800',
    },
    {
      label: 'High-Risk',
      count: highCount,
      pct: highPct,
      color: '#EF4444',
      badgeBg: 'bg-rose-100 text-rose-800',
    },
  ]

  let cumulativeFraction = 0

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div className="relative flex h-40 w-40 shrink-0 items-center justify-center">
        <svg viewBox="0 0 140 140" className="h-40 w-40 -rotate-90" role="img" aria-label="Plant health distribution chart">
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="#E5E7EB"
            strokeWidth="16"
          />
          {segments.map((seg) => {
            const fraction = seg.count / total
            const dashArray = `${fraction * circumference} ${circumference}`
            const dashOffset = -cumulativeFraction * circumference
            cumulativeFraction += fraction
            if (seg.count === 0) return null
            return (
              <circle
                key={seg.label}
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth="16"
                strokeDasharray={dashArray}
                strokeDashoffset={dashOffset}
                strokeLinecap="butt"
              />
            )
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-2xl font-extrabold text-[#17231B]">{plants.length}</span>
          <span className="text-[11px] font-medium text-[#17231B]/65">Sample Plots</span>
        </div>
      </div>

      <div className="w-full flex-1 space-y-3.5">
        {segments.map((seg) => (
          <div key={seg.label}>
            <div className="flex items-center justify-between text-xs font-semibold">
              <div className="flex items-center gap-2 text-[#17231B]">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: seg.color }}
                />
                <span>{seg.label}</span>
              </div>
              <span className="text-[#17231B]/75">
                {seg.count} ({seg.pct}%)
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F8FAF7] border border-[#166534]/10">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${seg.pct}%`, backgroundColor: seg.color }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default PlantHealthChart
