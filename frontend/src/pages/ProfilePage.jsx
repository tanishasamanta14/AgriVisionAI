import { Mail, MapPin, Shield, Smartphone, User } from 'lucide-react'
import { Link } from 'react-router-dom'
import PreviewBadge from '../components/dashboard/PreviewBadge'
import { DEMO_USER } from '../data/dashboardPreviewData'
import DashboardLayout from '../layouts/DashboardLayout'

/**
 * User Profile & Account Settings page (/profile).
 */
function ProfilePage({ apiStatus }) {
  return (
    <DashboardLayout
      title="Profile"
      subtitle="Grower account settings and cross-platform sync readiness"
      apiStatus={apiStatus}
    >
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-2xl border border-[#166534]/12 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#166534]/10 pb-6">
            <div className="flex items-center gap-4">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#166534] text-xl font-extrabold text-white">
                {DEMO_USER.initials}
              </span>
              <div>
                <h2 className="text-xl font-bold text-[#17231B]">{DEMO_USER.name}</h2>
                <p className="text-sm text-[#17231B]/65">{DEMO_USER.role}</p>
              </div>
            </div>
            <PreviewBadge />
          </div>

          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[#166534]/10 bg-[#F8FAF7] p-4">
              <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#17231B]/60">
                <Mail className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
                Email
              </dt>
              <dd className="mt-1.5 text-sm font-semibold text-[#17231B]">
                {DEMO_USER.email}
              </dd>
            </div>
            <div className="rounded-xl border border-[#166534]/10 bg-[#F8FAF7] p-4">
              <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#17231B]/60">
                <MapPin className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
                Plot Location
              </dt>
              <dd className="mt-1.5 text-sm font-semibold text-[#17231B]">
                {DEMO_USER.location}
              </dd>
            </div>
            <div className="rounded-xl border border-[#166534]/10 bg-[#F8FAF7] p-4">
              <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#17231B]/60">
                <Shield className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
                Authentication Status
              </dt>
              <dd className="mt-1.5 text-sm font-semibold text-[#166534]">
                Supabase Auth Pending (Phase 3)
              </dd>
            </div>
            <div className="rounded-xl border border-[#166534]/10 bg-[#F8FAF7] p-4">
              <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#17231B]/60">
                <Smartphone className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
                Mobile Sync Architecture
              </dt>
              <dd className="mt-1.5 text-sm font-semibold text-[#17231B]">
                Ready for Flutter + FastAPI REST API
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#166534]/15 bg-[#DCFCE7]/40 p-4">
            <div className="flex items-center gap-3">
              <User className="h-5 w-5 text-[#166534]" aria-hidden="true" />
              <p className="text-sm text-[#17231B]/80">
                Profile editing and role-based access control will activate in Phase 3.
              </p>
            </div>
            <Link
              to="/login"
              className="rounded-xl bg-[#166534] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14532d]"
            >
              View Login Page
            </Link>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default ProfilePage
