import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from './AuthContext'
import { usePreferences } from './PreferencesContext'
import { WeatherContext } from './WeatherContext'
import { fetchWeatherRisk } from '../services/api'

const DEFAULT_FALLBACK_LOCATION = 'Kolkata, IN'

/**
 * In-memory weather cache & state shared across Dashboard and Weather & Risk.
 * Automatically fetches live weather once per page load on any protected route,
 * persists across all client-side route transitions, and resets naturally on a
 * full browser page refresh or when the signed-in user changes.
 */
export function WeatherProvider({ children }) {
  const { accessToken, user, profile, loading: authLoading } = useAuth()
  const { language } = usePreferences()
  const userId = user?.id || ''

  const [weatherState, setWeatherState] = useState({
    ownerId: '',
    data: null,
    error: '',
    activeQuery: '',
  })
  const [loading, setLoading] = useState(false)

  const activeRequestRef = useRef(null)
  const lastFetchedParamsRef = useRef({ location: '', coords: null })
  const autoInitUserRef = useRef('')
  const autoInitSourceRef = useRef('') // 'profile' | 'geo' | 'fallback' | 'manual'
  const currentUserRef = useRef('')
  const lastLangRef = useRef(language)

  const abortAndResetRefs = useCallback(() => {
    if (activeRequestRef.current) {
      activeRequestRef.current.abort()
      activeRequestRef.current = null
    }
    lastFetchedParamsRef.current = { location: '', coords: null }
    autoInitUserRef.current = ''
    autoInitSourceRef.current = ''
  }, [])

  const fetchWeather = useCallback(
    async ({ location = '', coords = null, manual = true } = {}) => {
      if (!accessToken || !userId) {
        abortAndResetRefs()
        setLoading(false)
        return null
      }

      if (manual) {
        autoInitSourceRef.current = 'manual'
        autoInitUserRef.current = userId
      }

      if (activeRequestRef.current) {
        activeRequestRef.current.abort()
      }
      const controller = new AbortController()
      activeRequestRef.current = controller

      setLoading(true)

      try {
        const data = await fetchWeatherRisk(
          accessToken,
          location,
          controller.signal,
          coords,
          language
        )
        if (controller.signal.aborted) return null
        const resolvedLabel = data?.location || location
        lastLangRef.current = language
        setWeatherState({
          ownerId: userId,
          data,
          error: '',
          activeQuery: resolvedLabel,
        })
        lastFetchedParamsRef.current = {
          location: coords ? '' : resolvedLabel,
          coords: coords || null,
        }
        return data
      } catch (err) {
        if (err.name === 'AbortError') return null
        setWeatherState({
          ownerId: userId,
          data: null,
          error: err.detail || err.message || 'Unable to load live weather data.',
          activeQuery: location,
        })
        return null
      } finally {
        if (activeRequestRef.current === controller) {
          activeRequestRef.current = null
          setLoading(false)
        }
      }
    },
    [accessToken, userId, language, abortAndResetRefs]
  )

  // Reset refs and abort in-flight requests on logout or account switch
  useEffect(() => {
    if (!accessToken || !userId) {
      if (currentUserRef.current) {
        currentUserRef.current = ''
        abortAndResetRefs()
      }
      return
    }
    if (currentUserRef.current && currentUserRef.current !== userId) {
      abortAndResetRefs()
    }
    currentUserRef.current = userId
  }, [accessToken, userId, abortAndResetRefs])

  // Auto-detect and fetch live weather once per page load as soon as auth settles
  useEffect(() => {
    if (authLoading || !accessToken || !userId) return

    const profileLoc = (profile?.location || '').trim()
    let cancelled = false

    const scheduleFetch = (params) => {
      Promise.resolve().then(() => {
        if (!cancelled) {
          fetchWeather(params)
        }
      })
    }

    // Already initialized for this user
    if (autoInitUserRef.current === userId) {
      if (lastLangRef.current !== language) {
        lastLangRef.current = language
        const last = lastFetchedParamsRef.current
        if (last.coords) {
          scheduleFetch({ location: '', coords: last.coords, manual: false })
        } else {
          scheduleFetch({
            location: last.location || profileLoc || DEFAULT_FALLBACK_LOCATION,
            manual: false,
          })
        }
        return () => {
          cancelled = true
        }
      }
      if (profileLoc && autoInitSourceRef.current === 'fallback') {
        autoInitSourceRef.current = 'profile'
        scheduleFetch({ location: profileLoc, manual: false })
      }
      return () => {
        cancelled = true
      }
    }

    autoInitUserRef.current = userId

    if (profileLoc) {
      autoInitSourceRef.current = 'profile'
      scheduleFetch({ location: profileLoc, manual: false })
      return () => {
        cancelled = true
      }
    }

    const runFallback = () => {
      if (cancelled || autoInitSourceRef.current === 'manual') return
      autoInitSourceRef.current = 'fallback'
      scheduleFetch({ location: DEFAULT_FALLBACK_LOCATION, manual: false })
    }

    if (
      typeof navigator !== 'undefined' &&
      navigator.geolocation &&
      navigator.permissions?.query
    ) {
      navigator.permissions
        .query({ name: 'geolocation' })
        .then((perm) => {
          if (cancelled || autoInitSourceRef.current === 'manual') return
          if (perm.state === 'granted') {
            navigator.geolocation.getCurrentPosition(
              (pos) => {
                if (cancelled || autoInitSourceRef.current === 'manual') return
                autoInitSourceRef.current = 'geo'
                fetchWeather({
                  location: '',
                  coords: {
                    lat: Number(pos.coords.latitude.toFixed(4)),
                    lon: Number(pos.coords.longitude.toFixed(4)),
                  },
                  manual: false,
                })
              },
              runFallback,
              { enableHighAccuracy: false, timeout: 6000 }
            )
          } else {
            runFallback()
          }
        })
        .catch(runFallback)
    } else {
      runFallback()
    }

    return () => {
      cancelled = true
      if (!activeRequestRef.current && autoInitSourceRef.current === '') {
        autoInitUserRef.current = ''
      }
    }
  }, [authLoading, accessToken, userId, profile?.location, language, fetchWeather])

  const isCurrentOwner = Boolean(accessToken && userId && weatherState.ownerId === userId)
  const weather = isCurrentOwner ? weatherState.data : null
  const error = isCurrentOwner ? weatherState.error : ''
  const activeQuery = isCurrentOwner ? weatherState.activeQuery : ''

  const value = {
    weather,
    loading: Boolean(accessToken && userId && loading),
    error,
    activeQuery,
    fetchWeather,
    refreshWeather: () => {
      const last = lastFetchedParamsRef.current
      if (last.coords) {
        return fetchWeather({ location: '', coords: last.coords, manual: true })
      }
      return fetchWeather({
        location: last.location || activeQuery || profile?.location || DEFAULT_FALLBACK_LOCATION,
        manual: true,
      })
    },
  }

  return <WeatherContext.Provider value={value}>{children}</WeatherContext.Provider>
}
