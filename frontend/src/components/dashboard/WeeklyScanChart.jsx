/**
 * Compact 7-day stacked column chart comparing healthy vs disease-detected scans.
 */
function WeeklyScanChart({ data }) {
  const maxDayTotal = Math.max(
    1,
    ...data.map((item) => item.healthy + item.diseased)
  )

  return (
    <div className="flex h-full flex-col justify-between">
      <div className="flex items-center gap-4 text-xs font-medium text-[#17231B]/75 mb-4">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#22C55E]" />
          Healthy Scans
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
          Disease Detected
        </span>
      </div>

      <div
        role="img"
        aria-label="Weekly scan activity bar chart"
        className="grid grid-cols-7 items-end gap-2.5 pt-4 h-44 border-b border-[#166534]/12 pb-2"
      >
        {data.map((item) => {
          const total = item.healthy + item.diseased
          const totalHeightPct = Math.round((total / maxDayTotal) * 100)
          const healthyShare = total > 0 ? Math.round((item.healthy / total) * 100) : 0
          const diseasedShare = total > 0 ? 100 - healthyShare : 0

          return (
            <div key={item.day} className="flex h-full flex-col items-center justify-end gap-1.5">
              <span className="text-[11px] font-semibold text-[#17231B]/65">
                {total}
              </span>
              <div
                className="w-full max-w-[30px] overflow-hidden rounded-t-lg bg-[#DCFCE7]/50 flex flex-col justify-end transition-all duration-300"
                style={{ height: `${Math.max(12, totalHeightPct)}%` }}
                title={`${item.day}: ${item.healthy} healthy, ${item.diseased} disease detected`}
              >
                {item.diseased > 0 && (
                  <div
                    className="w-full bg-amber-500"
                    style={{ height: `${diseasedShare}%` }}
                  />
                )}
                {item.healthy > 0 && (
                  <div
                    className="w-full bg-[#22C55E]"
                    style={{ height: `${healthyShare}%` }}
                  />
                )}
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-2 grid grid-cols-7 gap-2.5 text-center text-[11px] font-semibold text-[#17231B]/65">
        {data.map((item) => (
          <span key={item.day}>{item.day}</span>
        ))}
      </div>
    </div>
  )
}

export default WeeklyScanChart
