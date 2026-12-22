import { useId } from 'react'

/**
 * Infer day vs. night when `isDay` isn't explicitly supplied by the API,
 * using a formatted hour label like "10 PM", "2 AM", "6 AM", etc.
 */
function inferIsDay(isDay, timeLabel = '') {
  if (typeof isDay === 'boolean') return isDay
  if (typeof isDay === 'number') return isDay === 1
  const match = String(timeLabel || '')
    .trim()
    .match(/^(\d{1,2})\s*(AM|PM)$/i)
  if (!match) return true
  let hour = Number(match[1]) % 12
  if (match[2].toUpperCase() === 'PM') hour += 12
  return hour >= 6 && hour < 18
}

/**
 * Map Open-Meteo WMO weather code (or localized condition string fallback)
 * into a semantic illustration kind.
 */
function resolveWeatherKind(weatherCode, condition = '') {
  if (weatherCode !== null && weatherCode !== undefined && !Number.isNaN(Number(weatherCode))) {
    const code = Number(weatherCode)
    if (code === 0 || code === 1) return 'clear'
    if (code === 2) return 'partly-cloudy'
    if (code === 3) return 'overcast'
    if (code === 45 || code === 48) return 'fog'
    if (code >= 51 && code <= 57) return 'drizzle'
    if (code === 61 || code === 66 || code === 80) return 'rain-light'
    if (code === 63 || code === 65 || code === 67 || code === 81 || code === 82) return 'rain-heavy'
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow'
    if (code >= 95) return 'thunderstorm'
  }

  const text = String(condition || '').toLowerCase()
  if (/thunder|storm|hail|आंधी|तूफान|বজ্র|শিলা|ঝড়/.test(text)) return 'thunderstorm'
  if (/snow|sleet|बर्फ|তুষার/.test(text)) return 'snow'
  if (/heavy rain|violent|तेज़ बारिश|ভারী বৃষ্টি|প্রবল/.test(text)) return 'rain-heavy'
  if (/rain|shower|बारिश|बौछार|বৃষ্টি/.test(text)) return 'rain-light'
  if (/drizzle|बूंदाबांदी|গুঁড়ি/.test(text)) return 'drizzle'
  if (/fog|mist|haze|कोहरा|কুয়াশা/.test(text)) return 'fog'
  if (/partly|variable|आंशिक|बदलते|আংশিক|পরিবর্তনশীল/.test(text)) return 'partly-cloudy'
  if (/overcast|cloud|बादल|মেঘ/.test(text)) return 'overcast'
  return 'clear'
}

/**
 * Rich, multi-color, subtly animated SVG weather illustration that dynamically adapts
 * to both WMO weather condition (sunny, partly cloudy, overcast, fog, drizzle, rain,
 * snow, thunderstorm) and day vs. night (sun vs. crescent moon & stars).
 */
function WeatherIcon({
  weatherCode,
  isDay,
  condition = '',
  timeLabel = '',
  className = 'h-10 w-10',
  surface = 'light',
}) {
  const uid = useId().replace(/:/g, '')
  const day = inferIsDay(isDay, timeLabel)
  const kind = resolveWeatherKind(weatherCode, condition)
  const isDarkSurface = surface === 'dark'

  const sunGrad = `${uid}-sun`
  const moonGrad = `${uid}-moon`
  const cloudLightGrad = `${uid}-cloud-l`
  const cloudMidGrad = `${uid}-cloud-m`
  const cloudDarkGrad = `${uid}-cloud-d`
  const boltGrad = `${uid}-bolt`

  const renderSun = (cx = 32, cy = 32, r = 12, rayLen = 6, rayOffset = 16) => (
    <g className="weather-sun-spin" style={{ transformOrigin: `${cx}px ${cy}px` }}>
      <circle cx={cx} cy={cy} r={r + 4} fill={`url(#${sunGrad})`} opacity="0.22" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
        const rad = (deg * Math.PI) / 180
        const x1 = cx + Math.cos(rad) * rayOffset
        const y1 = cy + Math.sin(rad) * rayOffset
        const x2 = cx + Math.cos(rad) * (rayOffset + rayLen)
        const y2 = cy + Math.sin(rad) * (rayOffset + rayLen)
        return (
          <line
            key={deg}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="#FBBF24"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        )
      })}
      <circle cx={cx} cy={cy} r={r} fill={`url(#${sunGrad})`} />
    </g>
  )

  const renderMoon = (tx = 0, ty = 0, scale = 1) => (
    <g transform={`translate(${tx}, ${ty}) scale(${scale})`}>
      <circle cx="32" cy="30" r="18" fill="#818CF8" opacity={isDarkSurface ? '0.2' : '0.14'} />
      <path
        d="M36.5 14.5C28.5 15.8 22.8 23.2 24.1 31.3C25.4 39.4 32.9 45 41 43.8C43.5 43.4 45.7 42.4 47.6 40.9C44.8 41.3 41.9 40.6 39.4 38.9C33.4 34.8 31.9 26.7 36 20.7C37.4 18.7 39.3 17.1 41.5 16.1C39.9 15.1 38.2 14.3 36.5 14.5Z"
        fill={`url(#${moonGrad})`}
      />
      <g className="weather-star-twinkle">
        <path
          d="M46 16L47.1 19.2L50.3 20.3L47.1 21.4L46 24.6L44.9 21.4L41.7 20.3L44.9 19.2Z"
          fill="#FDE68A"
        />
        <circle cx="19" cy="21" r="1.7" fill="#FEF08A" opacity="0.9" />
        <circle cx="49" cy="31" r="1.3" fill="#C7D2FE" opacity="0.9" />
      </g>
    </g>
  )

  const renderCloud = (fillId, tx = 0, ty = 0, scale = 1, opacity = 1) => (
    <path
      transform={`translate(${tx}, ${ty}) scale(${scale})`}
      opacity={opacity}
      d="M17.5 46H46.5C52.3 46 57 41.4 57 35.8C57 30.6 53 26.3 47.9 25.7C46.3 18.8 40.1 13.8 32.7 13.8C24.9 13.8 18.4 19.6 17.3 27.1C12.3 27.7 8.5 31.9 8.5 37C8.5 42 12.5 46 17.5 46Z"
      fill={`url(#${fillId})`}
    />
  )

  const renderRaindrops = (heavy = false) => {
    const drops = heavy
      ? [
          { x: 18, y: 47, d: '0s' },
          { x: 26, y: 49, d: '0.25s' },
          { x: 34, y: 47, d: '0.5s' },
          { x: 42, y: 49, d: '0.15s' },
          { x: 49, y: 47, d: '0.4s' },
        ]
      : [
          { x: 22, y: 48, d: '0s' },
          { x: 33, y: 50, d: '0.35s' },
          { x: 44, y: 48, d: '0.65s' },
        ]

    return (
      <g>
        {drops.map((drop) => (
          <line
            key={drop.x}
            x1={drop.x}
            y1={drop.y}
            x2={drop.x - (heavy ? 3.5 : 2)}
            y2={drop.y + (heavy ? 10 : 7)}
            stroke={isDarkSurface ? '#7DD3FC' : '#0284C7'}
            strokeWidth={heavy ? '3' : '2.7'}
            strokeLinecap="round"
            className="weather-rain-drop"
            style={{ animationDelay: drop.d }}
          />
        ))}
      </g>
    )
  }

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={`shrink-0 overflow-visible ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={sunGrad} x1="16" y1="12" x2="48" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="55%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>

        <linearGradient id={moonGrad} x1="24" y1="14" x2="46" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#E0E7FF" />
          <stop offset="100%" stopColor="#A5B4FC" />
        </linearGradient>

        <linearGradient id={cloudLightGrad} x1="14" y1="14" x2="48" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isDarkSurface ? '#FFFFFF' : '#F8FAFC'} />
          <stop offset="100%" stopColor={isDarkSurface ? '#CBD5E1' : '#CBD5E1'} />
        </linearGradient>

        <linearGradient id={cloudMidGrad} x1="14" y1="14" x2="48" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isDarkSurface ? '#E2E8F0' : '#94A3B8'} />
          <stop offset="100%" stopColor={isDarkSurface ? '#94A3B8' : '#64748B'} />
        </linearGradient>

        <linearGradient id={cloudDarkGrad} x1="14" y1="12" x2="50" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isDarkSurface ? '#94A3B8' : '#64748B'} />
          <stop offset="100%" stopColor={isDarkSurface ? '#475569' : '#334155'} />
        </linearGradient>

        <linearGradient id={boltGrad} x1="28" y1="36" x2="36" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>

      {kind === 'clear' && (day ? renderSun(32, 32, 12.5, 6, 16.5) : renderMoon(0, 2, 1.05))}

      {kind === 'partly-cloudy' && (
        <g className="weather-cloud-drift">
          {day ? renderSun(41, 22, 9.5, 4.5, 13) : renderMoon(12, -5, 0.72)}
          {renderCloud(day ? cloudLightGrad : cloudMidGrad, -2, 8, 0.92)}
        </g>
      )}

      {kind === 'overcast' && (
        <g className="weather-cloud-drift">
          {!day && renderMoon(14, -7, 0.62)}
          {renderCloud(cloudMidGrad, 8, 1, 0.76, 0.85)}
          {renderCloud(day ? cloudLightGrad : cloudMidGrad, -3, 10, 0.94)}
        </g>
      )}

      {kind === 'fog' && (
        <g>
          {!day && renderMoon(14, -8, 0.56)}
          <g className="weather-cloud-drift">
            {renderCloud(day ? cloudLightGrad : cloudMidGrad, 0, -2, 0.88)}
          </g>
          <g
            stroke={isDarkSurface ? '#CBD5E1' : '#94A3B8'}
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.85"
          >
            <line x1="12" y1="45" x2="48" y2="45" />
            <line x1="18" y1="51.5" x2="54" y2="51.5" opacity="0.7" />
            <line x1="14" y1="58" x2="42" y2="58" opacity="0.55" />
          </g>
        </g>
      )}

      {kind === 'drizzle' && (
        <g>
          {day ? renderSun(42, 18, 8, 3.8, 11) : renderMoon(14, -8, 0.6)}
          <g className="weather-cloud-drift">
            {renderCloud(day ? cloudLightGrad : cloudMidGrad, -2, 2, 0.9)}
          </g>
          {renderRaindrops(false)}
        </g>
      )}

      {kind === 'rain-light' && (
        <g>
          {day ? renderSun(43, 17, 7.5, 3.5, 10.5) : renderMoon(15, -8, 0.58)}
          <g className="weather-cloud-drift">
            {renderCloud(cloudMidGrad, -2, 1, 0.92)}
          </g>
          {renderRaindrops(false)}
        </g>
      )}

      {kind === 'rain-heavy' && (
        <g>
          <g className="weather-cloud-drift">
            {renderCloud(cloudMidGrad, 9, -4, 0.72, 0.8)}
            {renderCloud(cloudDarkGrad, -2, 1, 0.94)}
          </g>
          {renderRaindrops(true)}
        </g>
      )}

      {kind === 'snow' && (
        <g>
          {!day && renderMoon(14, -8, 0.58)}
          <g className="weather-cloud-drift">
            {renderCloud(cloudLightGrad, -1, 1, 0.9)}
          </g>
          <g fill={isDarkSurface ? '#E0F2FE' : '#38BDF8'}>
            {[
              { x: 20, y: 49, d: '0s' },
              { x: 32, y: 53, d: '0.4s' },
              { x: 44, y: 49, d: '0.8s' },
            ].map((flake) => (
              <circle
                key={flake.x}
                cx={flake.x}
                cy={flake.y}
                r="2.7"
                className="weather-rain-drop"
                style={{ animationDelay: flake.d }}
              />
            ))}
          </g>
        </g>
      )}

      {kind === 'thunderstorm' && (
        <g>
          <g className="weather-cloud-drift">
            {renderCloud(cloudMidGrad, 10, -5, 0.68, 0.75)}
            {renderCloud(cloudDarkGrad, -2, 0, 0.94)}
          </g>
          <polygon
            points="34,34 24,48 31,48 27,61 41,44 33.5,44"
            fill={`url(#${boltGrad})`}
            className="weather-bolt-flash"
          />
          <line
            x1="18"
            y1="47"
            x2="15"
            y2="56"
            stroke={isDarkSurface ? '#7DD3FC' : '#0284C7'}
            strokeWidth="2.8"
            strokeLinecap="round"
            className="weather-rain-drop"
          />
          <line
            x1="46"
            y1="47"
            x2="43"
            y2="56"
            stroke={isDarkSurface ? '#7DD3FC' : '#0284C7'}
            strokeWidth="2.8"
            strokeLinecap="round"
            className="weather-rain-drop"
            style={{ animationDelay: '0.35s' }}
          />
        </g>
      )}
    </svg>
  )
}

export default WeatherIcon
