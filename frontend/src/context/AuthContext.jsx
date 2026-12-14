import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient'
import { demoLoginRequest, fetchCurrentUserProfile } from '../services/api'

const AuthContext = createContext(null)
const LOCAL_DEMO_STORAGE_KEY = 'agrivision_local_demo_session'

function readStoredLocalDemo() {
  try {
    const raw = window.sessionStorage.getItem(LOCAL_DEMO_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children, demoModeEnabled = false }) {
  const [session, setSession] = useState(null)
  const [localDemo, setLocalDemo] = useState(() =>
    !isSupabaseConfigured ? readStoredLocalDemo() : null
  )
  const [profile, setProfile] = useState(() =>
    !isSupabaseConfigured ? readStoredLocalDemo()?.user ?? null : null
  )
  const [loading, setLoading] = useState(isSupabaseConfigured)

  const loadProfile = useCallback(async (accessToken) => {
    if (!accessToken) {
      setProfile(null)
      return
    }
    try {
      const data = await fetchCurrentUserProfile(accessToken)
      setProfile(data)
    } catch {
      setProfile(null)
    }
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      const stored = readStoredLocalDemo()
      if (stored?.access_token) {
        fetchCurrentUserProfile(stored.access_token)
          .then((freshProfile) => setProfile(freshProfile))
          .catch(() => {
            window.sessionStorage.removeItem(LOCAL_DEMO_STORAGE_KEY)
            setLocalDemo(null)
            setProfile(null)
          })
          .finally(() => setLoading(false))
      } else {
        setLoading(false)
      }
      return
    }

    let mounted = true
    window.sessionStorage.removeItem(LOCAL_DEMO_STORAGE_KEY)
    setLocalDemo(null)

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return
      const nextSession = data?.session ?? null
      setSession(nextSession)
      if (nextSession?.access_token) {
        loadProfile(nextSession.access_token).finally(() => {
          if (mounted) setLoading(false)
        })
      } else {
        setLoading(false)
      }
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return
      setSession(nextSession ?? null)
      if (nextSession?.access_token) {
        loadProfile(nextSession.access_token)
      } else {
        setProfile(null)
      }
    })

    return () => {
      mounted = false
      listener?.subscription?.unsubscribe()
    }
  }, [loadProfile])

  const signIn = async (email, password) => {
    if (!supabase) {
      throw new Error('Supabase credentials are not configured.')
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    return data
  }

  const signUp = async (email, password, fullName) => {
    if (!supabase) {
      throw new Error('Supabase credentials are not configured.')
    }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
      },
    })
    if (error) throw error
    return data
  }

  const signInDemo = async (email, password) => {
    const res = await demoLoginRequest(email, password)
    if (res.auth_mode === 'supabase' && supabase) {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      return res
    }

    const demoData = {
      access_token: res.access_token,
      auth_mode: res.auth_mode,
      supabase_connected: res.supabase_connected,
      user: res.user,
    }
    window.sessionStorage.setItem(LOCAL_DEMO_STORAGE_KEY, JSON.stringify(demoData))
    setLocalDemo(demoData)
    setProfile(res.user)
    return res
  }

  const signOut = async () => {
    window.sessionStorage.removeItem(LOCAL_DEMO_STORAGE_KEY)
    setLocalDemo(null)
    if (supabase) {
      await supabase.auth.signOut()
    }
    setSession(null)
    setProfile(null)
  }

  const activeToken = session?.access_token || localDemo?.access_token || ''
  const isDemoUser = Boolean(profile?.is_demo || localDemo?.user?.is_demo)
  const authMode = session?.access_token
    ? 'supabase'
    : localDemo?.access_token
      ? localDemo.auth_mode
      : 'none'

  const value = {
    supabaseConfigured: isSupabaseConfigured,
    demoModeEnabled,
    session,
    accessToken: activeToken,
    user: session?.user ?? (localDemo ? localDemo.user : null),
    profile,
    isDemoUser,
    authMode,
    loading,
    signIn,
    signUp,
    signInDemo,
    signOut,
    refreshProfile: () => loadProfile(activeToken),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return ctx
}
