import { createContext, useContext } from 'react'

export const WeatherContext = createContext(null)

export function useWeather() {
  const ctx = useContext(WeatherContext)
  if (!ctx) {
    throw new Error('useWeather must be used inside WeatherProvider')
  }
  return ctx
}
