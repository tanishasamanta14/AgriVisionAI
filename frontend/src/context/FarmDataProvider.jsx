import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from './AuthContext'
import { FarmDataContext } from './FarmDataContext'
import {
  fetchDashboardAnalytics,
  fetchDashboardSummary,
  fetchDiseaseAnalytics,
  fetchNotifications,
  fetchPlants,
  fetchRecommendations,
  fetchScans,
} from '../services/api'

const EMPTY_SUMMARY = {
  total_scans: 0,
  healthy_scans: 0,
  diseases_detected: 0,
  high_risk_alerts: 0,
  total_plants: 0,
  unread_notifications: 0,
}

const INITIAL_CHAT_MESSAGES = [
  { id: 'welcome', role: 'assistant', isWelcome: true },
]

const INITIAL_STORE = {
  ownerId: '',
  summary: EMPTY_SUMMARY,
  summaryLoaded: false,
  analyticsByDays: {},
  diseaseAnalytics: null,
  diseaseLoaded: false,
  plants: [],
  plantsLoaded: false,
  scans: [],
  scansLoaded: false,
  recommendations: [],
  recommendationsLoaded: false,
  notifications: [],
  notificationsLoaded: false,
  chatMessages: INITIAL_CHAT_MESSAGES,
  chatInteractionId: null,
  chatModelUsed: '',
}

/**
 * In-memory farm data cache shared across all inner pages.
 * Keeps fetched plants, scans, dashboard analytics, recommendations, and notifications
 * intact across route navigation so pages NEVER reload or flash skeletons on tab switches.
 * Resets automatically on a full browser page refresh, logout, or account switch.
 */
export function FarmDataProvider({ children }) {
  const { accessToken, user } = useAuth()
  const userId = user?.id || ''

  const [store, setStore] = useState(INITIAL_STORE)
  const [loadingMap, setLoadingMap] = useState({})
  const [errors, setErrors] = useState({})

  const inFlightRef = useRef({})
  const ownerRef = useRef('')

  const setKeyLoading = useCallback((key, value) => {
    setLoadingMap((prev) => (prev[key] === value ? prev : { ...prev, [key]: value }))
  }, [])

  const setKeyError = useCallback((key, message) => {
    setErrors((prev) => (prev[key] === message ? prev : { ...prev, [key]: message }))
  }, [])

  useEffect(() => {
    if (!accessToken || !userId) {
      ownerRef.current = ''
      inFlightRef.current = {}
      return
    }
    if (ownerRef.current && ownerRef.current !== userId) {
      inFlightRef.current = {}
    }
    ownerRef.current = userId
  }, [accessToken, userId])

  const isOwner = Boolean(accessToken && userId && store.ownerId === userId)

  const runOnce = useCallback(
    async (cacheKey, alreadyLoaded, force, fetcher, applyResult) => {
      if (!accessToken || !userId) return null
      if (!force && alreadyLoaded) return null
      if (inFlightRef.current[cacheKey]) return inFlightRef.current[cacheKey]

      setKeyLoading(cacheKey, true)
      const promise = fetcher()
        .then((data) => {
          if (ownerRef.current !== userId) return data
          setStore((prev) => {
            const base = prev.ownerId === userId ? prev : { ...INITIAL_STORE, ownerId: userId }
            return applyResult(base, data)
          })
          setKeyError(cacheKey, '')
          return data
        })
        .catch((err) => {
          if (err?.name === 'AbortError') return null
          setKeyError(cacheKey, err?.detail || err?.message || 'Failed to load data.')
          return null
        })
        .finally(() => {
          delete inFlightRef.current[cacheKey]
          setKeyLoading(cacheKey, false)
        })

      inFlightRef.current[cacheKey] = promise
      return promise
    },
    [accessToken, userId, setKeyLoading, setKeyError]
  )

  const ensureSummary = useCallback(
    (force = false) =>
      runOnce(
        'summary',
        isOwner && store.summaryLoaded,
        force,
        () => fetchDashboardSummary(accessToken),
        (base, data) => ({ ...base, summary: data || EMPTY_SUMMARY, summaryLoaded: true })
      ),
    [runOnce, isOwner, store.summaryLoaded, accessToken]
  )

  const ensureAnalytics = useCallback(
    (days = 30, force = false) =>
      runOnce(
        `analytics:${days}`,
        isOwner && Boolean(store.analyticsByDays[days]),
        force,
        () => fetchDashboardAnalytics(accessToken, days),
        (base, data) => ({
          ...base,
          analyticsByDays: { ...base.analyticsByDays, [days]: data },
        })
      ),
    [runOnce, isOwner, store.analyticsByDays, accessToken]
  )

  const ensureDiseaseAnalytics = useCallback(
    (force = false) =>
      runOnce(
        'diseaseAnalytics',
        isOwner && store.diseaseLoaded,
        force,
        () => fetchDiseaseAnalytics(accessToken),
        (base, data) => ({ ...base, diseaseAnalytics: data, diseaseLoaded: true })
      ),
    [runOnce, isOwner, store.diseaseLoaded, accessToken]
  )

  const ensurePlants = useCallback(
    (force = false) =>
      runOnce(
        'plants',
        isOwner && store.plantsLoaded,
        force,
        () => fetchPlants(accessToken),
        (base, rows) => ({
          ...base,
          plants: Array.isArray(rows) ? rows : [],
          plantsLoaded: true,
        })
      ),
    [runOnce, isOwner, store.plantsLoaded, accessToken]
  )

  const ensureScans = useCallback(
    (force = false) =>
      runOnce(
        'scans',
        isOwner && store.scansLoaded,
        force,
        () => fetchScans(accessToken),
        (base, rows) => ({
          ...base,
          scans: Array.isArray(rows) ? rows : [],
          scansLoaded: true,
        })
      ),
    [runOnce, isOwner, store.scansLoaded, accessToken]
  )

  const ensureRecommendations = useCallback(
    (force = false) =>
      runOnce(
        'recommendations',
        isOwner && store.recommendationsLoaded,
        force,
        () => fetchRecommendations(accessToken),
        (base, rows) => ({
          ...base,
          recommendations: Array.isArray(rows) ? rows : [],
          recommendationsLoaded: true,
        })
      ),
    [runOnce, isOwner, store.recommendationsLoaded, accessToken]
  )

  const ensureNotifications = useCallback(
    (force = false) =>
      runOnce(
        'notifications',
        isOwner && store.notificationsLoaded,
        force,
        () => fetchNotifications(accessToken),
        (base, rows) => ({
          ...base,
          notifications: Array.isArray(rows) ? rows : [],
          notificationsLoaded: true,
        })
      ),
    [runOnce, isOwner, store.notificationsLoaded, accessToken]
  )

  // Local cache updaters so mutations reflect instantly across ALL pages without reloading
  const setPlantsCache = useCallback(
    (updater) => {
      if (!userId) return
      setStore((prev) => {
        const base = prev.ownerId === userId ? prev : { ...INITIAL_STORE, ownerId: userId }
        const nextPlants = typeof updater === 'function' ? updater(base.plants) : updater
        return {
          ...base,
          plants: nextPlants,
          plantsLoaded: true,
          summary: { ...base.summary, total_plants: nextPlants.length },
        }
      })
    },
    [userId]
  )

  const setRecommendationsCache = useCallback(
    (updater) => {
      if (!userId) return
      setStore((prev) => {
        const base = prev.ownerId === userId ? prev : { ...INITIAL_STORE, ownerId: userId }
        const nextRecs = typeof updater === 'function' ? updater(base.recommendations) : updater
        return { ...base, recommendations: nextRecs, recommendationsLoaded: true }
      })
    },
    [userId]
  )

  const setNotificationsCache = useCallback(
    (updater) => {
      if (!userId) return
      setStore((prev) => {
        const base = prev.ownerId === userId ? prev : { ...INITIAL_STORE, ownerId: userId }
        const nextNotifs = typeof updater === 'function' ? updater(base.notifications) : updater
        return { ...base, notifications: nextNotifs, notificationsLoaded: true }
      })
    },
    [userId]
  )

  const recordNewScanInCache = useCallback(
    (analyzeResult) => {
      if (!userId || !analyzeResult?.scan) return
      const newScan = analyzeResult.scan
      const newRecs = Array.isArray(analyzeResult.recommendations)
        ? analyzeResult.recommendations
        : []

      setStore((prev) => {
        const base = prev.ownerId === userId ? prev : { ...INITIAL_STORE, ownerId: userId }
        return {
          ...base,
          scans: [newScan, ...base.scans.filter((s) => s.id !== newScan.id)],
          scansLoaded: true,
          recommendations: [
            ...newRecs,
            ...base.recommendations.filter((r) => !newRecs.some((nr) => nr.id === r.id)),
          ],
          recommendationsLoaded: base.recommendationsLoaded || newRecs.length > 0,
        }
      })

      // Refresh aggregated dashboard metrics & notifications silently in the background
      ensureSummary(true)
      ensureAnalytics(30, true)
      ensureDiseaseAnalytics(true)
      ensureNotifications(true)
      ensurePlants(true)
    },
    [
      userId,
      ensureSummary,
      ensureAnalytics,
      ensureDiseaseAnalytics,
      ensureNotifications,
      ensurePlants,
    ]
  )

  const setChatState = useCallback(
    (updater) => {
      if (!userId) return
      setStore((prev) => {
        const base = prev.ownerId === userId ? prev : { ...INITIAL_STORE, ownerId: userId }
        const patch = typeof updater === 'function' ? updater(base) : updater
        return { ...base, ...patch }
      })
    },
    [userId]
  )

  const resetChatState = useCallback(() => {
    setChatState({
      chatMessages: INITIAL_CHAT_MESSAGES,
      chatInteractionId: null,
    })
  }, [setChatState])

  // Warm-fetch lightweight datasets silently once authenticated so switching tabs feels instant
  useEffect(() => {
    if (!accessToken || !userId) return
    const timer = window.setTimeout(() => {
      ensurePlants()
      ensureRecommendations()
    }, 350)
    return () => window.clearTimeout(timer)
  }, [accessToken, userId, ensurePlants, ensureRecommendations])

  const value = {
    summary: isOwner ? store.summary : EMPTY_SUMMARY,
    summaryLoaded: isOwner && store.summaryLoaded,
    analyticsByDays: isOwner ? store.analyticsByDays : {},
    diseaseAnalytics: isOwner ? store.diseaseAnalytics : null,
    diseaseLoaded: isOwner && store.diseaseLoaded,
    plants: isOwner ? store.plants : [],
    plantsLoaded: isOwner && store.plantsLoaded,
    scans: isOwner ? store.scans : [],
    scansLoaded: isOwner && store.scansLoaded,
    recommendations: isOwner ? store.recommendations : [],
    recommendationsLoaded: isOwner && store.recommendationsLoaded,
    notifications: isOwner ? store.notifications : [],
    notificationsLoaded: isOwner && store.notificationsLoaded,
    chatMessages: isOwner ? store.chatMessages : INITIAL_CHAT_MESSAGES,
    chatInteractionId: isOwner ? store.chatInteractionId : null,
    chatModelUsed: isOwner ? store.chatModelUsed : '',
    loadingMap,
    errors,
    ensureSummary,
    ensureAnalytics,
    ensureDiseaseAnalytics,
    ensurePlants,
    ensureScans,
    ensureRecommendations,
    ensureNotifications,
    setPlantsCache,
    setRecommendationsCache,
    setNotificationsCache,
    recordNewScanInCache,
    setChatState,
    resetChatState,
  }

  return <FarmDataContext.Provider value={value}>{children}</FarmDataContext.Provider>
}
