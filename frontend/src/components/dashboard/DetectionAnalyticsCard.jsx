import { BarChart3 } from 'lucide-react'
import { Link } from 'react-router-dom'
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
import { usePreferences } from '../../context/PreferencesContext'
import { localizeDomainText } from '../../i18n/translations'

const SEGMENT_COLORS = {
  Healthy: '#22C55E',
  'Moderate Risk': '#F59E0B',
  'High Risk': '#EF4444',
}

const SEGMENT_CHIP_STYLE = {
  Healthy: 'bg-[#ECFDF5] border-[#22C55E]/25 text-[#166534]',
  'Moderate Risk': 'bg-amber-50 border-amber-200 text-amber-900',
  'High Risk': 'bg-rose-50 border-rose-200 text-rose-800',
}

const SEGMENT_LABEL_KEY = {
  Healthy: 'analytics.healthy',
  'Moderate Risk': 'analytics.moderateRisk',
  'High Risk': 'analytics.highRisk',
}

/**
 * Real-data AI Detection Analytics card backed by /api/v1/dashboard/analytics.
 * Uses natural flex stacking (zero vertical voids) with health summary pills,
 * responsive area/donut charts, and top detected conditions.
 */
function DetectionAnalyticsCard({ analytics, days, onDaysChange, loading }) {
  const { language, t } = usePreferences()
  const hasData = Boolean(analytics?.has_data && analytics.daily_trends?.length)
  const healthyPct =
    analytics?.total_scans > 0
      ? Math.round((analytics.healthy_scans / analytics.total_scans) * 100)
      : 0

  const labelSegment = (name) => t(SEGMENT_LABEL_KEY[name] || '', name)

  return (
    <div className="min-w-0 rounded-3xl border border-[#166534]/12 bg-white p-5 shadow-xs lg:col-span-5 flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
            <BarChart3 className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-[#17231B]">
              {t('analytics.title', 'AI Detection Analytics')}
            </h2>
            <p className="text-xs text-[#17231B]/60">
              {t('analytics.subtitle', 'Plant scan activity over the last')} {days}{' '}
              {t('analytics.days', 'days')}
            </p>
          </div>
        </div>

        <select
          value={days}
          onChange={(e) => onDaysChange(Number(e.target.value))}
          aria-label="Select analytics timeframe"
          className="rounded-xl border border-[#166534]/15 bg-[#F8FAF7] px-3 py-1.5 text-xs font-bold text-[#17231B] focus:border-[#166534] focus:outline-none cursor-pointer"
        >
          <option value={7}>{t('common.last7Days', 'Last 7 Days')}</option>
          <option value={30}>{t('common.last30Days', 'Last 30 Days')}</option>
        </select>
      </div>

      {loading ? (
        <div className="flex-1 grid gap-4 sm:grid-cols-12 items-center" aria-label="Loading scan analytics">
          <div className="skeleton-shimmer h-52 rounded-2xl sm:col-span-7" />
          <div className="flex flex-col items-center justify-center gap-3 sm:col-span-5">
            <div className="skeleton-shimmer h-28 w-28 rounded-full" />
            <div className="skeleton-shimmer h-3 w-24 rounded-full" />
          </div>
        </div>
      ) : !hasData ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[#166534]/20 bg-[#F8FAF7] px-4 py-10 text-center">
          <p className="text-sm font-bold text-[#17231B]">
            {t('analytics.emptyTitle', 'Analytics will appear after your first plant scan.')}
          </p>
          <p className="mt-1 text-xs text-[#17231B]/65">
            {t(
              'analytics.emptySub',
              'Weekly trends and health distribution are computed from your recorded scans.'
            )}
          </p>
          <Link
            to="/scan"
            className="mt-4 rounded-xl bg-[#166534] px-4 py-2 text-xs font-bold text-white hover:bg-[#14532d]"
          >
            {t('analytics.goToScan', 'Go to Scan Plant')}
          </Link>
        </div>
      ) : (
        <>
          {/* Compact 3-pill Health Breakdown Strip */}
          {Array.isArray(analytics.distribution) && analytics.distribution.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {analytics.distribution.map((item) => (
                <div
                  key={item.name}
                  className={`rounded-2xl border px-3 py-2 text-center ${
                    SEGMENT_CHIP_STYLE[item.name] || 'bg-[#F8FAF7] border-[#166534]/12 text-[#17231B]'
                  }`}
                >
                  <p className="text-base font-extrabold leading-none tabular-nums">
                    {item.count}
                  </p>
                  <p className="mt-1 truncate text-[11px] font-bold opacity-80">
                    {labelSegment(item.name)}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Responsive Area Trend + Donut Ring */}
          <div className="flex-1 grid items-center gap-4 sm:grid-cols-12">
            <div className="h-52 w-full min-w-0 sm:col-span-7">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={analytics.daily_trends}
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
                    dataKey="label"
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
                    name={t('analytics.scans', 'Scans')}
                    stroke="#16A34A"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#agriScanAreaFill)"
                    dot={{ r: 3.5, fill: '#16A34A', stroke: '#ffffff', strokeWidth: 1.5 }}
                    activeDot={{ r: 5 }}
                    animationDuration={650}
                    animationEasing="ease-out"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-col items-center sm:col-span-5">
              <div
                className="relative h-36 w-36"
                role="img"
                aria-label={`${healthyPct}% ${t('analytics.healthy', 'Healthy')}. ${analytics.distribution
                  .map((item) => `${labelSegment(item.name)} ${item.percentage}% (${item.count})`)
                  .join(', ')}`}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.distribution}
                      dataKey="percentage"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={42}
                      outerRadius={60}
                      startAngle={90}
                      endAngle={-270}
                      paddingAngle={2}
                      stroke="none"
                      animationDuration={650}
                      animationEasing="ease-out"
                    >
                      {analytics.distribution.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={SEGMENT_COLORS[entry.name] || '#22C55E'}
                        />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-extrabold text-[#17231B] leading-none">
                    {healthyPct}%
                  </span>
                  <span className="mt-0.5 text-[11px] font-bold text-[#17231B]/65">
                    {t('analytics.healthy', 'Healthy')}
                  </span>
                </div>
              </div>

              <ul className="mt-2 space-y-1 text-xs font-semibold text-[#17231B]/85">
                {analytics.distribution.map((item) => (
                  <li key={item.name} className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: SEGMENT_COLORS[item.name] || '#22C55E' }}
                    />
                    <span>
                      {labelSegment(item.name)} ({item.percentage}%)
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Top Detected Conditions Strip */}
          {Array.isArray(analytics.top_diseases) && analytics.top_diseases.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 border-t border-[#166534]/10 pt-3">
              <span className="text-xs font-bold text-[#17231B]/65">
                {t('analytics.topFindings', 'Top Findings:')}
              </span>
              {analytics.top_diseases.slice(0, 3).map((d) => (
                <span
                  key={d.disease_name}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#166534]/12 bg-[#F8FAF7] px-3 py-1 text-xs font-bold text-[#17231B]"
                >
                  <span>{localizeDomainText(d.disease_name, language)}</span>
                  <span className="rounded-full bg-[#DCFCE7] px-1.5 py-0.5 text-[11px] font-extrabold text-[#166534]">
                    {d.count}
                  </span>
                </span>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default DetectionAnalyticsCard
