'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { User, Session } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'

interface AuthContextType {
  user: User | null
  session: Session | null
  loading: boolean
  isConfigured: boolean
  signInWithGoogle: (redirectTo?: string) => Promise<{ error: Error | null; data?: any }>
  signInWithPassword: (email: string, password: string) => Promise<{ error: Error | null; data?: any }>
  signUpWithEmail: (email: string, password: string, fullName?: string) => Promise<{ error: Error | null; data?: any }>
  signOut: () => Promise<void>
  resetPasswordForEmail: (email: string) => Promise<{ error: Error | null; data?: any }>
  updatePassword: (newPassword: string) => Promise<{ error: Error | null; data?: any }>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [isConfigured, setIsConfigured] = useState(true)

  useEffect(() => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    // Check if Supabase keys are provided and not placeholders
    if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes('your-project-id')) {
      setIsConfigured(false)
      setLoading(false)
      return
    }

    try {
      const supabase = createClient()

      // Fetch initial session
      supabase.auth.getSession().then(({ data: { session }, error }) => {
        if (!error && session) {
          setSession(session)
          setUser(session.user)
        }
        setLoading(false)
      }).catch(() => {
        setLoading(false)
      })

      // Listen for auth changes
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, currentSession) => {
        setSession(currentSession)
        setUser(currentSession?.user ?? null)
        setLoading(false)
      })

      return () => {
        subscription.unsubscribe()
      }
    } catch (err) {
      console.warn('Supabase initialization note:', err)
      setLoading(false)
    }
  }, [])

  const signInWithGoogle = async (redirectTo?: string) => {
    try {
      const supabase = createClient()
      const origin = typeof window !== 'undefined' ? window.location.origin : ''
      const targetRedirect = redirectTo || `${origin}/auth/callback`

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: targetRedirect,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      })
      if (error) throw error
      return { error: null, data }
    } catch (err: any) {
      return { error: err as Error }
    }
  }

  const signInWithPassword = async (email: string, password: string) => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) throw error
      return { error: null, data }
    } catch (err: any) {
      return { error: err as Error }
    }
  }

  const signUpWithEmail = async (email: string, password: string, fullName?: string) => {
    try {
      const supabase = createClient()
      const origin = typeof window !== 'undefined' ? window.location.origin : ''
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName || email.split('@')[0],
          },
          emailRedirectTo: `${origin}/auth/callback`,
        },
      })
      if (error) throw error
      return { error: null, data }
    } catch (err: any) {
      return { error: err as Error }
    }
  }

  const resetPasswordForEmail = async (email: string) => {
    try {
      const supabase = createClient()
      const origin = typeof window !== 'undefined' ? window.location.origin : ''
      const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${origin}/auth/callback?next=${encodeURIComponent('/account?tab=security')}`,
      })
      if (error) throw error
      return { error: null, data }
    } catch (err: any) {
      return { error: err as Error }
    }
  }

  const updatePassword = async (newPassword: string) => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase.auth.updateUser({
        password: newPassword,
      })
      if (error) throw error
      return { error: null, data }
    } catch (err: any) {
      return { error: err as Error }
    }
  }

  const signOut = async () => {
    try {
      const supabase = createClient()
      await supabase.auth.signOut()
    } catch (err) {
      console.error('Sign out error:', err)
    } finally {
      setUser(null)
      setSession(null)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        isConfigured,
        signInWithGoogle,
        signInWithPassword,
        signUpWithEmail,
        signOut,
        resetPasswordForEmail,
        updatePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
