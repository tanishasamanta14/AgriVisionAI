import { useEffect, useState } from 'react'
import LandingPage from './pages/LandingPage'
import { checkBackendHealth } from './services/api'

function App() {
  const [apiStatus, setApiStatus] = useState('checking')

  useEffect(() => {
    const controller = new AbortController()

    checkBackendHealth(controller.signal)
      .then(() => setApiStatus('connected'))
      .catch((err) => {
        if (err.name === 'AbortError') return
        setApiStatus('error')
      })

    return () => controller.abort()
  }, [])

  return <LandingPage apiStatus={apiStatus} />
}

export default App
