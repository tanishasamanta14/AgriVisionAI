/**
 * Donut chart displaying Healthy vs Infected/Disease-Detected scan distribution.
 */
function ScanDistributionChart({ healthyCount, infectedCount }) {
  const total = Math.max(1, healthyCount + infectedCount)
  const healthyPct = Math.round((healthyCount / total) * 100)
  const infectedPct = Math.max(0, 100 - healthyPct)

  const radius = 48
  const circumference = 2 * Math.PI * radius
  const healthyArc = (healthyCount / total) * circumference
  const infectedArc = (infectedCount / total) * circumference

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
        <svg
          viewBox="0 0 128 128"
          className="h-36 w-36 -rotate-90"
          role="img"
          aria-label="Healthy versus infected scan distribution"
        >
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke="#E5E7EB"
            strokeWidth="14"
          />
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke="#22C55E"
            strokeWidth="14"
            strokeDasharray={`${healthyArc} ${circumference}`}
            strokeDashoffset={0}
          />
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke="#F59E0B"
            strokeWidth="14"
            strokeDasharray={`${infectedArc} ${circumference}`}
            strokeDashoffset={-healthyArc}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xl font-extrabold text-[#17231B]">{healthyPct}%</span>
          <span className="text-[11px] font-medium text-[#17231B]/65">Healthy</span>
        </div>
      </div>

      <div className="w-full flex-1 space-y-3">
        <div>
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="inline-flex items-center gap-2 text-[#17231B]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#22C55E]" />
              Healthy Scans
            </span>
            <span className="text-[#17231B]/75">
              {healthyCount} ({healthyPct}%)
            </span>
          </div>
          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F8FAF7] border border-[#166534]/10">
            <div
              className="h-full rounded-full bg-[#22C55E]"
              style={{ width: `${healthyPct}%` }}
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="inline-flex items-center gap-2 text-[#17231B]">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
              Disease Detected
            </span>
            <span className="text-[#17231B]/75">
              {infectedCount} ({infectedPct}%)
            </span>
          </div>
          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F8FAF7] border border-[#166534]/10">
            <div
              className="h-full rounded-full bg-amber-500"
              style={{ width: `${infectedPct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default ScanDistributionChart
