import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Plus, Search, Sprout, Trash2, X } from 'lucide-react'
import DemoModeBanner from '../components/dashboard/DemoModeBanner'
import PlantDetailModal from '../components/dashboard/PlantDetailModal'
import SupabaseConnectionBanner from '../components/dashboard/SupabaseConnectionBanner'
import Reveal from '../components/motion/Reveal'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { SUPPORTED_CROPS } from '../data/supportedCrops'
import { createPlant, deletePlant, fetchPlants } from '../services/api'

const FILTER_OPTIONS = [
  { label: 'All', value: 'all' },
  { label: 'Unscanned', value: 'unscanned' },
  { label: 'Healthy', value: 'healthy' },
  { label: 'Moderate Risk', value: 'moderate_risk' },
  { label: 'High Risk', value: 'high_risk' },
]

const STATUS_BADGE = {
  unscanned: 'bg-slate-100 text-slate-700',
  healthy: 'bg-[#DCFCE7] text-[#166534]',
  moderate_risk: 'bg-amber-100 text-amber-800',
  high_risk: 'bg-rose-100 text-rose-800',
}

const STATUS_LABEL = {
  unscanned: 'Not Scanned',
  healthy: 'Healthy',
  moderate_risk: 'Moderate Risk',
  high_risk: 'High Risk',
}

/**
 * Real-data My Plants page (/my-plants) backed by /api/v1/plants.
 */
function MyPlantsPage({ backendSupabaseStatus }) {
  const { supabaseConfigured, accessToken, isDemoUser, authMode } = useAuth()
  const { notify } = useToast()
  const [plants, setPlants] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [selectedPlant, setSelectedPlant] = useState(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formState, setFormState] = useState({
    name: '',
    crop_type: 'Tomato',
    botanical_name: 'Solanum lycopersicum',
    plot_location: '',
    notes: '',
  })

  const loadPlants = useCallback(
    async (signal) => {
      if (!accessToken) {
        setPlants([])
        return
      }
      setLoading(true)
      setError('')
      try {
        const rows = await fetchPlants(accessToken, signal)
        setPlants(Array.isArray(rows) ? rows : [])
      } catch (err) {
        if (err.name === 'AbortError') return
        setError(err.detail || err.message || 'Failed to load plant records.')
      } finally {
        setLoading(false)
      }
    },
    [accessToken]
  )

  useEffect(() => {
    const controller = new AbortController()
    loadPlants(controller.signal)
    return () => controller.abort()
  }, [loadPlants])

  const handleCropSelect = (cropName) => {
    const match = SUPPORTED_CROPS.find((c) => c.name === cropName)
    setFormState((prev) => ({
      ...prev,
      crop_type: cropName,
      botanical_name: match?.botanical || '',
    }))
  }

  const handleCreatePlant = async (event) => {
    event.preventDefault()
    if (!accessToken) return
    setSaving(true)
    setError('')
    try {
      const created = await createPlant(accessToken, formState)
      setPlants((prev) => [created, ...prev])
      setShowAddModal(false)
      notify({
        type: 'success',
        title: 'Plant added',
        message: `${created.name} is now tracked in your plots.`,
      })
      setFormState({
        name: '',
        crop_type: 'Tomato',
        botanical_name: 'Solanum lycopersicum',
        plot_location: '',
        notes: '',
      })
    } catch (err) {
      setError(err.detail || err.message || 'Unable to add plant.')
    } finally {
      setSaving(false)
    }
  }

  const handleDeletePlant = async (plantId) => {
    if (!accessToken) return
    const targetPlant = plants.find((p) => p.id === plantId)
    try {
      await deletePlant(accessToken, plantId)
      setPlants((prev) => prev.filter((p) => p.id !== plantId))
      notify({
        type: 'info',
        title: 'Plant removed',
        message: `${targetPlant?.name || 'Plant record'} was deleted.`,
      })
    } catch (err) {
      setError(err.detail || err.message || 'Unable to delete plant.')
      notify({
        type: 'error',
        title: 'Delete failed',
        message: err.detail || err.message || 'Unable to delete plant.',
      })
    }
  }

  const filteredPlants = plants.filter((plant) => {
    const matchesStatus = filter === 'all' || plant.health_status === filter
    const matchesQuery =
      plant.name.toLowerCase().includes(query.toLowerCase()) ||
      plant.crop_type.toLowerCase().includes(query.toLowerCase())
    return matchesStatus && matchesQuery
  })

  const cropImages = Object.fromEntries(
    SUPPORTED_CROPS.map((crop) => [crop.name.toLowerCase(), crop.image])
  )

  return (
    <>
      <div className="mx-auto max-w-7xl space-y-6">
        <DemoModeBanner isDemoUser={isDemoUser} authMode={authMode} />

        <SupabaseConnectionBanner
          supabaseConfigured={supabaseConfigured}
          isAuthenticated={Boolean(accessToken)}
          backendSupabaseStatus={backendSupabaseStatus}
          isDemoUser={isDemoUser}
        />

        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            {error}
          </div>
        )}

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="relative max-w-xs w-full">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#17231B]/45"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search plant or crop..."
              aria-label="Search my plants"
              className="w-full rounded-xl border border-[#166534]/15 bg-white py-2.5 pr-4 pl-10 text-sm text-[#17231B] placeholder:text-[#17231B]/45 focus:border-[#166534] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {FILTER_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setFilter(option.value)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  filter === option.value
                    ? 'bg-[#166534] text-white'
                    : 'border border-[#166534]/15 bg-white text-[#17231B]/75 hover:bg-[#DCFCE7]/50'
                }`}
              >
                {option.label}
              </button>
            ))}

            {accessToken && (
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#166534] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14532d] cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Plant</span>
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading plant records">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-[#166534]/12 bg-white shadow-xs"
              >
                <div className="skeleton-shimmer aspect-[16/10] w-full" />
                <div className="space-y-2.5 p-5">
                  <div className="skeleton-shimmer h-4 w-24 rounded-full" />
                  <div className="skeleton-shimmer h-5 w-3/4 rounded-lg" />
                  <div className="skeleton-shimmer h-3 w-1/2 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredPlants.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#166534]/25 bg-white p-12 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#166534]">
              <Sprout className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-bold text-[#17231B]">
              {plants.length === 0 ? 'No plants added yet' : 'No matching plants found'}
            </h2>
            <p className="mt-1.5 text-sm text-[#17231B]/65">
              {accessToken
                ? 'Add your first crop or plot to start tracking plant health.'
                : 'Sign in with Supabase to create and manage your plant records.'}
            </p>
            {accessToken && (
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#166534] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#14532d] cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Your First Plant</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPlants.map((plant) => {
              const cropPhoto =
                cropImages[String(plant.crop_type || '').toLowerCase()]
              return (
              <Reveal key={plant.id} variant="soft" className="h-full">
                <article
                  className="group tile-interactive h-full overflow-hidden rounded-2xl border border-[#166534]/12 bg-white shadow-xs hover:border-[#22C55E]/40 flex flex-col justify-between"
                >
                <div>
                  {cropPhoto && (
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#DCFCE7]/30">
                      <img
                        src={cropPhoto}
                        alt={plant.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    </div>
                  )}
                  <div className="p-5 pb-0">
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          STATUS_BADGE[plant.health_status] || STATUS_BADGE.unscanned
                        }`}
                      >
                        {STATUS_LABEL[plant.health_status] || plant.health_status}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeletePlant(plant.id)}
                        aria-label={`Delete ${plant.name}`}
                        className="rounded-lg p-1.5 text-[#17231B]/45 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <h3 className="mt-3 text-base font-bold text-[#17231B]">{plant.name}</h3>
                    <p className="text-xs font-medium text-[#166534]">{plant.crop_type}</p>
                    {plant.botanical_name && (
                      <p className="mt-0.5 text-xs italic text-[#17231B]/60">
                        {plant.botanical_name}
                      </p>
                    )}
                    <p className="mt-2 text-xs text-[#17231B]/70">
                      Last scanned:{' '}
                      {plant.last_scanned_at
                        ? new Date(plant.last_scanned_at).toLocaleDateString()
                        : 'Not scanned yet'}
                    </p>
                  </div>
                </div>

                <div className="p-5 pt-4">
                  <button
                    type="button"
                    onClick={() => setSelectedPlant(plant)}
                    className="btn-snappy w-full rounded-xl border border-[#166534]/20 bg-[#F8FAF7] px-4 py-2 text-xs font-semibold text-[#166534] hover:bg-[#166534] hover:text-white cursor-pointer"
                  >
                    View Details
                  </button>
                </div>
                </article>
              </Reveal>
              )
            })}
          </div>
        )}
      </div>

      {/* Add Plant Modal */}
      {showAddModal &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#17231B]/50 p-4 backdrop-blur-xs"
            onClick={() => setShowAddModal(false)}
          >
          <div
            className="modal-panel w-full max-w-md rounded-2xl border border-[#166534]/15 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#17231B]">Add Plant Record</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Close add plant modal"
                className="rounded-lg p-1.5 text-[#17231B]/60 hover:bg-[#DCFCE7]/50 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePlant} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#17231B]">
                  Plant / Plot Name
                </label>
                <input
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => setFormState((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Roma Tomato — North Bed"
                  className="mt-1 w-full rounded-xl border border-[#166534]/20 bg-[#F8FAF7] px-3.5 py-2 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17231B]">
                  Crop Type
                </label>
                <select
                  value={formState.crop_type}
                  onChange={(e) => handleCropSelect(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#166534]/20 bg-[#F8FAF7] px-3.5 py-2 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
                >
                  {SUPPORTED_CROPS.map((crop) => (
                    <option key={crop.name} value={crop.name}>
                      {crop.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17231B]">
                  Plot Location (optional)
                </label>
                <input
                  type="text"
                  value={formState.plot_location}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, plot_location: e.target.value }))
                  }
                  placeholder="e.g. Greenhouse Row 2"
                  className="mt-1 w-full rounded-xl border border-[#166534]/20 bg-[#F8FAF7] px-3.5 py-2 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17231B]">
                  Notes (optional)
                </label>
                <textarea
                  rows={2}
                  value={formState.notes}
                  onChange={(e) => setFormState((p) => ({ ...p, notes: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-[#166534]/20 bg-[#F8FAF7] px-3.5 py-2 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-[#166534]/20 px-4 py-2 text-sm font-semibold text-[#17231B] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#166534] px-5 py-2 text-sm font-semibold text-white hover:bg-[#14532d] disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Plant'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
        )}

      <PlantDetailModal plant={selectedPlant} onClose={() => setSelectedPlant(null)} />
    </>
  )
}

export default MyPlantsPage
