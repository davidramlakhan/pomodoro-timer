import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState(null)

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  const signUp = useCallback(async (email, password) => {
    if (!supabase) {
      setAuthError('Supabase not configured')
      return { error: { message: 'Supabase not configured' } }
    }

    setAuthError(null)
    const { data, error } = await supabase.auth.signUp({
      email,
      password
    })

    if (error) {
      setAuthError(error.message)
    }

    return { data, error }
  }, [])

  const signIn = useCallback(async (email, password) => {
    if (!supabase) {
      setAuthError('Supabase not configured')
      return { error: { message: 'Supabase not configured' } }
    }

    setAuthError(null)
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (error) {
      setAuthError(error.message)
    }

    return { data, error }
  }, [])

  const signOut = useCallback(async () => {
    if (!supabase) return

    setAuthError(null)
    await supabase.auth.signOut()
  }, [])

  const clearError = useCallback(() => {
    setAuthError(null)
  }, [])

  const value = {
    user,
    loading,
    authError,
    signUp,
    signIn,
    signOut,
    clearError,
    isConfigured: !!supabase
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
