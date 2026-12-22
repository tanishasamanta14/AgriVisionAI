import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  AlertTriangle,
  Camera,
  Clock,
  Droplets,
  MapPin,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Sprout,
  Trash2,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import heroLeafImg from '../assets/images/hero-leaf.webp'
import DemoModeBanner from '../components/dashboard/DemoModeBanner'
import PlantDetailModal from '../components/dashboard/PlantDetailModal'
import SupabaseConnectionBanner from '../components/dashboard/SupabaseConnectionBanner'
import Reveal from '../components/motion/Reveal'
import { useAuth } from '../context/AuthContext'
import { useFarmData } from '../context/FarmDataContext'
import { usePreferences } from '../context/PreferencesContext'
import { useToast } from '../context/ToastContext'
import { SUPPORTED_CROPS } from '../data/supportedCrops'
import { localizeDomainText } from '../i18n/translations'
import { createPlant, deletePlant, updatePlant } from '../services/api'

const CROP_IMAGES = Object.fromEntries(
  SUPPORTED_CROPS.map((crop) => [crop.name.toLowerCase(), crop.image])
)

const EMPTY_FORM = {
  name: '',
  crop_type: 'Tomato',
  botanical_name: 'Solanum lycopersicum',
  plot_location: '',
  notes: '',
}

function getPlantPhoto(cropType = '', name = '') {
  const haystack = `${cropType} ${name}`.toLowerCase()
  const match = Object.entries(CROP_IMAGES).find(([cropName]) => haystack.includes(cropName))
  return match ? match[1] : heroLeafImg
}

/**
 * Farmer-First My Plants Page (/my-plants).
 * Visual crop plot cards with traffic-light health badges, 1-tap Scan Leaf / Log Water / Log Spray
 * buttons, styled visual crop-chip Add/Edit modal, and gentle delete confirmation.
 */
function MyPlantsPage({ backendSupabaseStatus }) {
  const { supabaseConfigured, accessToken, isDemoUser, authMode } = useAuth()
  const {
    plants,
    plantsLoaded,
    loadingMap,
    errors,
    ensurePlants,
    setPlantsCache,
  } = useFarmData()
  const { language, t } = usePreferences()
  const { notify } = useToast()

  const [mutationError, setMutationError] = useState('')
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [selectedPlant, setSelectedPlant] = useState(null)
  const [showFormModal, setShowFormModal] = useState(false)
  const [editingPlant, setEditingPlant] = useState(null)
  const [plantPendingDelete, setPlantPendingDelete] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [loggingCareId, setLoggingCareId] = useState('')
  const [formState, setFormState] = useState(EMPTY_FORM)

  const loading = Boolean(accessToken && !plantsLoaded && loadingMap.plants)
  const error = mutationError || errors.plants || ''

  useEffect(() => {
    if (!accessToken) return
    ensurePlants()
  }, [accessToken, ensurePlants])

  const visiblePlants = accessToken ? plants : []
  const healthyCount = visiblePlants.filter((p) => p.health_status === 'healthy').length
  const needsCareCount = visiblePlants.filter(
    (p) => p.health_status === 'moderate_risk' || p.health_status === 'high_risk'
  ).length

  const filteredPlants = visiblePlants.filter((plant) => {
    if (filter === 'healthy' && plant.health_status !== 'healthy') return false
    if (
      filter === 'needs_care' &&
      plant.health_status !== 'moderate_risk' &&
      plant.health_status !== 'high_risk'
    ) {
      return false
    }
    const q = query.trim().toLowerCase()
    if (!q) return true
    return (
      plant.name.toLowerCase().includes(q) ||
      plant.crop_type.toLowerCase().includes(q) ||
      (plant.plot_location || '').toLowerCase().includes(q)
    )
  })

  const openAddModal = () => {
    setEditingPlant(null)
    setFormState(EMPTY_FORM)
    setShowFormModal(true)
  }

  const openEditModal = (plant) => {
    setEditingPlant(plant)
    setFormState({
      name: plant.name || '',
      crop_type: plant.crop_type || 'Tomato',
      botanical_name: plant.botanical_name || '',
      plot_location: plant.plot_location || '',
      notes: plant.notes || '',
    })
    setShowFormModal(true)
  }

  const handleCropChipSelect = (crop) => {
    setFormState((prev) => ({
      ...prev,
      crop_type: crop.name,
      botanical_name: crop.botanical,
    }))
  }

  const handleSubmitForm = async (event) => {
    event.preventDefault()
    if (!accessToken || !formState.name.trim()) return

    setSaving(true)
    setMutationError('')
    try {
      const payload = {
        name: formState.name.trim(),
        crop_type: formState.crop_type.trim() || 'Tomato',
        botanical_name: formState.botanical_name.trim(),
        plot_location: formState.plot_location.trim(),
        notes: formState.notes.trim(),
      }

      if (editingPlant) {
        const updated = await updatePlant(accessToken, editingPlant.id, payload)
        setPlantsCache((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
        if (selectedPlant?.id === updated.id) setSelectedPlant(updated)
        notify({
          type: 'success',
          title: 'Plant plot updated',
          message: `${updated.name} changes have been saved.`,
        })
      } else {
        const created = await createPlant(accessToken, payload)
        setPlantsCache((prev) => [created, ...prev])
        notify({
          type: 'success',
          title: 'Plant plot added',
          message: `${created.name} is now tracked on your farm.`,
        })
      }
      setShowFormModal(false)
      setEditingPlant(null)
      setFormState(EMPTY_FORM)
    } catch (err) {
      setMutationError(err.detail || err.message || 'Could not save plant plot.')
    } finally {
      setSaving(false)
    }
  }

  const handleQuickCareLog = async (plant, actionLabel) => {
    if (!accessToken || loggingCareId) return
    setLoggingCareId(`${plant.id}:${actionLabel}`)
    try {
      const stamp = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
      const entry = `[${stamp}] ${actionLabel}`
      const nextNotes = plant.notes ? `${entry}\n${plant.notes}` : entry
      const updated = await updatePlant(accessToken, plant.id, { notes: nextNotes.slice(0, 1950) })
      setPlantsCache((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
      if (selectedPlant?.id === updated.id) setSelectedPlant(updated)
      notify({
        type: 'success',
        title: actionLabel,
        message: `Logged for ${plant.name}.`,
      })
    } catch (err) {
      notify({
        type: 'error',
        title: 'Care log failed',
        message: err.detail || err.message || 'Unable to save care log.',
      })
    } finally {
      setLoggingCareId('')
    }
  }

  const handleConfirmDelete = async () => {
    if (!accessToken || !plantPendingDelete || deleting) return
    setDeleting(true)
    try {
      await deletePlant(accessToken, plantPendingDelete.id)
      setPlantsCache((prev) => prev.filter((p) => p.id !== plantPendingDelete.id))
      if (selectedPlant?.id === plantPendingDelete.id) setSelectedPlant(null)
      notify({
        type: 'info',
        title: 'Plant plot removed',
        message: `${plantPendingDelete.name} removed. Past scan history stays safe.`,
      })
      setPlantPendingDelete(null)
    } catch (err) {
      setMutationError(err.detail || err.message || 'Failed to delete plant plot.')
    } finally {
      setDeleting(false)
    }
  }

  const getStatusMeta = (status) => {
    if (status === 'high_risk') {
      return { pill: 'bg-rose-600 text-white', label: t('status.high', 'Urgent Care') }
    }
    if (status === 'moderate_risk') {
      return { pill: 'bg-amber-500 text-white', label: t('status.moderate', 'Watch') }
    }
    if (status === 'healthy') {
      return { pill: 'bg-[#16A34A] text-white', label: t('status.healthy', 'Healthy') }
    }
    return { pill: 'bg-slate-700/85 text-white', label: t('status.notScanned', 'Not Scanned') }
  }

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
            className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
          >
            {error}
          </div>
        )}

        {/* Top Summary Filter Pills & Add Plant Action Bar */}
        <div className="flex flex-col gap-4 rounded-2xl border border-[#166534]/12 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`btn-snappy inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold cursor-pointer ${
                filter === 'all'
                  ? 'bg-[#166534] text-white shadow-xs'
                  : 'border border-[#166534]/15 bg-[#F8FAF7] text-[#17231B]/80 hover:bg-[#DCFCE7]/50'
              }`}
            >
              <span>{t('plants.allCrops', 'All Crops')}</span>
              <span className="rounded-full bg-black/10 px-2 py-0.5 text-[11px]">
                {visiblePlants.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFilter('healthy')}
              className={`btn-snappy inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold cursor-pointer ${
                filter === 'healthy'
                  ? 'bg-[#166534] text-white shadow-xs'
                  : 'border border-[#166534]/15 bg-[#F8FAF7] text-[#17231B]/80 hover:bg-[#DCFCE7]/50'
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-[#22C55E]" aria-hidden="true" />
              <span>{t('plants.healthy', 'Healthy')}</span>
              <span className="rounded-full bg-black/10 px-2 py-0.5 text-[11px]">
                {healthyCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFilter('needs_care')}
              className={`btn-snappy inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold cursor-pointer ${
                filter === 'needs_care'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'border border-[#166534]/15 bg-[#F8FAF7] text-[#17231B]/80 hover:bg-rose-50'
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-amber-500" aria-hidden="true" />
              <span>{t('plants.needsCare', 'Needs Care')}</span>
              <span className="rounded-full bg-black/10 px-2 py-0.5 text-[11px]">
                {needsCareCount}
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[180px] sm:w-56">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#17231B]/45"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('plants.searchPlaceholder', 'Search crop or plot...')}
                aria-label="Search my plants"
                className="w-full rounded-full border border-[#166534]/15 bg-[#F8FAF7] py-2 pr-3 pl-9 text-xs focus:border-[#166534] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={openAddModal}
              className="btn-snappy inline-flex items-center gap-2 rounded-full bg-[#166534] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-[#14532d] cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{t('plants.addNew', 'Add New Plant')}</span>
            </button>
          </div>
        </div>

        {/* Visual Crop Plot Cards Grid */}
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-80 rounded-3xl border border-[#166534]/10 bg-white p-4 shadow-xs animate-pulse"
              >
                <div className="h-40 rounded-2xl bg-[#ECFDF5]" />
                <div className="mt-4 h-5 w-2/3 rounded bg-[#F0F4F1]" />
                <div className="mt-2 h-4 w-1/2 rounded bg-[#F0F4F1]" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPlants.map((plant, idx) => {
              const statusMeta = getStatusMeta(plant.health_status)
              const photo = getPlantPhoto(plant.crop_type, plant.name)
              const lastNoteLine = (plant.notes || '').split('\n')[0] || ''
              const isWaterBusy = loggingCareId === `${plant.id}:Watered Today`
              const isSprayBusy = loggingCareId === `${plant.id}:Organic Spray Applied`

              return (
                <Reveal key={plant.id} delay={Math.min(idx * 50, 200)}>
                  <article className="card-lift flex h-full flex-col overflow-hidden rounded-3xl border border-[#166534]/12 bg-white shadow-xs">
                    {/* Crop Banner Photo + Traffic-Light Badge + Quick Edit/Delete */}
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedPlant(plant)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') setSelectedPlant(plant)
                      }}
                      className="relative aspect-[16/9] overflow-hidden bg-[#DCFCE7]/40 cursor-pointer"
                    >
                      <img
                        src={photo}
                        alt={plant.name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                      <span
                        className={`absolute top-3 left-3 rounded-full px-3 py-1 text-[11px] font-extrabold shadow-sm ${statusMeta.pill}`}
                      >
                        {statusMeta.label}
                      </span>

                      <div
                        className="absolute top-3 right-3 flex items-center gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => openEditModal(plant)}
                          aria-label={`Edit ${plant.name}`}
                          className="btn-snappy flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#17231B] shadow-sm backdrop-blur-xs hover:bg-white cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPlantPendingDelete(plant)}
                          aria-label={`Delete ${plant.name}`}
                          className="btn-snappy flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-rose-700 shadow-sm backdrop-blur-xs hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {/* Card Details */}
                    <div className="flex flex-1 flex-col justify-between p-4 space-y-4">
                      <div>
                        <button
                          type="button"
                          onClick={() => setSelectedPlant(plant)}
                          className="text-left group cursor-pointer"
                        >
                          <h3 className="text-base font-extrabold text-[#17231B] group-hover:text-[#166534]">
                            {plant.name}
                          </h3>
                        </button>

                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#17231B]/65">
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#F8FAF7] border border-[#166534]/10 px-2.5 py-0.5 font-semibold text-[#166534]">
                            <Sprout className="h-3 w-3" aria-hidden="true" />
                            {localizeDomainText(plant.crop_type, language)}
                          </span>
                          {plant.plot_location && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3 text-[#166534]" aria-hidden="true" />
                              {plant.plot_location}
                            </span>
                          )}
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-[#17231B]/65">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {plant.last_scanned_at
                              ? `${t('plants.scanned', 'Scanned')} ${new Date(plant.last_scanned_at).toLocaleDateString()}`
                              : t('plants.notScannedYet', 'Not scanned yet')}
                          </span>
                          {lastNoteLine && (
                            <span className="truncate max-w-full rounded-full bg-[#ECFDF5] px-2.5 py-0.5 font-semibold text-[#166534]">
                              {localizeDomainText(lastNoteLine, language)}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* 1-Tap Farmer Action Footer */}
                      <div className="grid grid-cols-3 gap-2 border-t border-[#166534]/10 pt-3">
                        <Link
                          to={`/scan?plant=${encodeURIComponent(plant.id)}`}
                          className="btn-snappy flex flex-col items-center justify-center gap-1 rounded-xl bg-[#166534] py-2 px-1 text-[11px] font-bold text-white hover:bg-[#14532d]"
                        >
                          <Camera className="h-3.5 w-3.5 text-[#86EFAC]" aria-hidden="true" />
                          <span className="truncate">{t('plants.scanLeaf', 'Scan Leaf')}</span>
                        </Link>

                        <button
                          type="button"
                          disabled={Boolean(loggingCareId)}
                          onClick={() => handleQuickCareLog(plant, 'Watered Today')}
                          className="btn-snappy flex flex-col items-center justify-center gap-1 rounded-xl bg-sky-50 border border-sky-200/70 py-2 px-1 text-[11px] font-bold text-sky-800 hover:bg-sky-100 cursor-pointer disabled:opacity-50"
                        >
                          <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
                          <span className="truncate">
                            {isWaterBusy ? t('common.saving', 'Saving...') : t('plants.logWater', 'Log Water')}
                          </span>
                        </button>

                        <button
                          type="button"
                          disabled={Boolean(loggingCareId)}
                          onClick={() => handleQuickCareLog(plant, 'Organic Spray Applied')}
                          className="btn-snappy flex flex-col items-center justify-center gap-1 rounded-xl bg-[#ECFDF5] border border-[#22C55E]/30 py-2 px-1 text-[11px] font-bold text-[#166534] hover:bg-[#DCFCE7] cursor-pointer disabled:opacity-50"
                        >
                          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                          <span className="truncate">
                            {isSprayBusy ? t('common.saving', 'Saving...') : t('plants.logSpray', 'Log Spray')}
                          </span>
                        </button>
                      </div>
                    </div>
                  </article>
                </Reveal>
              )
            })}

            {/* Add Another Crop Plot Dashed Card */}
            <button
              type="button"
              onClick={openAddModal}
              className="btn-snappy flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-[#166534]/25 bg-[#ECFDF5]/45 p-6 text-center hover:border-[#166534]/45 hover:bg-[#DCFCE7]/45 cursor-pointer"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#166534]">
                <Plus className="h-7 w-7" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-extrabold text-[#166534]">
                  + {t('plants.addNew', 'Add New Plant')}
                </p>
                <p className="mt-1 text-xs text-[#17231B]/65">
                  {t('plants.addAnotherSub', 'Track another field plot or vegetable bed')}
                </p>
              </div>
            </button>
          </div>
        )}
      </div>

      {/* Plant Detail Modal */}
      <PlantDetailModal
        plant={selectedPlant}
        onClose={() => setSelectedPlant(null)}
        onEdit={(p) => {
          setSelectedPlant(null)
          openEditModal(p)
        }}
        onDelete={(p) => {
          setSelectedPlant(null)
          setPlantPendingDelete(p)
        }}
        onQuickCareLog={(p, label) => handleQuickCareLog(p, label)}
        loggingCare={Boolean(loggingCareId)}
      />

      {/* Styled Add / Edit Plant Plot Modal (from Stitch Modals Showcase) */}
      {showFormModal &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="plant-form-title"
            className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#17231B]/55 p-4 backdrop-blur-xs"
            onClick={() => setShowFormModal(false)}
          >
            <div
              className="modal-panel w-full max-w-lg rounded-3xl border border-[#166534]/15 bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3 border-b border-[#166534]/10 pb-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#166534]">
                    <Sprout className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 id="plant-form-title" className="text-lg font-extrabold text-[#17231B]">
                    {editingPlant
                      ? t('plants.modalEditTitle', 'Edit Plant Plot')
                      : t('plants.modalAddTitle', 'Add New Plant Plot')}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowFormModal(false)}
                  aria-label="Close modal"
                  className="btn-snappy rounded-xl p-1.5 text-[#17231B]/60 hover:bg-[#DCFCE7]/50 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmitForm} className="mt-5 space-y-4">
                <div>
                  <p className="text-xs font-bold text-[#17231B] mb-2">
                    {t('plants.chooseCrop', 'Choose Crop Type')}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {SUPPORTED_CROPS.map((crop) => {
                      const active = formState.crop_type.toLowerCase() === crop.name.toLowerCase()
                      return (
                        <button
                          key={crop.name}
                          type="button"
                          onClick={() => handleCropChipSelect(crop)}
                          className={`btn-snappy rounded-full px-3 py-1.5 text-xs font-bold cursor-pointer ${
                            active
                              ? 'bg-[#166534] text-white shadow-xs'
                              : 'border border-[#166534]/15 bg-[#F8FAF7] text-[#17231B]/80 hover:bg-[#DCFCE7]/50'
                          }`}
                        >
                          {crop.name}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#17231B]">
                    {t('plants.nicknameLabel', 'Plant / Plot Nickname *')}
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.name}
                    onChange={(e) => setFormState((p) => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. Roma Tomato — Plot A1"
                    className="mt-1.5 w-full rounded-2xl border border-[#166534]/20 bg-[#F8FAF7] px-4 py-3 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#17231B]">
                    {t('plants.locationLabel', 'Field Location / Plot')}
                  </label>
                  <input
                    type="text"
                    value={formState.plot_location}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, plot_location: e.target.value }))
                    }
                    placeholder="e.g. North Field • Bed B2"
                    className="mt-1.5 w-full rounded-2xl border border-[#166534]/20 bg-[#F8FAF7] px-4 py-3 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#17231B]">
                    {t('plants.notesLabel', 'Care Notes (Optional)')}
                  </label>
                  <textarea
                    rows={2}
                    value={formState.notes}
                    onChange={(e) => setFormState((p) => ({ ...p, notes: e.target.value }))}
                    placeholder="..."
                    className="mt-1.5 w-full rounded-2xl border border-[#166534]/20 bg-[#F8FAF7] px-4 py-2.5 text-sm focus:border-[#166534] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowFormModal(false)}
                    className="btn-snappy rounded-2xl border border-[#166534]/20 bg-white px-5 py-2.5 text-xs font-bold text-[#17231B] cursor-pointer"
                  >
                    {t('common.cancel', 'Cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn-snappy rounded-2xl bg-[#166534] px-6 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-[#14532d] disabled:opacity-50 cursor-pointer"
                  >
                    {saving
                      ? t('common.saving', 'Saving...')
                      : editingPlant
                        ? t('plants.saveChanges', 'Save Changes')
                        : t('plants.savePlot', 'Save Plant Plot')}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

      {/* Gentle Delete Confirmation Modal */}
      {plantPendingDelete &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-plant-title"
            className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#17231B]/55 p-4 backdrop-blur-xs"
            onClick={() => setPlantPendingDelete(null)}
          >
            <div
              className="modal-panel w-full max-w-md rounded-3xl border border-rose-200 bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
                  <AlertTriangle className="h-5.5 w-5.5" aria-hidden="true" />
                </span>
                <div>
                  <h3 id="delete-plant-title" className="text-base font-extrabold text-[#17231B]">
                    {t('plants.deleteTitle', 'Delete Plant Plot?')}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#17231B]/75">
                    <strong>{plantPendingDelete.name}</strong> —{' '}
                    {t(
                      'plants.deleteSub',
                      'Your past leaf scan history will stay safe in Health History.'
                    )}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setPlantPendingDelete(null)}
                  className="btn-snappy rounded-xl border border-[#166534]/20 bg-white px-4 py-2.5 text-xs font-bold text-[#17231B] cursor-pointer"
                >
                  {t('plants.keepPlant', 'Keep Plant')}
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleConfirmDelete}
                  className="btn-snappy rounded-xl bg-rose-600 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
                >
                  {deleting ? '...' : t('plants.confirmDelete', 'Yes, Delete')}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  )
}

export default MyPlantsPage
