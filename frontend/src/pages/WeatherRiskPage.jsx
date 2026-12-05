import { CloudRain, CloudSunRain, Droplets, ShieldAlert, Thermometer } from 'lucide-react'
import { Link } from 'react-router-dom'
import PreviewBadge from '../components/dashboard/PreviewBadge'
import { DEMO_WEATHER_PREVIEW } from '../data/dashboardPreviewData'
import DashboardLayout from '../layouts/DashboardLayout'

/**
 * Weather & Disease Risk page (/weather-risk).
 */
function WeatherRiskPage({ apiStatus }) {
  return (
    <DashboardLayout
      title="Weather & Risk"
      subtitle="Environmental disease risk monitoring"
      apiStatus={apiStatus}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <PreviewBadge label="Illustrative Weather Preview (Phase 9 Integration)" />
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
              {DEMO_WEATHER_PREVIEW.riskLevel}
            </span>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#166534]/10 bg-[#F8FAF7] p-5">
              <Thermometer className="h-5 w-5 text-[#166534]" aria-hidden="true" />
              <p className="mt-3 text-2xl font-extrabold text-[#17231B]">
                {DEMO_WEATHER_PREVIEW.temperature}
              </p>
              <p className="text-xs text-[#17231B]/65">Ambient Temperature (Sample)</p>
            </div>
            <div className="rounded-2xl border border-[#166534]/10 bg-[#F8FAF7] p-5">
              <Droplets className="h-5 w-5 text-[#166534]" aria-hidden="true" />
              <p className="mt-3 text-2xl font-extrabold text-[#17231B]">
                {DEMO_WEATHER_PREVIEW.humidity}
              </p>
              <p className="text-xs text-[#17231B]/65">Relative Humidity (Sample)</p>
            </div>
            <div className="rounded-2xl border border-[#166534]/10 bg-[#F8FAF7] p-5">
              <CloudRain className="h-5 w-5 text-[#166534]" aria-hidden="true" />
              <p className="mt-3 text-2xl font-extrabold text-[#17231B]">
                {DEMO_WEATHER_PREVIEW.rainfall}
              </p>
              <p className="text-xs text-[#17231B]/65">Forecast Rainfall (Sample)</p>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-[#166534]/15 bg-[#DCFCE7]/45 p-5 flex items-start gap-3.5">
            <CloudSunRain className="h-5 w-5 shrink-0 text-[#166534] mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold text-[#17231B]">
                Live Weather API Coming in Phase 9
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-[#17231B]/75">
                Once the external Weather API key and geolocation endpoints are connected in
                FastAPI, this page will calculate real-time fungal blight, mildew, and pest
                pressure scores for your farm coordinates.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-xs flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 shrink-0 text-[#166534] mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-bold text-[#17231B]">
                Suspect weather-triggered leaf spots?
              </h3>
              <p className="text-xs text-[#17231B]/70">
                Prepare a leaf photograph in the Scan Plant workspace.
              </p>
            </div>
          </div>
          <Link
            to="/scan"
            className="rounded-xl bg-[#166534] px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-[#14532d]"
          >
            Go to Scan Plant
          </Link>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default WeatherRiskPage
