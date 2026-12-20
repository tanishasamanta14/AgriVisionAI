import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { SUPPORTED_LANGUAGES, TRANSLATIONS } from '../i18n/translations'

const PreferencesContext = createContext(null)
const LANG_STORAGE_KEY = 'agrivision_language'
const TEMP_UNIT_STORAGE_KEY = 'agrivision_temp_unit'

function readStoredLanguage() {
  try {
    const val = window.localStorage.getItem(LANG_STORAGE_KEY)
    if (val && TRANSLATIONS[val]) return val
  } catch {
    // ignore storage errors
  }
  return 'en'
}

function readStoredTempUnit() {
  try {
    const val = window.localStorage.getItem(TEMP_UNIT_STORAGE_KEY)
    if (val === 'F' || val === 'C') return val
  } catch {
    // ignore storage errors
  }
  return 'C'
}

/**
 * Persisted user display & regional preferences:
 * - language: 'en' | 'hi' | 'bn' (UI labels + Gemini AI response language)
 * - tempUnit: 'C' | 'F' (Dashboard & Weather telemetry display)
 */
export function PreferencesProvider({ children }) {
  const [language, setLanguageState] = useState(readStoredLanguage)
  const [tempUnit, setTempUnitState] = useState(readStoredTempUnit)

  useEffect(() => {
    document.documentElement.lang = language
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, language)
    } catch {
      // ignore storage errors
    }
  }, [language])

  useEffect(() => {
    try {
      window.localStorage.setItem(TEMP_UNIT_STORAGE_KEY, tempUnit)
    } catch {
      // ignore storage errors
    }
  }, [tempUnit])

  const setLanguage = useCallback((nextLang) => {
    if (TRANSLATIONS[nextLang]) {
      setLanguageState(nextLang)
    }
  }, [])

  const setTempUnit = useCallback((nextUnit) => {
    if (nextUnit === 'C' || nextUnit === 'F') {
      setTempUnitState(nextUnit)
    }
  }, [])

  const t = useCallback(
    (key, fallback = '') =>
      TRANSLATIONS[language]?.[key] ?? TRANSLATIONS.en?.[key] ?? fallback ?? key,
    [language]
  )

  const formatTemp = useCallback(
    (celsius) => {
      if (typeof celsius !== 'number' || Number.isNaN(celsius)) return '--'
      if (tempUnit === 'F') {
        const fahrenheit = (celsius * 9) / 5 + 32
        return `${fahrenheit.toFixed(1)}°F`
      }
      return `${celsius.toFixed(1)}°C`
    },
    [tempUnit]
  )

  const value = {
    language,
    setLanguage,
    languages: SUPPORTED_LANGUAGES,
    tempUnit,
    setTempUnit,
    formatTemp,
    t,
  }

  return (
    <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
  )
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext)
  if (!ctx) {
    throw new Error('usePreferences must be used inside PreferencesProvider')
  }
  return ctx
}
