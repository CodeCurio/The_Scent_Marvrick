'use client'

import React, { useState, useEffect } from 'react'
import {
  X,
  Mail,
  Lock,
  Sparkles,
  Check,
  Crown,
  Truck,
  ShieldCheck,
  Compass,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import {
  getStoredSettings,
  DEFAULT_STORE_SETTINGS,
  StoreSettings,
} from '@/lib/services/storeService'

interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const { signInWithGoogle, signInWithPassword, signUpWithEmail, isConfigured } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS)

  useEffect(() => {
    getStoredSettings().then(setStoreSettings)
    const handleSettingsUpdate = (e: CustomEvent<StoreSettings>) => {
      if (e.detail) setStoreSettings(e.detail)
    }
    window.addEventListener('tsm-settings-updated' as any, handleSettingsUpdate)
    return () => window.removeEventListener('tsm-settings-updated' as any, handleSettingsUpdate)
  }, [])

  if (!isOpen) return null

  const handleOAuthLogin = async () => {
    try {
      setLoading(true)
      const { error } = await signInWithGoogle()
      if (error) {
        if (!isConfigured) {
          setMessage({ type: 'error', text: 'Please configure your Supabase keys in .env.local' })
        } else {
          setMessage({ type: 'error', text: error.message || 'OAuth sign-in failed' })
        }
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'OAuth sign-in failed' })
    } finally {
      setLoading(false)
    }
  }

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) return

    setLoading(true)
    setMessage(null)

    try {
      if (isSignUp) {
        const { error } = await signUpWithEmail(email, password)
        if (error) throw error
        setMessage({
          type: 'success',
          text: 'Account created! Check your email to confirm.',
        })
      } else {
        const { error } = await signInWithPassword(email, password)
        if (error) throw error
        setMessage({ type: 'success', text: 'Welcome back! Signed in successfully.' })
        setTimeout(() => {
          onClose()
        }, 1000)
      }
    } catch (err: any) {
      if (!isConfigured) {
        setMessage({
          type: 'error',
          text: 'Supabase is not configured yet. Please add your credentials to .env.local.',
        })
      } else {
        setMessage({
          type: 'error',
          text: err.message || 'Authentication failed. Check your credentials.',
        })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="absolute inset-0" onClick={onClose} />
      
      {/* 2-Column Split Luxury Modal Window */}
      <div className="relative z-10 max-w-2xl w-full rounded-3xl overflow-hidden border border-[#C8AD77]/40 bg-card shadow-2xl grid grid-cols-1 md:grid-cols-12">
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 z-20 p-1.5 rounded-full bg-foreground/[0.08] text-foreground hover:text-[#C8AD77] hover:scale-105 transition-transform cursor-pointer border border-[#C8AD77]/30"
        >
          <X className="w-4 h-4" />
        </button>

        {/* 1. Left Column: Luxury Member Benefits & Scent Society Branding (5 Cols) */}
        <div className="md:col-span-5 bg-gradient-to-b from-[#1D150F] via-[#261C14] to-[#140E0A] p-6 sm:p-7 border-b md:border-b-0 md:border-r border-white/10 flex flex-col justify-between relative overflow-hidden">
          {/* Subtle Ambient Glow */}
          <div className="absolute -top-12 -left-12 w-48 h-48 rounded-full bg-[#C8AD77]/10 blur-3xl pointer-events-none" />

          <div className="space-y-4 relative z-10">
            {/* Logo Badge */}
            <div className="bg-[#FAF7F2] px-3 py-1 rounded-lg border border-[#C8AD77]/40 shadow-md inline-flex items-center">
              <img
                src={storeSettings.logoLightUrl || '/images/logo.png'}
                alt="The Scent Maverick"
                className="h-6 w-auto object-contain"
              />
            </div>

            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm bg-[#140E0A]/90 text-[#F0E2C8] border border-[#C8AD77]/50 text-[9px] uppercase font-bold tracking-widest mb-1.5">
                <Crown className="w-3 h-3 text-[#C8AD77]" /> VIP Society
              </div>
              <h3 className="font-display text-xl font-bold text-white leading-snug">
                Collector Privileges
              </h3>
              <p className="text-[11px] text-[#D4CBBF] mt-1 leading-relaxed">
                Join our private circle for priority fragrance allocations.
              </p>
            </div>

            {/* Member Perks List */}
            <ul className="space-y-2.5 pt-2 text-[11px] text-white">
              <li className="flex items-start gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[#C8AD77] shrink-0 mt-0.5" />
                <span>Private limited batch drop notices</span>
              </li>
              <li className="flex items-start gap-2">
                <Truck className="w-3.5 h-3.5 text-[#C8AD77] shrink-0 mt-0.5" />
                <span>Priority temperature air transit</span>
              </li>
              <li className="flex items-start gap-2">
                <Compass className="w-3.5 h-3.5 text-[#C8AD77] shrink-0 mt-0.5" />
                <span>1-on-1 WhatsApp olfactive advice</span>
              </li>
            </ul>
          </div>

          {/* Bottom Security Guarantee */}
          <div className="pt-4 mt-4 border-t border-white/10 flex items-center gap-2 text-[10px] text-[#A39C90] relative z-10">
            <ShieldCheck className="w-3.5 h-3.5 text-[#C8AD77] shrink-0" />
            <span>100% Sealed · 256-Bit SSL Encrypted</span>
          </div>
        </div>

        {/* 2. Right Column: Compact, Sleek Authentication Form (7 Cols) */}
        <div className="md:col-span-7 p-6 sm:p-7 flex flex-col justify-center bg-card">
          {/* Header */}
          <div className="mb-4">
            <h4 className="font-display text-lg sm:text-xl font-extrabold text-foreground">
              {isSignUp ? 'Create VIP Account' : 'Member Sign In'}
            </h4>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {isSignUp
                ? 'Sign up in seconds to access your collection dashboard.'
                : 'Enter your credentials to access your private vault.'}
            </p>
          </div>

          {/* Status Alert */}
          {message && (
            <div
              className={`mb-3 p-2.5 rounded-xl text-xs flex items-center gap-2 ${
                message.type === 'success'
                  ? 'bg-[#C8AD77]/15 border border-[#C8AD77]/40 text-foreground'
                  : 'bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-300'
              }`}
            >
              {message.type === 'success' && <Check className="w-3.5 h-3.5 text-[#C8AD77] shrink-0" />}
              <span className="text-[11px] leading-tight">{message.text}</span>
            </div>
          )}

          {/* Google OAuth Single-Click */}
          <button
            onClick={handleOAuthLogin}
            disabled={loading}
            className="w-full py-2.5 px-3 rounded-xl bg-foreground/[0.04] hover:bg-foreground/[0.08] border border-foreground/10 hover:border-[#C8AD77]/40 text-xs font-bold uppercase tracking-wider text-foreground flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-sm"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          {/* Divider */}
          <div className="my-3 flex items-center gap-2.5">
            <div className="flex-1 h-[1px] bg-foreground/[0.08]" />
            <span className="text-[9px] text-muted-foreground uppercase tracking-widest font-semibold">
              or with email
            </span>
            <div className="flex-1 h-[1px] bg-foreground/[0.08]" />
          </div>

          {/* Email / Password Form */}
          <form onSubmit={handleEmailAuth} className="space-y-2.5">
            <div className="relative">
              <Mail className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                required
                className="w-full bg-secondary border border-[#C8AD77]/25 focus:border-[#C8AD77] rounded-xl py-2.5 pl-9 pr-3 text-xs text-foreground placeholder-[#7A7268] focus:outline-none transition-colors"
              />
            </div>

            <div className="relative">
              <Lock className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                required
                className="w-full bg-secondary border border-[#C8AD77]/25 focus:border-[#C8AD77] rounded-xl py-2.5 pl-9 pr-3 text-xs text-foreground placeholder-[#7A7268] focus:outline-none transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full gold-button py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider cursor-pointer shadow-md mt-1"
            >
              {loading ? 'Authenticating...' : isSignUp ? 'Create VIP Account' : 'Sign In'}
            </button>
          </form>

          {/* Switcher */}
          <div className="mt-3.5 text-center text-xs text-muted-foreground">
            {isSignUp ? (
              <span>
                Already a member?{' '}
                <button
                  type="button"
                  onClick={() => setIsSignUp(false)}
                  className="text-[#C8AD77] font-bold hover:underline cursor-pointer"
                >
                  Sign In
                </button>
              </span>
            ) : (
              <span>
                New to The Scent Maverick?{' '}
                <button
                  type="button"
                  onClick={() => setIsSignUp(true)}
                  className="text-[#C8AD77] font-bold hover:underline cursor-pointer"
                >
                  Create Account
                </button>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
