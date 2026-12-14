import { useState } from 'react'
import { BarChart3 } from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  DEMO_BIWEEKLY_SCAN_ACTIVITY,
  DEMO_HEALTH_DISTRIBUTION,
  DEMO_WEEKLY_SCAN_ACTIVITY,
} from '../../data/dashboardPreviewData'

/**
 * AI Detection Analytics card with Recharts area trendline and health donut chart.
 */
function DetectionAnalyticsCard() {
  const [range, setRange] = useState('7d')
  const chartData =
    range === '7d' ? DEMO_WEEKLY_SCAN_ACTIVITY : DEMO_BIWEEKLY_SCAN_ACTIVITY

  return (
    <div className="min-w-0 rounded-2xl border border-[#166534]/10 bg-white p-5 shadow-xs lg:col-span-5 flex flex-col justify-between">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#DCFCE7] text-[#166534]">
            <BarChart3 className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-bold text-[#17231B]">
              AI Detection Analytics
            </h2>
            <p className="text-xs text-[#17231B]/60">
              Plant scan activity over the {range === '7d' ? 'last 7 days' : 'last 14 days'} (Preview)
            </p>
          </div>
        </div>

        <select
          value={range}
          onChange={(e) => setRange(e.target.value)}
          aria-label="Select analytics timeframe"
          className="rounded-xl border border-[#166534]/15 bg-[#F8FAF7] px-3 py-1.5 text-xs font-semibold text-[#17231B] focus:border-[#166534] focus:outline-none cursor-pointer"
        >
          <option value="7d">Last 7 Days</option>
          <option value="14d">Last 14 Days</option>
        </select>
      </div>

      <div className="mt-4 grid items-center gap-4 sm:grid-cols-12">
        {/* Smooth Area Chart */}
        <div className="h-48 w-full min-w-0 sm:col-span-7">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="agriScanAreaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22C55E" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#22C55E" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E5E7EB"
              />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: '#4B5563' }}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: '#4B5563' }}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid rgba(22, 101, 52, 0.15)',
                  fontSize: '12px',
                }}
              />
              <Area
                type="monotone"
                dataKey="scans"
                name="Scans (Preview)"
                stroke="#16A34A"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#agriScanAreaFill)"
                dot={{ r: 3.5, fill: '#16A34A', stroke: '#ffffff', strokeWidth: 1.5 }}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Donut Distribution Chart + Legend */}
        <div className="flex flex-col items-center sm:col-span-5">
          <div className="relative h-32 w-32">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={DEMO_HEALTH_DISTRIBUTION}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={38}
                  outerRadius={54}
                  startAngle={90}
                  endAngle={-270}
                  paddingAngle={2}
                  stroke="none"
                >
                  {DEMO_HEALTH_DISTRIBUTION.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-extrabold text-[#17231B]">75%</span>
              <span className="text-[10px] font-medium text-[#17231B]/65">Healthy</span>
            </div>
          </div>

          <ul className="mt-2 space-y-1 text-[11px] font-medium text-[#17231B]/80">
            {DEMO_HEALTH_DISTRIBUTION.map((item) => (
              <li key={item.name} className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span>
                  {item.name} ({item.value}%)
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

export default DetectionAnalyticsCard
